import io
import os
from pathlib import Path
import socket
import ssl
import struct
import unittest
from unittest.mock import MagicMock, call, patch

import yaml


WORKFLOW = Path(__file__).resolve().parents[2] / ".github/workflows/sync-v3-rehearsal.yml"
SOURCE = "aws-1-us-east-2.pooler.supabase.com"
DEST = "aws-0-us-east-2.pooler.supabase.com"
REF = "ulrloazmpxzbxbzvqhzc"


class PreflightTest(unittest.TestCase):
    def setUp(self):
        step = yaml.safe_load(WORKFLOW.read_text())["jobs"]["probe"]["steps"][0]
        self.script = step["run"].split("python3 - <<'PY'\n", 1)[1].split("\nPY\n", 1)[0]
        self.enterContext(patch.dict(os.environ, {
            "PHASE": "preflight", "TARGET_HOST": f"db.{REF}.supabase.co",
            "ROOT_CA": step["env"]["ROOT_CA"],
        }))
        self.resolve = self.enterContext(patch("socket.getaddrinfo", return_value=[
            (socket.AF_INET, socket.SOCK_STREAM, 6, "", ("192.0.2.1", 5432))
        ]))
        conn = self.enterContext(patch("socket.create_connection"))
        conn.return_value.__enter__.return_value.recv.return_value = b"S"
        self.context = ssl.create_default_context()
        self.enterContext(patch("ssl.create_default_context", return_value=self.context))
        self.wrap = self.enterContext(patch.object(self.context, "wrap_socket"))
        self.tls = self.wrap.return_value.__enter__.return_value

    def run_probe(self):
        exec(self.script, {})

    def test_assigned_route_and_project_qualified_startup(self):
        self.tls.makefile.return_value = io.BytesIO(b"R" + struct.pack("!II", 12, 5) + b"salt")
        self.run_probe()
        self.assertEqual(self.resolve.call_args_list, [
            call(host, 5432, socket.AF_INET, socket.SOCK_STREAM) for host in (SOURCE, DEST)
        ])
        self.assertEqual([c.kwargs["server_hostname"] for c in self.wrap.call_args_list], [SOURCE, DEST])
        self.assertTrue(self.context.check_hostname)
        self.assertEqual(self.context.verify_mode, ssl.CERT_REQUIRED)
        payload = struct.pack("!I", 196608) + f"user\0postgres.{REF}\0database\0postgres\0\0".encode()
        self.tls.sendall.assert_called_once_with(struct.pack("!I", len(payload) + 4) + payload)

    def test_missing_or_wrong_destination_fails_closed(self):
        for target in ("", "db.jbhzvzlqrledmlqrlzim.supabase.co", DEST):
            with self.subTest(target=target), patch.dict(os.environ, TARGET_HOST=target):
                with self.assertRaisesRegex(SystemExit, "independent destination"):
                    self.run_probe()
        self.tls.sendall.assert_not_called()

    def test_pooler_rejection_fails_preflight(self):
        self.tls.makefile.return_value = io.BytesIO(b"E")
        with self.assertRaisesRegex(SystemExit, "rejected"):
            self.run_probe()

    def test_destination_certificate_error_fails_preflight(self):
        self.wrap.side_effect = [MagicMock(), ssl.SSLCertVerificationError()]
        with self.assertRaises(ssl.SSLCertVerificationError):
            self.run_probe()
