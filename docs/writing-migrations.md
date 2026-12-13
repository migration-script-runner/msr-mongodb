# Writing migrations

MSR Core loads migration scripts from the configured folder. Use a JavaScript filename with a 12-digit timestamp followed by a descriptive name, for example `V202612130001_add_user_status.js`. A migration exports a default class with an asynchronous `up(db)` method:

```js
Object.defineProperty(exports, '__esModule', { value: true });
exports.default = class AddUserStatus {
  async up(db) {
    await db.database.collection('users').updateMany(
      { status: { $exists: false } },
      { $set: { status: 'active' } }
    );
    return 'Added the default user status';
  }
};
```

The example uses the CommonJS output expected by the built-in loader. Keep each timestamp unique and greater than the highest timestamp already saved in the history collection. Core runs pending migrations sequentially in ascending timestamp order. A repeat run skips successful entries already present in history.

## Database operations and failures

Migration scripts receive an `IMongoDB` handle; use `db.database` for MongoDB's database and collection APIs. Await each operation before starting the next. A failed migration stops the run. With transactions disabled, writes that completed before the failure can remain without a history record. Inspect and repair those partial effects before retrying.

Arrange and verify an operator-managed database backup before running migrations. MSR MongoDB v1.0.0 does not provide automatic backup, restore, or distributed locking. Run one migration process at a time against each database.

## Optional per-migration transactions

Set `config.transaction.mode = TransactionMode.PER_MIGRATION` in the library configuration to commit each migration's supported database operations and its MSR history record in the same MongoDB transaction. This requires a replica set. If requested on a standalone server, the runner returns an actionable error before calling migration code. Transactions default to `NONE`.

During an active transaction, the facade supports these collection methods and adds the same adapter-managed session to each call:

- `bulkWrite`, `countDocuments`, `deleteMany`, `deleteOne`
- `distinct` on unsharded collections
- `find`, `findOne`, `findOneAndDelete`, `findOneAndReplace`, `findOneAndUpdate`
- `insertMany`, `insertOne`, `replaceOne`, `updateMany`, `updateOne`

Other operations fail before reaching the driver. This includes `aggregate`, generic `Db.command`, `listCollections`, `listIndexes`, collection or index creation/deletion, `stats`, `estimatedDocumentCount`, change streams, and raw client access. Aggregation is excluded because arbitrary pipelines can contain stages MongoDB disallows in transactions; generic commands and administrative operations are not exposed by the transaction allowlist. This adapter boundary is narrower than MongoDB's full transaction API. Consult [MongoDB's transaction operation rules](https://www.mongodb.com/docs/manual/core/transactions-operations/) when designing a migration that opts in.

Transaction scripts must await operations sequentially; do not use `Promise.all()` with operations on the active session. Whole migration scripts are not automatically retried. This v1 support claim covers standalone migrations with transactions disabled and replica-set migrations with transactions disabled or `PER_MIGRATION`. Sharded clusters are deferred, including sharded transaction claims.
