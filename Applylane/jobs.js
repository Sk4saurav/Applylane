import {networks,remoteRequest,recruitee,himalayas,smartPages} from './channels.js';
import {runFilters} from './discovery.js';
import {ashbyBoards,parseAshby,remoteFeed,feedJSON} from './handoff.js';
import {getLeads,rankJobs,infer} from './recommend.js';
import {secureURL,identity,portal} from './core.js';
export const industryBoards=['AECOM2','BoschGroup','AccorHotel','DrReddysLaboratoriesLimited','WNSGlobalServices144','SGS','Eurofins'].map(k=>'https://jobs.smartrecruiters.com/'+k);
export function boardURL(s){
  const url=secureURL(s);
  if(!url)throw Error('Use a Greenhouse, Lever, SmartRecruiters or Ashby board URL beginning with https://');
  const u=new URL(url),key=u.pathname.split('/')[1];
  if(/^[a-z0-9-]+\.recruitee\.com$/.test(u.hostname))return {label:u.hostname.split('.')[0],key:u.hostname,kind:'Recruitee',endpoint:'https://'+u.hostname+'/api/offers/'};
  if(!/^[a-zA-Z0-9_-]+$/.test(key))throw Error('Missing company name in board URL');
  const label=({BoschGroup:'Bosch',AECOM2:'AECOM',AccorHotel:'Accor',DrReddysLaboratoriesLimited:'Dr Reddy’s',WNSGlobalServices144:'WNS',SGS:'SGS',instawork:'Instawork',globalizationpartners:'G-P',shipbobinc:'ShipBob',netgear:'NETGEAR',meter:'Meter',gainsight:'Gainsight',cloudsek:'CloudSEK',fampay:'Fam',cloudflare:'Cloudflare',razorpaysoftwareprivatelimited:'Razorpay',meesho:'Meesho',zeta:'Zeta'})[key]||key[0].toUpperCase()+key.slice(1);
  if(u.hostname==='jobs.smartrecruiters.com')return {label,key,kind:'SmartRecruiters',endpoint:'https://api.smartrecruiters.com/v1/companies/'+key+'/postings?country=in&limit=100'};
  if(u.hostname==='jobs.ashbyhq.com')return {label,key,kind:'Ashby',endpoint:'https://api.ashbyhq.com/posting-api/job-board/'+key};
  if(['job-boards.greenhouse.io','boards.greenhouse.io'].includes(u.hostname))return {label,key,kind:'Greenhouse',endpoint:'https://boards-api.greenhouse.io/v1/boards/'+key+'/jobs?content=true'};
  if(['jobs.lever.co','jobs.eu.lever.co'].includes(u.hostname))return {label,key,kind:'Lever',endpoint:'https://'+u.hostname.replace('jobs.','api.')+'/v0/postings/'+key+'?mode=json'};
  throw Error('Only Greenhouse, Lever, SmartRecruiters and Ashby board feeds are supported. Use Add job for other sites.');
}
export function plain(text){
  // Decode entities as text only. Do not load any linked assets or parse active markup.
  if(typeof document==='undefined')return String(text||'').replace(/&lt;/g,'<').replace(/&gt;/g,'>').replace(/<[^>]+>/g,' ').replace(/&nbsp;/g,' ').replace(/&amp;/g,'&').trim();
  const ta=document.createElement('textarea');
  ta.innerHTML=String(text||'').replace(/</g,'&lt;');
  const clean=ta.value.replace(/<\/?(p|li|div|h\d|br|ul|ol|tr)\b[^>]*>/ig,'\n').replace(/<[^>]*>/g,' ');
  ta.innerHTML=clean.replace(/</g,'&lt;');return ta.value.replace(/[^\S\n]+/g,' ').replace(/\n\s*\n/g,'\n').trim();
}
export function parseJobs(b,data,decode=plain){
  if(b.kind==='Recruitee')return recruitee(b,data,decode);
  if(b.kind==='Ashby')return parseAshby(b,data);
  if(b.kind==='SmartRecruiters'){
    if(!Array.isArray(data.content))throw Error('Unexpected posting format');
    return data.content.filter(j=>/^\d+$/.test(j?.id)&&j.name&&/^(in|india)$/i.test(j.location?.country||'')).map(j=>({
      published:j.releasedDate,req:j.refNumber||'',types:j.typeOfEmployment?.label||'',title:String(j.name).trim().slice(0,150),company:String(j.company?.name||b.label).slice(0,120),
      location:[j.location.city,j.location.region,'India',j.location.remote?'Remote':''].filter(Boolean).join(', ').slice(0,180),
      department:String(j.department?.label||'').slice(0,120),
      url:'https://jobs.smartrecruiters.com/'+b.key+'/'+j.id,lead:true,board:b.kind,fromBoard:true,description:''
    }));
  }
  const gh=b.kind==='Greenhouse',items=gh?data.jobs:data;
  if(!Array.isArray(items))throw Error('Unexpected response');
  return items.filter(j=>j.id).map(j=>{
    const url=gh?j.absolute_url:(j.hostedUrl||j.applyUrl);
    return {company:b.label,board:b.kind,boardKey:b.key,sourceId:String(j.id),published:gh?j.first_published:j.createdAt,req:gh?j.requisition_id:'',types:j.categories?.commitment||'',lead:gh&&!j.content,pay:j.salaryRange?[j.salaryRange.currency,j.salaryRange.min,'–',j.salaryRange.max,j.salaryRange.interval].join(' '):'',title:String(gh?j.title:j.text).slice(0,150),url:secureURL(url),
      location:String((gh?j.location?.name:j.categories?.location)||'').slice(0,180),
      description:decode(gh?j.content:[j.descriptionPlain||j.description,...(j.lists||[]).map(l=>l.text+'\n'+l.content),j.additionalPlain].filter(Boolean).join('\n')).slice(0,22000)};
  }).filter(j=>j.url&&j.title);
}
export async function smartDescription(job,request=fetch,decode=plain){
  if(job.board==='Greenhouse'&&/^[\w-]+$/.test(job.boardKey||'')&&/^\d+$/.test(job.sourceId||'')){
    const payload=await feedJSON('https://boards-api.greenhouse.io/v1/boards/'+job.boardKey+'/jobs/'+job.sourceId,request);
    const text=decode(payload.content);if(String(payload.id)!==job.sourceId||text.length<20)throw Error('Verify the posting manually.');
    return text.slice(0,22000)
  }
  const m=secureURL(job.url).match(/^https:\/\/jobs\.smartrecruiters\.com\/([\w-]+)\/(\d+)$/);
  if(!m)throw Error('Open the original posting to review its description.');
  const response=await feedJSON('https://api.smartrecruiters.com/v1/companies/'+m[1]+'/postings/'+m[2],request);
  const sections=response?.jobAd?.sections;
  const description=['jobDescription','qualifications','additionalInformation'].map(k=>sections?.[k]?.text).filter(Boolean).map(v=>decode(v)).join('\n\n').trim().slice(0,22000);
  if(String(response?.id)!==m[2]||description.length<20)throw Error('Check the full description on the employer site.');
  return description;
}
export async function getJobs(filter,progress=()=>{},model=infer()){
  const boards=[...new Set([...(filter.boards||'').split('\n'),...(filter.industry==='on'?industryBoards:[]),...(filter.ashby==='on'?ashbyBoards:[])].map(s=>s.trim()).filter(Boolean))];
  const community=filter.community==='on',tasks=boards.map(url=>({url}));if(community)tasks.push({community:true});
  if(filter.remote==='on')tasks.push({remote:true});
  for(const k of Object.keys(networks))if(filter[k]==='on')tasks.push({extra:k});
  if(!tasks.length)throw Error('Add a company board or enable the GitHub directory.');
  const results=new Map(),errors=[],feeds=[];let i=0,finished=0;
  const worker=async()=>{
    while(i<tasks.length){
      const task=tasks[i++];progress(Math.min(finished+1,tasks.length),tasks.length);
      let coverage="",label=task.extra?networks[task.extra][0]:task.url||(task.remote?'Himalayas':'GitHub internship list');
      try{
        let postings;
        if(task.extra)postings=await remoteRequest(task.extra,plain);
        else if(task.community)postings=(await getLeads()).map(j=>({...j,board:'GitHub directory',fromBoard:true}));
        else if(task.remote)postings=await himalayas(filter,plain);
        else{
          const b=boardURL(task.url);
          label=b.label+' · '+b.kind;
          if(b.kind==='Greenhouse'&&filter.lean==='on')b.endpoint=b.endpoint.replace('?content=true','');
          if(b.kind==='Ashby')postings=parseAshby(b,await feedJSON(b.endpoint+(filter.recomp==='on'?'?includeCompensation=true':'')));
          else {
          const response=await fetch(b.endpoint,{cache:'no-store',credentials:'omit',redirect:'error',referrerPolicy:'no-referrer',signal:AbortSignal.timeout(18000)});
          if(!response.ok)throw Error(response.status===429?'Rate limited. Try again later.':'Board returned '+response.status);
          let payload=await response.json();
          if(b.kind==='SmartRecruiters'){
            payload=await smartPages(payload,b.endpoint,filter.pages);
            coverage=payload.content.length+' of '+payload.total+' read'+(payload.content.length<payload.total?' · '+(payload.warning||'limited'):'');
          }
          postings=parseJobs(b,payload);
          if(filter.department&&b.kind==='SmartRecruiters')postings=postings.filter(x=>x.department.toLowerCase().includes(filter.department.toLowerCase()));
          }
        }
        feeds.push({label,count:postings.length,coverage});
        for(const j of postings){
          const id=identity(j);
          if(!results.has(id)||results.get(id).lead&&!j.lead)results.set(id,j);
        }
      }catch(e){errors.push(label+' — '+e.message)}
      finally{finished++}
    }
  };
  await Promise.all(Array.from({length:Math.min(3,tasks.length)},worker));
  return {...runFilters([...results.values()],filter,model),inventory:[...results.values()].map(j=>({id:identity(j),company:j.company,title:j.title,url:j.url,location:j.location})),errors,feeds,count:results.size};
}
export async function verifyPosting(job,request=fetch){
 if(!secureURL(job.url))return '';
 const u=new URL(job.url),kind=portal(job.url),[,board,id,ghId]=u.pathname.split('/');
 if(!/^[\w-]+$/.test(board))return '';
 let url='';
 if(kind==='Greenhouse')url='https://boards-api.greenhouse.io/v1/boards/'+board+'/jobs/'+ghId;
 if(kind==='Lever')url='https://'+u.hostname.replace('jobs.','api.')+'/v0/postings/'+board+'/'+id+'?mode=json';
 if(kind==='Ashby')url=boardURL(job.url).endpoint;
 if(kind==='SmartRecruiters'&&/^\d+$/.test(id))url='https://api.smartrecruiters.com/v1/companies/'+board+'/postings/'+id;
 if(!url)return '';
 try{
  const res=await request(url,{cache:'no-store',credentials:'omit',redirect:'error',signal:AbortSignal.timeout(12000)});
  if([404,410].includes(res.status))return 'Posting no longer found. Check for closure or reposting.';
  if(!res.ok)throw Error();
  const body=await res.json();
  const a=kind==='Ashby'?body.jobs?.find(x=>x.isListed!==false&&x.jobUrl&&identity({url:x.jobUrl})===identity(job)):body;
  if(!a||kind!=='Ashby'&&String(a.id)!==String(kind==='Greenhouse'?ghId:id))return 'Opening missing or changed. Verify the employer posting.';
  if((a.title||a.text||a.name||'').trim().toLowerCase()!==job.title.trim().toLowerCase())return 'Posting title changed. Review the employer description.';
  return ''
 }catch{return 'Employer feed unavailable. Verify manually before retrying.'}
}
export function inspectPage(){
  const val=sel=>document.querySelector(sel)?.innerText?.trim()||'';
  let data;
  for(const tag of document.querySelectorAll('script[type="application/ld+json"]')){
    try{const obj=JSON.parse(tag.textContent);
      data=[...(Array.isArray(obj)?obj:[obj]),...(obj['@graph']||[])].find(o=>o?.['@type']==='JobPosting');if(data)break;
    }catch{}
  }
  const org=data?.hiringOrganization?.name||val('.company-name,[data-testid="company-name"]')||'';
  const title=data?.title||val('[data-automation-id="jobPostingHeader"],.posting-headline h2,.job__title h1,h1')||document.title;
  let text=data?.description||val('[data-automation-id="jobPostingDescription"],.job__description,#content,.posting-page .section-wrapper.page-full-width,.posting-page .content, [data-testid="job-description"],.job-description,article,main');
  // Application field labels are not a job description.
  if(location.hostname==='jobs.smartrecruiters.com'&&location.pathname.startsWith('/oneclick-ui/'))text='';
  return {url:location.href,title:String(title).slice(0,160),company:String(org).slice(0,128),location:String(data?.jobLocation?.address?.addressLocality||val('.posting-categories .location,.job__location')||'').slice(0,140),description:String(text||'').slice(0,30000)};
}
export async function capture(tabId){
  const tab=await chrome.tabs.get(tabId),type=portal(tab.url);
  if(!secureURL(tab.url))throw Error('Open an HTTPS job posting and click the extension icon in that tab.');
  if(['LinkedIn','Naukri','Indeed','Himalayas'].includes(type))return {url:tab.url,company:'',title:'',description:'',location:''};
  const [r]=await chrome.scripting.executeScript({target:{tabId},func:inspectPage});
  const job=r.result;job.description=plain(job.description).slice(0,22000);return job;
}
