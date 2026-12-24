const m=require('./model.cjs'), data=require('./corpus.json'), challenge=require('./challenge.json'), assert=require('node:assert/strict');
const frozen={best:.12,margin:.02,coverage:.2};
const model=m.train(data.train);const ml=q=>m.predict(model(q),frozen), baseline=m.baseline, agreement=q=>ml(q)===baseline(q)?ml(q):'unknown';
const prior=Object.values(data).flatMap(x=>Object.values(x).flat()).map(x=>m.normalize(x[1]));
assert(Object.values(challenge).flat().every(x=>!prior.includes(m.normalize(x[1]))));
const routes={learned:ml,keyword:baseline,agreement};
const detail=Object.fromEntries(Object.entries(routes).map(([k,f])=>[k,m.metrics(challenge,f)]));
const cases=Object.entries(challenge).flatMap(([label,rows])=>rows.map(([id,q])=>({id,q,label,learned:ml(q),keyword:baseline(q),agreement:agreement(q)})));
console.log(JSON.stringify({note:'Fixed 36-case synthetic challenge, no training or tuning, not real-world sample; prespecified acceptance: agreement > keyword total correct and <= keyword false route count, <= 2/12 unknown false routes.',threshold:frozen,detail,cases},null,2));
