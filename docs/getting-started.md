# Getting started

MSR MongoDB is the MongoDB adapter for Migration Script Runner Core. The package is not published yet, so these instructions use a repository checkout.

## Requirements

- Node.js `22` or `24`
- MongoDB Server `8.0` or `9.0` (the adapter integration suite currently tests standalone services)
- One migration runner at a time for each target database

Transactions, automatic backups/rollback, distributed locking, replica-set behavior and sharded-cluster behavior are outside the implemented and tested path. MongoDB writes are not rolled back when a migration fails: inspect and repair partial changes before trying that migration again. Arrange backups outside MSR before applying migrations.

The MongoDB CLI exposes migration commands only. Core's backup and locking commands and their related flags are omitted because this adapter does not implement those capabilities.

## Build the checkout

```sh
npm ci
npm run build
```

The CLI entry point is `dist/cli.js`. The package binary name is `msr-mongodb` when the package is installed from a local checkout or published in the future.

## Configure the connection

Set the MongoDB connection URI and database name explicitly. The adapter reads `MSR_MONGODB_URI` and `MSR_MONGODB_DATABASE_NAME`; it does not use a generic `MONGODB_URI` fallback.

```sh
export MSR_MONGODB_URI='mongodb://127.0.0.1:27017'
export MSR_MONGODB_DATABASE_NAME='application'
```

Use your deployment's secret manager to provide authenticated URIs. Percent-encode reserved characters in URI usernames and passwords. Do not commit credentials or expose the URI in logs. Connection failures return a generic message without the URI.

## Run migrations with the CLI

Create JavaScript migration files in `./migrations`. Core discovers names with a 12-digit timestamp, such as `V202612110001_create_users.js`. The default Core loader expects a default-export migration class in the compiled JavaScript module format:

```js
Object.defineProperty(exports, '__esModule', { value: true });
exports.default = class CreateUsers {
  async up(db) {
    await db.database.collection('users').createIndex({ email: 1 }, { unique: true });
    return 'Created the users email index';
  }
};
```

Then run:

```sh
node ./dist/cli.js migrate --folder ./migrations
```

The CLI also accepts `--uri <uri>` and `--database-name <name>`. CLI values override the corresponding environment variables. Core's standard `--folder` and `--table-name` options configure migration files and the history collection.

## Run migrations from a library

```js
const { MongoConfig, MongoRunner } = require('@migration-script-runner/mongodb');

async function migrate() {
  const config = new MongoConfig();
  config.uri = process.env.MSR_MONGODB_URI;
  config.databaseName = process.env.MSR_MONGODB_DATABASE_NAME;
  config.folder = './migrations';

  const runner = await MongoRunner.getInstance({ config });
  const result = await runner.migrate();
  if (!result.success) {
    throw new Error('One or more migrations failed; inspect the database for partial writes.');
  }
}

migrate().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
```

`migrate()` closes the runner's MongoDB client in a `finally` path. If you use other inherited Core operations, call `await runner.close()` when finished. Run only one migration process per database.

## Validate the adapter

The integration commands start pinned, disposable MongoDB services on loopback, use a unique database for each run and remove the containers and volumes afterward. They never fall back to production-style environment variables or credentials.

```sh
npm test
npm run test:integration:8.0
npm run test:integration:9.0
npm run test:integration
```

Integration commands require Docker Compose. See [the support matrix](v1.0.0-support-matrix.md) for the exact server, driver and Node.js matrix and limitations.
