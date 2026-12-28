"""Check one Codex final reply against this example's format. Python 3.10+."""

import argparse
import json
from pathlib import Path
import re
import stat
import tempfile
import uuid

LIMIT = 65536
STATES = ("reported_done", "blocked", "needs_review")


def schema(label):
    return {
        "type": "object",
        "properties": {
            "run_label": {"type": "string", "enum": [label]},
            "status": {"type": "string", "enum": list(STATES)},
            "summary": {"type": "string"},
        },
        "required": ["run_label", "status", "summary"],
        "additionalProperties": False,
    }


def prepare(root):
    label = uuid.uuid4().hex
    folder = root / ("codex-reply-" + label)
    folder.mkdir(mode=0o700)
    with (folder / "schema.json").open("x", encoding="utf-8", newline="\n") as f:
        json.dump(schema(label), f, indent=2)
        f.write("\n")
    return folder


def unique_object(pairs):
    data = dict(pairs)
    if len(data) != len(pairs):
        raise ValueError("duplicate key")
    return data


def reject_constant(_):
    raise ValueError("non-JSON constant")


def assess(raw, label):
    if len(raw) > LIMIT:
        return "too_large", 1
    try:
        data = json.loads(raw.decode("utf-8-sig"), object_pairs_hook=unique_object,
                          parse_constant=reject_constant)
        if type(data) is not dict or set(data) != set(schema(label)["required"]):
            return "wrong_fields", 1
        for field in data.values():
            if type(field) is not str:
                return "wrong_type", 1
            field.encode("utf-8")
    except (ValueError, RecursionError):
        return "invalid_json_or_encoding", 1
    if data["run_label"] != label:
        return "wrong_run", 1
    if data["status"] not in STATES:
        return "unknown_status", 1
    if not data["summary"].strip():
        return "blank_summary", 1
    if data["status"] != "reported_done":
        return data["status"], 2
    return "matched_report_only", 0


def check(folder, producer_exit):
    if producer_exit != 0:
        return "producer_failed", 1
    match = re.fullmatch(r"codex-reply-([0-9a-f]{32})", folder.name)
    if not match or folder.is_symlink():
        return "wrong_folder", 1
    target = folder / "final.json"
    try:
        if not stat.S_ISREG(target.lstat().st_mode):
            return "expected_regular_file", 1
        with target.open("rb") as f:
            return assess(f.read(LIMIT + 1), match.group(1))
    except OSError:
        return "cannot_read_final", 1


def demo():
    for label, status, expected in (
        ("today", "reported_done", ("matched_report_only", 0)),
        ("yesterday", "reported_done", ("wrong_run", 1)),
        ("today", "blocked", ("blocked", 2)),
        ("today", "needs_review", ("needs_review", 2)),
    ):
        raw = json.dumps(dict(run_label=label, status=status, summary="Example only")).encode()
        result = assess(raw, "today")
        print(label, status, "->", *result)
        if result != expected:
            return 1
    return 0


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    modes = parser.add_subparsers(dest="action", required=True)
    modes.add_parser("demo", help="run four fictional examples in memory")
    modes.add_parser("init", help="create a fresh temporary folder and print its path")
    inspect = modes.add_parser("check", help="inspect final.json without printing its contents")
    inspect.add_argument("folder", type=Path)
    inspect.add_argument("producer_exit", type=int, help="actual exit code of codex exec")
    args = parser.parse_args()
    if args.action == "demo":
        return demo()
    if args.action == "init":
        try:
            print(prepare(Path(tempfile.gettempdir())))
            return 0
        except (OSError, UnicodeError):
            return 1
    message, code = check(args.folder, args.producer_exit)
    print(message)
    return code


if __name__ == "__main__":
    raise SystemExit(main())
