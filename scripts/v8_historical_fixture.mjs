import {execFileSync} from 'node:child_process';
import {mkdtempSync,rmSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {pathToFileURL} from 'node:url';

// Immutable approved production at the v8 migration boundary. Use only for
// release-specific exact deltas; current public contracts read the checkout.
export const beforeV8Revision = '5be30949c7908d4c84adf0d216cf30e28871d4e7';
const root = new URL('../',import.meta.url);
const localFixtureEnv = Object.fromEntries(
 ['PATH','LANG','LC_ALL','LC_CTYPE','TMPDIR','TEMP','TMP','SystemRoot','SYSTEMROOT','WINDIR','DARWIN_USER_TEMP_DIR']
  .filter(key=>Object.hasOwn(process.env,key)).map(key=>[key,process.env[key]])
);
Object.assign(localFixtureEnv,{GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_ALLOW_PROTOCOL:'file',GIT_TERMINAL_PROMPT:'0'});
const local = (command,args,options={}) => execFileSync(command,args,{...options,env:localFixtureEnv});
export function beforeV8Bytes(file) {
 if(!/^[\w./-]+$/.test(file)||file.includes('../'))throw new TypeError('Invalid fixture path');
 return local('git',['show',beforeV8Revision+':'+file],{cwd:root,maxBuffer:32*1024*1024});
}
export const beforeV8Text = file => beforeV8Bytes(file).toString('utf8');

// Legacy renderers also depend on sibling modules and checked-in data. Load
// those from the same reviewed revision, not from v8's empty live feed.
let fixtureDirectory;
export function beforeV8Module(file) {
 if(!['price-policy.js','news-renderer.js'].includes(file) && !/^scripts\/[\w.-]+\.mjs$/.test(file))throw new TypeError('Invalid historical module path');
 if(!fixtureDirectory){
  fixtureDirectory=mkdtempSync(join(tmpdir(),'fde-v8-fixture-'));
  process.once('exit',()=>rmSync(fixtureDirectory,{force:true,recursive:true}));
  const top=local('git',['ls-tree','--name-only',beforeV8Revision],{cwd:root,encoding:'utf8'}).trim().split('\n');
  const files=[...top.filter(path=>/\.(?:js|css)$/.test(path)),'scripts','content','package.json','build-version.txt',...['','ja/','zh/'].flatMap(prefix=>['index.html','quiet-form.html'].map(name=>prefix+name))];
  const tar=local('git',['archive',beforeV8Revision,'--',...files],{cwd:root,maxBuffer:32*1024*1024});
  local('tar',['-xf','-','-C',fixtureDirectory],{input:tar});
 }
 return import(pathToFileURL(join(fixtureDirectory,file)).href);
}
