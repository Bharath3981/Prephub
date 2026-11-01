# Phase 11: Security, operations and scaling concepts

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Previous: [phase 10](../phase-10/README.md). Next: [phase 12](../phase-12/README.md).

**Goal:** protect ShopHub's data and understand how a production database is run, at the level a full-stack developer needs.

**Why it matters:** SQL injection, least privilege, backups, connection pooling and read replicas come up in interviews and in every production incident.

**Status:** plan only. SQL files (roles and a backup drill) written when we start. Mostly concepts with a few short drills.

## Must-know topics

- P11-1 **SQL injection** and **parameterised queries**: why they work; a demo of an unsafe vs safe query
- P11-2 **Roles and `GRANT` / `REVOKE`:** least privilege; separate app, migration and read-only users
- P11-3 Passwords: hash with bcrypt or argon2, salted; never log or store plain passwords
- P11-4 **Backup and restore:** `pg_dump`, `pg_restore`; a restore drill into a copy database
- P11-5 **Connection pooling:** why each connection is costly; app-side pool vs PgBouncer; pool sizing basics
- P11-6 **Replication and read replicas** (concept): primary and replica, replication lag, what replicas cannot do
- P11-7 **`VACUUM` and bloat** (concept): why updates leave dead rows; autovacuum
- P11-8 **Partitioning** (concept): what it is, why (huge tables, dropping old data), the main kinds
- P11-9 Basic monitoring: `pg_stat_activity`, slow query log, table and database size (`pg_size_pretty`)
- P11-10 Safe schema changes in production (recap from phase 7)

## Know it exists (skip for now)

Row-level security, `pg_hba.conf` and SSL settings, WAL and point-in-time recovery details, logical replication, foreign data wrappers, `ALTER SYSTEM` and tuning settings, upgrades with `pg_upgrade`.

## Steps

- **11.1** Injection demo: unsafe vs parameterised. (P11-1)
- **11.2** Create three roles and test what each can do. (P11-2)
- **11.3** `pg_dump` and `pg_restore` drill. (P11-4)
- **11.4** Bloat demo: update many rows, measure size, vacuum. (P11-7)
- **11.5** Read about pooling, replication, partitioning; draw each. (P11-5, P11-6, P11-8)
- **11.6** Monitoring queries. (P11-9)

## Top interview questions

1. How do you prevent SQL injection?
2. How do you give an app user the least privileges?
3. `pg_dump` vs a physical backup: when each?
4. Why use a connection pool, and what goes wrong without one?
5. What is a read replica, and what is replication lag?
6. What is bloat, and what does `VACUUM` do?
7. What is partitioning and when would you use it?
8. How do you find the slowest running query and stop it?

## Done when
- [ ] Roles, injection demo and restore drill done
- [ ] You can explain P11-1 to P11-10
- [ ] You answered the 8 questions and I reviewed them
