# API reference

The examples below use the package's public exports. The package is not yet published to npm; see [Getting Started](getting-started.md) for the current checkout workflow.

## Public exports

| Export | Kind | Purpose |
| --- | --- | --- |
| `MongoRunner` | Class | Create a Core runner connected to MongoDB, run migrations, and close the owned client. |
| `MongoConfig` | Class | Configure MongoDB URI, database name, migration folder, history collection, and Core options. |
| `MongoConfigLoader` | Class | Load Core config and the explicit `MSR_MONGODB_URI` / `MSR_MONGODB_DATABASE_NAME` variables. |
| `IMongoDB` | Interface | Type of the database handle passed to migration scripts. Its `database` field is the selected MongoDB driver's `Db` facade. |
| `MongoRunnerOptions` | Type | Generic alias for Core `IRunnerOptions`, specialized by default to Core `IDB` and `Config`. |

Import the classes and types from the package root:

```ts
import { MongoConfig, MongoRunner } from '@migration-script-runner/mongodb';
import type { IMongoDB, MongoRunnerOptions } from '@migration-script-runner/mongodb';
```

## `MongoConfig`

`MongoConfig` extends Core `Config` and adds:

- `uri: string` — MongoDB connection URI. Keep credentials in a secret manager and never log this value.
- `databaseName: string` — required database name selected by the adapter.

The constructor defaults to `transaction.mode = NONE`, `rollbackStrategy = NONE`, `backupMode = MANUAL`, and `locking.enabled = false`. Duplicate migration timestamps use Core's `ERROR` mode. Optional `PER_MIGRATION` transactions are supported on replica sets; leave MongoDB-controlled transaction isolation unset. See [Writing migrations](writing-migrations.md) for the migration-facing transaction boundary.

`MongoConfigLoader` uses Core's normal configuration loader and reads these adapter-specific variables:

| Variable | Meaning |
| --- | --- |
| `MSR_MONGODB_URI` | MongoDB connection URI. |
| `MSR_MONGODB_DATABASE_NAME` | Selected database name. |

There is no generic `MONGODB_URI` fallback.

## `MongoRunner`

Create the runner asynchronously because the factory connects to MongoDB:

```ts
const config = new MongoConfig();
config.uri = process.env.MSR_MONGODB_URI ?? '';
config.databaseName = process.env.MSR_MONGODB_DATABASE_NAME ?? '';
config.folder = './migrations';

const runner = await MongoRunner.getInstance({ config });
const result = await runner.migrate();
if (!result.success) {
  throw new Error('Migration failed; review the migration result and database state.');
}
```

`MongoRunner.getInstance(options?)` returns `Promise<MongoRunner>`. It rejects missing URI or database name, unsupported Core settings, connection failures, and `PER_MIGRATION` on standalone servers. The standalone topology check runs before Core executes migration scripts.

`migrate(targetVersion?)` runs pending migrations through the optional Core timestamp and closes the runner's MongoDB client in a `finally` path. Call `close()` after other inherited Core operations that do not call `migrate()`.

## `IMongoDB`

Migration scripts receive `IMongoDB`; use `db.database` for MongoDB collection operations. With transactions disabled, this facade delegates to the MongoDB driver. During `PER_MIGRATION`, it adds the adapter-owned `ClientSession` to its supported collection CRUD operations and to the matching Core history write. Unsupported operations and raw client access fail before reaching MongoDB. The exact allowlist and exclusions are in [Writing migrations](writing-migrations.md).

The Core transaction provider owns the per-migration lifecycle. Migration scripts must not start a nested transaction or issue parallel operations on the active session.

## `MongoRunnerOptions`

`MongoRunnerOptions<Database, RunnerConfig>` is a public type alias for Core `IRunnerOptions<Database, RunnerConfig>`. Its generic parameters default to Core `IDB` and `Config` and can be specialized by adapter integrations:

```ts
import type { Config, IDB } from '@migration-script-runner/core';
import type { MongoRunnerOptions } from '@migration-script-runner/mongodb';

interface AppDatabase extends IDB {
  readonly database: import('mongodb').Db;
}

class AppConfig extends Config {
  // Add application-specific Core configuration fields here.
}

const options: MongoRunnerOptions<AppDatabase, AppConfig> = {};
```

The adapter's own `MongoRunner.getInstance()` uses `IMongoDB` and `MongoConfig` as its concrete types.

## CLI

The package binary is `msr-mongodb`; in a checkout, run `node ./dist/cli.js`. The CLI supports Core migration commands and MongoDB-specific `--uri` and `--database-name` flags. It omits Core backup and locking commands and flags because this adapter does not implement those providers. See the [CLI walkthrough](getting-started.md#run-migrations-with-the-cli) and use `--help` for the exact commands available in the installed package.
