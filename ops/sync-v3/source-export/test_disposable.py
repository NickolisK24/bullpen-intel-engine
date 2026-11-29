"""Requires PostgreSQL 17 binaries on PATH. Uses private disposable socket and data dirs."""
import csv
import os
from pathlib import Path
import secrets
import shutil
import subprocess
import tempfile

PACKAGE = Path(__file__).resolve().parent
ROLE = "baseballos_v3_export"


def test(root):
    env = {k: v for k, v in os.environ.items() if not k.startswith("PG")}
    env.update(PGHOST=str(root), PGPORT="5441", PGDATABASE="postgres", PGUSER="postgres")
    source = root / "package"
    shutil.copytree(PACKAGE, source)

    def run(*cmd, data=None, user="postgres", error=None):
        p = subprocess.run(cmd, cwd=source, env=dict(env, PGUSER=user), input=data,
                           text=True, capture_output=True, start_new_session=True)
        if error:
            assert p.returncode and error in p.stderr, p.stderr
        elif p.returncode:
            raise RuntimeError(p.stderr)
        return p.stdout.strip()

    def sql(query, **kw):
        return run("psql", "-XAtq", "-v", "ON_ERROR_STOP=1", "-c", query, **kw)

    def script(name, **kw):
        return run("psql", "-Xq", "-f", name, **kw)

    assert " 17." in run("pg_dump", "--version")
    run("initdb", "-U", "fixture_bootstrap", "-D", str(root/"db"), "--no-locale")
    run("pg_ctl", "-D", str(root/"db"), "-l", str(root/"log"), "-o",
        f"-c listen_addresses='' -k {root} -p 5441", "-w", "start")
    try:
        sql("CREATE ROLE postgres LOGIN NOSUPERUSER CREATEROLE", user="fixture_bootstrap")
        sql("ALTER DATABASE postgres OWNER TO postgres", user="fixture_bootstrap")
        sql("GRANT pg_signal_backend TO postgres", user="fixture_bootstrap")
        sysid = sql("SELECT system_identifier FROM pg_control_system()")
        script("prepare.sql", error="Unexpected database or cluster")
        pin = source / "identity.sql"
        pin.write_text(pin.read_text().replace("7632885393857617092", sysid))
        rows = list(csv.reader((source/"inventory.tsv").open(), delimiter="\t"))
        ddl = []
        for kind, name, _, _ in rows:
            if kind == "r":
                ddl.extend([f'CREATE TABLE public."{name}" (version_num text PRIMARY KEY)',
                            f'INSERT INTO public."{name}" VALUES (\'e241f709cd36\')',
                            f'ALTER TABLE public."{name}" ENABLE ROW LEVEL SECURITY'])
            else:
                ddl.append(f'CREATE SEQUENCE public."{name}"')
        repairs = [(f"{topic}_history_repair", f"{action}_{player}")
                   for topic, player in [("transaction","murphy"), ("roster","burgos")]
                   for action in ["apply","approve"]]
        for schema in sorted({s for s, _ in repairs}):
            ddl.append(f"CREATE SCHEMA {schema}")
        for schema, name in repairs:
            ddl.extend([f"CREATE FUNCTION {schema}.{name}() RETURNS int LANGUAGE sql SECURITY DEFINER AS 'SELECT 1'",
                        f"REVOKE ALL ON FUNCTION {schema}.{name}() FROM PUBLIC"])
        sql(";".join(ddl))
        def session(user):
            return subprocess.Popen(["psql","-XAtq","-v","ON_ERROR_STOP=1"],
                                    env=dict(env, PGUSER=user), cwd=source, text=True,
                                    stdin=subprocess.PIPE, stdout=subprocess.PIPE)
        locker = session("postgres")
        locker.stdin.write("BEGIN; LOCK public.alembic_version; SELECT 1;\n")
        locker.stdin.flush()
        assert locker.stdout.readline().strip() == "1"
        script("prepare.sql", error="lock")
        locker.communicate("ROLLBACK;\n")
        assert sql(f"SELECT to_regrole('{ROLE}') IS NULL") == "t"
        script("prepare.sql")
        assert sql(f"SELECT rolcanlogin FROM pg_roles WHERE rolname='{ROLE}'") == "f"
        exporter_oid = int(sql(f"SELECT '{ROLE}'::regrole::oid"))
        links = f"FROM pg_auth_members WHERE roleid={exporter_oid} OR member={exporter_oid}"
        assert sql("SELECT member::regrole,grantor,admin_option,inherit_option,set_option " + links) == (
            "postgres|10|t|f|f"
        )
        # Run each mutation and the real guard in a transaction. ON_ERROR_STOP
        # disconnects on rejection, so even a revoked admin grant is rolled back.
        sql("CREATE ROLE fixture_unexpected", user="fixture_bootstrap")
        for mutation, reason in [
            (f"GRANT {ROLE} TO fixture_unexpected", "membership"),
            (f"GRANT fixture_unexpected TO {ROLE}", "membership"),
            (f"GRANT {ROLE} TO postgres WITH INHERIT TRUE", "membership"),
            (f"GRANT {ROLE} TO postgres WITH SET TRUE", "membership"),
            (f"REVOKE ADMIN OPTION FOR {ROLE} FROM postgres", "membership"),
            (f"REVOKE {ROLE} FROM postgres", "membership"),
            (f"REVOKE {ROLE} FROM postgres; GRANT {ROLE} TO fixture_unexpected "
             "WITH ADMIN TRUE, INHERIT FALSE, SET FALSE; SET ROLE fixture_unexpected; "
             f"GRANT {ROLE} TO postgres WITH ADMIN TRUE, INHERIT FALSE, SET FALSE; RESET ROLE",
             "membership"),
            (f"GRANT INSERT ON public.alembic_version TO {ROLE}", "privileges"),
            (f"ALTER ROLE {ROLE} BYPASSRLS", "privileges"),
            (f"ALTER ROLE {ROLE} CONNECTION LIMIT -1", "privileges"),
        ]:
            run("psql", "-Xq", "-v", "ON_ERROR_STOP=1", user="fixture_bootstrap",
                data=f"BEGIN; {mutation};\n\\ir privileges.sql\nROLLBACK;\n", error=reason)
        # Force actual SCRAM auth for the dedicated login, including every pg_dump process.
        hba = root/"db"/"pg_hba.conf"
        hba.write_text(f"local all {ROLE} scram-sha-256\n"+hba.read_text())
        run("pg_ctl","-D",str(root/"db"),"reload")
        pwd = secrets.token_urlsafe(32)
        run("psql","-Xq","-v","expires="+sql("SELECT now()+interval '30 minutes'"),
            "-f","activate.sql", data=pwd+"\n"+pwd+"\n")
        env["PGPASSWORD"] = pwd
        script("verify-login.sql",user=ROLE)
        seq = next(r[1] for r in rows if r[0]=="S")
        for stmt in ["DELETE FROM alembic_version", "UPDATE alembic_version SET version_num='x'",
                     "INSERT INTO alembic_version VALUES ('x')", "CREATE TABLE public.forbidden(id int)",
                     f"SELECT nextval('{seq}')", f"SELECT setval('{seq}',2)"] + [
                     f"SELECT {schema}.{name}()" for schema,name in repairs]:
            sql(stmt,user=ROLE,error="permission denied")
        snap = session(ROLE)
        snap.stdin.write("BEGIN ISOLATION LEVEL REPEATABLE READ READ ONLY; SELECT pg_export_snapshot();\n")
        snap.stdin.flush()
        snapshot = snap.stdout.readline().strip()
        assert snapshot
        dump = ["pg_dump","-Fc","--no-password","--lock-wait-timeout=30s","--snapshot",snapshot,
                "--schema","public","--schema","roster_history_repair","--schema","transaction_history_repair",
                "-f",str(root/"sample.dump")]
        run(*dump,user=ROLE,error="row-level security")
        run(*dump,"--enable-row-security",user=ROLE)
        # Restore the diagnostic archive and check every synthetic row and policy.
        sql("CREATE DATABASE restored OWNER postgres", user="fixture_bootstrap")
        run("pg_restore","--exit-on-error","--single-transaction","--no-owner","-d","restored",
            "--clean","--if-exists",str(root/"sample.dump"))
        env["PGDATABASE"]="restored"
        for kind,name,_,_ in rows:
            if kind=="r":
                assert sql(f'SELECT version_num FROM public."{name}"')=="e241f709cd36"
        assert sql("SELECT count(*) FROM pg_policies")=="89"
        env["PGDATABASE"]="postgres"
        sql("DROP DATABASE restored")
        script("remove.sql")
        snap.communicate()
        assert sql(f"SELECT to_regrole('{ROLE}') IS NULL")=="t"
        assert sql("SELECT count(*) " + links) == "0"
        assert sql("SELECT count(*) FROM pg_policies")=="0"
        assert sql(f"SELECT count(*) FROM pg_stat_activity WHERE usename='{ROLE}'")=="0"
        print("PASS setup, contention rollback, SCRAM login, privileges, snapshot, denial checks, cleanup.")
        print("Pinned pg_dump rejected by RLS. Diagnostic RLS-enabled dump restored all 89 synthetic rows.")
    finally:
        run("pg_ctl","-D",str(root/"db"),"-m","immediate","stop")


if __name__ == "__main__":
    with tempfile.TemporaryDirectory(prefix="bos17-") as tmp:
        test(Path(tmp))
