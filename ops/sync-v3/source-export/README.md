# BaseballOS temporary production source export

The reconstructed package and corrected runner passed disposable PostgreSQL 17.12 verification. Runner `5bc1126f80cb3ae05711d0df41e9c53179be57c2` adds pg_dump's `--enable-row-security` and checks for unrestricted, role-scoped SELECT policy coverage in the exported snapshot. Its two-cluster fixture uses a NOBYPASSRLS login, compares restored rows and 88 sequence states, exercises publication and 30-club API delivery, and verifies rollback. The earlier runner `1471dd22470755dcd06f9921b4fb996527dee88e` omitted the flag and its fixture used BYPASSRLS. The original ZIP was unavailable for exact comparison. Production execution requires separate Owner approval and confirmed attendance.

## Recorded production metadata

On 2026-11-28 a read-only catalog inspection of project `jbhzvzlqrledmlqrlzim` returned database `postgres`, system identifier `7632885393857617092`, and revision `e241f709cd36`. The dedicated role was absent. The inventory file lists every selected relation by kind, name, RLS flag and forced-RLS flag. The 89 public tables all have RLS enabled. Public has 88 sequences and zero policies. Neither repair schema has tables or sequences. Nine public routines are security invokers. The ten repair routines have postgres-only EXECUTE ACLs, including the four SECURITY DEFINER apply/approve routines. The two repair schemas grant usage only to postgres before setup. The database grants CONNECT and TEMP to PUBLIC. Temporary objects may therefore be created by an ordinary login. The package does not grant permanent DDL or sequence USAGE.

## Trusted operator connection

Use a trusted machine with psql 17, DNS and outbound TCP 5432 to the session pooler. Obtain the approved Supabase CA chain through your trusted project configuration. In an owner-only directory (mode 0700 on Unix), create a service file (0600) with these two sections. Substitute the absolute path to the CA and point `PGSERVICEFILE` at this file.

```ini
[baseballos_source_admin]
host=aws-1-us-east-2.pooler.supabase.com
port=5432
dbname=postgres
user=postgres.jbhzvzlqrledmlqrlzim
sslmode=verify-full
sslrootcert=/absolute/path/to/approved-ca.pem

[baseballos_source_export]
host=aws-1-us-east-2.pooler.supabase.com
port=5432
dbname=postgres
user=baseballos_v3_export.jbhzvzlqrledmlqrlzim
sslmode=verify-full
sslrootcert=/absolute/path/to/approved-ca.pem
```

Use interactive password prompts or a private 0600 libpq passfile (`PGPASSFILE`) with separate exact host, port, database and tenant-qualified username entries. Supply the existing administrator password locally. Add the temporary export password only after authorized activation, and remove its entry at cleanup. Keep credential files outside the checkout. The Owner dashboard login and Management API tokens do not authenticate a database session.

From the committed package directory, once operational access is authorized, open `psql -X 'service=baseballos_source_admin'` and inspect `\conninfo`. Verify database postgres, both session and current role postgres, cluster 7632885393857617092, and CREATEROLE true / SUPERUSER false using the following read-only check. The operator also needs its existing rights to manage the governed tables' policies, grant the listed ACLs and terminate export backends. The fixture exercises termination using pg_signal_backend. This setup calls for no new production role grants.

```sql
SELECT current_database(), session_user, current_user, system_identifier::text,
       rolcreaterole, rolsuper
FROM pg_catalog.pg_control_system(), pg_catalog.pg_roles
WHERE rolname = current_user;
```

## Attended operator procedure after production execution approval

