"""Offline checks for check-codex-reply.py with fictional data."""

import json
from pathlib import Path
import runpy
import tempfile
import unittest

app = runpy.run_path(str(Path(__file__).with_name("check-codex-reply.py")))


class ReplyTests(unittest.TestCase):
    def setUp(self):
        self.data = {"run_label": "new", "status": "reported_done", "summary": "Example"}

    def assess(self, raw):
        return app["assess"](raw, "new")

    def test_states(self):
        for status, expected in (("reported_done", ("matched_report_only", 0)),
                                 ("blocked", ("blocked", 2)),
                                 ("needs_review", ("needs_review", 2)),
                                 ("success", ("unknown_status", 1))):
            with self.subTest(status=status):
                raw = json.dumps(dict(self.data, status=status)).encode()
                self.assertEqual(self.assess(raw), expected)

    def test_contract(self):
        for data in (None, [], {}, {"status": "reported_done"}, dict(self.data, extra=5),
                     dict(self.data, summary=0), dict(self.data, summary="\n \t"),
                     dict(self.data, run_label="old"), dict(self.data, status=False)):
            with self.subTest(data=data):
                self.assertEqual(self.assess(json.dumps(data).encode())[1], 1)

    def test_bad_input(self):
        good = json.dumps(self.data).encode()
        duplicate = b'{"sta\\u0074us":"blocked",' + good[1:]
        fence = b"\x60" * 3
        for raw in (b"", b"\xef\xbf\xbd", b"\xff", b"[]", b"{}", good[:-1],
                    good + b"\n" + good, fence + b"json\n" + good + b"\n" + fence, duplicate,
                    good.replace(b"Example", b"\\ud800"), b"[" * 1500 + b"]" * 1500):
            with self.subTest(size=len(raw)):
                self.assertEqual(self.assess(raw)[1], 1)
        self.assertEqual(self.assess(b"\xef\xbb\xbf" + good)[1], 0)
        self.assertEqual(self.assess(good.ljust(65536))[1], 0)
        self.assertEqual(self.assess(good.ljust(65537)), ("too_large", 1))

    def test_fresh_folders_and_real_files(self):
        check = app["check"]
        with tempfile.TemporaryDirectory() as root:
            a, b = [app["prepare"](Path(root)) for _ in range(2)]
            self.assertNotEqual(a, b)
            self.assertEqual(check(Path(root), 0), ("wrong_folder", 1))
            self.assertEqual(check(a, 0), ("cannot_read_final", 1))
            doc = json.loads((a / "schema.json").read_text(encoding="utf-8"))
            self.assertEqual(set(doc["properties"]), set(doc["required"]))
            self.assertFalse(doc["additionalProperties"])
            label, = doc["properties"]["run_label"]["enum"]
            body = json.dumps(dict(self.data, run_label=label)).encode()
            for path in (a, b):
                (path / "final.json").write_bytes(body)
            self.assertEqual(check(a, 0), ("matched_report_only", 0))
            self.assertEqual(check(a, 9), ("producer_failed", 1))
            self.assertEqual(check(b, 0), ("wrong_run", 1))


if __name__ == "__main__":
    unittest.main()
