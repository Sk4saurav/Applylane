import {clean,host} from './discovery.js';
import {secureURL,identity,fullName,priorMatch} from './core.js';
import {localDay,plusDays} from './coach.js';
export const money=n=>new Intl.NumberFormat('en-IN',{style:'currency',currency:'INR',maximumFractionDigits:0}).format(Number(n)||0);
export function csvRead(s){
 const rows=[];let row=[],token='',quoted=false;
 for(let i=0;i<=s.length;i++){
  const c=s[i]??'\n';
  if(c==='"'){if(quoted&&s[i+1]==='"'){token+='"';i++}else quoted=!quoted}
  else if(!quoted&&/[,\n\t]/.test(c)){row.push(token.trim());token='';if(c==='\n'){if(row.some(Boolean))rows.push(row);row=[]}}
  else token+=c
 }
 return rows;
}
export function historyRows(s){
 const rows=csvRead(s),heads=(rows[0]||[]).map(clean);
 const ix=h=>heads.findIndex(t=>h.test(t)),ci=ix(/^(company|employer)$/),ti=ix(/^(job title|title|role)$/),pi=ix(/^(posting|job id|req id)$/),si=ix(/^status$/);
 if(ci>=0&&ti>=0)rows.shift();
 return rows.filter(r=>si<0||/applied|receipt|offer|interview|reject|submitted/i.test(r[si])).map(r=>({company:r[ci<0?0:ci],title:r[ti<0?1:ti],posting:r[pi<0?2:pi],status:/receipt/i.test(r[si])?'Check receipt':'Applied'})).filter(r=>r.title&&r.company)
}
export function extractLinks(text){
 const out=new Map();
 for(const m of text.matchAll(/https:\/\/[^\s<>"'|]+/ig)){
  const url=secureURL(m[0].replace(/[.,;!?)\]]+$/,''));
  if(!url||/[?&](access_token|token|code|auth|signature|key)=|\/(unsubscribe|login|signin)\b/i.test(url))continue;
  const left=text.slice(Math.max(0,m.index-250),m.index).trim().split('\n').pop().replace(/(?:apply|link|url)\s*:?\s*$/i,'').trim();
  out.set(url,[(left||'Review title').replace(/[|\n]/g,' ').slice(-120),host(url),'',url].join(' | '))
 }
 return [...out.values()].slice(0,50).join('\n')
}
export function replyGuess(text,jobs){
 const status=/not (?:be )?(?:moving|proceeding|selected|progressing)|regret|unfortunately|unsuccessful|other candidates|rejected/i.test(text)?'Rejected':/offer letter|pleased to offer|employment offer/i.test(text)?'Offer':/interview|assessment|shortlisted|screening call/i.test(text)?'Interview':/application (?:was |has been )?(?:received|submitted)|thank you for applying|received your application/i.test(text)?'Applied':'';
 const chips=clean(text),best=jobs.map(j=>({j,n:((clean(j.company)&&chips.includes(clean(j.company)))?3:0)+((clean(j.title)&&chips.includes(clean(j.title)))?4:0)})).sort((a,b)=>b.n-a.n);
 return {status,job:best[0]?.n&&best[0]?.n!==best[1]?.n?best[0].j.id:'',date:text.match(/\b20\d\d-\d\d-\d\d\b/)?.[0]||'',next:status==='Interview'?'Confirm the round, deadline and time zone.':status==='Offer'?'Review the written terms and deadline.':status==='Rejected'?'Archive and stop reminders.':'Check the employer and follow up if needed.'}
}
export function groupQuestions(jobs){
 const groups=new Map();
 for(const j of jobs){
  for(const q of j.questions||[]){
   const label=q.label.trim(),opts=q.options||[];
   const common=/^(?:(?:what is |please enter |enter )?(?:your )?)?(?:notice period(?: in days)?|available start date|earliest start date|preferred location|current location|current city|portfolio url|github url|linkedin url|total years of experience|years of experience|willing to relocate|current ctc|expected ctc)$/i.test(clean(label));
   const key=JSON.stringify([common?'':j.id,label.toLowerCase(),opts]);
   if(!groups.has(key))groups.set(key,{label,opts,common,ids:[]});
   groups.get(key).ids.push(j.id)
  }
 }
 return [...groups.values()]
}
export function limits(jobs,batch,settings,now=Date.now()){
 const day=localDay(new Date(now)),already=jobs.filter(j=>j.attemptedAt&&localDay(new Date(j.attemptedAt))===day);
 if(+settings.dayMax>0&&already.length+batch.length>+settings.dayMax)return 'Daily submission limit reached. Select fewer jobs or change the limit.';
 for(const j of batch){
  if(+settings.companyMax>0&&[...already,...batch].filter(k=>clean(k.company)===clean(j.company)).length>+settings.companyMax)return 'Daily employer limit for '+j.company+' would be exceeded.';
  if([...already,...batch].some(k=>k.id!==j.id&&duplicate(k,j)))return 'Review possible duplicate for '+j.company+'.'
 }
 return '';
}
export function duplicate(a,b){
 return identity(a)===identity(b)||!!(a.req&&a.req===b.req&&clean(a.company)===clean(b.company))||
 (clean(a.company)===clean(b.company)&&clean(a.title)===clean(b.title)&&clean(a.location)===clean(b.location));
}
export const done=j=>['Applied','Interview','Offer','Rejected'].includes(j.status)||!!j.appliedOn;
export function stats(jobs,by){
 const m=new Map();
 for(const j of jobs.filter(done)){
  const when=new Date(j.appliedOn||j.attemptedAt||j.updated),key=by==='source'?j.referral||j.board||host(j.original||j.url)||'Manual':by==='version'?(j.appliedVersion||j.resume?.name||'Main résumé'):by==='role'?j.title:localDay(new Date(when.getTime()-((when.getDay()+6)%7)*86400000));
  if(!m.has(key))m.set(key,{key,n:0,replies:0,interviews:0,offers:0,rejected:0});
  const o=m.get(key),history=[...(j.timeline||[]).map(t=>t.status),j.status];
  o.n++;o.replies+=Number(!!j.replied||history.some(s=>['Interview','Offer','Rejected'].includes(s)));o.interviews+=Number(history.some(s=>['Interview','Offer'].includes(s)));o.offers+=Number(history.includes('Offer'));o.rejected+=Number(j.status==='Rejected');
 }
 return [...m.values()].sort((a,b)=>b.n-a.n)
}
export function calcOffer(v,weights={}){
 const cash=+v.fixed||0,variable=+v.variable||0,first=+v.joining||0,extra=(+v.benefits||0)+(+v.equity||0);
 const net=(+v.inhand||cash/12)-(+v.rent||0)-(+v.travel||0)-(+v.expenses||0);
 const scoring=['role','learn','place','time','salary','terms'],w=scoring.map(k=>Math.max(0,Number(weights[k]??1)));
 return {cash,total:cash+variable+extra,year1:cash+variable+first,net,after:net*12-(+v.moving||0),score:scoring.reduce((n,k,i)=>n+w[i]*(+v[k]||0),0)/(w.reduce((a,b)=>a+b,0)||1)}
}
export function istRange(s){
 return String(s).replace(/\b([01]?\d|2[0-3]):([0-5]\d)\s*(UTC|GMT)\b/ig,(_,h,m)=>{let n=Number(h)*60+Number(m)+330;return String(Math.floor(n/60)%24).padStart(2,'0')+':'+String(n%60).padStart(2,'0')+' IST'+(n>=1440?' next day':'')})
}
export function noticeInfo(text){
 let out=[];
 for(const [key,re] of [['Employer',/company|organisation|employer/i],['Batch',/batch|202[5-9]|graduat/i],['Branch',/branch|B\.?Tech|diploma|B\.?E\b|degree|MBA/i],['Marks',/marks|cgpa|percent|%|backlog/i],['Pay',/ctc|stipend|salary|₹|lpa/i],['Deadline',/deadline|last date|apply by|register by|closing/i]]){
 const lines=text.split(/\n|[;•]/).filter(s=>re.test(s)).slice(0,2);
 if(lines.length)out.push(key+' — '+lines.join(' · ').trim().slice(0,190))
 }
 return out.join('\n')||'No labelled details found. Add the relevant information manually.'
}
export function minutes(v){const t=new Date(v.date+'T'+(v.time||'09:00')).getTime();return [t,t+60000*(+v.duration||30)]}
export function clash(a,b){const [x,y]=minutes(a),[v,w]=minutes(b);return x<w&&v<y}
export function reviewQueue(rows){
 return rows.map(r=>({...r,issues:[
  !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(r.email||'')?'Check email':'',
  rows.some(t=>r!==t&&clean(t.email)===clean(r.email))?'Repeated contact':'',
  r.block?'Do not contact':'',!r.file?'Missing résumé':'',r.person&&!r.body.toLowerCase().includes(r.person.split(' ')[0].toLowerCase())?'Check greeting':'',r.last?'Already contacted':''
 ].filter(Boolean)}));
}
export const sampleExercises=[
 ['Networking','Two simulated VLANs cannot communicate. Draw the topology and list three checks.','Compare IP settings, trunk membership and gateway routes. Include the expected result of each check.'],
 ['SOC','Three simulated alerts arrive together. One involves a privileged account. Rank them and draft an escalation note.','Compare impact, identity, timeline and corroborating evidence. Record the escalation threshold.'],
 ['Mechanical','A shaft diameter is 20 ± 0.02 mm and the bore is 20.05 ± 0.01 mm. Find the clearance range.','Minimum 20.04 − 20.02 = 0.02 mm. Maximum 20.06 − 19.98 = 0.08 mm.'],
 ['HR','Out of 80 interviews, 16 offers and 12 acceptances, calculate two conversion rates and propose a follow-up.','20% interview to offer and 75% offer acceptance. Ask about causes before recommending changes.'],
 ['Excel','Calculate total approved expenses in column B when column A is Approved.','SUMIF(A2:A100,"Approved",B2:B100). Check empty and negative values.'],
 ['SQL','Given orders(customer_id, amount), list customers whose total exceeds 5000.','SELECT customer_id, SUM(amount) FROM orders GROUP BY customer_id HAVING SUM(amount) > 5000.']
];
