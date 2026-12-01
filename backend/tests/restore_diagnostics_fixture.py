"""Exercise the real restore command and its evidence boundary on socket-only PG17."""

from contextlib import closing
import json
import os
from pathlib import Path
import subprocess
import tempfile

import psycopg2

from scripts.managed_replacement_rehearsal import client_env, restore_archive
from sync_v3.rehearse import isolated_cluster


def run():
    binaries = os.environ['SYNC_V3_TEST_PG_BIN']
    with isolated_cluster(binaries) as (src, _), isolated_cluster(binaries) as (dst, _), tempfile.TemporaryDirectory() as tmp:
        assert src.server_version // 10000 == dst.server_version // 10000 == 17
        archive = Path(tmp) / 'fixture.dump'
        target = dict(host=dst.info.host, port=5432, dbname='postgres', user='postgres')
        with closing(psycopg2.connect(**dict(target, user='rehearsal_owner'))) as admin, admin, admin.cursor() as cur:
            cur.execute('CREATE ROLE postgres LOGIN NOSUPERUSER')
            cur.execute('GRANT CONNECT ON DATABASE postgres TO postgres')
            cur.execute('GRANT USAGE, CREATE ON SCHEMA public TO postgres')
        with src, src.cursor() as cur:
            cur.execute('CREATE TABLE public.evidence_objects(value text)')
            cur.execute("INSERT INTO public.evidence_objects VALUES ('private-row-canary')")
            cur.execute('CREATE INDEX private_index_canary ON public.evidence_objects(value)')
            cur.execute('CREATE ROLE private_grantee_canary')
            cur.execute('GRANT SELECT ON public.evidence_objects TO private_grantee_canary')

        def dump(*args):
            subprocess.run(['pg_dump', '-Fc', '-t', 'public.evidence_objects', *args, '-f', archive],
                           env=client_env(dict(host=src.info.host, port=5432, dbname=src.info.dbname,
                                               user=src.info.user)), check=True)

        with closing(psycopg2.connect(**target)) as dest:
            def execute(statement):
                with dest, dest.cursor() as cur:
                    cur.execute(statement)

            def check_failure(phase, category, kind=None):
                evidence = []
                try:
                    restore_archive(archive, target, dest, lambda stage, **data: evidence.append((stage, data)))
                except subprocess.CalledProcessError:
                    pass
                else:
                    raise AssertionError('Expected the restore to abort')
                stage, result = evidence[-1]
                assert (stage, result['phase'], result['category']) == ('restore_failed', phase, category), evidence
                if kind:
                    assert result['object_type'] == kind and result['toc_id'] > 0, evidence
                    assert result['runner_free_bytes'] > 0 and result['destination_database_bytes'] > 0
                    assert result['cluster_wal_position_bytes'] > 0
                if kind == 'TABLE DATA':
                    assert result['table'] == 'evidence_objects'
                public_output = json.dumps(evidence)
                for private in ('canary', 'CREATE TABLE', 'COPY ', 'postgresql://', tmp, dst.info.host):
                    assert private not in public_output
                print(f'Passed {phase} / {category}', flush=True)

            dump()
            check_failure('privileges', 'missing_role', 'ACL')
            with dest, dest.cursor() as cur:
                cur.execute("SELECT to_regclass('public.evidence_objects') IS NULL")
                assert cur.fetchone() == (True,)  # Single transaction rolled the table back.

            execute('CREATE TABLE public.evidence_objects(value text CHECK (value IS NULL))')
            check_failure('pre_data', 'object_definition', 'TABLE')
            dump('--data-only')
            check_failure('data', 'data_or_constraint', 'TABLE DATA')
            execute('ALTER TABLE public.evidence_objects ENABLE ROW LEVEL SECURITY')
            execute('ALTER TABLE public.evidence_objects FORCE ROW LEVEL SECURITY')
            check_failure('data', 'row_security', 'TABLE DATA')
            execute('DROP TABLE public.evidence_objects')
            execute('CREATE TABLE public.private_index_canary(n integer)')
            dump('--no-acl')
            check_failure('post_data', 'object_definition', 'INDEX')

            archive.write_bytes(b'private-archive-canary')
            check_failure('archive_list', 'archive_list')


if __name__ == '__main__':
    run()
