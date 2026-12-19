import assert from 'node:assert/strict';
import {test} from 'node:test';
import {existsSync,mkdtempSync,mkdirSync,readFileSync,writeFileSync,copyFileSync,cpSync,lstatSync,readdirSync,rmSync,unlinkSync} from 'node:fs';
import {spawnSync} from 'node:child_process';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('../',import.meta.url));
const dirs=['','ja/','zh/'];
const sites=dirs.flatMap(d=>['index.html','ims.html'].map(f=>d+f));
const zh=['index','ims','license','goals','contact','order','customer'].map(k=>'zh/'+k+'.html');
test('v8 independent sources repair drift or missing generated outputs without reviving News or altering any unrelated page',t=>{
  const fixture=mkdtempSync(join(tmpdir(),'v8-generators-'));
  t.after(()=>rmSync(fixture,{recursive:true,force:true}));
  for(const d of dirs){
    mkdirSync(join(fixture,d),{recursive:true});
    for(const name of readdirSync(join(root,d))){
      if(!/\.(?:js|html|json|txt)$/.test(name))continue;
      const src=join(root,d,name);if(lstatSync(src).isFile())copyFileSync(src,join(fixture,d,name));
    }
  }
  for(const dir of ['scripts','content'])cpSync(join(root,dir),join(fixture,dir),{recursive:true});
  const run=(file,...args)=>spawnSync(process.execPath,[join(fixture,'scripts',file+'.mjs'),...args],{encoding:'utf8',cwd:fixture});
  const ok=result=>assert.equal(result.status,0,result.stderr||result.stdout);
  const equal=file=>assert.ok(readFileSync(join(fixture,file)).equals(readFileSync(join(root,file))),file);
  for(const dir of dirs)for(const name of ['index.html','ims.html']){
    unlinkSync(join(fixture,dir,name));
  }
  const failed=run('build_quiet_homepages','--check');
  assert.notEqual(failed.status,0);for(const path of sites)assert.ok(failed.stderr.includes(path+' is stale'),path);
  for(const path of sites)assert.equal(existsSync(join(fixture,path)),false,'check must never write '+path);
  ok(run('build_quiet_homepages'));ok(run('build_quiet_homepages','--check'));
  for(const path of sites)equal(path);
  ok(run('build_quiet_form_preview'));ok(run('build_quiet_form_preview','--check'));
  const zhGoals=join(fixture,'zh/goals.html');
  const original=readFileSync(zhGoals,'utf8');assert.ok(original.includes('社交账号'));
  writeFileSync(zhGoals,original.replace('社交账号','stale-title'));
  const dated=run('generate_zh_locale','--check');
  assert.notEqual(dated.status,0);assert.match(dated.stderr,/zh\/goals\.html is stale/);
  assert.ok(readFileSync(zhGoals,'utf8').includes('stale-title'));
  ok(run('generate_zh_locale'));ok(run('generate_zh_locale','--check'));
  for(const path of new Set([...sites,...zh]))equal(path);
  for(const d of dirs){
    assert.equal(existsSync(join(fixture,d,'quiet-form.html')),false);
    assert.equal(existsSync(join(fixture,d,'news.html')),false);
    assert.equal(existsSync(join(fixture,d,'demo.html')),false);
    for(const file of ['license.html','contact.html','order.html','customer.html'])equal(d+file);
  }
  for(const file of ['cms-admin.js','contact-config.js','contact-direct.js','price-policy.js'])equal(file);
});
