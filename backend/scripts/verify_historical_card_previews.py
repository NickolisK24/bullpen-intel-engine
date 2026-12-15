"""Check every static citation against the original Git blobs without modifying files."""
import argparse
import hashlib
import re
import subprocess
from collections import Counter
from pathlib import Path

NOTICE = re.compile(rb'      <aside data-historical-publication-notice><strong>(.*?)</strong></aside>\n')


def verify(repository, original_revision):
    listing = subprocess.check_output(['git', 'ls-tree', '-r', '-z', original_revision,
                                       '--', 'frontend/public/share'], cwd=repository)
    counts = Counter()
    for record in listing.split(b'\0'):
        if not record:
            continue
        info, name = record.split(b'\t', 1)
        if not name.endswith(b'/index.html'):
            continue
        expected = info.split()[2].decode()
        page = (repository / name.decode()).read_bytes()
        matches = list(NOTICE.finditer(page))
        legacy = b'name="baseballos:artifact-type" content="team_state"' in page
        if len(matches) != int(legacy):
            raise ValueError(f'Unexpected notice count: {name!r}')
        if legacy:
            prefix = matches[0][1] + b' Original edition: '
            if page.count(prefix) != 3:
                raise ValueError(f'Unqualified link preview: {name!r}')
            page = NOTICE.sub(b'', page).replace(prefix, b'')
            counts['qualified'] += 1
        blob = b'blob ' + str(len(page)).encode() + b'\0' + page
        if hashlib.sha1(blob).hexdigest() != expected:
            raise ValueError(f'Original changed: {name!r}')
        counts['originals_matched'] += 1
    return dict(counts)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('original_revision')
    root = Path(__file__).resolve().parents[2]
    print(verify(root, parser.parse_args().original_revision))
