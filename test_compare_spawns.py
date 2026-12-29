"""Fictional, offline regression tests. No Codex installation required."""
from contextlib import redirect_stdout
import io
import json
from pathlib import Path
import runpy
import tempfile
import unittest

mod = runpy.run_path(str(Path(__file__).with_name("compare-spawns.py")))
sample, compare, main = (mod[k] for k in ("sample", "compare", "main"))


class TestSpawns(unittest.TestCase):
    def invoke(self, left, right, expected):
        with tempfile.TemporaryDirectory() as tmp:
            args = []
            for name, content in (("private-left", left), ("private-right", right)):
                f = Path(tmp) / name
                if isinstance(content, bytes):
                    f.write_bytes(content)
                else:
                    f.write_text("".join(json.dumps(x) + "\n" for x in content),
                                 encoding="utf-8-sig")
                args.append(str(f))
            buf = io.StringIO()
            with redirect_stdout(buf):
                code = main(args)
            self.assertEqual(code, expected, buf.getvalue())
            self.assertNotIn("private-", buf.getvalue())
            return json.loads(buf.getvalue())

    def test_examples(self):
        for a, b, state in ((None, None, "no_spawn_observed"),
                            ("A", None, "stream_only"), (None, "A", "session_only"),
                            ("A", "A", "same_ids"), ("A", "B", "ids_differ")):
            with self.subTest(state=state):
                summary = self.invoke(*sample(a, b), 2)
                self.assertEqual(summary["result"], state)
                self.assertEqual(summary["scope"], "thread_only")
                self.assertEqual(summary["waits_with_empty_receivers"], 1)
                self.assertEqual(summary["stream_completed_spawns"], int(bool(a)))

    def test_turn_identity_and_privacy(self):
        a, b = sample("private-child", "private-child")
        a[1]["turn_id"] = "one"
        a[2]["item"]["prompt"] = "private-prompt"
        b[2]["payload"]["arguments"] = "private-arguments"
        self.assertEqual(self.invoke(a, b, 0)["scope"], "thread_and_turn")
        a[1]["turn_id"] = "private-other"
        self.assertEqual(self.invoke(a, b, 1)["reason"], "different_turns")
        b[0]["payload"]["id"] = "private-else"
        self.assertEqual(self.invoke(a, b, 1)["reason"], "different_threads")

    def test_named_tasks_and_wait_are_not_inferred_ids(self):
        a, b = sample("A", "A")
        a[-2]["item"]["receiver_thread_ids"] = ["A"]
        for output in ({"task_name": "A"}, "plain A", {}, None):
            b[3]["payload"]["output"] = output
            report = self.invoke(a, b, 2)
            self.assertEqual(report["result"], "counts_only")
            self.assertEqual(report["shared_child_ids"], 0)
            self.assertEqual(report["waits_with_empty_receivers"], 0)
        del b[3]
        self.assertEqual(self.invoke(a, b, 2)["session_calls_without_reply"], 1)

    def test_only_completed_pairs_and_unambiguous_counts(self):
        a, b = sample("A", "A")
        for broken in (a[:2] + a[3:], a[:3] + a[4:], a[:3] + a[2:],
                       a[:4] + a[3:], a[:-1], a + a, a[1:], a[:1] + a[2:]):
            self.assertEqual(self.invoke(broken, b, 1)["result"], "not_compared")
        for broken in (b[:-1], b[1:], b + b, b[:2] + b[3:],
                       b[:3] + b[2:], b[:4] + b[3:]):
            self.assertEqual(self.invoke(a, broken, 1)["result"], "not_compared")
        a[3]["item"]["status"] = "failed"
        self.assertEqual(self.invoke(a, b, 1)["reason"], "spawn_status")

    def test_two_calls_distinct_and_other_tools_ignored(self):
        a, b = sample("A", "A")
        extra = sample(None, "B")[1][2:4]
        for x in extra:
            x["payload"]["call_id"] = "second"
        b[3:3] = extra
        self.assertEqual(compare(a, b)["result"], "counts_differ")
        extra[0]["payload"]["name"] = "other"
        self.assertEqual(compare(a, b)["result"], "same_ids")

    def test_versioned_envelopes_and_diagnostic(self):
        a, b = sample("A", "A")
        a[1]["turn_id"] = "one"
        a.insert(1, {"type": "item.completed", "item": {"type": "error",
                  "message": "private-warning"}})
        b[2:2] = [{"type": "world_state", "payload": {}},
                  {"type": "token_usage_record", "payload": {"turn_id": "one"}}]
        self.assertEqual(self.invoke(a, b, 2)["stream_error_items"], 1)
        b[3]["payload"]["turn_id"] = "another"
        self.assertEqual(self.invoke(a, b, 1)["reason"], "mixed_turns")

    def test_reject_unsafe_or_malformed_input_without_echo(self):
        a, b = sample("A", "A")
        for malformed in (b"", b"\xff", b"[]", b"null", b"\n", b'{"a":NaN}',
                          b'{"private-key":1,"private-key":2}', b"x" * (1024 * 1024 + 1)):
            self.assertEqual(self.invoke(malformed, b, 1)["result"], "not_compared")
        self.assertEqual(self.invoke(b, a, 1)["result"], "not_compared")
        for value in (["A", "B"], [], None):
            a[3]["item"]["receiver_thread_ids"] = value
            self.assertEqual(self.invoke(a, b, 2)["result"], "counts_only")

    def test_conflicts_cannot_promote_a_capture_to_success(self):
        a, b = sample("A", "A")
        a[-1]["turn_id"] = "elsewhere"
        self.assertEqual(self.invoke(a, b, 1)["reason"], "different_turns")
        a[-1]["turn_id"] = "one"
        self.assertEqual(self.invoke(a, b, 2)["scope"], "thread_only")
        a[1]["turn_id"] = "one"
        b[3]["payload"]["output"] = {"error": "private-problem", "agent_id": "A"}
        self.assertEqual(self.invoke(a, b, 2)["result"], "counts_only")
        b.insert(2, {"type": "compacted", "payload": {}})
        self.assertEqual(self.invoke(a, b, 1)["reason"], "session_format")

    def test_does_not_read_paths_named_in_captures(self):
        a, b = sample("A", "A")
        b[2]["payload"]["arguments"] = '{"path":"private-never-open-this"}'
        a[2]["item"]["prompt"] = "private-never-show-this"
        self.assertEqual(self.invoke(a, b, 2)["result"], "same_ids")


if __name__ == "__main__":
    unittest.main()
