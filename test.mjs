import test from 'node:test'
import assert from 'node:assert/strict'
import { readFileSync } from 'node:fs'
import { createHash } from 'node:crypto'
import { runInNewContext } from 'node:vm'

const read = file => readFileSync(new URL(file, import.meta.url), 'utf8')
const doc = read('README.md').replaceAll('\r\n', '\n')
const html = read('codex-jsonl-1.0.html')
const reference = 'c0e6dbeeb4090d18dcf45803bd35660c25773130d8f5c84bc75a55e41ef1e620'
assert.equal(createHash('sha256').update(html).digest('hex'), reference)
const source = html.split('<script>')[1].split('</script>')[0]
const sample = doc.split('```jsonl\n')[1].split('\n```')[0]
const expected = JSON.parse(doc.split('```json\n')[1].split('\n```')[0])
const core = source.slice(0, source.indexOf('const $='))
const api = runInNewContext(core + '\n;({extract,makeRecord,example})', {}, {timeout: 1000})
const [start, context, end] = sample.split('\n')
const turns = (...lines) => api.extract(lines.join('\n'))
const [one] = api.extract(sample)

test('The offline script matches the declared browser policy', () => {
  const digest = createHash('sha256').update(source).digest('base64')
  assert.ok(html.includes("script-src 'sha256-" + digest + "'"))
  assert.ok(html.includes("connect-src 'none'"))
  assert.ok(source.includes("location.protocol==='file:'"))
})

test('README uses the actual built-in example', () => {
  assert.equal(api.example, sample)
  assert.equal(api.extract(sample).length, 1)
  assert.equal(Date.parse(one.end) - Date.parse(one.start), 180000)
  const record = api.makeRecord(one, 1, 'Export a fictional note', 'succeeded', 'evidence/result.txt', true)
  assert.deepEqual(JSON.parse(JSON.stringify(record)), expected)
  assert.ok(source.includes("'Export a fictional note'"))
  assert.ok(source.includes("$('path').value='evidence/result.txt'"))
  assert.ok(source.includes("$('outcome').value='succeeded'"))
})

test('CLI events, missing data and mismatched turns cannot produce a candidate', () => {
  assert.equal(turns('{"type":"thread.started"}', '{"type":"turn.completed"}').length, 0)
  assert.equal(turns(start, context).length, 0)
  assert.equal(turns(start, end).length, 0)
  assert.equal(turns(start, context, end.replace('"example"', '"other"')).length, 0)
  assert.equal(turns(start, context, end, end).length, 0)
  assert.equal(turns(start, context, end.replace('task_complete', 'turn_aborted'), end).length, 0)
})

test('Model conflicts or inconsistent times exclude the turn', () => {
  assert.equal(turns(start, context, context.replace('example-model', 'codex-other'), end).length, 0)
  assert.equal(turns(start, context.replace('10:00:01', '10:03:01'), end).length, 0)
  assert.equal(turns(start, context, end.replace('00Z', '00')).length, 0)
  assert.equal(turns(context, start, end).length, 0)
})

test('An unknown outcome or invalid evidence path stops the export', () => {
  assert.equal(api.makeRecord(one, 1, 'Inspect', '', '', true), null)
  for (const path of ['../other', 'evidence/../note.txt', 'C:/example.txt', '/root', 'NUL']) {
    assert.equal(api.makeRecord(one, 1, 'Inspect', 'failed', path, true), null)
  }
  const record = api.makeRecord(one, 1, 'Inspect', 'failed', '', true)
  assert.equal(record.agents[0].status, 'failed')
  assert.equal('evidence' in record.agents[0], false)
})

test('Malformed data fails visibly instead of becoming a polished record', () => {
  assert.throws(() => turns(start, 'not json', end))
  assert.throws(() => turns('[]'), /format/)
  assert.throws(() => turns(start.replace('"turn_id"', '"missing"')), /id/)
  assert.throws(() => api.extract('\n'.repeat(100000)), /limit/)
})

// Exercise the UI event handlers with a minimal in-memory document.
// This verifies the export logic, not the browser's real file chooser.
function simulate(protocol, locale = 'en') {
  const elements = Object.fromEntries([...html.matchAll(/ id="([^"]+)"/g)].map(([, id]) =>
    [id, {
      dataset: {}, value: '', files: [], checked: false,
      add() {}, replaceChildren() { this.value = '' },
      removeAttribute(key) { delete this[key] }
    }]
  ))
  const env = {
    document: {
      getElementById: id => elements[id], documentElement: {},
      querySelectorAll: () => []
    },
    location: { protocol }, navigator: { language: locale },
    window: { addEventListener() {} }, Blob, TextDecoder,
    URL: { createObjectURL(blob) { elements.blob = blob; return 'blob:example' }, revokeObjectURL() {} },
    Option: class {}
  }
  runInNewContext(source, env, {timeout: 1000})
  return elements
}

test('Both localized examples use a fictional filename and the selected language', async () => {
  const ui = simulate('file:', 'de')
  ui.sample.onclick()
  ui.make.onclick()
  assert.equal(ui.save.download, 'fictional-run.json')
  assert.equal(JSON.parse(ui.preview.textContent).agents[0].task, 'Eine fiktive Notiz exportieren')
  ui.lang.onclick()
  ui.sample.onclick()
  ui.make.onclick()
  assert.deepEqual(JSON.parse(await ui.blob.text()), expected)
  ui.task.oninput()
  assert.equal(ui.out.hidden, true)
  assert.equal(ui.save.href, undefined)
})

test('Only a local file can be selected and real input needs manual confirmation', async () => {
  const web = simulate('https:')
  assert.equal(web.local.hidden, true)
  let reads = 0
  const fixture = {
    name: 'fictional.jsonl', size: sample.length,
    async arrayBuffer() { reads++; return new TextEncoder().encode(sample).buffer }
  }
  web.file.files = [fixture]
  await web.file.onchange()
  assert.equal(reads, 0)
  const ui = simulate('file:')
  assert.equal(ui.local.hidden, false)
  ui.file.files = [fixture]
  await ui.file.onchange()
  assert.equal(reads, 1)
  assert.equal(ui.record.hidden, false)
  assert.equal(ui.task.value, '')
  assert.equal(ui.outcome.value, '')
  ui.task.value = 'Synthetic import'
  ui.outcome.value = 'failed'
  ui.make.onclick()
  assert.equal(ui.out.hidden, true)
  ui.confirm.checked = true
  ui.make.onclick()
  assert.equal(ui.save.download, 'run.json')
  const record = JSON.parse(await ui.blob.text())
  assert.equal(record.agents[0].status, 'failed')
  assert.equal(record.run_id, 'local-turn-1')
  ui.reset.onclick()
  assert.equal(ui.out.hidden, true)
  assert.equal(ui.preview.textContent, '')
  assert.equal(ui.confirm.checked, false)
})
