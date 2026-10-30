# Phase 0: Setup and `psql`

Part of the [master plan](../POSTGRESQL-MASTER-PLAN.md). Next: [phase 1](../phase-1/README.md).

**Goal:** a working Postgres session, the `shophub` database, DBeaver connected, and the habit of reading errors.

**Prerequisite:** Docker running the container `tbn-postgres-1` (Postgres 15, port 5432).

**Status:** steps given in chat. No SQL files needed (everything is typed in `psql`).

## The complete topic list for phase 0

- P0-1 Hierarchy: server, database, schema, table, row, column
- P0-2 The container: `docker ps`, name, image, port mapping `5432`, data in a volume
- P0-3 Connecting: `docker exec -it ... psql -U postgres -d name`, flags `-i -t -c -d -U -f`
- P0-4 The prompt: `postgres=#` (superuser) versus `=>` (normal user), current database in the prompt
- P0-5 `psql` meta-commands versus SQL: backslash, no semicolon
- P0-6 Meta-commands: `\? \l \c \conninfo \du \dn \dt \d \dx \x \timing \i \copy \q \set`
- P0-7 First SQL: `SELECT version()`, `SELECT current_user, current_database(), now()`, `SELECT 1 + 1`
- P0-8 `CREATE DATABASE` and `createdb`, `DROP DATABASE`
- P0-9 Three ways to run SQL: interactive, `-c`, a file piped with `<`; why `-f` needs a path inside the container
- P0-10 `-v ON_ERROR_STOP=1` for scripts
- P0-11 DBeaver: connection settings, SQL editor, choosing the active database, running a statement versus a script
- P0-12 Roles in one line (`postgres` superuser, login versus password over TCP)
- P0-13 Errors: type, message, `LINE`, caret, `SQLSTATE` (`\set VERBOSITY verbose`): `42601`, `42P01`, `22012`

## Step by step

- **0.1** Check the container: `docker ps`. (P0-2)
- **0.2** Open `psql`: `docker exec -it tbn-postgres-1 psql -U postgres`. (P0-3, P0-4)
- **0.3** Tour: `\conninfo \l \du \dn \?`, then `SELECT version();`, `SELECT current_user, current_database(), now();`, `\timing`, `\x`. (P0-5 to P0-7)
- **0.4** Create the database: `CREATE DATABASE shophub;` then `\c shophub`, `\conninfo`, `\q`. (P0-8)
- **0.5** Run SQL three ways: interactive, `-c "SELECT 1+1"`, and a file piped with `< /tmp/hello.sql`; add `-v ON_ERROR_STOP=1`. (P0-9, P0-10)
- **0.6** Connect DBeaver to `shophub` and run `SELECT current_database();`. (P0-11, P0-12)
- **0.7** Make three errors on purpose (`SELEC 1;`, `SELECT * FROM nothere;`, `SELECT 1/0;`), then switch on verbose errors and note the codes. (P0-13)

## Interview questions

1. Server versus database versus schema?
2. Why do `\l` and `\dn` need no semicolon but `SELECT 1;` does?
3. What do `-i` and `-t` do in `docker exec -it`, and when do you leave out `-t`?
4. Why does `docker exec ... psql -f file.sql` fail for a file on your Mac, and what do you do instead?
5. What does `\c shophub` really do?
6. What does `ON_ERROR_STOP` change when running a file?
7. What does the caret in an error message point at?
8. Which `SQLSTATE` is a missing table, and why does an application care about error codes?
9. Why does connecting over `localhost:5432` need a password but `docker exec` may not?
10. What does the `#` versus `>` in the prompt mean?

## Done when
- [ ] `shophub` exists and `\conninfo` shows it
- [ ] You can run SQL three ways and from DBeaver
- [ ] You triggered and read the three errors with their codes
- [ ] You answered the 10 questions
