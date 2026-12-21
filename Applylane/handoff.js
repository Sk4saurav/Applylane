import {secureURL,portal,identity,manual,priorMatch} from './core.js';
export function labels(j){
  const host=secureURL(j.url)?new URL(j.url).hostname.replace(/^www\./,''):'';
  return [j.board||'',host].filter(Boolean).join(' · ');
}
export function keys(j){
  return [...new Set([identity(j),...(secureURL(j.original)?[identity({url:j.original})]:[])])];
}
export function sameJob(a,b){
  const ids=keys(a);return keys(b).some(k=>ids.includes(k));
}
export function prior(j,records){
  return priorMatch(j,records)||(secureURL(j.original)&&priorMatch({...j,url:j.original},records));
}
export function unopened(j){
  if(!secureURL(j.url))return false;
  return !!(j.lead||j.fromBoard&&!j.linked||manual(j.url)||portal(j.url)==='Company site'&&!j.linked);
}
export function checkForm(job,url,jobs,records){
  if(!secureURL(url)||manual(url))throw Error('Continue to the employer’s HTTPS application form first.');
  if(!job||['Applied','Interview','Offer','Rejected','Check receipt'].includes(job.status))throw Error('Choose an application that is still open.');
  if(prior(job,records)||prior({...job,url},records))throw Error('An earlier application matches this link. Check your records.');
  if(jobs.some(j=>j.id!==job.id&&sameJob(j,{url})))throw Error('That link already belongs to another application.');
}
export function bindChanges(j,url,description){
  const text=String(description||'').trim();
  if(text.length<20||text.length>24000)throw Error('Provide the employer’s job description (20–24,000 characters).');
  const same=j.url===url&&text===j.description;
  return {url,original:j.original||j.url||'',linked:true,lead:false,description:text,status:'Saved',questions:[],
    answers:same?j.answers||[]:[],note:'Employer form connected.'};
}
export function cleanLinks(j){
  const board=String(j.board||'').slice(0,90),original=secureURL(j.original),lead=!!j.lead||String(j.description||'').trim().length<20;
  return {board,original,lead,fromBoard:!!j.fromBoard,linked:false};
}
// Paste job URLs copied by the user, with optional tab-separated or pipe-separated metadata.
// Links are never loaded or followed on paste.
export function linkList(raw){
  const out=[],seen=new Set();let skipped=0;
  for(const row of String(raw).split(/\r?\n/).map(r=>r.trim()).filter(Boolean)){
    const m=row.match(/https:\/\/[^\s|]+/i);
    const url=secureURL(m?.[0]);
    if(!url||url.length>2200||seen.has(identity({url}))||out.length>=50){skipped++;continue}
    const parts=row.replace(m[0],'').split(/\s*[|\t]\s*/).map(t=>t.trim()).filter(Boolean);
    const u=new URL(url),host=u.hostname.replace(/^www\./,'');
    seen.add(identity({url}));
    out.push({url,title:(parts[0]||'Review opening on '+host).slice(0,150),company:(parts[1]||host).slice(0,120),
      location:(parts[2]||'').slice(0,180),description:'',board:'Imported link',lead:true,fromBoard:true});
  }
  return {jobs:out,skipped};
}
export const ashbyBoards=['netgear','meter','gainsight'].map(k=>'https://jobs.ashbyhq.com/'+k);
export function parseAshby(b,payload){
  if(!Array.isArray(payload?.jobs))throw Error('Unexpected Ashby response');
  return payload.jobs.filter(r=>r?.isListed!==false&&r?.title&&portal(r.jobUrl)==='Ashby').map(r=>{
    const desc=String(r.descriptionPlain||'').trim().slice(0,22000);
    const locations=[r.location,...(Array.isArray(r.secondaryLocations)?r.secondaryLocations.map(l=>l.location):[])].filter(Boolean);
    return {company:b.label,title:String(r.title).slice(0,150),url:secureURL(r.jobUrl),board:'Ashby',published:r.publishedAt,pay:r.compensation?.compensationTierSummary||r.compensation?.scrapeableCompensationSalarySummary||'',types:r.employmentType||'',
      location:[...new Set(locations)].join(' · ').slice(0,180),description:desc,lead:desc.length<20,fromBoard:true};
  });
}
export function parseHimalayas(payload,decode){
  if(!Array.isArray(payload?.jobs))throw Error('Unexpected remote job format');
  return payload.jobs.filter(r=>r?.title&&r.companyName&&secureURL(r.applicationLink)&&new URL(r.applicationLink).hostname==='himalayas.app').map(r=>{
    const desc=decode(r.description||r.excerpt||'').trim().slice(0,22000);
    const places=Array.isArray(r.locationRestrictions)?r.locationRestrictions:[];
    const india=places.some(p=>/^(IN|India)$/i.test(p));
    if(places.length&&!india)return null;
    return {company:String(r.companyName).slice(0,120),title:String(r.title).slice(0,150),url:secureURL(r.applicationLink),
      location:india?'Remote · India':'Remote · Worldwide (including India)',description:desc,board:'Himalayas',published:r.pubDate,deadline:r.expiryDate,types:r.employmentType||'',fromBoard:true,lead:desc.length<20};
  }).filter(Boolean);
}
const feedCache=new Map();
export async function feedJSON(url,request=fetch){
  const entry=feedCache.get(url);
  if(entry&&url.startsWith('https://himalayas.app/')&&entry.until>Date.now())return entry.payload;
  const res=await request(url,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(17000)});
  if(!res.ok)throw Error('Feed returned '+res.status+'. Try again later.');
  const payload=await res.json();
  if(feedCache.size>=14)feedCache.clear();
  if(url.startsWith('https://himalayas.app/'))feedCache.set(url,{until:Date.now()+600000,payload});
  return payload;
}
export async function remoteFeed(decode){
  const jobs=[];
  // Fixed queries, never derived from personal profile or résumé data.
  for(const query of ['security','network','software']){
    const data=await feedJSON('https://himalayas.app/jobs/api/search?country=IN&q='+query+'&sort=recent');
    jobs.push(...parseHimalayas(data,decode));
  }
  return jobs;
}
// Remember only the role identifier and the tab opened by this workflow.
// The toolbar click grants temporary access to the page actually selected by the user.
export async function rememberJob(j){
  const url=secureURL(j.original||j.url);
  if(!url)throw Error('No listing saved for this role.');
  const tab=await chrome.tabs.create({url,active:true});
  const entry={job:j.id,until:Date.now()+2*60*60*1000};
  await chrome.storage.session.set({['listing_'+tab.id]:entry});
  return tab.id;
}
export async function linkedRole(id){
  if(!id)return '';
  const tab=await chrome.tabs.get(id);
  const names=[id,tab.openerTabId].filter(Boolean).map(v=>'listing_'+v);
  const stored=await chrome.storage.session.get(names);
  return names.map(n=>stored[n]).find(r=>r?.until>Date.now())?.job||'';
}
