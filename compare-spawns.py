"""Offline comparison of two single-turn Codex JSONL captures. Python 3.10+.

This is a count of the records described in SPAWN-CHECK.md. It cannot prove
who ran, whether a child finished or whether an artifact exists.
"""
import json
from pathlib import Path
import stat
import sys

MAX_BYTES = 16 * 1024 * 1024
MAX_LINE = 1024 * 1024
MAX_ROWS = 50_000


class Invalid(ValueError):
    """Fixed diagnostic only. Never include a path, ID, log line or prompt."""


def need(condition, reason):
    if not condition:
        raise Invalid(reason)


def identifier(value):
    need(isinstance(value, str) and 0 < len(value) <= 256
         and value.isascii() and value.isprintable() and not any(c.isspace() for c in value),
         "invalid_identifier")
    return value


def unique(pairs):
    result = {}
    for key, value in pairs:
        need(key not in result, "duplicate_key")
        result[key] = value
    return result


def nonstandard(_):
    raise Invalid("nonstandard_number")


def parse(line):
    return json.loads(line, object_pairs_hook=unique, parse_constant=nonstandard)


def rows(path):
    need(not path.is_symlink() and stat.S_ISREG(path.stat().st_mode), "regular_file_required")
    size = count = 0
    with path.open("rb") as source:
        while True:
            raw = source.readline(MAX_LINE + 1)
            if not raw:
                break
            size += len(raw)
            count += 1
            need(size <= MAX_BYTES and len(raw) <= MAX_LINE and count <= MAX_ROWS, "input_limit")
            row = parse(raw.decode("utf-8-sig" if count == 1 else "utf-8"))
            need(isinstance(row, dict), "row_not_object")
            yield row


def kind(obj, reason):
    need(isinstance(obj, dict) and isinstance(obj.get("type"), str) and obj["type"], reason)
    return obj["type"]


def stream_summary(events):
    thread = turn = None
    explicit_start_id = False
    opened = finished = False
    started, completed, ids = set(), set(), set()
    seen = set()
    unknown = waits_empty = waits = item_errors = 0
    for event in events:
        k = kind(event, "stream_format")
        need(not finished and k not in ("session_meta", "response_item", "event_msg",
                                        "turn_context", "turn.failed", "error"), "stream_scope")
        if k == "thread.started":
            need(thread is None, "multiple_threads")
            thread = identifier(event.get("thread_id"))
            continue
        need(thread is not None, "missing_stream_header")
        if "thread_id" in event:
            need(identifier(event["thread_id"]) == thread, "mixed_threads")
        if "turn_id" in event:
            value = identifier(event["turn_id"])
            need(turn is None or value == turn, "mixed_turns")
            turn = value
            explicit_start_id |= k == "turn.started"
        if k == "item.completed" and kind(event.get("item"), "invalid_item") == "error":
            item_errors += 1
            continue
        if k == "turn.started":
            need(not opened, "multiple_turns")
            opened = True
        need(opened, "missing_turn_start")
        if k == "turn.completed":
            finished = True
            continue
        if k not in ("item.started", "item.updated", "item.completed"):
            continue
        item = event.get("item")
        if kind(item, "invalid_item") != "collab_tool_call":
            continue
        if item.get("tool") not in ("spawn_agent", "wait"):
            continue
        if "sender_thread_id" in item:
            need(identifier(item["sender_thread_id"]) == thread, "mixed_senders")
        if k == "item.started" and item["tool"] == "spawn_agent":
            token = identifier(item.get("id"))
            need(token not in started and token not in seen, "duplicate_start")
            started.add(token)
        if k != "item.completed":
            continue
        token = identifier(item.get("id"))
        need(token not in seen, "duplicate_completion")
        seen.add(token)
        receivers = item.get("receiver_thread_ids")
        if receivers is not None:
            need(isinstance(receivers, list), "invalid_receivers")
            for value in receivers:
                identifier(value)
        if item["tool"] == "wait":
            waits += 1
            waits_empty += receivers == []
            continue
        completed.add(token)
        need(item.get("status") == "completed", "spawn_status")
        if receivers is None or len(receivers) != 1:
            unknown += 1
        else:
            need(receivers[0] != thread and receivers[0] not in ids, "ambiguous_receiver")
            ids.add(receivers[0])
    need(finished and thread is not None, "incomplete_stream")
    need(started == completed, "unpaired_spawn")
    return thread, turn, explicit_start_id, ids, unknown, waits, waits_empty, item_errors


def output_id(output):
    # Some versions return a task name only. Never infer an ID from free text.
    if isinstance(output, str):
        try:
            output = parse(output)
        except json.JSONDecodeError:
            return None
    if isinstance(output, dict) and (output.get("error") or output.get("success") is False):
        return None
    if isinstance(output, dict) and "agent_id" in output:
        return identifier(output["agent_id"])
    return None


