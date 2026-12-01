"""Classify pg_restore errors without persisting or logging tool output."""

import re
import subprocess


# pg_restore --list types. Some objects (notably ACLs and comments) do not
# uniquely identify an archive section, so report their operation instead.
PHASES = {
    'pre_data': ('SCHEMA', 'TYPE', 'DOMAIN', 'FUNCTION', 'PROCEDURE', 'SEQUENCE',
                 'SEQUENCE OWNED BY', 'TABLE', 'DEFAULT', 'VIEW', 'MATERIALIZED VIEW'),
    'data': ('TABLE DATA', 'SEQUENCE SET', 'MATERIALIZED VIEW DATA'),
    'post_data': ('INDEX', 'INDEX ATTACH', 'CONSTRAINT', 'FK CONSTRAINT', 'TRIGGER',
                  'POLICY', 'ROW SECURITY', 'RULE'),
    'privileges': ('ACL', 'DEFAULT ACL'),
    'metadata': ('COMMENT', 'SECURITY LABEL'),
}
KINDS = {kind: phase for phase, kinds in PHASES.items() for kind in kinds}
ENTRY = re.compile(r'^(\d{1,9}); \d+ \d+ (' +
                   '|'.join(sorted(KINDS, key=len, reverse=True)) + r') ')
LARGE_TABLES = {'evidence_citations', 'evidence_objects', 'derived_cohort_snapshots', 'dashboard_snapshots'}


def toc_entries(listing):
    entries = {}
    for line in listing.splitlines():
        match = ENTRY.match(line)
        if match:
            number, kind = match.groups()
            info = dict(toc_id=int(number), object_type=kind, phase=KINDS[kind])
            fields = line[match.end():].split()
            if (kind == 'TABLE DATA' and len(fields) >= 2 and fields[0] == 'public'
                    and fields[1] in LARGE_TABLES):
                info['table'] = fields[1]
            entries[int(number)] = info
    return entries


def failure_category(error):
    # Only examine the first primary error line, never SQL, DETAIL, or COPY context.
    if b': ERROR:  ' in error:
        error = error.split(b': ERROR:  ', 1)[1]
    if error.startswith((b'permission denied', b'must be owner', b'must be member',
                         b'must have ', b'must be able to SET ROLE')):
        return 'permission'
    if error.startswith((b'query would be affected by row-level security', b'COPY FROM not supported with row-level security',
                         b'new row violates row-level security')):
        return 'row_security'
    if error.startswith((b'could not read from input file', b'could not uncompress data',
                         b'could not read data block', b'could not find block ID')):
        return 'archive_read'
    if error.startswith(b'role "') and b'" does not exist' in error:
        return 'missing_role'
    if error.startswith((b'canceling statement due to statement timeout', b'canceling statement due to lock timeout')):
        return 'timeout'
    if error.startswith((b'could not extend file', b'could not write', b'could not resize')) and b'No space left on device' in error:
        return 'disk_full'
    if error.startswith((b'out of memory', b'out of shared memory', b'temporary file size exceeds')):
        return 'resource_limit'
    if error.startswith((b'duplicate key value violates', b'could not create unique index', b'insert or update on table',
                         b'invalid input syntax', b'new row for relation', b'null value in column')):
        return 'data_or_constraint'
    if error.startswith((b'relation "', b'schema "', b'function "', b'type "', b'extension "')):
        return 'object_definition'
    if any(marker in error for marker in (b'server closed the connection unexpectedly', b'connection to server was lost',
                                          b'connection to server at ', b'SSL connection has been closed unexpectedly')):
        return 'connection'
    return 'unclassified'


def run_restore(command, env, entries, metrics, report):
    info = dict(phase='execute', category='unclassified')
    with subprocess.Popen(command, env=env, stdout=subprocess.DEVNULL, stderr=subprocess.PIPE) as child:
        try:
            # Bound memory even for multi-MB COPY values or generated SQL lines.
            # Discard continuation chunks and everything after the primary error.
            continuation = False
            found_error = False
            while chunk := child.stderr.readline(4096):
                first = not continuation
                continuation = not chunk.endswith(b'\n')
                if not first or found_error:
                    continue
                if chunk == b'pg_restore: while INITIALIZING:\n':
                    info['phase'] = 'initialize'
                elif chunk == b'pg_restore: while FINALIZING:\n':
                    info['phase'] = 'finalize'
                entry = re.match(rb'^pg_restore: from TOC entry (\d{1,9}); ', chunk)
                if entry:
                    number = int(entry[1])
                    info.update(entries.get(number, {'phase': 'execute', 'toc_id': number}))
                if chunk.startswith(b'pg_restore: error: '):
                    info['category'] = failure_category(chunk[len(b'pg_restore: error: '):])
                    found_error = True
            code = child.wait()
        except BaseException:
            child.kill()
            raise
    if code:
        if code < 0:
            info['category'] = 'client_signal'
        report('restore_failed', returncode=code, **info, **metrics())
        raise subprocess.CalledProcessError(code, 'pg_restore')
