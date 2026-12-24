/* Run from any directory with Node.js 18+; no dependencies. */
'use strict';
const fs=require('node:fs'),assert=require('node:assert/strict'),vm=require('node:vm'),path=require('node:path');
const base=__dirname,m=require('./model.cjs'), c=require('./corpus.json');
const nn=m.train(c.train), calibration=m.calibrate(nn,c.dev), k=calibration.cfg;
assert.deepEqual(k,{best:.12,margin:.02,coverage:.2},'update bundled UI if calibration changes');
const groups=Object.fromEntries(Object.entries(c).map(([k,v])=>[k,Object.values(v).flat()]));
for(const [k,rows] of Object.entries(groups)){
 assert.equal(new Set(rows.map(x=>x[0])).size,rows.length,'same family in '+k);
 for(const [j,other] of Object.entries(groups)) if(j!==k){
   assert.ok(other.every(([id,query])=>rows.every(([ii,qq])=>id!==ii && m.normalize(query)!==m.normalize(qq))),j+' and '+k+' overlap');
 }
}
const ml=q=>m.predict(nn(q),k), agree=q=>ml(q)===m.baseline(q)?ml(q):'unknown';
assert.equal(ml(''),'unknown');
assert.equal(m.baseline(''),'unknown');
assert.equal(agree('분리수거    '),'unknown');
const html=fs.readFileSync(path.join(base,'index.html'),'utf8');
const nodes=new Map(),listeners=new Map();
for(const id of ['title','sub','prompt','button','note','samples','lang','category','answer','versions','query','question-form']){
 nodes.set(id,{textContent:'',value:'',addEventListener:(ev,fn)=>listeners.set(id+':'+ev,fn)});
}
const ex={dataset:{example:'이거 어떡하죠'},addEventListener:(e,fn)=>listeners.set('sample:'+e,fn)};
const mock={documentElement:{lang:'ko'},getElementById:(i)=>nodes.get(i),querySelectorAll:()=>[ex]};
const ctx=vm.createContext({document:mock});
const scripts=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(x=>x[1]);
assert.equal(scripts.length,2);
assert.equal(scripts[0].trim(),fs.readFileSync(path.join(base,'model.cjs'),'utf8').trim());
for(const script of scripts)vm.runInContext(script,ctx);
assert.equal(JSON.stringify(ctx.SortSignalTrain),JSON.stringify(c.train));
assert.match(nodes.get('title').textContent,/분리배출/);
nodes.get('query').value='배달 그릇에 떡볶이 소스가 붙어 있어요';
let prevented=false;listeners.get('question-form:submit')({preventDefault(){prevented=true;}});
assert.equal(prevented,true);assert.equal(nodes.get('category').textContent,'오염·잔여물');
assert.match(nodes.get('answer').textContent,/내용물/);
listeners.get('lang:click')();
assert.equal(mock.documentElement.lang,'en');assert.equal(nodes.get('category').textContent,'Residue or contamination');
listeners.get('sample:click')();assert.equal(nodes.get('category').textContent,'Needs clarification');
nodes.get('query').value='<script>';listeners.get('question-form:submit')({preventDefault(){}});
assert.equal(nodes.get('category').textContent,'Needs clarification');
console.log(JSON.stringify({runtime:process.version,fixtureSizes:Object.fromEntries(Object.entries(groups).map(([k,v])=>[k,v.length])),thresholds:k,dev:calibration.stat,heldout:{learned:m.metrics(c.test,ml),keywords:m.metrics(c.test,m.baseline),agreementPostHoc:m.metrics(c.test,agree)},tests:'dataset split, single-file parity, blank/markup input, exact UI script under mock DOM: PASS'},null,2));
