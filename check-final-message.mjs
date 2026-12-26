// Check one local text file after codex exec -o. Node.js 20+.
// CheDataCheck by VeriTakt Collective. Free for personal, non-commercial use.
// Use a fresh path for each run. The caller supplies the process exit code.
// Read-only. No credentials, network calls or child processes.
import { closeSync, constants, fstatSync, lstatSync, openSync, readSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { parseArgs, TextDecoder } from 'node:util';

const limit = 8 * 1024 * 1024;
const usage = 'node check-final-message.mjs --exit-code 0 --file answer.txt [--sha256 EXPECTED_HEX]';
const stop = reason => ({ exit: 2, reason });

function readMessage(path) {
  // Check the final component. Parent directories must be trusted.
  const before = lstatSync(path, { bigint: true });
  if (!before.isFile()) return stop('not_regular_file');
  if (before.size > limit) return stop('too_large');
  const fd = openSync(path, constants.O_RDONLY | (constants.O_NOFOLLOW ?? 0) | (constants.O_NONBLOCK ?? 0));
  try {
    const current = fstatSync(fd, { bigint: true });
    const same = st => st.isFile() && ['dev', 'ino', 'size', 'mtimeNs', 'ctimeNs']
      .every(key => st[key] === before[key]);
    if (!same(current)) return stop('changed_while_reading');
    const data = Buffer.alloc(Number(current.size) + 1);
    let used = 0;
    while (used < data.length) {
      const n = readSync(fd, data, used, data.length - used, null);
      if (!n) break;
      used += n;
    }
    if (used !== Number(current.size) || !same(fstatSync(fd, { bigint: true })) ||
        !same(lstatSync(path, { bigint: true }))) return stop('changed_while_reading');
    return { bytes: data.subarray(0, used) };
  } finally {
    closeSync(fd);
  }
}

function inspect(data, expected) {
  if (!data.length) return stop('empty');
  let text;
  try {
    text = new TextDecoder('utf-8', { fatal: true }).decode(data);
  } catch {
    return stop('invalid_utf8');
  }
  if (text.includes('\0')) return stop('nul_byte');
  if (!/[^\p{White_Space}\p{Cc}\p{Cf}]/u.test(text)) return stop('blank');
  const sha256 = createHash('sha256').update(data).digest('hex');
  const matched = expected === undefined ? null : sha256 === expected.toLowerCase();
  return {
    exit: matched === false ? 2 : 0,
    reason: matched === false ? 'hash_mismatch' : 'text_present',
    bytes: data.length, sha256, matched
  };
}

function check(args) {
  const invalid = { exit: 1, reason: 'usage', usage };
  let options;
  try {
    options = parseArgs({ args, strict: true, allowPositionals: false, options: {
      file: { type: 'string', multiple: true },
      'exit-code': { type: 'string', multiple: true },
      sha256: { type: 'string', multiple: true }
    }}).values;
  } catch {
    return invalid;
  }
  if (options.file?.length !== 1 || options['exit-code']?.length !== 1 ||
      (options.sha256?.length ?? 0) > 1) return invalid;
  const [file] = options.file, [code] = options['exit-code'], expected = options.sha256?.[0];
  if (!file.trim() || !/^(?:0|[1-9]\d{0,9})$/.test(code) || Number(code) > 4294967295 ||
      (expected !== undefined && !/^[0-9a-f]{64}$/i.test(expected))) return invalid;
  if (code !== '0') return stop('process_failed');
  try {
    const result = readMessage(file);
    return result.reason ? result : inspect(result.bytes, expected);
  } catch (error) {
    return stop(error.code === 'ENOENT' ? 'missing' : 'unreadable');
  }
}

const args = process.argv.slice(2);
if (args.length === 1 && args[0] === '--help') {
  console.log(usage);
  console.log('Use the actual exit code. Exit 0: text present, 1: usage, 2: stop. No freshness or content guarantee.');
} else {
  const result = check(args);
  process.exitCode = result.exit;
  console.log(JSON.stringify(result));
}
