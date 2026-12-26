// Synthetic files only. Run with node --test check-final-message.test.mjs
import assert from 'node:assert/strict';
import { test } from 'node:test';
import { spawnSync } from 'node:child_process';
import { readFileSync, mkdtempSync, writeFileSync, mkdirSync, rmSync, symlinkSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, basename, dirname, resolve } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const cli = fileURLToPath(new URL('./check-final-message.mjs', import.meta.url));
const sha = data => createHash('sha256').update(data).digest('hex');
const name = 'fictional message ü.txt';
const base = ['--exit-code','0','--file',name];
const sample = Buffer.from('A fictional answer. ö\n');
function scratch(t) {
  const parent = resolve(tmpdir());
  const dir = mkdtempSync(join(parent, 'final-message-test-'));
  t.after(() => {
    assert.equal(dirname(resolve(dir)), parent);
    assert.match(basename(dir), /^final-message-test-[A-Za-z0-9_-]{6}$/);
    rmSync(dir, {recursive:true, force:true});
  });
  return dir;
}
function run(cwd, args, expectedExit, reason) {
  const result = spawnSync(process.execPath,[cli,...args],{cwd,encoding:'utf8',timeout:5000});
  assert.equal(result.error,undefined);
  assert.equal(result.status,expectedExit,result.stderr || result.stdout);
  assert.equal(result.stderr,'');
  assert(!result.stdout.includes(name));
  assert(!result.stdout.includes('fictional answer'));
  const parsed = JSON.parse(result.stdout);
  assert.equal(parsed.exit,expectedExit);
  assert.equal(parsed.reason,reason);
  return parsed;
}
for (const [label,data,reason] of [
  ['zero bytes',Buffer.alloc(0),'empty'],['whitespace','\t \n','blank'],
  ['BOM alone','\ufeff','blank'],['zero width only','\u200B\u200F','blank'],
  ['NUL','answer\0','nul_byte'],['invalid UTF-8',Buffer.of(0xff),'invalid_utf8'],
  ['oversize',Buffer.alloc(8388609,65),'too_large']
]) {
  test(label,t=>{
    const dir=scratch(t),file=join(dir,name);
    writeFileSync(file,data);
    const bytes=readFileSync(file);
    const r=run(dir,[...base,'--sha256',sha(bytes)],2,reason);
    assert.equal(r.sha256,undefined);
    assert.deepEqual(readFileSync(file),bytes);
    assert.deepEqual(readdirSync(dir),[name]);
  });
}
test('missing file and directory',t=>{
  const dir=scratch(t);
  run(dir,base,2,'missing');
  mkdirSync(join(dir,name));
  run(dir,base,2,'not_regular_file');
});
test('failed process takes priority even over a readable leftover',t=>{
  const dir=scratch(t);
  writeFileSync(join(dir,name),sample);
  for (const code of ['1','137','4294967295']) {
    const r=run(dir,['--exit-code',code,'--file',name],2,'process_failed');
    assert.equal(r.sha256,undefined);
  }
  assert.equal(run(dir,base,0,'text_present').matched,null);
});
test('reference is optional, hex is case-insensitive, bytes include BOM and line endings',t=>{
  const dir=scratch(t),file=join(dir,name);
  writeFileSync(file,sample);
  const a=run(dir,base,0,'text_present');
  assert.equal(a.matched,null); assert.equal(a.bytes,sample.length); assert.equal(a.sha256,sha(sample));
  const args=[...base,'--sha256',a.sha256.toUpperCase()];
  assert.equal(run(dir,args,0,'text_present').matched,true);
  for (const value of ['\ufeff'+sample.toString(),sample.toString().replace('\n','\r\n')]) {
    writeFileSync(file,value);
    const r=run(dir,args,2,'hash_mismatch');
    assert.equal(r.matched,false); assert.equal(r.sha256,sha(value));
  }
});
test('exact size limit',t=>{
  const dir=scratch(t);
  writeFileSync(join(dir,name),Buffer.alloc(8388608,65));
  assert.equal(run(dir,base,0,'text_present').bytes,8388608);
});
test('invalid, missing and repeated parameters are usage errors',t=>{
  const dir=scratch(t);
  for (const args of [[],['--file',name],['--exit-code','0'],['--file','','--exit-code','0'],
    ['--exit-code','-1','--file',name],['--exit-code','00','--file',name],['--exit-code','4294967296','--file',name],
    [...base,'--file','other'],[...base,'--exit-code','0'],[...base,'--unknown'],[...base,'thing'],
    [...base,'--sha256','abc'],[...base,'--sha256','0'.repeat(64),'--sha256','0'.repeat(64)]]) run(dir,args,1,'usage');
});
test('a directory link cannot pass as a message file',t=>{
  const dir=scratch(t);
  mkdirSync(join(dir,'target'));
  symlinkSync(join(dir,'target'),join(dir,name),'junction');
  run(dir,base,2,'not_regular_file');
});
test('final symlink is refused where the OS allows creating one',t=>{
  const dir=scratch(t);
  writeFileSync(join(dir,'target.txt'),sample);
  try { symlinkSync('target.txt',join(dir,name),'file'); }
  catch(e) { if(e.code==='EPERM')return t.skip('No privilege to create symlinks');throw e; }
  run(dir,base,2,'not_regular_file');
});
