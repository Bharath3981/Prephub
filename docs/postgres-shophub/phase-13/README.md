# Phase 13: Security and administration

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 12](../phase-12/README.md). Next: [phase 14](../phase-14/README.md).

**Goal:** protect ShopHub data and operate the database: roles, permissions, row-level security, backups, replication, monitoring.

**Prerequisite:** phase 12 done.

**Status:** plan only. SQL files are written when we start this phase.

**Objects built:** roles (`shop_app`, `shop_readonly`, `shop_migrator`), row-level security policies for sellers, a backup and restore drill.

## The complete topic list for phase 13

### A. Roles and privileges
- P13-1 Roles, `LOGIN`, `SUPERUSER`, `CREATEDB`, `CREATEROLE`; users versus groups; role membership and inheritance
- P13-2 `GRANT` / `REVOKE` on database, schema (`USAGE`, `CREATE`), table (`SELECT INSERT UPDATE DELETE`), column, sequence, function
- P13-3 `ALTER DEFAULT PRIVILEGES`; ownership; the `public` schema defaults and tightening them (Postgres 15)
- P13-4 Least privilege: app user, migration user, read-only reporting user
- P13-5 Inspecting privileges: `\du`, `\dp`, `\ddp`, `information_schema.role_table_grants`

### B. Row-level security
- P13-6 `ENABLE ROW LEVEL SECURITY`, `FORCE`, `CREATE POLICY` (`USING`, `WITH CHECK`, `FOR SELECT / INSERT / UPDATE / DELETE`)
- P13-7 Policies with session settings (`SET app.seller_id`, `current_setting`), `BYPASSRLS`
- P13-8 Column-level security with views and column grants

### C. Connections and authentication
- P13-9 `pg_hba.conf` (host rules), `listen_addresses`, SSL/TLS, `scram-sha-256`
- P13-10 Password handling: hashing in the database versus in the app; secrets
- P13-11 SQL injection and parameterised queries; `SECURITY DEFINER` safety
- P13-12 Connection limits (`max_connections`), per-role limits, pooling with PgBouncer (modes)

### D. Backup and recovery
- P13-13 Logical backups: `pg_dump` (plain, custom, directory formats), `pg_dumpall`, `pg_restore`, schema-only and data-only
- P13-14 Physical backups: `pg_basebackup`, WAL archiving, point-in-time recovery (concepts)
- P13-15 A restore drill: dump `shophub`, restore into `shophub_copy`, compare counts

### E. Replication and availability
- P13-16 Streaming (physical) replication, replicas, lag, failover; logical replication and publications / subscriptions
- P13-17 Read replicas and what they cannot do; synchronous versus asynchronous

### F. Operations
- P13-18 Monitoring views: `pg_stat_activity`, `pg_stat_database`, `pg_stat_user_tables`, `pg_stat_user_indexes`, `pg_stat_replication`, `pg_locks`
- P13-19 Configuration: `postgresql.conf`, `ALTER SYSTEM`, `SHOW`, `SET`, `pg_settings`, reload versus restart
- P13-20 Logging: `log_statement`, `log_min_duration_statement`, `log_lock_waits`
- P13-21 Upgrades (`pg_upgrade`, dump and restore), extensions management, Postgres version differences (15 here)

## Step by step

- **13.1** Create the three roles; grant minimum rights; test each. (P13-1 to P13-5)
- **13.2** Row-level security for sellers. (P13-6 to P13-8)
- **13.3** Authentication and injection demo (unsafe versus parameterised). (P13-9 to P13-12)
- **13.4** `pg_dump` and `pg_restore` drill. (P13-13, P13-15)
- **13.5** Read about WAL, PITR and replication; inspect `pg_stat_replication` (empty on one node). (P13-14, P13-16, P13-17)
- **13.6** Monitoring queries and configuration. (P13-18 to P13-20)

## Interview questions

1. Role versus user versus group in Postgres?
2. How do you give an app user the least privileges?
3. What does row-level security do, and how is `USING` different from `WITH CHECK`?
4. `pg_dump` versus `pg_basebackup`: when each?
5. What is the WAL, and what is point-in-time recovery?
6. Streaming versus logical replication?
7. What is `pg_hba.conf`?
8. Why use a connection pooler?
9. How do you prevent SQL injection?
10. How do you find the slowest running query and kill it?
11. `reload` versus `restart` for a setting?

## Done when
- [ ] Roles, RLS and the restore drill done
- [ ] You ticked P13-1 to P13-21
- [ ] You answered the 11 questions and I reviewed them
