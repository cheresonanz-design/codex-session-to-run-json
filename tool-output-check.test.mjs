import test from 'node:test'
import assert from 'node:assert/strict'
import {createHash} from 'node:crypto'
import {readFileSync} from 'node:fs'
import {runInNewContext} from 'node:vm'

const html=readFileSync(new URL('tool-output-check.html',import.meta.url),'utf8').replaceAll('\r\n','\n')
const script=html.split('<script>')[1].split('</script>')[0]
const {scan,example}=runInNewContext(script.split('const el=')[0]+';({scan,example})',{TextEncoder})
const ev=(type,id='a',rest={})=>JSON.stringify({type:'response_item',payload:{type,call_id:id,...rest}})
const call=(id)=>ev('function_call',id,{arguments:'fictional-secret'})
const out=(id,output='ok')=>ev('function_call_output',id,{output})
const custom=(id)=>ev('custom_tool_call',id,{input:'fictional-secret'})
const result=(id)=>ev('custom_tool_call_output',id,{output:[{type:'input_text',text:'fictional-secret'}]})
const rows=(...lines)=>scan(lines.join('\n')).rows
const statuses=(...lines)=>Array.from(rows(...lines),r=>r.status)

test('offline policy covers the inline script, with no external assets or storage',()=>{
  const digest=createHash('sha256').update(script).digest('base64')
  assert.ok(html.includes("script-src 'sha256-"+digest+"'"))
  for(const name of ["default-src 'none'","connect-src 'none'","form-action 'none'","base-uri 'none'"])
    assert.ok(html.includes(name))
  assert.doesNotMatch(html,/\b(?:src|href|action)\s*=|@import|\burl\s*\(/i)
  assert.doesNotMatch(script,/innerHTML|document.write|fetch\(|WebSocket|localStorage|sessionStorage|indexedDB|console\.|sendBeacon|eval\(/)
})
test('the example differs only by an output that records failure',()=>{
  const first=scan(example())
  const second=scan(example(true))
  assert.ok(example(true).startsWith(example()+'\n'))
  assert.match(example(true),/Unable to write/)
  assert.deepEqual([first.events,first.paired,first.review],[3,1,1])
  assert.deepEqual([second.events,second.paired,second.review],[4,2,0])
  assert.equal(first.rows[1].call,2)
  assert.equal(second.rows[1].output,4)
})
test('interleaving, CRLF, unrelated events and empty outputs preserve physical line numbers',()=>{
  const r=scan([call('x'),'','{"type":"event_msg"}',custom('y'),result('y'),out('x','')].join('\r\n'))
  assert.deepEqual([r.events,r.paired,r.review],[4,2,0])
  assert.deepEqual(Array.from(r.rows,v=>[v.call,v.output]),[[1,6],[4,5]])
  assert.equal(scan('{"type":"thread.started"}').events,0)
})
test('orphaned, reversed, repeated and wrong-kind records cannot pass',()=>{
  assert.deepEqual(statuses(call('a'),out('b')),['missing','orphan'])
  assert.deepEqual(statuses(out(),call()),['order'])
  assert.deepEqual(statuses(custom(),out()),['ambiguous'])
  assert.deepEqual(statuses(call(),call(),out(),out()),['ambiguous'])
  assert.deepEqual(statuses(out(),out()),['ambiguous'])
  assert.deepEqual(statuses(call(),call()),['ambiguous'])
  const [r]=rows(call(),out(),call(),out())
  assert.deepEqual([r.extraCalls,r.extraOutputs],[1,1])
})
test('unsupported IDs and missing output data are flagged separately',()=>{
  for(const bad of [null,'',' ','a b',42,'a'.repeat(513)]) assert.deepEqual(statuses(call(bad),out(bad)),['noID','noID'])
  for(const bad of [null,{},9]) assert.deepEqual(statuses(call(),out('a',bad)),['badOutput'])
  assert.deepEqual(statuses(call(),ev('function_call_output')),['badOutput'])
  assert.deepEqual(statuses(call('__proto__'),out('__proto__')),['paired'])
  assert.deepEqual(statuses(call('a'),out('A')),['missing','orphan'])
})
test('output omits input text and call IDs, including malformed records',()=>{
  const secret='fictional-secret'
  const value=scan([call(secret),out(secret,secret),custom('other'),result('other')].join('\n'))
  assert.ok(!JSON.stringify(value).includes(secret))
  assert.throws(()=>scan(call()+'\n'+secret),/^Error: json:2$/)
  assert.throws(()=>scan('{"type":"response_item"}'),/^Error: shape:1$/)
  assert.throws(()=>scan('[1]'),/^Error: json:1$/)
})
test('limits stop the entire scan',()=>{
  assert.throws(()=>scan(' '.repeat(16777217)),/size/)
  assert.equal(scan('{}\n'.repeat(100000)).events,0)
  assert.throws(()=>scan('\n'.repeat(100001)),/limit/)
  assert.throws(()=>scan('{}\n'.repeat(100000)+'{}'),/limit/)
  assert.throws(()=>scan((call()+'\n').repeat(20001)),/limit/)
})
function render(protocol='file:'){
  const elements=new Map()
  class Element{
    constructor(){this.children=[];this.dataset={}}
    replaceChildren(){this.children=[]}
    append(node){this.children.push(node)}
    setAttribute(k,v){this[k]=v}
  }
  for(const match of html.matchAll(/\bid="([^"]+)"/g))elements.set(match[1],new Element())
  const el=id=>elements.get(id)
  const document={documentElement:{},getElementById:el,querySelectorAll:()=>[],createElement:()=>new Element()}
  const window={addEventListener(){}}
  runInNewContext(script,{TextEncoder,TextDecoder,document,window,navigator:{language:'en'},location:{protocol}})
  const select=async(text,name='private.jsonl')=>{
    const data=new TextEncoder().encode(text)
    el('file').files=[{name,size:data.length,arrayBuffer:async()=>data.buffer}]
    await el('file').onchange()
  }
  return {el,select,document}
}
test('example, language switch, review filter and reset are consistent',()=>{
  const {el,document}=render()
  assert.equal(el('body').children.length,2)
  el('filter').onclick()
  assert.equal(el('body').children.length,1)
  el('finish').onclick()
  assert.equal(el('body').children.length,2)
  el('de').onclick()
  assert.equal(document.documentElement.lang,'de')
  assert.match(el('note').textContent,/fehlgeschlagen/)
  el('clear').onclick()
  assert.equal(el('results').hidden,true)
  assert.equal(el('filter').hidden,true)
  assert.equal(el('body').children.length,0)
})
test('only the local file can read a synthetic input',async()=>{
  const {el,select}=render('https:')
  assert.equal(el('fileArea').hidden,true)
  await select(example(true))
  assert.equal(el('results').hidden,true)
  const ui=render()
  await ui.select(example(true))
  assert.equal(ui.el('paired').textContent,2)
  assert.match(ui.el('origin').textContent,/^Local file #1 · [0-9]+ B$/)
  await ui.select(example(true))
  assert.match(ui.el('origin').textContent,/^Local file #2 · [0-9]+ B$/)
  assert.equal(ui.el('note').hidden,true)
  await ui.select('not JSON')
  assert.equal(ui.el('results').hidden,true)
  assert.equal(ui.el('notice').textContent,'Invalid JSON object on line 1')
  await ui.select('{}')
  assert.match(ui.el('notice').textContent,/No supported/)
  await ui.select(example(),'test.txt')
  assert.match(ui.el('notice').textContent,/16 MiB/)
})
test('clearing cancels a late read, invalid UTF-8 cannot produce partial results',async()=>{
  const {el}=render()
  let release
  const pending=new Promise(resolve=>{release=resolve})
  el('file').files=[{name:'test.jsonl',size:10,arrayBuffer:()=>pending}]
  const task=el('file').onchange()
  el('clear').onclick()
  release(new TextEncoder().encode(example()).buffer)
  await task
  assert.equal(el('results').hidden,true)
  el('file').files=[{name:'test.jsonl',size:1,arrayBuffer:async()=>new Uint8Array([0xff]).buffer}]
  await el('file').onchange()
  assert.match(el('notice').textContent,/UTF-8/)
})
test('long results can be paged without losing the review filter',async()=>{
  const {el,select}=render()
  await select(Array.from({length:24},(_,i)=>call('id-'+i)).join('\n'))
  assert.equal(el('body').children.length,20)
  el('next').onclick()
  assert.equal(el('body').children.length,4)
  el('filter').onclick()
  assert.equal(el('body').children.length,20)
  assert.equal(el('prev').disabled,true)
})
