# MongoDB adapter v1.0.0 support decisions

Checked against official MongoDB documentation and MSR Core `v1.0.0` on 2026-12-10. The CI driver endpoint was revised by the owner on 2026-12-11 after review of MongoDB driver security advisories. Transaction implementation and integration behavior were verified on 2026-12-13 under [issue #35](https://github.com/migration-script-runner/msr-mongodb/issues/35). This note records decisions for issue [#2](https://github.com/migration-script-runner/msr-mongodb/issues/2) and current implementation status.

## Verified facts

### Runtime and version compatibility

| Area | Verified fact on 2026-12-09 |
| --- | --- |
| MSR Core | `@migration-script-runner/core` is `1.0.0` and declares Node.js `>=22.0.0`. |
| Node.js driver | The current official release notes list Node.js driver `7.10`. Driver 7.x requires Node.js `>=20.19.0`. The compatibility table marks driver `7.0–7.10` fully compatible with Node.js `20`, `22`, and `24`; Node.js `26` is not listed. Node.js `20` is EOL; `22`, `24`, and `26` are LTS on the check date. |
| MongoDB Server | The official compatibility table marks Node.js driver `7.6–7.10` fully compatible with MongoDB Server `9.0`, `8.0`, `7.0`, `6.0`, `5.0`, and `4.4`; `4.2` is untested in that row. MongoDB lists Server `9.0` as current stable and `8.0` as a previous stable release. |
| Lifecycle | MongoDB's lifecycle schedule lists `8.0` EOL as 2029-10-31 and `9.0` EOL as 2031-10-31 for Atlas Dedicated and Enterprise Advanced. Exact lifecycle dates depend on deployment/product. |

The driver compatibility table defines an empty cell as incompatible or untested. These are upstream compatibility facts, not a tested support promise by this adapter.

MongoDB's official Node.js driver release notes report security fixes in driver `7.8.0` and `7.9.1` for issues affecting earlier releases. The owner therefore raised the planned lower CI smoke endpoint from `7.6` to `7.9.1`. The package and lockfile baseline remain driver `7.10.0`; the `7.9.1` smoke job installs only a temporary no-save test dependency.

## Owner-approved targets and adapter test status

The owner-approved v1.0.0 **MongoDB Server targets** are Server `8.0` and `9.0`. These server versions are separate from the **MongoDB Node.js driver** package baseline `7.10` and CI smoke endpoints `7.9.1`/`7.10`. Node.js runtime targets are `22` and `24`.

The GitHub Actions compatibility smoke matrix uses driver `7.9.1` and `7.10.0` against both Server `8.0` and `9.0`, across Node.js `22` and `24`. Driver `7.9.1` is installed transiently with no package manifest or lockfile changes; driver `7.10.0` comes from the package lock. The pinned MongoDB Server images are `8.0.40` and `9.0.9`. These checks verify service connectivity, server version, fixture round-trip, and cleanup; they do not test adapter migration behavior or establish adapter support. Driver `7.6` is not used in CI because the official driver release notes report security fixes after that version.

The integration suite runs public API and CLI migrations against disposable standalone services at Server `8.0.40` and `9.0.9`, and runs transaction scenarios against single-node replica-set services at both server versions, using the locked driver `7.10` and a direct connection to the test member. Replica-set checks cover commit of data plus history, abort of both on migration failure, and standalone fast-fail. This does not establish multi-member failover or sharded-cluster support.

### MongoDB topology and operational behavior

- Standalone deployments do not support multi-document transactions or retryable writes. Replica sets and sharded clusters support transactions; retryable writes require a replica set or sharded cluster. Transactions have additional storage engine, feature compatibility version, and sharded-cluster constraints.
- Retryable writes apply only to eligible acknowledged operations (generally selected single-document writes) and are retried once by default. They do not retry an arbitrary migration script; writes inside a transaction are not individually retryable.
- A `MongoClient` maintains connection pools. `close()` closes idle sockets and closes in-use sockets as operations finish; it also closes sessions and transactions. MongoDB connection URIs require percent-encoding reserved characters in username/password. SCRAM-SHA-256 is the default server authentication mechanism from MongoDB 4.0 and is available in Atlas, Enterprise Advanced, and Community.
- Core `1.0.0` calls the handler's transaction provider around each migration and history save. The MongoDB adapter shares its private `ClientSession` through a session-aware `Db` facade used by both migration scripts and schema history. Inside a transaction, the facade allowlists collection `bulkWrite`, `countDocuments`, `deleteMany`, `deleteOne`, `distinct` for unsharded collections, `find`, `findOne`, `findOneAndDelete`, `findOneAndReplace`, `findOneAndUpdate`, `insertMany`, `insertOne`, `replaceOne`, `updateMany`, and `updateOne`. It injects the same session and rejects other methods, conflicting explicit sessions, and raw client internals before invoking the driver. It intentionally excludes `aggregate` because its pipeline may contain transaction-forbidden stages, plus generic `Db.command`, collection/index listing or DDL/deletion, `stats`, `estimatedDocumentCount`, and change streams. This is a conservative adapter boundary, narrower than MongoDB's full transaction API. The adapter does not retry the migration body. MongoDB driver commit retry behavior remains in `ClientSession.commitTransaction()`.
- Core identifies migrations by numeric `timestamp` for selection/history operations, runs them sequentially in ascending order, and selects new migrations only when their timestamp is greater than the highest recorded timestamp. A newly added lower timestamp is ignored as out of order. Core supplies `name`, `timestamp`, start/finish times, username, and optional result/checksum/dry-run metadata. Core calculates checksums; the adapter must persist returned metadata if checksum validation is to work.
- Core's database locking provider is optional; without one, concurrent migration runners can conflict. Core's backup handler is optional; this checkout has no MongoDB backup/restore implementation.
- Core's async adapter guide demonstrates asynchronous creation of a Mongo client from configuration, but does not define a Mongo-client shutdown lifecycle for the adapter.

## Owner-approved v1.0.0 boundary

The owner has confirmed MongoDB Server `8.0` and `9.0` as v1 targets, Node.js `22` and `24`, driver `7.10` as the package baseline, lower CI smoke endpoint `7.9.1`, and one migration runner at a time per database. The owner also approved standalone and replica-set support, optional per-migration transactions on replica sets, deferred sharded clusters, and operator-managed backups. The implementation and integration tests below define the current tested boundary.

### Supported in v1.0.0

| Area | Owner-approved v1.0.0 decision | Evidence / validation boundary |
| --- | --- | --- |
| Runtime and driver | Node.js `22` and `24`; package baseline driver `7.10`; CI connection smoke endpoints `7.9.1` and `7.10.0`. | Core `1.0.0` requires Node `>=22`; the official driver compatibility table marks `22/24` compatible with driver `7.x` and MongoDB Server `9.0`/`8.0`. |
| Server versions | **Owner-approved targets:** MongoDB Server `8.0` and `9.0`. The CI smoke matrix pairs both server lines with drivers `7.9.1` and `7.10.0` and Node.js `22` and `24`. | The upstream driver compatibility table marks these combinations compatible. The smoke tests do not cover adapter behavior; they are not server support certification. |
| Topology | Support standalone deployments with transactions disabled, and replica sets with transactions disabled or `PER_MIGRATION`. The adapter fails fast when `PER_MIGRATION` is requested on standalone. Sharded clusters are deferred. | Owner-approved topology scope; dedicated isolated tests exercise standalone and single-node replica-set modes. |
| Authentication/configuration | Caller-supplied connection URI; document SCRAM-SHA-256 and TLS. Source credentials from caller configuration/secret management; never log the URI or secrets. | SCRAM is broadly available across Community, Enterprise, and Atlas. URI auth credentials have encoding requirements. Treat this as the first tested path, not the only mechanism the driver can support. |
| Client lifecycle | Reuse one `MongoClient` and pool per runner/process; `migrate()` closes the client in `finally`, and callers using other inherited Core operations call `close()`. | Verified in `MongoRunner` and its lifecycle tests. |
| History and ordering | Persist Core's migration metadata, including checksum when supplied. Enforce unique numeric timestamps in history and configure Core's duplicate timestamp validation to `ERROR`. New migrations intended to run must have timestamps above the greatest recorded value. Preserve Core's selection behavior; do not silently reorder or retry. | Core uses `timestamp` as migration identity for selection, runs ascending, ignores new timestamps below the greatest recorded value, and defaults duplicate-file validation to `WARN`. |
| Failure behavior | Stop on the first failed migration. In replica-set `PER_MIGRATION`, abort both migration writes and history. With transactions disabled, partial writes may remain without history and require repair before rerunning. | Core persists the record after `up()` succeeds; the adapter facade enlists both paths when a transaction is active. |
| Concurrency | **Owner-confirmed limit:** allow one migration runner at a time per target database. | Core locking is optional and no Mongo locking implementation exists; concurrent runners can race. |
| Backup/rollback | Operator-managed MongoDB backup before deployment; no built-in adapter backup/restore claim. Use `down()` only where the migration defines and validates it. | The adapter defaults Core to `rollbackStrategy.NONE` and `backupMode.MANUAL`; automatic backup/restore is not implemented. |
| Test environment | Disposable isolated standalone and single-node replica-set MongoDB services, with per-run databases and teardown; no production data or credentials. | Tests establish transaction behavior on both target server versions, not multi-member failover. |

### Deferred from v1

| Capability | Recommendation | Reason |
| --- | --- | --- |
| MongoDB `7.0` server line | Defer unless the owner accepts the extra matrix entry. | It is driver-compatible, but Atlas Dedicated lists EOL in 2027, so it adds near-term compatibility maintenance. |
| MongoDB sharded clusters | Defer support claims and sharded CI. | Driver compatibility alone does not validate adapter behavior; it needs a real sharded integration service and separate transaction/locking verification. |
| MongoDB distributed locking | Defer implementation; keep the owner-confirmed single-runner operating rule. If a lock provider is added later, it must support lease renewal. | It adds lease ownership, renewal, expiry, cleanup, and race tests, but is not a v1 blocker while concurrent runners are outside the support contract. The owner requires renewal for lock providers across adapters. |
| Adapter backup/restore provider | Defer implementation; use operator-managed backups for v1.0.0. | No MongoDB backup format or restore policy exists in this repository; the adapter explicitly selects manual backup mode. |
| Node.js `26` | Defer support claim and CI until the official driver compatibility matrix includes it. | Node `26` is LTS but is absent from the driver's current compatibility table. |
| Authentication mechanisms beyond SCRAM-SHA-256 + TLS | Defer support claims for X.509, AWS IAM, OIDC, LDAP, and Kerberos until individually tested and documented by deployment/edition. | Availability depends on hosting and MongoDB edition; driver support alone is not adapter verification. |

### Unsupported under the owner-approved v1 contract

| Capability | Boundary | Basis |
| --- | --- | --- |
| Transactions on standalone MongoDB | Unsupported by MongoDB itself; users must select non-transactional operation. | MongoDB standalone topology has no multi-document transactions. |
| Retryable writes on standalone MongoDB | Unsupported by MongoDB itself. | Retryable writes require a replica set or sharded cluster. |
| Automatic whole-migration retry/exactly-once guarantee | Unsupported. Any retry of a whole migration requires an explicit future design and idempotency contract. | Driver retries only eligible individual operations; Core may leave partial effects when `up()` fails. |
| Concurrent migration runners | Unsupported in v1 unless a future Mongo-backed lock provider is added and tested. | No locking implementation exists; Core makes locking optional. |
| MongoDB Server below `4.4` or Node.js below `22` | Outside the proposed v1 dependency/runtime floor. | Driver `7.9.1+` requires Server `4.4+`; Core requires Node `>=22`. |

### Transaction implementation boundary

The owner approved optional `PER_MIGRATION` transactions for replica sets and standalone fast-fail. The adapter uses Core's transaction provider hook and a private, shared session context so allowlisted collection CRUD calls through `db.database` and history CRUD use the same `ClientSession`. The allowlist deliberately excludes `aggregate`, generic commands, collection/index listing and DDL/deletion, `stats`, `estimatedDocumentCount`, and change streams. MongoDB's transaction operation table allows only specific CRUD, informational, and administration operations; aggregation pipelines can also contain restricted stages. Rather than expose operations the facade cannot safely validate, it rejects them before driver invocation. See [MongoDB operations in transactions](https://www.mongodb.com/docs/manual/core/transactions-operations/). Commit writes both atomically; migration failure aborts both. Transactional scripts cannot run parallel operations on one session or access raw client internals. A migration body is not automatically retried. Transactions on sharded clusters remain outside v1 support; do not infer them from driver or server capabilities.

## Owner decision status

The Server `8.0`/`9.0` targets, Node.js `22/24`, driver `7.10` package baseline, lower CI smoke endpoint `7.9.1`, one-runner limit, standalone/replica-set topology scope, replica-set transaction behavior, and operator-managed backups are owner-confirmed. Sharded support and adapter-managed backup/restore are outside v1.0.0. No unresolved owner decision blocks the documented boundary.

The remaining rows describe implemented configuration, history, and operational behavior verified against the current package and tests. They do not add separate product decisions beyond the approved v1.0.0 support boundary above.

## References

### Official MongoDB and Node.js sources

- [MongoDB Node.js driver compatibility matrix](https://www.mongodb.com/docs/drivers/compatibility/) — driver/server and driver/Node.js versions; blank cells mean incompatible or untested.
- [Node.js driver release notes](https://www.mongodb.com/docs/drivers/node/current/reference/release-notes/) — current driver release list, including 7.10.
- [MongoDB Node.js driver GitHub releases](https://github.com/mongodb/node-mongodb-native/releases) — security fixes that prompted the owner-approved `7.9.1` lower smoke endpoint.
- [Node.js driver upgrade guide](https://www.mongodb.com/docs/drivers/node/current/reference/upgrade/) — server minimum for driver 7.6.
- [MongoDB Server release notes](https://www.mongodb.com/docs/manual/release-notes/) and [MongoDB software lifecycle schedules](https://www.mongodb.com/legal/support-policy/lifecycles) — stable release lines and product-specific lifecycle dates.
- [Node.js release schedule](https://nodejs.org/en/about/previous-releases) — Node.js LTS/EOL status.
- [MongoDB transaction production considerations](https://www.mongodb.com/docs/manual/core/transactions-production-consideration/) and [transaction requirements](https://www.mongodb.com/docs/manual/core/transactions/) — supported topologies and constraints.
- [MongoDB operations in transactions](https://www.mongodb.com/docs/manual/core/transactions-operations/) — allowed CRUD operations and transaction-restricted commands, collection/index listing, and aggregation stages.
- [MongoDB Node.js driver transaction guide](https://www.mongodb.com/docs/drivers/node/current/crud/transactions/) — explicit session association and sequential operation handling.
- [MongoDB retryable writes](https://www.mongodb.com/docs/manual/core/retryable-writes/) — topology, eligible operations, and retry limits.
- [Node.js driver connection pools and closing connections](https://www.mongodb.com/docs/drivers/node/current/connect/connection-options/connection-pools/) — client pools and `MongoClient.close()`.
- [SCRAM authentication](https://www.mongodb.com/docs/drivers/node/current/security/authentication/scram/) and [connection string formats](https://www.mongodb.com/docs/manual/reference/connection-string-formats/) — authentication and credential encoding.

### MSR Core `v1.0.0` sources

- [Core package metadata](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/package.json) — version and Node.js engine.
- [Async CLI initialization guide](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/docs/guides/cli-async-initialization.md) and [adapter development guide](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/docs/guides/cli-adapter-development.md) — adapter initialization shape.
- [Migration record type](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/interface/IMigrationInfo.ts), [history interface](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/interface/dao/ISchemaVersion.ts), and [migration record interface](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/interface/dao/IMigrationScript.ts) — persisted migration data.
- [Migration selector](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/service/MigrationScriptSelector.ts), [migration service](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/service/MigrationService.ts), [migration runner](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/service/MigrationRunner.ts), and [callback transaction provider](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/service/CallbackTransactionProvider.ts) — ordering, duplicate timestamp validation, persistence timing, and transaction behavior reviewed above.
- [Transaction configuration](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/model/TransactionConfig.ts), [locking provider contract](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/interface/service/ILockingProvider.ts), and [backup contract](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/interface/dao/IBackup.ts) — defaults and optional adapter capabilities.
- [Core configuration defaults](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/model/Config.ts) and [backup modes](https://github.com/migration-script-runner/msr-core/blob/v1.0.0/src/model/BackupMode.ts) — default rollback/backup behavior that the adapter must account for.
