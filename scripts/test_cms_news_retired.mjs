import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
import {test} from 'node:test';
import vm from 'node:vm';
import {NewsPublisher} from '../cms-news-workflow.js';
import {BatchPublisher} from '../cms-news-batch-workflow.js';

test('the live CMS turns off news publication without disabling its shared API', async () => {
  const admin = readFileSync(new URL('../cms-admin.html',import.meta.url),'utf8');
  assert.match(admin, /data-cms-news-retired="true"/);
  assert.match(admin, /data-admin-tab="news" hidden disabled/);
  let requests = 0, writes = 0;
  for (const Publisher of [NewsPublisher, BatchPublisher]) {
    const client = new Publisher({newsEnabled:false, persist:async () => { writes++; }, fetch:async () => {
      requests++;
      throw Error('unexpected network');
    }});
    const retiredDraft = {id:'synthetic-retired-draft', revision:2, request:{branch:'synthetic-history'}};
    const original = structuredClone(retiredDraft);
    for (const method of ['publish','requestPR','perform']) {
      await assert.rejects(()=>client[method](retiredDraft,'unused'),{ code:'NEWS_RETIRED' });
      assert.deepEqual(retiredDraft, original);
    }
    assert.equal(typeof client.api,'function');
    assert.equal(typeof client.snapshot,'function');
  }
  assert.equal(requests,0);
  assert.equal(writes,0);
});

function adminFixture() {
  const source = readFileSync(new URL('../cms-admin.js',import.meta.url),'utf8');
  assert.match(source,/\nsafe\(init\)\(\);\s*$/);
  const runtime = source.replace(/^import[^\n]+\n/gm,'').replace(/\nsafe\(init\)\(\);\s*$/,'');
  const elements = new Map();
  const node = id => {
    if (!elements.has(id)) elements.set(id,{dataset:{},value:'',checked:false,hidden:false,classList:{toggle(){},add(){}}});
    return elements.get(id);
  };
  const calls = [];
  const locales = ['ja','en','zh-CN'];
  const blank = () => Object.fromEntries(locales.map(locale=>[locale,'']));
  const records = [{id:'legacy-local-only', body:{ja:'既存の端末内下書き'}}];
  class LocalDraftStore {
    async put(){ calls.push('unexpected draft write'); throw new Error('Unexpected write'); }
    async list(){ calls.push('unexpected draft read'); return records; }
  }
  class PublisherProbe {
    constructor(options){ calls.push(['publisher enabled',options.newsEnabled]); }
  }
  const faq = {
    blocked:false,
    isBusy(){ return this.blocked; },
    async prepareRoute(route){ calls.push(['faq prepare',route.screen]); },
    async preserve(){ calls.push('faq preserve'); },
    routeInfo(){ return {mode:'create',title:'Synthetic FAQ',operation:'create'}; },
  };
  const window = {FDE_CMS_FAQ:faq};
  const events = [];
  const document = {
    body:{dataset:{cmsNewsRetired:'true'}},
    getElementById:node, querySelector:node, querySelectorAll:()=>[],
    dispatchEvent:event=>events.push(event),
  };
  const context = vm.createContext({
    document, window, DraftStore:LocalDraftStore, BatchStore:LocalDraftStore,
    NewsPublisher:PublisherProbe, BatchPublisher:PublisherProbe,
    CustomEvent:class{ constructor(type,options){ Object.assign(this,{type},options); } },
    clearTimeout, LANGS:locales, errorText:error=>error.message,
    newBatch:()=>({entries:[]}),
    newDraft:()=>({id:'synthetic-empty',revision:0,record:{title:blank(),body:blank()}}),
  });
  vm.runInContext(runtime+`\nglobalThis.testAPI={navigate,route:()=>route};`,context,{timeout:1000});
  assert.deepEqual(calls,[['publisher enabled',false],['publisher enabled',false]]);
  return { api:context.testAPI, records, calls, faq, events, node };
}

test('live admin rejects every legacy News route without touching preserved local drafts', async () => {
  const f = adminFixture();
  for (const screen of ['actions','list','drafts','editor','media','pending']) {
    assert.equal(await f.api.navigate({section:'news',screen,draftId:f.records[0].id}),false);
  }
  assert.equal(f.api.route().section,null);
  assert.equal(f.calls.length,2,'no draft access or persistence');
  assert.equal(f.events.length,0);
  assert.deepEqual(f.records,[{id:'legacy-local-only',body:{ja:'既存の端末内下書き'}}]);
});

test('live admin keeps FAQ routing, save-before-navigation and failure recovery', async () => {
  const f = adminFixture();
  assert.equal(await f.api.navigate({section:'faq',screen:'editor',mode:'create'}),true);
  const event = f.events.find(e=>e.type==='fde:cms-route');
  assert.equal(event.detail.title,'Synthetic FAQ');
  assert.equal(event.detail.operation,'create');
  assert.equal(f.api.route().section,'faq');
  assert.equal(f.api.route().screen,'editor');

  const before = f.calls.length;
  f.faq.blocked = true;
  assert.equal(await f.api.navigate({section:null,screen:'menu'}),false);
  assert.equal(f.calls.length,before);
  f.faq.blocked = false;
  f.faq.preserve = async()=>{ throw new Error('synthetic FAQ save failure'); };
  assert.equal(await f.api.navigate({section:null,screen:'menu'}),false);
  assert.equal(f.api.route().section,'faq');
  assert.equal(f.node('adminStatus').textContent,'synthetic FAQ save failure');

  let release;
  f.faq.preserve = ()=>new Promise(resolve=>{ release=resolve; });
  const leaving = f.api.navigate({section:null,screen:'menu'});
  assert.equal(f.api.route().section,'faq','FAQ stays open until its local save completes');
  release();
  assert.equal(await leaving,true);
  assert.equal(f.api.route().screen,'menu');
  assert.deepEqual(f.calls.slice(2),[['faq prepare','editor']]);
});