def session_summary(events):
    thread = turn = None
    finished = False
    calls, answered, ids = set(), set(), set()
    requests, outputs = set(), set()
    for event in events:
        k = kind(event, "session_format")
        need(k in ("session_meta", "event_msg", "response_item", "turn_context",
                   "world_state", "token_usage_record"),
             "session_format")
        data = event.get("payload")
        need(isinstance(data, dict), "session_payload")
        if k == "session_meta":
            need(thread is None, "multiple_sessions")
            thread = identifier(data.get("id"))
            continue
        need(thread is not None, "missing_session_header")
        if k == "event_msg":
            t = kind(data, "session_event")
            need(t not in ("turn_aborted", "task_aborted", "turn_failed"), "aborted_session")
            if t == "task_started":
                need(turn is None, "multiple_turns")
                turn = identifier(data.get("turn_id"))
            elif t == "task_complete":
                need(not finished and turn is not None and turn == identifier(data.get("turn_id")),
                     "bad_session_finish")
                finished = True
        if turn is not None and "turn_id" in data:
            need(identifier(data["turn_id"]) == turn, "mixed_turns")
        if k != "response_item":
            continue
        t = kind(data, "response_type")
        if t == "function_call":
            token = identifier(data.get("call_id"))
            need(token not in requests and token not in outputs, "duplicate_or_late_call")
            requests.add(token)
            if data.get("name") == "spawn_agent":
                need(turn and not finished, "spawn_outside_turn")
                calls.add(token)
        if t == "function_call_output":
            token = identifier(data.get("call_id"))
            need(token in requests and token not in outputs, "unmatched_reply")
            outputs.add(token)
            if token not in calls:
                continue
            need(not finished, "late_reply")
            answered.add(token)
            value = output_id(data.get("output"))
            if value is not None:
                need(value != thread and value not in ids, "ambiguous_receiver")
                ids.add(value)
    need(finished, "incomplete_session")
    return thread, turn, ids, len(calls) - len(ids), len(calls) - len(answered)


def compare(stream, session):
    parent, turn, explicit, left, missing_left, waits, empty, errors = stream_summary(stream)
    other, saved_turn, right, missing_right, no_output = session_summary(session)
    need(parent == other, "different_threads")
    need(turn is None or turn == saved_turn, "different_turns")
    a, b = len(left) + missing_left, len(right) + missing_right
    if a == b == 0:
        state = "no_spawn_observed"
    elif a == 0 or b == 0:
        state = "session_only" if a == 0 else "stream_only"
    elif a != b:
        state = "counts_differ"
    elif missing_left or missing_right:
        state = "counts_only"
    else:
        state = "same_ids" if left == right else "ids_differ"
    return {"result": state, "scope": "thread_and_turn" if explicit else "thread_only",
            "stream_error_items": errors, "stream_completed_spawns": a, "session_spawn_calls": b,
            "stream_waits": waits, "waits_with_empty_receivers": empty,
            "stream_unresolved": missing_left, "session_unresolved": missing_right,
            "session_calls_without_reply": no_output, "shared_child_ids": len(left & right)}


def sample(stream_child=None, session_child=None):
    """Minimal fictional event shapes, never a request to Codex."""
    stream = [{"type": "thread.started", "thread_id": "parent"}, {"type": "turn.started"}]
    session = [{"type": "session_meta", "payload": {"id": "parent"}},
               {"type": "event_msg", "payload": {"type": "task_started", "turn_id": "one"}}]
    if stream_child:
        item = {"type": "collab_tool_call", "tool": "spawn_agent", "id": "i1",
                "sender_thread_id": "parent", "receiver_thread_ids": [stream_child]}
        for when, status in (("started", "in_progress"), ("completed", "completed")):
            stream.append({"type": "item." + when, "item": dict(item, status=status)})
    stream.append({"type": "item.completed", "item": {"id": "i2", "type": "collab_tool_call",
                   "tool": "wait", "receiver_thread_ids": [], "status": "completed"}})
    if session_child:
        session.extend([
            {"type": "response_item", "payload": {"type": "function_call",
             "name": "spawn_agent", "call_id": "request"}},
            {"type": "response_item", "payload": {"type": "function_call_output",
             "call_id": "request", "output": json.dumps({"agent_id": session_child})}},
        ])
    stream.append({"type": "turn.completed"})
    session.append({"type": "event_msg", "payload": {"type": "task_complete", "turn_id": "one"}})
    return stream, session


def main(args):
    try:
        if args == ["--demo"]:
            for a, b in [(None, "A"), ("A", "A"), ("A", "B"), (None, None)]:
                print(json.dumps(compare(*sample(a, b))))
            return 0
        if len(args) != 2 or any(arg.startswith("-") for arg in args):
            print("Usage: python compare-spawns.py --demo | STREAM.jsonl SESSION.jsonl")
            return 1
        summary = compare(rows(Path(args[0])), rows(Path(args[1])))
        print(json.dumps(summary))
        return 0 if (summary["result"] == "same_ids" and summary["scope"] == "thread_and_turn"
                     and summary["stream_error_items"] == 0) else 2
    except Invalid as exc:
        reason = str(exc)
    except (OSError, ValueError, RecursionError, TypeError, OverflowError):
        reason = "unreadable_or_invalid_input"
    print(json.dumps({"result": "not_compared", "reason": reason}))
    return 1


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
