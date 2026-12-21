import {identity} from './core.js';

export function interval(value){
  return ['30','60','240'].includes(String(value))?Number(value)*60000:0;
}
export function due(value,last,now=Date.now()){
  const gap=interval(value);return gap>0&&(!last||now>=last+gap);
}
// Remember only compact fingerprints locally. They are identifiers for display,
// never used for submission or duplicate safety checks.
function fingerprint(str){
  let a=2166136261,b=5381;
  for(let i=0;i<str.length;i++){const x=str.charCodeAt(i);a=Math.imul(a^x,16777619);b=Math.imul(b,33)^x}
  return (a>>>0).toString(36)+'-'+(b>>>0).toString(36);
}
export function observe(rows,previous,now=Date.now()){
  const prior=new Map(previous?.items||[]),next=new Map(),started=!!previous?.checked;
  const first=new Map(previous?.first||[]),titles=new Map(previous?.titles||[]);
  const fresh=new Set(),changed=new Set();
  for(const j of rows){
    const id=identity(j),key=fingerprint(id);
    const title=fingerprint([j.company,j.title,j.location].join('|').toLowerCase());
    if(!first.has(key))first.set(key,now);
    j.firstSeen=first.get(key);j.relisted=!prior.has(key)&&titles.has(title)&&titles.get(title)!==key;
    titles.set(title,key);
    const digest=fingerprint([j.title,j.company,j.location,j.description].join('\n'));
    if(started&&!prior.has(key))fresh.add(id);
    else if(prior.has(key)&&prior.get(key)!==digest)changed.add(id);
    next.set(key,digest);
  }
  for(const [k,v] of prior)if(!next.has(k)&&next.size<4000)next.set(k,v);
  return {memory:{first:[...first].slice(-4000),titles:[...titles].slice(-4000),items:[...next].slice(0,4000),checked:now},fresh,changed,started};
}
