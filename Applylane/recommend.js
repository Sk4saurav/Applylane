import {matches,csv,secureURL} from './core.js';
// Search evidence is kept separate from verified application facts. Only reviewed
// fields in the main profile go into the PDF and the live form.
const simplify=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‐‑–—_-]/g,' ').replace(/\s+/g,' ').trim();
const esc=s=>s.replace(/[.*+?^$()|[\]{}\\]/g,'\\$&');
const phrase=s=>new RegExp('(?:^|[^a-z0-9+#])(?:'+s.split('|').map(a=>esc(simplify(a))).join('|')+')(?=$|[^a-z0-9+#])');
import {domains as categories,normal,classify} from './domains.js';
const alias={
 'SystemVerilog':'system verilog','Penetration testing':'pen testing|pentesting|penetration tester','Application security':'appsec|application security testing|product security','OWASP':'owasp top 10','Cybersecurity':'cyber security','Vulnerability assessment':'vulnerability assessments|vulnerability management','Access control':'rbac|idor|broken access control','SOC':'security operations center|security operations centre','SIEM':'security information and event management','Network engineering':'network engineer|networking','VLAN':'vlans','TCP/IP':'tcp ip|tcp|tcpip','Firewalls':'firewall','Routing':'routers','Machine learning':'ml|machine learning engineer','Scikit-learn':'sklearn','LLM':'llms|large language models','Generative AI':'genai','Data analysis':'data analytics|data analyst','Dashboards':'dashboard','Data pipelines':'data pipeline','REST APIs':'restful|rest api|restful apis|restful api','Node.js':'nodejs|node js','JavaScript':'js','TypeScript':'ts','React':'react.js|reactjs','Next.js':'nextjs','Backend':'back end','Frontend':'front end','Full stack':'fullstack','SQL':'structured query language','ETL':'extract transform load','PostgreSQL':'postgres','Test automation':'automated testing|automation testing','Embedded systems':'embedded|firmware','AWS':'amazon web services','GCP':'google cloud','Kubernetes':'k8s','CI/CD':'ci cd','Go':'golang','Technical support':'support engineer','Software development':'software engineer|software engineering|software developer','Webhooks':'webhook'
};
const terms=[...new Set([...categories.flatMap(c=>c.skills),...csv('Python,PowerShell,Bash,Rust,Ruby,PHP,MongoDB,GitHub Actions,NoSQL,Elasticsearch,Salesforce,SAP,AutoCAD,Excel,Data structures,Algorithms')])];
const extraLow=new Set(csv('HTML,CSS,Git,Excel,Windows,Go,Electronics,Networking,React,Python,JavaScript,SQL,MySQL,Java,C++,Linux,TypeScript'));
const doctorate=/\b(?:ph[.\s]*d|doctorate|doctoral|doctor of philosophy)\b/i;
const signals=new Set(csv('VAPT,CCNA,SIEM,AppSec,Application security,Penetration testing,Machine learning,Network engineering,DevOps,Data analysis'));
const termPatterns=new Map(terms.map(t=>[t,phrase(t+(alias[t]?'|'+alias[t]:''))]));
const firstWords=new Map(terms.map(t=>[t,[t,...(alias[t]||'').split('|').filter(Boolean)].map(w=>simplify(w).match(/[a-z0-9]+/)?.[0])]));
const sourceText=s=>String(s||'').replace(/https?:\/\/\S+|[\w.+-]+@[\w.-]+/gi,' ').slice(0,50000);
function extract(text,patterns){
  const s=simplify(sourceText(text));
  const words=new Set(s.match(/[a-z0-9]+/g)||[]);
  return [...patterns].filter(([t,rx])=>t==='Go'?/\b(Golang|golang|Go (?:programming|developer|engineer)|Go[,/|])\b|(?:^|[|,])\s*Go\s*(?:$|[|,])/m.test(text):(!firstWords.has(t)||firstWords.get(t).some(w=>words.has(w)))&&rx.test(s)).map(([t])=>t);
}
export function cleanSources(s={}){
  const clip=(a,n)=>typeof a==='string'?a.trim().slice(0,n):'';
  return {cv:clip(s?.cv,40000),github:clip(s?.github,150),repos:clip(s?.repos,40000),linkedin:clip(s?.linkedin,40000)};
}
export function infer(user={},s={}){
  const patterns=new Map(termPatterns);
  if(!s.cv)for(const v of csv(user.skills).slice(0,80)){
    if(v.length<2||v.length>40||v.includes('|')||/[@:]/.test(v)||!/[a-z]/i.test(v)||Array.from(patterns.values()).some(re=>re.test(simplify(v))))continue;
    patterns.set(v,phrase(v));
  }
  const parts=[];
  function record(source,detail,text){
    if(!text?.trim())return;
    const skills=extract(text,patterns);
    const title=normal(sourceText(text));
    const roles=categories.filter(c=>!['intern','trainee'].includes(c.id)&&c.title.test(title)).map(c=>c.name);
    if(skills.length||roles.length)parts.push({source,detail,skills,roles});
  }
  if(s.cv)record('Résumé','',s.cv);
  else {
    record('Résumé','Skills',user.skills);
    record('Résumé','Profile',[user.summary,user.education,user.extra].filter(Boolean).join(' '));
    for(const raw of [user.experience,user.projects])for(const block of (raw||'').split(/\n\s*\n/).slice(0,30)){
      record('Résumé',block.split(/[|\n]/)[0].trim().slice(0,50),block);
    }
  }
  for(const line of (s.repos||'').split('\n').slice(0,250)){
    record('GitHub',line.includes(' | ')?line.split(' | ')[0].slice(0,60):'',line);
  }
  record('LinkedIn','',s.linkedin);
  const known=new Set(parts.flatMap(p=>p.skills));
  const roles=categories.map(c=>{
    const covered=c.skills.filter(t=>known.has(t));
    const explicit=parts.some(p=>p.roles.includes(c.name));
    const specialist=(c.name==='RTL Design Engineer'&&covered.length)||covered.some(t=>signals.has(t));
    const strength=(specialist?1:0)+covered.reduce((n,t)=>n+(extraLow.has(t)?.55:1.2),0)+(explicit?2.3:0);
    return {...c,covered,explicit,strength};
  }).filter(c=>!['intern','trainee'].includes(c.id)&&(c.explicit||c.strength>=1.7)).sort((a,b)=>b.strength-a.strength);
  return {parts,known,roles,patterns,doctoral:doctorate.test([s.cv||[user.degree,user.education,user.summary].join(' '),s.linkedin].join(' '))};
}
export function assess(job,model){
  const title=simplify(job.title),skills=extract(job.title+'\n'+(job.description||''),model.patterns);
  const shared=skills.filter(t=>model.known.has(t)),gaps=skills.filter(t=>!model.known.has(t));
  const domains=classify(job),families=categories.filter(c=>domains.includes(c.id));
  const fit=model.roles.find(c=>families.some(f=>f.name===c.name));
  const relevant=shared.filter(t=>!extraLow.has(t)||fit?.skills.includes(t));
  const checkDegree=!model.doctoral&&doctorate.test(title);
  const higherLevel=/\b(?:iii|iv|level [345]|sde [345]|engineer [345]|sr|principal|staff engineer|staff scientist|senior)\b/.test(title);
  const entry=!checkDegree&&!higherLevel&&/\b(intern|internship|trainee|graduate|entry level|junior|fresher|apprentice|new grad|campus|associate|engineer i)\b/.test(title);
  const years=[...(job.description||'').matchAll(/\b(\d{1,2})\s*(?:\+|[-–]\s*\d{1,2})?\s*(?:yrs?|years?)\s+(?:of\s+)?(?:relevant\s+|professional\s+|prior\s+)?experience/ig)].map(m=>+m[1]);
  const minYears=years.length?Math.min(...years):0;
  const titleSkill=shared.some(t=>model.patterns.get(t).test(title)&&(!extraLow.has(t)||/\b(developer|engineer|analyst|programmer|intern)\b/.test(title)));
  const adjacent=!!fit||(!families.length&&shared.length>=2&&relevant.length>=1&&/\b(engineer|developer|analyst|intern|programmer|researcher|specialist|scientist|associate|trainee|consultant)\b/.test(title))||titleSkill;
  const reasons=[];
  for(const source of ['Résumé','GitHub','LinkedIn']){
    const items=model.parts.filter(p=>p.source===source).map(p=>{
      const exact=shared.filter(t=>p.skills.includes(t));
      const evidence=fit?.covered.filter(t=>p.skills.includes(t))||[];
      const affinity=fit&&p.roles.includes(fit.name);
      return {...p,exact,evidence,affinity,weight:exact.length ? 30+exact.length*3+(p.detail&&!['Profile','Skills'].includes(p.detail)?1:0) : evidence.length+(affinity?2:0)};
    }).sort((a,b)=>b.weight-a.weight);
    const p=items[0];if(!p?.weight)continue;
    reasons.push({source,detail:p.detail,match:p.exact.length?'shared':'related',skills:(p.exact.length?p.exact:p.evidence.length?p.evidence:[fit.name]).slice(0,4)});
  }
  const score=(fit?18+Math.min(14,fit.strength*2):0)+Math.min(28,shared.length*4)+Math.min(18,relevant.length*3)+(skills.length?shared.length/Math.max(4,skills.length)*18:0)
    +(entry?12:0)-(minYears>=3?14:0)-(checkDegree?46:0)-(higherLevel?16:0)-(job.lead?5:0);
  return {domains,role:fit?.name,shared,gaps,reasons,adjacent,score,entry,minYears,checkDegree,higherLevel};
}
export function rankJobs(items,filter,model){
  if(filter.ignoreExclusions==='on')filter={...filter,exclude:''};
  const data=[],chosen=!filter.domains||filter.domains==="*"?null:new Set(filter.domains.split(","));
  for(const j of items){
    if(!matches(j,{...filter,terms:''}))continue;
    const titleHit=!!filter.terms?.trim()&&matches(j,filter),match=assess(j,model);
    const mode=filter.mode||'both';
    if(chosen&&!match.domains.some(k=>chosen.has(k)))continue;
    if(mode!=='all'&&(mode==='profile'||filter.terms?.trim())&&(mode==='profile'?!match.adjacent:mode==='titles'?!titleHit:!titleHit&&!match.adjacent))continue;
    data.push({...j,match:{...match,titleHit,score:match.score+(titleHit&&filter.terms?.trim()?14:0)}});
  }
  return data.sort((a,b)=>b.match.score-a.match.score||a.title.localeCompare(b.title));
}
export function githubUser(value){
  const raw=String(value||'').trim();let name=raw.replace(/^@/,'');
  if(/^https?:\/\/|^(?:www\.)?github\.com\//i.test(raw)){
    try{const u=new URL(raw.includes('://')?raw:'https://'+raw);
      if(!/^(www\.)?github\.com$/i.test(u.hostname)||u.username||u.password||u.port)return '';
      name=u.pathname.split('/')[1];
    }catch{return ''}
  }
  return /^(?!-)[a-z\d-]{1,39}(?<!-)$/i.test(name)&&!['topics','settings','orgs','search','login','features','explore','marketplace'].includes(name.toLowerCase())?name:'';
}
export function profileLinks(text='',links=[]){
  const all=[...links,...(text.match(/(?:https?:\/\/)?(?:www\.)?(?:github\.com\/[\w-]+|linkedin\.com\/in\/[\w%.-]+)/ig)||[])];
  let github='',linkedin='';
  for(let s of all){
    if(!/^https?:\/\//i.test(s))s='https://'+s;
    const name=githubUser(s);if(!github&&name)github='https://github.com/'+name;
    const li=s.match(/^https?:\/\/(?:[a-z]+\.)?linkedin\.com\/in\/([\w%.-]+)/i);
    if(li&&!linkedin)linkedin='https://www.linkedin.com/in/'+li[1].replace(/\.+$/,'');
  }
  return {github,linkedin};
}
export function repoLines(data){
  return data.filter(r=>!r.fork&&!r.archived&&!r.private&&!r.disabled&&r.name).map(r=>[
    r.name,r.language,(r.topics||[]).slice(0,16).join(', '),r.description
  ].filter(Boolean).map(s=>String(s).replace(/[\r\n|]+/g,' ').trim().slice(0,240)).join(' | '));
}
export async function githubRepos(value,request=fetch){
  const name=githubUser(value);
  if(!name)throw Error('Enter a GitHub username or a github.com profile URL.');
  const rows=[];
  for(let page=1;page<=2;page++){
    const r=await request(`https://api.github.com/users/${name}/repos?type=owner&sort=pushed&per_page=100&page=${page}`,{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
    if(!r.ok)throw Error(r.status===404?'GitHub user not found. Check the username.':[403,429].includes(r.status)?'GitHub limited this request. Paste project details or try again later.':'GitHub returned '+r.status+'. You can paste project details below.');
    const data=await r.json();
    if(!Array.isArray(data))throw Error('GitHub returned an unexpected response.');
    rows.push(...repoLines(data));
    if(data.length<100)break;
  }
  if(!rows.length)throw Error('No original public repositories found. Paste your projects below instead.');
  return {name,projects:rows.join('\n').slice(0,40000)};
}
export function linkedSearch(role,location='India'){
  const u=new URL('https://www.linkedin.com/jobs/search/');
  u.searchParams.set('keywords',role);if(location)u.searchParams.set('location',location.split(',')[0].trim());return u.href;
}
export const communityURL='https://github.com/Sarthzk/internship-tracker';
export function parseLeads(raw){
  const list=Array.isArray(raw)?raw:Array.isArray(raw?.listings)?raw.listings:Object.values(raw?.listings||raw||{});
  if(!list.length)return [];
  if(!list.some(r=>r?.status&&r?.title&&r?.url))throw Error('Listing format changed. Open the GitHub directory directly.');
  return list.filter(r=>r?.status==='open'&&!r.closed_at&&r.company&&r.title&&secureURL(r.url)).map(r=>({
    company:String(r.company).slice(0,120),title:String(r.title).slice(0,150),location:[...new Set([...(Array.isArray(r.locations)?r.locations:[]),r.is_remote?'Remote':''].filter(Boolean))].join(', ').slice(0,180),
    description:'',url:secureURL(r.url),lead:true
  }));
}
export async function getLeads(request=fetch){
  const r=await request('https://raw.githubusercontent.com/Sarthzk/internship-tracker/main/data/listings.json',{cache:'no-store',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',signal:AbortSignal.timeout(15000)});
  if(!r.ok)throw Error('The GitHub internship list returned '+r.status+'.');
  return parseLeads(await r.json());
}
