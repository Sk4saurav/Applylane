import {getJobs} from './jobs.js';
import {infer} from './recommend.js';
import {observe,interval} from './updates.js';
import {identity,priorMatch} from './core.js';
import {sameJob} from './handoff.js';
const alarm='applylaneCheck';
export function isQuiet(hour,from,to){
 return from===to?false:from<to?hour>=from&&hour<to:hour>=from||hour<to;
}
export async function configure(){
 const st=chrome.storage.local,active=(await st.get('activeSpace')).activeSpace||'',k=(active?'space.'+active+'.':'')+'schedules';
 const v=(await st.get(k))[k];
 if(!v?.enabled||!v.saved?.length){await chrome.alarms.clear(alarm);return}
 if(!await chrome.alarms.get(alarm))await chrome.alarms.create(alarm,{delayInMinutes:1,periodInMinutes:15})
}
export async function tick(){
 const st=chrome.storage.local,space=(await st.get('activeSpace')).activeSpace||'',prefix=space?'space.'+space+'.':'';
 const get=async key=>(await st.get(prefix+key))[prefix+key],plan=await get('schedules');
 if(!plan?.enabled)return;
 const model=infer(await get('profile')||{},await get('sources')||{}),records=await get('jobs')||[],history=await get('history')||[];
 let prev=await get('alarmState')||{},digest=await get('digest')||[],now=Date.now();
 for(const item of plan.saved.slice(0,8)){
  const old=prev[item.id]||{};
  if(!interval(item.filter.every)||now-(old.tried||0)<interval(item.filter.every))continue;
  try{
   const data=await getJobs(item.filter,()=>{},model);
   if(!data.feeds.length)throw Error('No source responded');
   const jobs=data.jobs.filter(j=>!priorMatch(j,history)&&!records.some(k=>sameJob(j,k)));
   const snap=observe(jobs,old.memory);
   const next=jobs.filter(j=>!snap.started||snap.fresh.has(identity(j))||snap.changed.has(identity(j))).slice(0,Math.max(1,+plan.max||10));
   digest=[...next.map(j=>({name:item.name,date:now,lead:true,fromBoard:true,board:j.board,url:j.url,title:j.title,company:j.company,location:j.location,deadline:j.facts?.deadline,skills:j.match.shared.slice(0,4),new:!!snap.started})),...digest.filter(d=>!next.some(j=>j.url===d.url))].slice(0,80);
   prev[item.id]={memory:snap.memory,count:jobs.length,tried:now,error:data.errors.join(' · ').slice(0,200)};
  }catch(e){prev[item.id]={...old,tried:now,error:e.message}}
 }
 if(((await st.get('activeSpace')).activeSpace||'')!==space)return;
 const date=new Date(),hour=date.getHours(),today=date.toDateString();
 if(plan.notify&&hour>=+plan.at&&!isQuiet(hour,+plan.quiet,+plan.until)&&prev.sent!==today){
  const n=digest.filter(d=>d.date>(prev.last||0)).length;
  const due=records.filter(x=>!x.archived&&!x.closed).flatMap(j=>j.tasks||[]).concat((await get('desk'))?.events||[]).filter(t=>!t.done&&new Date(t.date+'T'+(t.time||'09:00')).getTime()>=now&&new Date(t.date+'T'+(t.time||'09:00')).getTime()<now+86400000).length;
  if(n||due)try{await chrome.notifications.create('applylaneDigest',{type:'basic',title:'Applylane · Daily shortlist',iconUrl:chrome.runtime.getURL('icons/128.png'),message:n+' openings · '+due+' tasks or events in the next 24 hours.'});prev.sent=today;prev.last=now}catch{}
 }
 await st.set({[prefix+'alarmState']:prev,[prefix+'digest']:digest});
}
