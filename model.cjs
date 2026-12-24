/* SortSignal — offline Korean clarification classifier; no network access. */
((root) => {
  'use strict';
  const types = ['material', 'residue', 'separate', 'local'];
  const language = {
    material:['재질·표시','Material or marking','분리배출 마크나 재질명이 보이나요?', 'Can you see a material name or recycling mark?'],
    residue:['오염·잔여물','Residue or contamination','안에 남은 내용물인가요, 닦기 어려운 흔적인가요?', 'Is it leftover contents or a mark you cannot remove?'],
    separate:['부품 분리','Part separation','어떤 부품을 떼려는 건가요? 본체와 재질이 다른가요?', 'Which part are you trying to remove? Is it a different material?'],
    local:['지역·수거 절차','Local collection procedure','거주하는 시·군·구의 공식 배출 안내에서 품목과 수거 일정을 확인해 보세요. 주소를 여기에 적지 않아도 됩니다.', 'Check the item and schedule in your municipality’s official guidance. You do not need to enter an address here.'],
    unknown:['판단 보류','Needs clarification','품목과 궁금한 점 한 가지를 알려 주세요. 위험물·특수 품목은 지역의 공식 안내를 확인하세요.', 'Name the item and one question. For hazardous or special items, consult official local guidance.'],
  };
  const normalize = (s) => typeof s === 'string' ? s.slice(0,300).normalize('NFKC').toLowerCase().replace(/[^\p{L}\p{N}\s]/gu,' ').trim().replace(/\s+/g,' ') : '';
  const features = (s) => {
    const counts = new Map();
    for (const w of normalize(s).split(' ').filter(Boolean)) {
      const letters = [...('^'+w+'$')];
      for (const n of [2,3]) for (let i=0;i+n<=letters.length;i++) {
        const key=letters.slice(i,i+n).join('');
        counts.set(key,(counts.get(key)||0)+1);
      }
    }
    return counts;
  };
  const featuresFor = (map, weight) => {
    const vec = new Map(); let denom=0;
    for (const [k,v] of map) {
      const w=(1+Math.log(v))*(weight.get(k)||0);
      if(w) {vec.set(k,w);denom+=w*w;}
    }
    denom=Math.sqrt(denom);
    if(denom>0)for(const [k,v] of vec) vec.set(k,v/denom);
    return vec;
  };
  const dot = (a,b) => {let z=0; for(const[k,v]of a)z+=v*(b.get(k)||0); return z;};
  function train(corpus) {
    const df=new Map(); let n=0;
    const rows={};
    for(const label of types){
      rows[label]=corpus[label].map(([,sentence])=>features(sentence));
      for(const vec of rows[label]){n++;for(const k of vec.keys())df.set(k,(df.get(k)||0)+1);}
    }
    const idf=new Map([...df].map(([k,v])=>[k,1+Math.log((n+1)/(v+1))]));
    const centers=new Map();
    for (const label of types) {
      const sum=new Map();
      for(const row of rows[label])for(const[k,v]of featuresFor(row,idf)) sum.set(k,(sum.get(k)||0)+v);
      const denom=Math.sqrt([...sum.values()].reduce((p,v)=>p+v*v,0));
      for(const[k,v]of sum)sum.set(k,v/denom);
      centers.set(label,sum);
    }
    return (s)=>{
      const all=features(s), vec=featuresFor(all,idf);
      const scores=types.map(k=>[k,dot(vec,centers.get(k))]).sort((a,b)=>b[1]-a[1]);
      const [label,best]=scores[0];
      return {label,best,margin:best-scores[1][1],coverage:all.size?vec.size/all.size:0,scores};
    };
  }
  const predict = (raw,cfg) => raw.best >= cfg.best && raw.margin >= cfg.margin && raw.coverage >= cfg.coverage ? raw.label : 'unknown';
  const tokens={
    material:/재질|재료|소재|플라스틱 종류|재활용 기호|재질 기호|코팅/,
    residue:/음식물|찌꺼기|세척|씻|얼룩|헹궈|냄새|소스|기름|잔여물/,
    separate:/뚜껑|분해|제거|분리해|따로|나눠|떼어|뜯/,
    local:/어디에|지역별|배출 (요일|지점|장소)|수거 (신청|예약|날짜|요일)|수거함|구청|주민센터|동네마다/,
  };
  function baseline(s){
    const hit=types.filter(k=>tokens[k].test(normalize(s)));
    return hit.length===1?hit[0]:'unknown';
  }
  function metrics(data, classify){
    const labels=[...types,'unknown'], table=Object.fromEntries(labels.map(k=>[k,Object.fromEntries(labels.map(j=>[j,0]))]));
    let total=0,correct=0, accepted=0, outFalse=0, inTotal=0, inCorrect=0;
    for(const k of labels)for(const [,sentence] of data[k]){
      const p=classify(sentence);table[k][p]++;total++;correct+=Number(k===p);accepted+=Number(p!=='unknown');
      outFalse+=Number(k==='unknown'&&p!=='unknown');inTotal+=Number(k!=='unknown');
      inCorrect+=Number(k!=='unknown'&&k===p);
    }
    let f1=0;
    for(const k of labels) {
      const tp=table[k][k], guess=labels.reduce((n,j)=>n+table[j][k],0), actual=labels.reduce((n,j)=>n+table[k][j],0);
      f1+=(guess+actual)?2*tp/(guess+actual):0;
    }
    return {total,correct,accepted,outFalse,outTotal:total-inTotal,inTotal,inCorrect,macroF1:f1/labels.length,table};
  }
  function calibrate(model,dev){
    let winner;
    for(const best of [.12,.16,.20,.24,.28,.32])for(const margin of [.02,.04,.06,.08,.10])for(const coverage of [.20,.30,.40,.50]){
      const cfg={best,margin,coverage}, stat=metrics(dev,s=>predict(model(s),cfg));
      const score=stat.macroF1-.15*stat.outFalse/stat.outTotal;
      if(!winner||score>winner.score+1e-10 || (Math.abs(score-winner.score)<1e-10&&stat.outFalse<winner.stat.outFalse)) winner={cfg,stat,score};
    }
    return winner;
  }
  const api={types,language,normalize,train,predict,baseline,metrics,calibrate};
  if(typeof module!=='undefined' && module.exports)module.exports=api;
  else root.SortSignal=api;
})(globalThis);
