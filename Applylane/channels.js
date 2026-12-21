import {secureURL} from './core.js';
import {feedJSON,parseHimalayas} from './handoff.js';
export const networks={
 wwr:['We Work Remotely','https://weworkremotely.com/remote-jobs.rss'],
 remotive:['Remotive','https://remotive.com/api/remote-jobs'],
 remoteok:['Remote OK','https://remoteok.com/api'],
 arbeit:['Arbeitnow','https://www.arbeitnow.com/api/job-board-api']
};
function card(title,company,url,location,description,board,posted,types='',pay=''){
 const body=String(description||'').slice(0,20000);
 return {title:String(title||'').trim().slice(0,150),company:String(company||'').trim().slice(0,110),location:String(location||'').slice(0,190),url:secureURL(url),board,published:posted,types,pay,description:body,lead:body.length<20,fromBoard:true}
}
const good=j=>j.title&&j.company&&j.url;
export function xmlJobs(raw,board,decode){
 if(/<!DOCTYPE|<!ENTITY/i.test(raw)||raw.length>12000000)throw Error('Use a smaller standard XML job feed.');
 const rows=raw.match(/<(item|entry|job|position)\b[^>]*>[\s\S]*?<\/\1\s*>/gi)||[];
 if(!rows.length)throw Error('No RSS items or XML jobs found.');
 return rows.slice(0,1200).map(row=>{
  const field=(...keys)=>{for(const k of keys){const x=row.match(new RegExp('<'+k+'\\b[^>]*>([\\s\\S]*?)<\\/'+k+'>','i'));if(x)return decode(x[1].replace(/<!\[CDATA\[|\]\]>/g,''))}return ''};
  const title=field('title','name','job_title'),[a,...b]=title.split(': '),loc=field('region','location','city','country');
  const url=field('link','url','apply_url','application_url','job_url')||row.match(/<link[^>]+href="([^"]+)"/i)?.[1];
  return card(b.join(': ')||a,field('company','company_name','employer')||(b.length?a:board),url,board==='We Work Remotely'?'Remote '+loc:loc,field('description','content','summary'),board,field('pubDate','date','published'));
 }).filter(good);
}
export function remoteRows(key,data,decode){
 const board=networks[key][0];
 if(key==='wwr')return xmlJobs(data,board,decode);
 const arr=key==='remotive'?data.jobs:key==='arbeit'?data.data:data;
 if(!Array.isArray(arr))throw Error('Feed format not supported.');
 return arr.filter(j=>j.title||j.position).map(j=>{
  const loc=j.candidate_required_location||j.location||'';
  return card(j.title||j.position,j.company_name||j.company,j.url,(key!=='arbeit'||j.remote?'Remote · ':'')+(/^(worldwide|anywhere|global)$/i.test(loc)?loc+' · India':loc),decode(j.description),board,j.publication_date||j.date||j.created_at,j.job_type||j.job_types?.join(' '),j.salary||'')
 }).filter(good)
}
export async function remoteRequest(k,decode,fetcher=fetch){
 const [,url]=networks[k],key='remote-'+k;
 const cache=globalThis.caches?await caches.open('applylane-public-v2'):null;
 const last=await cache?.match(url);
 if(last&&Date.now()-Number(last.headers.get('x-timestamp'))<(k==='remotive'?21600000:3600000))return last.json();
 const r=await fetcher(url,{credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(16000)});
 if(!r.ok)throw Error('Feed unavailable ('+r.status+').');
 const data=remoteRows(k,k==='wwr'?await r.text():await r.json(),decode);
 if(cache)try{await cache.put(url,new Response(JSON.stringify(data),{headers:{'x-timestamp':String(Date.now())}}))}catch{}
 return data;
}
export function recruitee(b,data,decode){
 if(!Array.isArray(data.offers))throw Error('Check the public Recruitee board.');
 return data.offers.filter(x=>x.published!==false).map(x=>card(x.title,b.label,x.careers_url||x.careers_apply_url,[x.city,x.country,x.remote?'Remote':''].filter(Boolean).join(', '),decode([x.description,x.requirements].filter(Boolean).join('\n')),b.kind,x.published_at,x.employment_type)).filter(good);
}
export async function smartPages(initial,url,pages,load=feedJSON){
 const all=[...(initial.content||[])],total=+initial.totalFound||+initial.total||all.length;
 const limit=Math.max(1,Math.min(10,+pages||1));let warning='';
 for(let page=1;page<limit&&all.length<total;page++){
  try{
   const next=await load(url+'&offset='+all.length);
   if(!next.content?.length||next.content[0]?.id===initial.content[0]?.id){warning='No additional page returned';break}
   all.push(...next.content)
  }catch{warning='Additional page unavailable';break}
 }
 return {content:all,total,warning};
}
export async function himalayas(f,decode){
 const url=new URL('https://himalayas.app/jobs/api/search');url.searchParams.set('country','IN');url.searchParams.set('sort','recent');
 if(f.remoteTerm?.trim())url.searchParams.set('q',f.remoteTerm.trim().slice(0,90));
 return parseHimalayas(await feedJSON(url.href),decode);
}