1. Use PostgreSQL 17 psql from this directory on a trusted operator machine. Configure protected libpq service entries named `baseballos_source_admin` and `baseballos_source_export` for the same verified production session-pooler host `aws-1-us-east-2.pooler.supabase.com`, port 5432, database postgres, sslmode verify-full and the approved root certificate. Bind the admin service to the privileged project operator and the export service to `baseballos_v3_export.jbhzvzlqrledmlqrlzim`. Keep passwords in protected credential storage. The SQL uses psql client commands, including client-side copy and interactive password entry.
2. Confirm Owner approval, attendance and cleanup coverage, reviewed revision, destination identity, size and health. Record the absolute work and deletion deadlines from destination creation. Leave production synchronization, API routing, schedules and selector untouched.
3. Run `psql -X 'service=baseballos_source_admin' -f prepare.sql`. Preparation checks database, cluster, revision, exact relation inventory, existing policies and role privileges. Existing role names cause setup to abort. It locks the governed tables NOWAIT and creates a marked NOLOGIN role in one transaction. The brief exclusive locks can block arriving traffic while held. Abort on production pressure. A contention failure rolls the transaction back.
4. The committed changes are one role with a four-connection limit, CONNECT on postgres, USAGE on the three named schemas, SELECT on the inventoried tables and sequences, and one permissive SELECT policy for only this role per table. The package grants no routine execution. The cluster identity function is already executable under the observed ACL. PostgreSQL 17 grants the non-superuser creator (postgres) ADMIN on the new role through its bootstrap grantor (OID 10), with INHERIT and SET both false. The package requires exactly that catalog row and rejects any other membership touching the exporter, any changed option, and new effective write/repair privileges. Setup leaves the role without a password.
5. At activation only, set shell variable WORK_CUTOFF_UTC to the recorded cutoff. Run `psql -X 'service=baseballos_source_admin' -v expires="$WORK_CUTOFF_UTC" -f activate.sql`. Enter a fresh generated password only at the protected prompts. The script sets SCRAM, LOGIN and VALID UNTIL in one transaction and rejects a past deadline or one over seven hours away. Expiry limits new password authentication. Session termination remains necessary at cleanup.
6. Authenticate with the actual dedicated login via `psql -X 'service=baseballos_source_export' -f verify-login.sql`. It checks session and current user, expiry, cluster, role attributes, effective permissions, read policies, and SELECT on the relations. An administrator session using SET ROLE fails the identity check. Configure the approved Owner-operated repository secret privately, using the pinned source pooler format. Never submit connection strings or customer rows as evidence.
7. Before dispatch confirm the workflow on main pins the reviewed corrected runner. Continue the existing budget and absolute-time controls. On failure, completion, spending trigger or work cutoff, stop the runner and proceed directly to cleanup.
8. Run `psql -X 'service=baseballos_source_admin' -f remove.sql`. The first transaction pins the cluster and marked role, disables login, and clears the password. It commits before backend termination. The second transaction checks for remaining sessions, removes the role-scoped policies and grants, then drops the dedicated role. On contention the login remains disabled. Retry cleanup after contention clears. Unexpected dependencies cause a failure for operator investigation. The script leaves existing objects and unrelated policies in place.
9. In a fresh admin session check that `SELECT to_regrole('baseballos_v3_export') IS NULL` returns true, and counts of pg_stat_activity rows for that username and pg_policies rows for that policy name are zero. Confirm public policies match the pre-run inventory. Remove temporary secret-store and GitHub entries, delete the exact rehearsal project by its deadline, verify inventory absence and production health, and record UTC. Escalate any cleanup failure immediately.

## Disposable verification

Run `python test_disposable.py` as a non-root user with PostgreSQL 17 server and client executables on PATH. The script creates its own private socket-only cluster and disposable databases, replaces the production cluster pin only in a temporary test copy, and uses synthetic rows and repair routines. It checks rejection of a wrong cluster and contended lock, transactional setup, actual SCRAM login, denied DML, permanent DDL, nextval/setval and four privileged repair calls. It tests the pinned dump arguments against a held snapshot, checks the expected RLS failure, then tests a diagnostic dump with row security enabled and restores its data. It leaves the snapshot session open for termination by remove.sql. Preparation, activation and removal run as a non-superuser postgres with CREATEROLE. Negative cases alter the creator options, add memberships in both directions, grant a write privilege, enable BYPASSRLS, or remove the connection limit. After removal the fixture checks roles, policies, sessions and membership rows using the exporter's saved OID. This fixture models the observed permission surface, not production data, pooler behavior, full-size performance or API delivery.

All package SQL is operator-run. It is outside migrations and automatic deployment.
