import {createDesk} from './desk.js';
import {extraFields,explainFacts,enrich} from './discovery.js';
import {prepareProfile,resumeFor,readDocument} from './documents.js';
import {clearSpace,checkActive} from './space.js';
import {inspectOne} from './runner.js';
import {done} from './actions.js';
import {summary,domainControl,picker,pickValue,updatePicker,resultDomains,domainTags,portalRoles} from './domain-ui.js';
import {interval,due,observe} from './updates.js';
import {questions,formats,buildDraft,learn,skillReport,taskTypes,localDay,plusDays,reminder,onStatus,agenda,calendar,cleanPlan} from './coach.js';
import {labels,keys,sameJob,prior,unopened,checkForm,bindChanges,linkList,rememberJob,linkedRole,cleanLinks} from './handoff.js';
import {infer,assess,cleanSources,githubUser,githubRepos,profileLinks,linkedSearch,communityURL} from './recommend.js';
import {icon as I} from './icons.js';
import {cleanHistory,priorMatch,safe as E,fullName,defaults,blank,cleanProfile,parseResume,tailor,secureURL,portal,manual,direct,identity,destination,sampleProfile,sampleJob} from './core.js';
import {catalogCSV} from './domains.js';
import {getJobs,capture,smartDescription,verifyPosting} from './jobs.js';
import {makePDF,layout,preview,pdfText} from './pdf.js';
import {get,set,installed,locked,runOne,base64,taskFor,fileName,viewPortal,bindTab} from './runner.js';
import {handleForm} from './portal.js';
const $=s=>document.querySelector(s),root=$('#shell'),modal=$('#modal');
const pages={home:['Applications','LayoutDashboard'],find:['Find jobs','Search'],tools:['Career tools','SlidersHorizontal'],planner:['Planner','CalendarDays'],gaps:['Skill gaps','ChartNoAxesColumn'],profile:['My profile','UserRound'],settings:['Preferences','SlidersHorizontal'],help:['Help & privacy','CircleHelp']};
const stages=['Saved','Needs input','Ready','Check receipt','Applied','Interview','Offer','Rejected'];
let sources=cleanSources(await get('sources')),sourceDraft=null;
const storedFilters=await get('filter')||{};
const newFilters={...defaults,pages:'2',ashby:'on',remote:'off',every:'0',industry:'on',domains:'*',mode:'all'};
let user=cleanProfile(await get('profile')),filter={...newFilters,...storedFilters,...(storedFilters.domains?{}:{mode:'all'})},jobs=await get('jobs')||[];
let page='home',status='',query='',highlight=new Set(),current=null,results=null,limit=25,searching=false,source=0,linkJob='',busy=false,stop=false,timer;
const button=(ac,label,ico='',cls='',id='')=>`<button type="button" class="${cls}" data-action="${ac}" data-id="${E(id)}" title="${E(label)}">${ico?I(ico):''}${E(label)}</button>`;
const ib=(ac,title,ico,id='')=>`<button type="button" class="iconbtn" data-action="${ac}" data-id="${E(id)}" title="${E(title)}" aria-label="${E(title)}">${I(ico)}</button>`;
const nav=k=>`<button class="navbtn ${page===k?'active':''}" data-action="nav" data-id="${k}" title="${desk.t(pages[k][0])}" aria-label="${desk.t(pages[k][0])}">${I(pages[k][1],19)}<span>${desk.t(pages[k][0])}</span>${k==='planner'&&todayDue().length?`<span class="count">${todayDue().length}</span>`:''}${k==='home'&&jobs.length?`<span class="count">${jobs.length}</span>`:''}</button>`;
const link=(url,label,ico='ExternalLink',cls='btn small')=>secureURL(url)?`<a class="${cls}" target="_blank" rel="noreferrer noopener" href="${E(url)}">${E(label)} ${I(ico,16)}</a>`:'';
const badge=s=>`<span class="status ${s.toLowerCase().replace(/[^a-z]/g,'')}">${E(s)}</span>`;
const notice=(msg,type='',ico='Info')=>`<div class="notice inline ${type}">${I(ico)}<div class="grow">${msg}</div></div>`;
const field=(key,title,value='',type='text',attr='',hint='')=>`<label>${E(title)}${type==='area'?`<textarea name="${key}" ${attr}>${E(value)}</textarea>`:`<input type="${type}" name="${key}" value="${E(value)}" ${attr}>`}${hint?`<span class="sub">${E(hint)}</span>`:''}</label>`;
const heading=(title,sub,acts='')=>`<div class="between pagehead"><div><h1>${E(title)}</h1><p class="muted">${E(sub)}</p></div>${acts?`<div class="actions">${acts}</div>`:''}</div>`;
const empty=(ico,title,msg,act='')=>`<div class="empty"><div class="tile">${I(ico,22)}</div><h3>${E(title)}</h3><p>${E(msg)}</p>${act}</div>`;
const data=form=>Object.fromEntries(new FormData(form));
const tags=(list,cls='')=>`<div class="taglist">${list.map(v=>`<span class="tag ${cls}">${E(v)}</span>`).join('')}</div>`;
const byId=id=>jobs.find(j=>j.id===id);
const date=t=>new Date(t).toLocaleDateString('en-IN',{month:'short',day:'numeric'});
let historyList=cleanHistory(await get('history')),pendingHistory=null;
const pastJob=j=>prior(j,historyList);
const canRun=j=>!j.closed&&!j.archived&&!locked(j)&&!manual(j.url)&&!j.lead&&!(j.fromBoard&&!j.linked&&!direct(j.url))&&!pastJob(j);
function toast(msg){
  if(modal.open){
    const box=$('#modalerror');if(box){box.hidden=false;box.innerHTML=notice(E(msg),'warn');box.scrollIntoView({block:'nearest'});return}
  }
  clearTimeout(timer);$('#toast').textContent=msg;$('#toast').className='show';timer=setTimeout(()=>$('#toast').className='',4600);
}
function dialog(title,html){
  modal.innerHTML=`<div class="cardhead between"><h2>${E(title)}</h2>${busy?'':ib('close','Close','X')}</div><div class="dialogbody stack"><div id="modalerror" hidden></div>${html}</div>`;
  if(!modal.open)modal.showModal();modal.scrollTop=0;
}
function saveFile(name,content,type){
  const url=URL.createObjectURL(new Blob([content],{type})),a=document.createElement('a');a.href=url;a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
async function mutate(fn){
  return navigator.locks.request('applylane-store',async()=>{
    await checkActive();const state=await get('jobs')||[];fn(state);
    await set('jobs',state);jobs=state;
    if(current&&current.id!=='demo')current=byId(current.id);
  });
}
async function update(job,changes){
  await mutate(state=>{
    const ref=state.find(j=>j.id===job.id);
    if(ref&&ref.updated!==job.updated)throw Error('This job changed in another tab. Reload before continuing.');
    if(!ref)throw Error('This job was removed in another window.');
    if(changes.status&&changes.status!==ref.status){
      if(!changes.tasks)changes.tasks=onStatus(ref,changes.status).filter(t=>!ref.replied||!t.automatic||t.done);
      changes.timeline=[...ref.timeline||[],{at:Date.now(),status:changes.status}].slice(-80);
      changes.lane='';changes.laneAt=Date.now();
      if(!ref.appliedOn&&done({status:changes.status})){changes.appliedOn=Date.now();changes.appliedVersion=ref.resume?.name||'Main résumé'}
    }
    if(changes.description!==undefined&&changes.description!==ref.description){
      if(ref.description)changes.revisions=[{at:ref.updated,text:ref.description},...ref.revisions||[]].slice(0,12);
      changes.facts=enrich({...ref,...changes},filter);changes.dismissed=false;
    }
    Object.assign(ref,changes,{updated:Math.max(Date.now(),(ref.updated||0)+1)});
  });
  Object.assign(job,byId(job.id));
}
async function add(job){
  let saved,already=false;
  await mutate(state=>{
    saved=state.find(v=>sameJob(v,job));
    if(saved){already=true;return}
    saved={...job,id:crypto.randomUUID(),created:Date.now(),updated:Date.now(),status:'Saved',questions:[],answers:[]};state.unshift(saved);
  });
  if(already)toast('Already saved. Open the existing application to continue.');
  return saved;
}
function render(){
  document.title='Applylane · '+(current?.title||pages[page][0]);
  root.innerHTML=`<aside><div class="brand"><img alt="" src="icons/logo.svg"><span>Applylane</span></div>
    <div class="navlabel">Workspace</div>${nav('home')}${nav('find')}${nav('tools')}${nav('planner')}${nav('gaps')}${nav('profile')}
    <div style="height:18px" class="navlabel"></div>${nav('settings')}${nav('help')}
    <div class="grow"></div><div class="local inline">${I('LockKeyhole',16)}<span>Stored locally</span></div>
    <div class="user inline"><div class="avatar">${user.first?E((user.first[0]+(user.last[0]||'')).toUpperCase()):I('UserRound')}</div>
    <div class="grow"><b>${E(fullName(user)||'Your profile')}</b><small>${user.email?'On this device':'Set up your details'}</small></div>${ib('nav','My profile','ChevronRight','profile')}</div></aside>
    <main><div class="top between"><div class="inline crumb">${E(desk.spaceName())} ${I('ChevronRight',15)} <b>${desk.t(pages[page][0])}</b></div>
    <div class="inline">${!installed?button('transfer','Use auto-apply','Monitor','small'):''}${button('practice','Practice run','FlaskConical','quiet small')}${ib('nav','Help & privacy','CircleHelp','help')}</div></div>
    <div class="content">${source?`<div class="between notice" style="margin-bottom:20px"><div class="inline">${I('MousePointerClick')} A browser tab is connected.</div><div class="actions">${jobs.some(j=>!locked(j))?button('route','Connect employer form','Link','primary'):''}${button('capture','Use this tab','ScanText','small')}${ib('dismiss','Disconnect','X')}</div></div>`:''}
    ${current?detail(current):({home,find,profile,settings,help,planner,gaps,tools:desk.view})[page]()}</div></main>`;
}
function go(k,j=null){if(page==='tools'&&k!=='tools')desk.release();if(k==='home'&&!j)linkJob='';filterDirty=false;if(k!=='profile'){pendingHistory=null;sourceDraft=null}if(modal.open)modal.close();page=k;current=j;render();window.scrollTo(0,0);if(k==='find')queueMicrotask(autoRefresh)}
function home(){
  const intro=heading(desk.t('Applications'),'Tailor your résumé and track each application from one place.',button('d-tab',desk.t('Career tools'),'SlidersHorizontal','small','start')+button('links','Import links','Link')+button('add','Add job','Plus','primary'));
  if(!jobs.length){
    const ready=!!user.email;
    const step=(ico,t,b,ac,label,id='')=>`<div class="step inline"><div class="tile">${I(ico,22)}</div><div class="grow"><h3>${t}</h3><p class="muted">${b}</p></div>${button(ac,label,'','link',id)}</div>`;
    return intro+`<div class="hero"><div class="copy"><div class="eyebrow">${ready?'Profile saved':'Getting started'}</div>
    <h2>${ready?'Find your first role':'Start with your résumé'}</h2>
    <p>${ready?'Search across all job domains, choose specific fields or add an opening from a career site.':'Add your résumé, GitHub projects and LinkedIn experience to find related roles and tailor each application.'}</p>
    <div class="row">${ready?button('nav','Find jobs','Search','primary','find')+button('add','Paste a job','Plus','quiet'):button('import','Import profile','Upload','primary')+button('nav','Enter manually','Pencil','quiet','profile')}</div></div>
    <img src="icons/flight.svg" alt=""></div>
    <div class="between sectiontitle"><h2>Get started</h2>${installed?button('nav','How it works','CircleHelp','link','help'):button('transfer','Get Chrome extension','Monitor','link')}</div>
    <div class="card">${step('Search','Discover related roles','Use your résumé, GitHub repositories and LinkedIn skills to rank openings.','nav','Find jobs','find')}
    ${step('FileText','Preview a tailored résumé','See how your skills and projects match a sample role.','demo','Preview')}
    ${step('MessagesSquare','Practise an interview','Try six questions and see how to structure your answers.','interview','Try sample','demo')}
    ${step('Send','Try auto-apply','Fill a practice form and answer a missing question. Nothing leaves this device.','practice','Try it')}</div>`;
  }
  return intro+`<div class="stats">${[['','All jobs','BriefcaseBusiness'],['Needs input','Needs input','MessageCircleQuestion'],['Check receipt','Check receipt','Clock3'],['Applied','Applied','CircleCheck']].map(([k,t,ic])=>`<button class="card ${status===k?'selected':''}" data-action="filter" data-id="${k}"><span>${t}<b>${jobs.filter(j=>!k||j.status===k).length}</b></span><span class="tile">${I(ic,20)}</span></button>`).join('')}</div>
    ${agenda(jobs.filter(j=>!j.archived&&!j.closed)).some(t=>!t.done)?`<div class="between today-row"><div class="inline">${I('CalendarDays',19)}<b>${todayDue().length} due by today</b><span>${agenda(jobs.filter(j=>!j.archived&&!j.closed)).filter(t=>!t.done).length} open reminders</span></div>${button('nav','View planner','ArrowRight','link','planner')}</div>`:''}
    <div class="card"><div class="between controls"><div class="search">${I('Search',17)}<input type="search" id="q" placeholder="Search jobs or companies" aria-label="Search jobs" value="${E(query)}"></div>
    <div class="actions"><select id="stage" aria-label="Status filter" style="width:auto"><option value="">All statuses</option>${stages.map(s=>`<option ${status===s?'selected':''}>${s}</option>`).join('')}</select><span id="bulk">${bulk()}</span></div></div><div id="jobtable">${jobTable()}</div></div>
    <div class="between" style="margin-top:16px"><small>${I('ShieldCheck',16)} Only selected jobs can run. Check receipt blocks automatic retries.</small>${button('export','Export CSV','Download','quiet small')}</div>`;
}
const visibleJobs=()=>jobs.filter(j=>(!status||j.status===status)&&[j.title,j.company,j.location].join(' ').toLowerCase().includes(query.toLowerCase()));
function bulk(){return highlight.size?button('batch','Auto-apply ('+highlight.size+')','Zap','primary'):button('nav','Find jobs','Search','','find')}
function jobTable(){
  const list=visibleJobs(),enabled=list.filter(canRun);
  if(!list.length)return empty('Search','No jobs match these filters','Try another company or status.',button('reset','Clear filters'));
  return `<div class="tablewrap"><table><thead><tr><th><input type="checkbox" aria-label="Select all visible supported jobs" id="all" ${enabled.length&&enabled.every(j=>highlight.has(j.id))?'checked':''} ${!enabled.length?'disabled':''}></th><th>Job & company</th><th>Portal</th><th>Status</th><th>Updated</th><th></th></tr></thead><tbody>
  ${list.map(j=>`<tr class="jobrow"><td><input aria-label="Select ${E(j.title)}" type="checkbox" class="pick" data-id="${j.id}" ${canRun(j)?'':'disabled'} ${highlight.has(j.id)?'checked':''}></td><td>${button('detail',j.title,'','jobname',j.id)}<div class="jobmeta">${E([j.company,j.location].filter(Boolean).join(' · '))}</div></td><td class="muted">${portal(j.url)}</td><td>${j.lead&&j.status==='Saved'?'<span class="tag neutral">Link saved</span>':pastJob(j)&&!locked(j)?'<span class="tag warn">Prior record</span>':badge(j.status)}</td><td class="muted nowrap">${date(j.updated)}</td><td>${ib('detail','Open application','ChevronRight',j.id)}</td></tr>`).join('')}</tbody></table></div>`;
}
function refreshTable(){$('#jobtable').innerHTML=jobTable();$('#bulk').innerHTML=bulk()}
function profile(p=user,msg=''){
  const draft=sourceDraft||sources;
  return heading('My profile','Review your details and add optional sources for job matching.',button('import','Import profile','FileUp')+button('backupprofile','Export JSON','Download'))+`<form class="stack" id="profile" data-repo-user="${E(draft.github)}">
  ${msg?notice(msg,'warn'):''}
  <div class="card padded stack"><div><h2>Contact details</h2><p class="sub">Import the supplied profile JSON, a text-based PDF or a plain text résumé. Check all fields after importing.</p></div>
  <div class="grid">${field('first','First name *',p.first,'text','required maxlength="80"')}${field('last','Last name *',p.last,'text','required maxlength="80"')}
  ${field('email','Email *',p.email,'email','required')}${field('phone','Phone *',p.phone,'tel','required maxlength="40"')}
  ${field('city','City',p.city)}${field('country','Country',p.country)}
  ${field('linkedin','LinkedIn URL',p.linkedin,'url','placeholder="https://www.linkedin.com/in/…"')}${field('github','GitHub URL',p.github,'url','placeholder="https://github.com/…"')}
  ${field('website','Portfolio URL',p.website,'url','placeholder="https://…"')}</div></div>
  <div class="card padded stack"><div><h2>Job matching</h2><p class="sub">Optional sources for discovering roles beyond your target job titles.</p></div>${sourceEditor(p,draft,false)}</div>
  <div class="card padded stack"><h2>Résumé content</h2>
  ${field('summary','Professional summary',p.summary,'area','rows="2" maxlength="700" placeholder="Optional. A short summary that applies to every role."')}
  ${field('skills','Skills *',p.skills,'area','required rows="3" placeholder="Python, SQL, Linux, Wireshark"','Separate skills with commas. Keep terms you can demonstrate.')}
  <div class="fieldnote">Start each role or project with its title, company and dates on one line. Put each achievement on its own line. Leave a blank line between entries.</div>
  ${field('experience','Work experience',p.experience,'area','rows="9" placeholder="Company | Role | Dates&#10;Describe a result or responsibility."')}
  ${field('projects','Projects',p.projects,'area','rows="7" placeholder="Project title&#10;Describe your contribution."')}
  ${field('education','Education',p.education,'area','rows="4"')}
  ${field('extra','Certifications & achievements',p.extra,'area','rows="4"','One entry per line.')}</div>
  <div class="card padded stack"><div><h2>Education fields for application forms</h2><p class="sub">Leave these empty if you prefer to fill them on the portal.</p></div>
  <div class="grid">${field('school','College or university',p.school)}${field('degree','Degree',p.degree)}${field('year','Graduation year',p.year,'text','pattern="[0-9]{4}"')}</div></div>
  <div class="card padded stack">
  ${(pendingHistory||historyList).length?`<label class="check"><input type="checkbox" name="keepHistory" checked> Check for duplicates against ${(pendingHistory||historyList).length} earlier applications when I select jobs. Matches will be held for manual review.</label>`:''}
  ${draft.cv?'<label class="check"><input type="checkbox" name="keepCV" checked> Keep the separate résumé from Find jobs for matching. Uncheck to search with this profile instead.</label>':''}
  <label class="check"><input type="checkbox" name="findAfter" checked> Find matching roles after saving.</label>
  <label class="check"><input type="checkbox" required> I reviewed these details, including dates and achievements, and confirm they are accurate.</label>
  <div class="actions">${button('nav','Cancel','','quiet','home')}<button class="primary">${I('Check')} Save profile</button></div></div></form>`;
}
function editProfile(p,msg){
  go('profile');$('.content').innerHTML=profile(p,msg);window.scrollTo(0,0);
}
function sourceEditor(p=user,extra=sources,quick=false){
  const h=extra.github||githubUser(p.github);
  return `<div class="stack source-editor">
  ${quick?`<section class="source-box"><div class="between"><div class="inline">${I('FileText')}<h3>Résumé</h3></div>${button('readcv','Upload résumé','Upload','small')}</div>
    <p class="sub">${p.email?'Your saved résumé is active when this box is empty.':'Upload a PDF, DOCX, image or TXT file, or paste résumé text. You can search before completing your contact details.'}</p>
    ${field('cv','Résumé for matching',extra.cv,'area','rows="3" maxlength="40000" placeholder="Optional search-only résumé"','When filled, this replaces the saved résumé for search only. Your application PDF uses My profile.')}</section>`:''}
  <section class="source-box">
  <div class="between"><div class="inline">${I('Files')}<h3>GitHub</h3></div>${button('syncRepos','Load projects','RefreshCw','small')}</div>
  <p class="sub">Enter your username or profile URL. Load projects reads recent public repositories. You can edit the list before saving.</p>
  ${field('ghHandle','GitHub username or URL',h,'text','maxlength="150" placeholder="username or https://github.com/username"')}
  <div id="repoMsg" role="status" class="sub" hidden></div>
  ${field('repos','Projects for matching',extra.repos,'area','rows="3" maxlength="40000" placeholder="Project name | languages | topics | description"','Use one project per line. Remove anything you do not want to use.')}
  </section>
  <section class="source-box">
  <div class="between"><div class="inline">${I('ContactRound')}<h3>LinkedIn</h3></div>${button('readli','Upload profile','Upload','small')}</div>
  <p class="sub">Upload your LinkedIn profile PDF, DOCX, image or TXT file, or paste your About, Experience and Skills below. A profile link alone cannot import experience.</p>
  ${field('liText','LinkedIn experience and skills',extra.linkedin,'area','rows="3" maxlength="40000" placeholder="Network Support Intern, Cisco routing, BGP, TCP/IP…"')}
  </section><p class="sub">These inputs stay in this browser. Search evidence does not change your application answers or add claims to your PDF. Only the username is sent when you load GitHub projects.</p>
  </div>`;
}
function readSources(form,cv=''){
  const v=data(form);
  const name=githubUser(v.ghHandle);
  if(v.ghHandle?.trim()&&!name)throw Error('Check your GitHub username or clear it to use pasted projects.');
  if(v.repos?.trim()&&form.dataset.repoUser&&name.toLowerCase()!==form.dataset.repoUser.toLowerCase()&&v.repos===form.elements.repos.defaultValue)throw Error('Load the new GitHub account or clear the previous project list.');
  return cleanSources({cv:v.cv??cv,github:name,repos:v.repos,linkedin:v.liText});
}
function editSources(){
  dialog('Match sources',`<form id="sources" data-repo-user="${E(sources.github)}" class="stack">${sourceEditor(user,sources,true)}
  <div class="actions source-actions">${button('close','Cancel','','quiet')}<button class="primary">${I('Search')} Save & find jobs</button></div></form>`);
}
async function refreshRepos(){
  const form=$('#sources')||$('#profile'),el=form.elements.ghHandle;
  if(!el.value.trim()&&form.elements.github)el.value=githubUser(form.elements.github.value);
  const label=$('#repoMsg'),trigger=form.querySelector('[data-action="syncRepos"]');
  if(!el.value.trim()){el.focus();throw Error('Enter a GitHub username to load projects.')}
  label.hidden=false;label.textContent='Loading recent public projects…';trigger.disabled=true;
  const oldValue=el.value,oldProjects=form.elements.repos.value;
  try{
    const found=await githubRepos(oldValue);
    if(!form.isConnected||oldValue!==el.value||oldProjects!==form.elements.repos.value){label.textContent='The input changed. Load projects again.';return}
    form.elements.ghHandle.value=found.name;
    form.dataset.repoUser=found.name;
    form.elements.repos.value=found.projects;
    form.elements.repos.defaultValue=found.projects;
    label.textContent=found.projects.split('\n').length+' projects loaded. Review them below, then save.';
  }catch(e){label.textContent=e.name==='TypeError'?'Could not reach GitHub. Try again later or paste your projects.':e.message}
  finally{trigger.disabled=false}
}
async function evidenceFile(el){
  const f=el.files[0];el.value='';if(!f)return;
  if(f.size>8*1024*1024)throw Error('Choose a file smaller than 8 MB.');
  const form=$('#sources')||$('#profile'),cv=el.id==='cvFile',links=[];
  const str=(await readDocument(f,links,toast)).trim();
  if(!form?.isConnected)return;
  if(str.length<10)throw Error('There is too little readable text. Paste the relevant sections instead.');
  const target=form.elements[cv?'cv':'liText'];target.value=str.slice(0,40000);
  const urls=profileLinks(str,links);
  if(urls.github&&!form.elements.ghHandle.value)form.elements.ghHandle.value=githubUser(urls.github);
  if(urls.linkedin&&form.elements.linkedin&&!form.elements.linkedin.value)form.elements.linkedin.value=urls.linkedin;
  target.focus();target.setSelectionRange(0,0);target.scrollTop=0;
  target.parentElement.querySelector('.sub.file-hint')?.remove();
  target.insertAdjacentHTML('afterend','<span class="sub file-hint">Imported '+E(f.name)+'. Review and save to use '+(str.length>40000?'the first 40,000 characters.':'this text.')+'</span>');
}
function searchFields(f){
  return domainControl(f.domains)+`<label>Search scope<select name="mode">${[['all','All roles in selected domains'],['both','Target titles and related roles'],['profile','Profile matches only'],['titles','Target titles only']].map(([v,l])=>`<option value="${v}" ${f.mode===v?'selected':''}>${l}</option>`).join('')}</select></label>`+
  `<div class="sub">In All roles, target titles and profile matches rank higher. Location and active exclusions apply.</div>`+
  field('location','Locations',f.location,'text','placeholder="India, remote"','India includes major Indian cities.')+
  `<details class="filter-detail"><summary>Titles and exclusions</summary><div class="stack">`+
  field('terms','Target titles',f.terms,'area','rows="4"','Comma-separated phrases. A blank target matches all titles.')+
  field('exclude','Exclude title keywords',f.exclude,'area','rows="2"','Applied to all search modes.')+`</div></details>
  <label class="allow-titles"><input type="checkbox" name="ignoreExclusions" ${f.ignoreExclusions==='on'?'checked':''}>Include excluded titles</label>
  <details class="filter-detail"><summary>Job sources</summary><div class="stack">`+
  field('boards','Company boards',f.boards,'area','rows="5" spellcheck="false"','One Greenhouse, Lever, Recruitee, Ashby or SmartRecruiters employer board URL per line.')+
  `<label>Ashby employers<select name="ashby"><option value="on" ${f.ashby!=='off'?'selected':''}>NETGEAR, Meter and Gainsight</option><option value="off" ${f.ashby==='off'?'selected':''}>Skip preset Ashby boards</option></select></label>
  <label>Industry employers in India<select name="industry"><option value="on" ${f.industry==='on'?'selected':''}>Include industry boards</option><option value="off" ${f.industry!=='on'?'selected':''}>Skip industry boards</option></select></label><p class="sub">Up to 100 India listings per SmartRecruiters employer across engineering, hospitality, pharma and services. Check View coverage for availability.</p>
  <label>Optional Himalayas feed<select name="remote"><option value="on" ${f.remote==='on'?'selected':''}>Include India and worldwide</option><option value="off" ${f.remote!=='on'?'selected':''}>Skip remote directory</option></select></label><p class="sub">${link('https://himalayas.app','Himalayas','ExternalLink','btn link')} supplies recent India-eligible security, network and software listings. Feed access varies by browser. Use the link if unavailable.</p>
  <label>GitHub internship directory<select name="community"><option value="on" ${f.community!=='off'?'selected':''}>Include India internships</option><option value="off" ${f.community==='off'?'selected':''}>Skip internship directory</option></select></label><p class="sub">Community listings come from ${link(communityURL,'Sarthzk on GitHub','ExternalLink','btn link')}. Verify the original posting before saving.</p></div></details>`+extraFields(f)+refreshSettings(f);
}
function settings(){
  return heading('Preferences','Set your default job search and manage this browser’s data.')+`<div class="split"><form class="card padded stack" id="prefs"><h2>Search defaults</h2>${searchFields(filter)}<div class="between">${button('defaults','Restore defaults','RotateCw','quiet small')}<button class="primary">Save preferences</button></div></form>
  <div class="stack"><div class="card padded stack"><h2>Auto-apply</h2><p>Run only the jobs you select. A missing answer pauses that job. Other selected applications can continue.</p>
  ${notice('Sign-ins, security checks and consent stay with you. Applications without a receipt are never retried automatically.','','ShieldCheck')}${button('practice','Run a simulation','Play')}</div>
  <div class="card padded stack"><h2>Local data</h2><p class="muted">Profile, saved jobs and application answers stay in this browser profile. Export your records before clearing them.</p>${button('backupprofile','Export profile','Download')}${button('import','Import profile or workspace','Upload')}${button('pack','Export workspace','FileDown')}${button('export','Export applications','Download')}${button('wipe','Clear local data','Trash2','danger')}</div></div></div>`;
}
function externalSearch(model){
  const {role,options}=portalRoles(model,filter.domains),loc=filter.location;
  return `<div class="card padded stack"><h2>Search other portals</h2>
    <label>Browse role titles<select id="externalRole">${options}</select></label>
    <label>Or type any role<input id="customRole" type="search" placeholder="Enter a job title" maxlength="120"></label>
    <div id="externalLinks" class="stack">${outsideLinks(role,loc)}</div>
    <p class="sub">Open an external search for this role, then import a job link. Check the location on each site. Follow Apply to the employer’s form to fill it.</p></div>`;
}
function outsideLinks(role,loc){
  const place=(loc||'').split(',')[0].trim();
  const slug=role.toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'');
  return [['LinkedIn jobs',linkedSearch(role,place)],['Indeed India','https://in.indeed.com/jobs?q='+encodeURIComponent(role)+'&l='+encodeURIComponent(place)],['SmartRecruiters employers','https://www.google.com/search?q='+encodeURIComponent('site:jobs.smartrecruiters.com "'+role+'" '+place)],['GitHub hiring issues','https://github.com/search?type=issues&q='+encodeURIComponent('is:open is:issue in:title "hiring" "'+role+'" '+place)],['Naukri','https://www.naukri.com/'+slug+'-jobs'],['Workday employers','https://www.google.com/search?q='+encodeURIComponent('site:myworkdayjobs.com "'+role+'" '+place)],['Ashby employers','https://www.google.com/search?q='+encodeURIComponent('site:jobs.ashbyhq.com "'+role+'" '+place)]].map(([l,u])=>link(u,l,'ExternalLink','btn portal-search')).join('');
}
function sourcePanel(model){
  const active=!!(model.parts.length||sources.cv||sources.repos||sources.linkedin||user.email);
  const state=[['Résumé',sources.cv?'Uploaded for search':user.email?'Saved profile':'Upload PDF'],['GitHub',sources.repos?sources.repos.split('\n').filter(Boolean).length+' projects':'Add projects'],['LinkedIn',sources.linkedin?'Profile added':'Add experience']];
  return `<div class="card padded stack match-panel">
  <div class="between"><div class="inline"><span class="tile">${I('Sparkles',21)}</span><div><h2>${active?'Your role suggestions':'Find roles from your experience'}</h2><p class="sub">${active?'Based on your skills, projects and previous roles.':'Upload a résumé or add projects and work history to discover related jobs.'}</p></div></div>
  ${model.roles.length?tags(model.roles.slice(0,7).map(c=>c.name)):active?'<p class="sub">No role clusters identified yet. Search your target titles, or add more specific skills and projects.</p>':''}
  <div class="sources-list">${state.map(([source,n],i)=>`<button class="source-row" type="button" data-action="sources" data-id="${i}">${I(['FileText','Files','ContactRound'][i],17)}<span>${source}</span><span class="grow"></span><span class="sub">${E(n)}</span>${I('Pencil',15)}</button>`).join('')}</div>
  ${button('sources',active?'Edit match sources':'Add résumé or profiles','FileUp','block')}
  </div>`;
}
function find(){
  const m=infer(user,sources);
  return heading('Find jobs','Discover related roles from your résumé, GitHub and LinkedIn.',button('d-tab','60 websites','ExternalLink','small','sites')+button('d-tab','Saved searches','Bookmark','small','watch')+button('links','Import links','Link')+button('add','Add job','Plus','primary'))+
  `<div class="external-tip inline">${I('ArrowUpRight',20)}<div class="grow"><b>From listing to employer form</b><p>Filter by External listings or import links. Follow Apply, then click the extension on the employer’s page and select Connect employer form.</p></div></div><div class="discover"><div class="stack left-rail">
    <form id="find" class="card padded stack"><h2>Search filters</h2>${searchFields(filter)}
    <button class="primary" id="lookup" ${searching?'disabled':''}>${I('Search')} ${searching?'Searching…':'Find matches'}</button>${refreshInfo()}</form>
    ${externalSearch(m)}</div><div class="stack suggestions">${sourcePanel(m)}
    <div id="results">${searching?notice('Searching open positions…','','Clock3'):showResults()}</div></div></div>`;
}
function reasons(m){
  if(!m)return '';
  return `<div class="match-info"><b class="match-title">Why this matches</b>${m.reasons.map(r=>`<div class="proof"><b>${E(r.source)}</b><span>${r.detail?E(r.detail)+' · ':''}${r.match==='shared'?'Shared skills':'Related experience'} · ${r.skills.map(E).join(', ')}</span></div>`).join('')}
    ${!m.reasons.length?'<div class="sub">Included by your search filters. No specific shared skills found.</div>':''}
    ${m.gaps.length?`<div class="sub">Also mentioned in this job · ${m.gaps.slice(0,5).map(E).join(', ')}</div>`:''}</div>`;
}
function showResults(){
  if(!results)return `<div class="card padded"><h3>What gets included?</h3><p class="sub">Choose one or more domains, or keep all domains to include unfamiliar titles. Profile matches, target titles and entry-level roles rank higher. Check requirements before applying.</p></div>`;
  const {jobs:items,count,errors,hidden}=results;
  const keep=items.map((job,i)=>({job,i})).filter(({job})=>!resultDomain||job.match.domains.includes(resultDomain)).filter(({job})=>resultView==='all'||(resultView==='new'?results.fresh?.has(identity(job)):resultView==='changed'?results.changed?.has(identity(job)):resultView==='related'?!job.match.titleHit:resultView==='entry'?job.match.entry:resultView==='github'?job.board==='GitHub directory':resultView==='external'?job.fromBoard||!direct(job.url):job.match.titleHit));
  return `<div class="stack">${errors.length?notice(errors.map(E).join('<br>'),'warn'):''}
    ${Object.keys(results.explain||{}).length?`<details class="card padded"><summary>Why listings were hidden</summary><p class="sub">Counts show the first failing filter. Preview titles without changing your search.</p>${Object.entries(results.explain).map(([k,n])=>`<p>${E(k)} · ${n} ${results.samples?.[k]?.length?button('relax','Preview','','small',k):''}</p>`).join('')}</details>`:''}
    ${results.feeds?.length?`<details class="card feed-summary"><summary>${results.feeds.length} sources checked · View coverage</summary><div>${results.feeds.map(b=>`<span>${E(b.label)} <b>${b.count}</b> ${E(b.coverage||'')}</span>`).join('')}</div><p class="sub">Counts are before filters and duplicate checks. Directory listings can change. Verify the employer before filling.</p></details>`:''}
    ${results.fresh?`<p class="sub">${results.baseline?'First check saved. Future searches will flag new and changed matches.':`${results.fresh.size} new · ${results.changed.size} updated since the previous successful search. Saved jobs stay unchanged.`}</p>`:''}
    <div class="card result-list"><div class="between cardhead"><div><h2>${keep.length} matches</h2><p class="sub">${count} listings checked${hidden?' · '+hidden+' prior records hidden':''}</p></div><select aria-label="Filter results" id="resultView">${[['all','All matches'],['new','New since last search'],['changed','Updated listings'],['related','Beyond target titles'],['target','Target titles'],['entry','Entry-level titles'],['external','External listings'],['github','GitHub leads']].map(([k,v])=>`<option value="${k}" ${k===resultView?'selected':''}>${v}</option>`).join('')}</select></div>
  ${resultDomains(items,resultDomain)}
  ${!keep.length?empty('Search','No matches here','Try a different view, add profile details, or widen your title and location filters.'):keep.slice(0,limit).map(({job,i})=>{
    const existing=jobs.find(j=>sameJob(j,job)),m=job.match;
    return `<article class="jobcard"><div class="between"><div class="grow"><h3>${E(job.title)}</h3><p class="jobmeta">${E([job.company,job.location,job.board||portal(job.url)].filter(Boolean).join(' · '))}</p></div></div>
    <div class="taglist">${results.fresh?.has(identity(job))?'<span class="tag fresh">New</span>':results.changed?.has(identity(job))?'<span class="tag">Updated</span>':''}${domainTags(m.domains)}${m.shared.length?`<span class="tag neutral">${m.shared.length} shared skill${m.shared.length===1?'':'s'}</span>`:''}${m.adjacent&&!m.titleHit?'<span class="tag neutral">Related role</span>':''}${m.entry?'<span class="tag">Early career</span>':''}${m.checkDegree?'<span class="tag warn">Check PhD requirement</span>':''}${m.higherLevel?'<span class="tag warn">Check seniority</span>':''}${m.minYears>=3?`<span class="tag warn">Check ${m.minYears}+ years</span>`:''}</div>
    ${reasons(m)}${explainFacts(job)}
    <div class="actions">${button('boost','More like this','','small',i)}${button('mute','Mute employer','','small',i)}${button('hideRole','Mute title','','small',i)}</div>
    ${job.fromBoard||!direct(job.url)?`<div class="path-line">${I('ArrowUpRight',15)} ${E(new URL(job.url).hostname)} · ${job.board==='Himalayas'?'Follow Apply on Himalayas':'Open the posting, then follow Apply'}</div>`:''}
    ${job.lead?['SmartRecruiters','Greenhouse'].includes(job.board)?`<div class="between"><span class="sub">Ranked by title. Load details before saving for a full skill comparison.</span>${button('smartinfo','Load description','FileText','small',i)}</div>`:'<p class="sub">Title match only. Check the posting and supply the description when connecting the form.</p>':`<details><summary>Job description</summary><div class="detail">${E(job.description)}</div></details>`}
    <div class="actions">${link(job.url,job.board==='Himalayas'?'View on Himalayas':'View posting')}${existing?button('detail','Saved','BookmarkCheck','small',existing.id):button('savejob','Save','Bookmark',job.fromBoard||!direct(job.url)?'small':'primary small',i)}${!existing&&(job.fromBoard||!direct(job.url))?button('startlisting',installed?'Save & open to fill':'Save & open','ArrowUpRight','primary small',i):''}</div></article>`;
  }).join('')}${keep.length>limit?`<div class="padded">${button('more','Show more','ChevronDown','block')}</div>`:''}</div></div>`;
}
let running=0,resultDomain='',resultView='all',lastAttempt=0,filterDirty=false;
let seen=await get('lastSearch')||{};
const printTime=t=>t?new Date(t).toLocaleString('en-IN',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'}):'No previous search';
function refreshSettings(f){
  return `<label>Automatic refresh<select name="every">${[['0','Manual only'],['30','Every 30 minutes'],['60','Every hour'],['240','Every 4 hours']].map(([id,title])=>`<option value="${id}" ${String(f.every||'0')===id?'selected':''}>${title}</option>`).join('')}</select><span class="sub">Refresh runs while Find jobs is open. Choose Find matches or Save preferences to apply this setting. Refresh never submits applications.</span></label>`;
}
function refreshInfo(){
  const gap=interval(filter.every),last=lastAttempt||seen.checked||0;
  return `<p class="sub" id="searchtime">Last successful check · ${E(printTime(seen.checked))}${gap?'<br>Next check · '+E(last?printTime(last+gap):'when opened'):''}</p>`;
}
async function searchNow(v=filter,silent=false){
  const gen=++running,old=results;
  filter={...defaults,...v};searching=true;lastAttempt=Date.now();filterDirty=false;
  if(!silent){results=null;resultDomain='';resultView='all';limit=25}
  const profile=infer(user,sources);
  const refresh=()=>{if(page==='find'&&!current&&!filterDirty&&!modal.open)render()};
  try{
    await set('filter',filter);
    if(!silent)refresh();
    const response=await getJobs(filter,(i,n)=>{const el=$('#lookup');if(el&&gen===running){el.disabled=true;el.textContent='Reading source '+i+' of '+n+'…'}},profile);
    if(gen!==running)return;
    const before=response.jobs.length;
    response.jobs=response.jobs.filter(j=>!pastJob(j)&&!jobs.some(x=>locked(x)&&sameJob(x,j)));
    if(!response.feeds.length){
      results={...((silent&&old)||{jobs:[],count:0,feeds:[]}),errors:['No source responded. '+(silent&&old?'Showing the last available results.':'Try again later.'),...response.errors]};
      return;
    }
    const snapshot=observe(response.jobs,seen);
    seen=snapshot.memory;
    results={...response,hidden:before-response.jobs.length,fresh:snapshot.fresh,changed:snapshot.changed,baseline:!snapshot.started};
    try{await set('lastSearch',seen)}catch{toast('Search completed, but history could not be saved. Review local browser storage.')}
    if(silent&&snapshot.fresh.size)toast(snapshot.fresh.size+' new matches found.');
  }finally{
    if(gen===running){
      searching=false;
      if(!silent&&!filterDirty&&!modal.open){refresh();if(page==='find'&&$('#results'))$('#results').scrollIntoView({behavior:'smooth',block:'start'})}
      else if(page==='find'&&$('#results')){
        $('#results').innerHTML=showResults();
        const btn=$('#lookup');btn.disabled=false;btn.innerHTML=I('Search')+' Find matches';
        $('#searchtime').outerHTML=refreshInfo();
      }
    }
  }
}
function autoRefresh(){
  if(page!=='find'||current||busy||modal.open||searching||filterDirty||!$('#find')||!navigator.onLine)return;
  if(interval(filter.every)&&((!results&&!lastAttempt)||due(filter.every,lastAttempt||seen.checked)))searchNow(filter,true).catch(error);
}
setInterval(autoRefresh,30000);
window.addEventListener('online',autoRefresh);
document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')autoRefresh()});

function detail(j){
  const demo=j.id==='demo',p=jobProfile(j),has=p.email,mode=portal(j.url),resume=resumeFor(p,j),doc=layout(resume),m=manual(j.url);
  const actions=demo?button('practice','Practice run','Play','primary'):ib('edit','Edit details','Pencil',j.id)+ib('delete','Remove application','Trash2',j.id);
  const paper=j.lead?`<div class="card">${empty('FileText','Job description needed','Add the full description to tailor your résumé. The extension can also capture it when you connect the employer form.',button('edit','Add job details','Pencil','primary',j.id))}</div>`:has?`<div class="card"><div class="cardhead between"><h2>Tailored résumé</h2>${button('pdf','Download PDF','Download','small')}</div><div class="pages">${preview(doc)}</div></div>`:
  `<div class="card">${empty('FileUp','Add your profile','Save your verified experience to preview and download this résumé.',button('import','Import profile','Upload','primary')+button('nav','Enter manually','','quiet','profile'))}</div>`;
  return button('nav','Applications','LayoutDashboard','link back','home')+heading(j.title,[j.company,j.location,demo?'Sample job':mode].filter(Boolean).join(' · '),actions)+
  (demo?'':`<div class="actions jobTools">${[['resume','Résumé studio'],['forms','Forms & safety'],['archive','Receipts'],['contacts','Outreach'],['events','Dates'],['practice','Mock interview'],['offers','Offers']].map(([k,l])=>button('d-open',l,'','small',k+'|'+j.id)).join('')}</div>`)+
  `<div class="split preview"><div class="stack">${has&&doc.unsupported.length?notice('Replace unsupported characters to export the PDF. '+E(doc.unsupported.join(' ')),'warn'):''}${paper}
  ${j.description?`<details class="card padded" open><summary>Job description</summary><div class="detail">${E(j.description)}</div></details>`:''}</div>
  <div class="panel stack">${!demo&&(unopened(j)||j.original)?flowBanner(j):''}${demo?notice('This example uses fictional details. Try the practice run to see how missing answers are handled.','','FlaskConical'):`<div class="card padded stack">
  <div class="between"><h2>Application</h2>${badge(j.status)}</div>
  ${j.note?notice(E(j.note),['Check receipt','Needs input'].includes(j.status)?'warn':''):''}
  ${j.questions?.length&&!locked(j)?button('answer','Answer questions ('+j.questions.length+')','MessageCircleQuestion','primary block'):''}
  ${pastJob(j)?notice('Earlier record found for this role ('+E(pastJob(j).status)+'). Check your email or application history. Auto-apply is blocked to avoid a duplicate.','warn','ShieldCheck'):''}
  ${canRun(j)&&has?(!installed?button('transfer','Auto-apply in Chrome','Monitor','primary block'):(['Workday','SmartRecruiters'].includes(mode)?'':button('run','Auto-apply','Zap','primary block'))+button('fill','Fill only','Pencil','block')):''}
  ${j.url&&(!unopened(j)||locked(j))?button('portal','Open portal','ExternalLink','block'):''}
  ${installed&&!locked(j)&&!m&&!direct(j.url)&&!unopened(j)?button('linkform','Connect a form tab','Link','block'):''}
  ${unopened(j)?'':m?notice(j.url?'Download the PDF and submit on '+E(mode)+'. Update your status below.':'Add an application URL to connect a portal.'):mode==='SmartRecruiters'?notice('Click the Applylane icon on the Easy Apply page, connect this job and fill the form. Review your city, phone, experience, education and résumé. Continue with Next and submit on the portal.'):mode==='Workday'?notice('Open each step and connect its tab. Fill supported fields, then review and continue in Workday.'):!direct(j.url)?notice('Use the toolbar on the actual form to grant temporary access. A compatible one-page form can submit automatically.'):''}
  ${locked(j)?notice('Automatic submission locked. Check the employer’s response before updating the status.','','LockKeyhole'):''}
  <hr><label>Update status<select id="manualstatus">${stages.map(s=>`<option ${s===j.status?'selected':''}>${s}</option>`).join('')}</select></label></div>`}
  ${kit(j)}
  ${!demo&&!j.lead&&(sources.repos||sources.linkedin||sources.cv)?`<div class="card padded stack"><h2>Search evidence</h2>${reasons(assess(j,infer(user,sources)))}<p class="sub">Only verified details from My profile appear in your PDF.</p></div>`:''}
  ${has&&!j.lead?`<div class="card padded stack"><h2>Résumé match</h2><div><h3>In your profile</h3><div style="height:8px"></div>${resume.found.length?tags(resume.found):'<p class="sub">No exact skill matches detected.</p>'}</div>
  ${resume.missing.length?`<div><h3>Not in your profile</h3><div style="height:8px"></div>${tags(resume.missing,'warn')}<p class="sub">These terms are omitted. Add them only if you have the experience.</p></div>`:''}
  <hr><p class="sub">The PDF prioritizes matching skills, roles and project bullets. Keyword matches are a guide, not a hiring score.</p>${demo?'':button('nav','Edit profile','Pencil','small','profile')}</div>`:''}
  </div></div>`;
}
const todayDue=()=>agenda(jobs.filter(j=>!j.closed&&!j.archived)).filter(t=>!t.done&&t.date<=localDay());
const when=t=>new Date(t.date+'T'+t.time).toLocaleString('en-IN',{day:'numeric',month:'short',year:'numeric',hour:'numeric',minute:'2-digit'});
const getRole=id=>id==='demo'?sampleJob:byId(id);
function kit(j){
  const demo=j.id==='demo',tasks=(j.tasks||[]).filter(t=>!t.done);
  return `<div class="card padded stack"><div><h2>Prepare for this job</h2><p class="sub">${demo?'Try the tools with the sample résumé.':j.lead?'Connect the form or add a description first.':'Your notes and drafts stay on this device.'}</p></div>
    ${!j.lead?button('interview','Interview practice','MessagesSquare','block',j.id)+button('writes','Letters & messages','FilePenLine','block',j.id):''}
    ${!demo?button('remind','Add reminder','CalendarDays','block',j.id):''}
    ${tasks.length?button('nav',tasks.length+' planned · View planner','Clock3','link','planner'):''}</div>`;
}
function planner(){
  const list=agenda(jobs.filter(j=>!j.archived&&!j.closed)),open=list.filter(t=>!t.done),today=localDay();
  const group=(title,arr)=>arr.length?`<section class="card"><div class="between cardhead"><h2>${title}</h2><span class="tag neutral">${arr.length}</span></div>
    ${arr.map(t=>`<div class="event"><div class="event-date ${t.date<today&&!t.done?'late':''}"><span>${new Date(t.date+'T12:00').toLocaleDateString('en-IN',{month:'short'})}</span><strong>${Number(t.date.slice(-2))}</strong></div>
    <div class="grow"><h3>${E(t.kind)} ${t.date<today&&!t.done?'<span class="tag warn">Overdue</span>':''}</h3>
    ${button('detail',t.job.company+' · '+t.job.title,'','link event-job',t.job.id)}<p class="sub">${E(when(t))}${t.automatic?' · Automatic reminder':''}</p>${t.note?`<p class="task-note">${E(t.note)}</p>`:''}</div>
    <div class="actions">${!t.done&&t.kind==='Follow up'?button('follow','Draft follow-up','Pencil','small',t.job.id):''}${!t.done&&['Interview','Prepare'].includes(t.kind)&&!t.job.lead?button('interview','Practise','MessagesSquare','small',t.job.id):''}
    ${!t.done?ib('edittask','Edit reminder','Pencil',t.job.id+'|'+t.id):''}
    ${button('toggleTask',t.done?'Undo':'Done',t.done?'RotateCw':'Check','small '+(t.done?'':'primary'),t.job.id+'|'+t.id)}</div></div>`).join('')}</section>`:'';
  return heading('Planner','Track deadlines, interviews and follow-ups in your local time.',(open.length?button('calendar','Export calendar','Download'):'')+(jobs.length?button('remind','Add reminder','Plus','primary'):''))+
    `<div class="stack"><div class="planner-strip between"><div><div class="eyebrow">${new Date().toLocaleDateString('en-IN',{weekday:'long',day:'numeric',month:'long'})}</div><h2>${todayDue().length} due by today · ${open.length} open</h2><p>Newly applied jobs get a follow-up reminder after seven days. You decide when to send a message.</p></div>${I('CalendarDays',48)}</div>
    ${group('Due today or earlier',open.filter(t=>t.date<=today))}${group('Upcoming',open.filter(t=>t.date>today))}
    ${!open.length?`<div class="card">${empty('CalendarDays','Your schedule is clear',jobs.length?'Add an application deadline or an interview.':'Save a job before adding a reminder.',jobs.length?button('remind','Plan a task','Plus'):button('nav','Find jobs','Search','primary','find'))}</div>`:''}
    ${group('Completed',list.filter(t=>t.done).reverse())}
    <p class="sub">Reminders appear here and on Applications. Export the calendar file and import it into your calendar for alerts outside Applylane. Each event requests a 15-minute alert. Calendar settings can override alerts. Changes here do not sync with an imported calendar.</p></div>`;
}
function reminderForm(id=''){
  const [jid,tid]=id.split('|'),j=byId(jid),t=j?.tasks?.find(v=>v.id===tid);
  const kind=t?.kind||(j?.status==='Interview'?'Interview':j?.status==='Check receipt'?'Check receipt':j?.status==='Applied'?'Follow up':'Application deadline');
  dialog(t?'Edit reminder':'Add reminder',`<form id="reminder" data-task="${E(t?.id||'')}" class="stack"><label>Application<select required name="job">${jobs.filter(x=>!t||x.id===jid).map(x=>`<option value="${E(x.id)}" ${jid===x.id?'selected':''}>${E(x.company+' · '+x.title)}</option>`).join('')}</select></label>
    <label>Reminder<select name="kind">${taskTypes.map(k=>`<option ${k===kind?'selected':''}>${E(k)}</option>`).join('')}</select></label>
    <div class="grid">${field('date','Date',t?.date||plusDays(localDay(),1),'date','required min="2000-01-01" max="2099-12-31"')}${field('time','Local time',t?.time||'10:00','time','required')}</div>
    ${field('note','Private note',t?.note||'','area','rows="3" maxlength="500" placeholder="What do you need to prepare?"')}
    <p class="sub">Time zone · ${E(Intl.DateTimeFormat().resolvedOptions().timeZone)}. Export your open reminders from Planner for calendar alerts. No messages are sent.</p>
    <div class="actions">${t?button('dropTask','Delete reminder','Trash2','danger',id):''}${button('close','Cancel','','quiet')}<button class="primary">Save reminder</button></div></form>`);
}
async function saveTask(tid,v){
  const j=byId(v.job);if(!j)throw Error('Choose a saved job.');
  const t=reminder({...v,id:tid});
  const tasks=(j.tasks||[]).filter(r=>r.id!==tid);
  tasks.push(t);await update(j,{tasks});modal.close();render();toast('Reminder saved in Planner.');
}
async function changeTask(id,drop){
  const [jid,tid]=id.split('|'),j=byId(jid);
  const tasks=drop?j.tasks.filter(t=>t.id!==tid):j.tasks.map(t=>t.id===tid?{...t,done:!t.done}:t);
  await update(j,{tasks});modal.close();render();
}
let gapView='missing',skillFilter='';
function skillRows(){
  if(!user.email)return `<div class="card">${empty('FileUp','Add your reviewed résumé','Your reviewed skills will be compared with saved job descriptions.',button('import','Import profile','Upload','primary'))}</div>`;
  const group=jobs.filter(j=>(j.company+' '+j.title).toLowerCase().includes(skillFilter.trim().toLowerCase()));
  const {rows,total}=skillReport(group,user);
  if(!total)return `<div class="card">${empty('Bookmark','No descriptions to compare',skillFilter?'Try a different filter.':'Save a job with a full description to see the most common skills.',button('nav','Find jobs','Search','primary','find'))}</div>`;
  const match=rows.filter(t=>t.known===(gapView==='known'));
  return `<div class="insight-strip"><div><strong>${total}</strong><span>Jobs compared</span></div><div><strong>${rows.filter(r=>r.known).length}</strong><span>In your résumé</span></div><div><strong>${rows.filter(r=>!r.known).length}</strong><span>To review</span></div></div>
    <div class="card"><div class="between cardhead"><h2>${gapView==='known'?'Skills you can highlight':'Skills to review'}</h2><span class="sub">Jobs mentioning each skill</span></div>
    ${match.map(r=>`<details class="gap-row"><summary><span>${E(r.term)}</span><span class="meter"><span style="width:${(100*r.jobs.length/total).toFixed(1)}%"></span></span><b>${r.jobs.length} of ${total}</b>${I('ChevronDown',16)}</summary>
    <div class="gap-note"><p>${r.known?'Prepare a specific example of how you used this skill.':E(learn(r.term))}</p>
    ${r.jobs.map(j=>button('detail',j.company+' · '+j.title,'ArrowUpRight','link',j.id)).join('')}</div></details>`).join('')||'<p class="padded muted">No matching skills in this view.</p>'}</div>`;
}
function gaps(){
  return heading('Skill gaps','Find the skills that appear most often in your saved jobs.',button('nav','Review profile','Pencil','','profile'))+
    `<div class="stack"><div class="between"><div class="search">${I('Search',16)}<input type="search" id="gapFilter" aria-label="Filter skills by job or company" placeholder="Filter by job or company" value="${E(skillFilter)}"></div>
    <select id="gapView" aria-label="Skill group" style="width:auto"><option value="missing">Missing from résumé</option><option value="known" ${gapView==='known'?'selected':''}>In résumé</option></select></div>
    <div class="stack" id="skillRows">${skillRows()}</div><p class="sub">Each job counts once per skill. Rejected roles and links without descriptions are excluded. Mentions can be optional. Check each job before prioritizing a skill. Only reviewed résumé details count here.</p></div>`;
}
function jobProfile(j){return j.id==='demo'?sampleProfile:prepareProfile(user,j)}
function interview(j,step=0){
  const prompts=questions(jobProfile(j),j),q=prompts[step],notes=j.practice||{},count=prompts.filter(k=>notes[k.prompt]?.done).length;
  dialog('Interview practice',`<form id="question" class="stack" data-job="${j.id}" data-step="${step}">
    <div class="between"><h3>${E(j.company)} · ${E(j.title)}</h3><span class="tag neutral">${count} of ${prompts.length} practised</span></div>
    <div class="q-progress">${prompts.map((p,i)=>`<button type="submit" name="goto" value="${i}" class="${i===step?'current':notes[p.prompt]?.done?'done':''}" aria-label="Question ${i+1}">${i+1}</button>`).join('')}</div>
    <div class="question-box"><div class="eyebrow">${E(q.topic)}</div><h2>${E(q.prompt)}</h2><details><summary>How to approach it</summary><p>${E(q.hint)}</p></details></div>
    ${field('answer','Your talking points',notes[q.prompt]?.answer||'','area','rows="5" maxlength="4000" placeholder="What happened? What did you decide, and what was the result?"')}
    <label class="check"><input type="checkbox" name="done" ${notes[q.prompt]?.done?'checked':''}> I practised this answer out loud.</label><p class="sub">${j.id==='demo'?'Sample answers are temporary.':'Switching questions saves these notes locally.'} These notes never fill application forms.</p>
    <div class="actions"><button value="exit">Save & close</button><button class="primary" value="${(step+1)%prompts.length}">${step===prompts.length-1?'Save & review':'Save & next'} ${I('ArrowRight',16)}</button></div></form>`);
}
async function savePractice(form,v,next){
  const j=getRole(form.dataset.job),qs=questions(jobProfile(j),j),prompt=qs[+form.dataset.step].prompt;
  const notes={...(j.practice||{}),[prompt]:{answer:v.answer,done:!!v.done}};
  const practice=Object.fromEntries(qs.filter(q=>notes[q.prompt]).map(q=>[q.prompt,notes[q.prompt]]));
  if(j.id==='demo')j.practice=practice;else await update(j,{practice});
  if(next==='exit'||next==null){modal.close();render();toast(j.id==='demo'?'Practice sample closed.':'Practice saved.')}
  else interview(j,+next);
}
function letters(j,key='letter'){
  const p=jobProfile(j),saved=j.writing?.[key],text=saved??buildDraft(key,p,j);
  dialog('Letters & messages',`<form class="stack" id="letters" data-job="${j.id}" data-type="${key}">
    <div><h3>${E(j.company)} · ${E(j.title)}</h3><p class="sub">${j.id==='demo'?'Fictional sample. Changes last for this session.':'Switching drafts saves your edits locally.'}</p></div>
    <div class="q-progress writing-tabs">${Object.entries(formats).map(([id,title])=>`<button class="${id===key?'current':''}" type="submit" value="${id}">${title}</button>`).join('')}</div>
    ${field('text','Editable draft',text,'area','rows="12" maxlength="10000"')}
    <p class="sub">${key==='follow'&&!['Interview','Applied','Offer'].includes(j.status)?'Use this only after you have applied. ':''}Check claims, names and placeholders. Drafts use your reviewed résumé and job title. Nothing is sent or added to a form.</p>
    <div class="actions">${button('refreshdraft','Reset','RotateCw','small')}${button('copydraft','Copy','Files','small')}${button('txtdraft','Download TXT','Download','small')}<button class="primary small" value="exit">Save & close</button></div>
    <p role="status" class="sub" id="copyresult"></p></form>`);
}
async function saveLetter(form,v,next){
  const j=getRole(form.dataset.job),writing={...j.writing,[form.dataset.type]:v.text};
  if(j.id==='demo')j.writing=writing;else await update(j,{writing});
  if(formats[next])letters(j,next);else{modal.close();render();toast(j.id==='demo'?'Sample closed.':'Draft saved locally.')}
}
async function draftAction(action){
  const form=$('#letters'),box=form.elements.text,kind=form.dataset.type,j=getRole(form.dataset.job);
  if(action==='refreshdraft'){
    if(box.value!==buildDraft(kind,jobProfile(j),j)&&!window.confirm('Replace these edits with a new draft based on the current résumé?'))return;
    box.value=buildDraft(kind,jobProfile(j),j);return;
  }
  if(action==='txtdraft')return saveFile('Applylane_'+kind+'.txt',box.value,'text/plain;charset=utf-8');
  try{await navigator.clipboard.writeText(box.value);$('#copyresult').textContent='Copied to the clipboard.'}
  catch{box.focus();box.select();$('#copyresult').textContent='Text selected. Press Ctrl+C or Command+C to copy.'}
}

function help(){
  return heading('Help & privacy','Applylane runs on this device without an account or API key.')+`<div class="stack help">
  <div class="card padded stack"><h2>From profile to application</h2><ol>
  <li><b>Import your profile.</b> Select the JSON file supplied next to the extension folder, or import a text PDF and check the extracted fields. Save after review.</li>
  <li><b>Find related roles.</b> In Find jobs, open Match sources to upload a search-only résumé or add your LinkedIn profile as text or PDF. Choose Load projects to import public GitHub repository names, descriptions, languages and topics. Forks and archived projects are skipped. Review the project lines, remove unrelated items and save. Use this same editor to clear a source.</li>
  <li><b>Check the reasons.</b> Results show shared skills when both the posting and a source mention them. Related experience indicates a role inferred from a group of skills. The rank also considers your title preferences and early-career wording. It does not verify eligibility or pay. Open the original job to check the requirements.</li>
  <li><b>Pick a job.</b> Search boards in Find jobs, or open an employer’s job page and click the Applylane toolbar icon. Choose Use this tab. You can also paste a description with Add job.</li>
  <li><b>Check the PDF.</b> Open a saved role. Your titles stay with their own achievements. Low-relevance skills and projects may be left out. The résumé shows up to 24 skills, five roles with four bullets each, three projects with three bullets each and four additional highlights. It uses local keyword matching, so check relevance and formatting.</li>
  <li><b>Select and run.</b> Choose one job or tick several on Applications. Click Auto-apply and confirm the list. Keep the dashboard and application tabs open. A portal may receive data or a résumé upload as soon as a field is filled, including in Fill only.</li>
  <li><b>Finish paused jobs.</b> Open Needs input, answer any questions and run again, or finish directly on the portal. Use Open portal to return to the tab. Review a Check receipt entry in your email or browser before changing its status.</li>
  </ol><div class="row">${button('practice','Run a practice application','FlaskConical','primary')}${button('demo','Preview sample PDF','Eye')}</div></div>
  <div class="card padded stack"><h2>Getting to the employer form</h2><p>Save & open starts a record for an external posting. For roles found elsewhere, import one HTTPS link per line. Choose Open listing to fill in Chrome and follow the site’s Apply button. Click the extension on the final form. Select Connect employer form, verify the domain, job and description, then choose Connect & fill. Select the role manually if the site opened a new window. The original listing stays with the record. Check the form before a separate submission.</p>
  <h2>Job domains</h2><p>Choose domains in Find jobs and use Only to start with one field. Add checkmarks to include others. Select all also includes unfamiliar titles. HR includes recruitment, payroll and training. Search by skill or title, download the CSV, or enter a custom role under Search other portals. Turn on Include excluded titles to see jobs with keywords like manager or staff.</p>
  <h2>After you save a job</h2><p>Open any described job for interview practice and editable letters. New Applied statuses create a seven-day reminder. Planner lets you add deadlines or interviews and export a calendar. Skill gaps compares saved openings to My profile. Private reminders, answers and drafts never become form answers.</p></div>
  <div class="card padded stack"><h2>Portal support</h2><p><b>Greenhouse and Lever.</b> Search a company’s public board by adding its full board URL. Direct hosted forms can open automatically. Employer-branded links may need a tab connection.</p>
  <p><b>Ashby.</b> Find jobs searches selected Ashby boards. Add another Ashby board or use the toolbar to capture a posting. Compatible application forms open directly.</p>
  <p><b>SmartRecruiters.</b> The industry boards return up to 100 India listings per page. Set a limit of one to ten pages per employer in Extra feeds & data use. Choose Load description for a fuller comparison. Follow the posting to the employer form and connect it in Chrome.</p>
  <p><b>SmartRecruiters Easy Apply.</b> Choose I’m interested on the posting. Click Applylane on the page showing Personal information. Select Connect employer form, check the saved job and choose Connect &amp; fill, then Fill form. The extension fills supported contact fields and can select a PDF in Resume. Check the upload, select a city and review your history. Click Next yourself and complete the remaining steps in the portal.</p>
  <p><b>Workday.</b> Sign in yourself, open the application step and click the toolbar icon. Link the tab to your saved job. Use Fill only on each step. Review dropdowns, uploads, prior employment, disclosures and submission yourself.</p>
  <p><b>Other career sites.</b> Open the actual application form in a top-level HTTPS tab. Click the extension, choose Use this tab and link the current form. Auto-submit needs a compatible single-page form with a verifiable PDF, name, email and a single submit action. Custom controls, embedded forms, sign-in or challenges can require manual completion.</p>
  <p><b>LinkedIn, Indeed and Naukri.</b> Open the search links, paste descriptions and generate PDFs. Apply there manually or follow an external employer link. The extension does not read or automate their forms.</p>
  <p>When enabled on your profile, prior records are matched by posting ID or an exact normalized employer and title. Different links or names can still slip through. Only use automation where permitted. Always check the employer and destination. If a form fails or asks for verification, finish it on the portal.</p></div>
  <div class="card padded stack"><h2>Career tools</h2><p>Open Career tools to search by feature number or name. Use Search centre to save filters and turn on extension checks. Data & language has encrypted exports and separate applicant workspaces. Start with a practice run to check form filling. Google accounts are optional and set up separately.</p>${button('d-tab','Explore career tools','SlidersHorizontal','small','start')}</div>
  <div class="card padded stack"><h2>Data and permissions</h2><p>Profile data, saved jobs and per-job answers are stored locally in your browser profile without extra encryption. Keep your computer and exported files private. Clearing extension storage or removing the extension erases its records. The app has no analytics or remote AI.</p>
  <p>The extension uses local storage for records and archives, alarms and notifications for optional search checks, a side panel for copying form data, scripting and temporary active-tab access. It can read the supported job hosts and their listed feeds. Searches fetch postings from the boards you choose and filter them locally. Your profile is used to fill the forms you select. GitHub requests for repositories use the username you enter. The optional GitHub, Ashby and Himalayas feeds receive no résumé data. The Himalayas search uses fixed security, network and software queries for India. External portal links contain a job title and location. Search evidence is stored in this browser and included in JSON exports. New and updated labels use local fingerprints of the last 4,000 matches. New means first seen in this browser, which can include older listings when you change filters. Automatic refresh runs only on the open Find jobs page. No passwords or verification codes are requested.</p><p>Never put payment details, identity numbers, passwords or sensitive personal information in free-text answers. Fill any necessary confidential or legal fields directly on the employer’s site.</p>${button('nav','Manage local data','SlidersHorizontal','','settings')}</div></div>`;
}
function jobDialog(j={},captureId=0){
  const editing=!!j.id,blocked=manual(j.url)&&j.url;
  dialog(editing?'Edit job':captureId?'Use this tab':'Add a job',`<form class="stack" id="jobform" data-id="${E(j.id||'')}" data-source="${captureId}">
  ${blocked?notice('Paste the description below. Submission on '+E(portal(j.url))+' is manual.'):''}
  ${captureId&&!blocked&&jobs.some(v=>!locked(v))?`<div class="notice stack"><b>Already saved this role?</b><select id="existing" aria-label="Saved job to connect">${jobs.filter(v=>!locked(v)).map(v=>`<option value="${v.id}" ${v.id===linkJob?'selected':''}>${E(v.company+' · '+v.title)}</option>`).join('')}</select>${button('connect','Link this form to saved job','Link','small')}</div>`:''}
  ${field('url','Job or application URL',j.url,'url','placeholder="https://…" maxlength="2200"','Optional for a PDF. Check that the link belongs to the employer.')}
  <div class="grid">${field('title','Job title *',j.title,'text','required maxlength="150"')}${field('company','Company *',j.company,'text','required maxlength="120"')}</div>
  ${field('location','Location',j.location,'text','maxlength="180" placeholder="Bengaluru, India"')}
  ${field('description','Job description *',j.description,'area','required rows="8" minlength="20" maxlength="24000" placeholder="Paste the responsibilities, skills and qualifications…"')}
  <div class="actions">${button('close','Cancel','','quiet')}<button class="primary">${I('Check')} ${editing?'Save changes':'Save & tailor'}</button></div></form>`);
}
function bulkLinks(){
  dialog('Import job links',`<form class="stack" id="linklist"><p>Paste up to 50 HTTPS links from job boards or company sites, one per line. You can include a title, employer and location before each link.</p>
    ${field('lines','Job links','','area','required rows="7" maxlength="115000" placeholder="SOC Analyst | Acme | Pune | https://example.org/jobs/35&#10;https://example.org/jobs/29"')}
    <p class="sub">Only new links are saved. Nothing opens or submits. Check the destination and add the employer’s description before filling.</p>
    <div class="actions">${button('close','Cancel','','quiet') }<button class="primary">Save links</button></div></form>`);
}
async function saveLinks(v){
  const list=linkList(v.lines);if(!list.jobs.length)throw Error('Enter at least one valid HTTPS job link.');
  let count=0;
  await mutate(state=>{
    const seen=new Set(state.flatMap(keys));
    for(const j of list.jobs)if(!seen.has(identity(j))){
      state.unshift({...j,id:crypto.randomUUID(),created:Date.now(),updated:Date.now(),status:'Saved',answers:[],questions:[]});
      seen.add(identity(j));count++;
    }
  });
  status='';query='';highlight.clear();go('home');
  toast(count+' new links saved. '+(list.skipped+list.jobs.length-count)+' skipped or already saved.');
}
async function startListing(j){
  if(!j||locked(j))throw Error('Check this application in your tracker.');
  go('home',j);
  if(!installed){window.open(j.original||j.url,'_blank','noopener,noreferrer');return}
  linkJob=j.id;
  await rememberJob(j);
}
async function chooseForm(){
  if(!source)throw Error('Use the extension icon on the final application form.');
  const tab=await chrome.tabs.get(source);
  if(!secureURL(tab.url)||manual(tab.url))throw Error('Follow Apply to the employer’s form first. Use the extension icon on that page.');
  if(portal(tab.url)==='SmartRecruiters'&&!new URL(tab.url).pathname.startsWith('/oneclick-ui/')){
    const [out]=await chrome.scripting.executeScript({target:{tabId:source},func:()=>document.querySelector('a#st-apply')?.href||''});
    const next=secureURL(out?.result), listing=new URL(tab.url), employer=listing.pathname.split('/')[1];
    const verified=next&&new URL(next).origin===listing.origin&&/^[\w-]+$/.test(employer)&&new URL(next).pathname.startsWith('/oneclick-ui/company/'+employer+'/publication/');
    dialog('Open the application form',`<p>This is the job listing. Choose <b>I’m interested</b> to open Easy Apply. Wait until you see First name and Email, then click Applylane on that tab and choose <b>Connect employer form</b>.</p><div class="actions">${button('close','Done','','quiet')}${verified?link(next,'Open Easy Apply','ExternalLink','btn primary'):''}</div>`);
    modal.querySelector('a')?.addEventListener('click',()=>modal.close(),{once:true});
    return;
  }
  const available=jobs.filter(j=>!locked(j)&&!pastJob(j));
  if(!available.length)return jobDialog(await capture(source),source);
  const id=available.find(j=>sameJob(j,{url:tab.url}))?.id||(await linkedRole(source))||linkJob;
  const pick=available.find(j=>j.id===id);
  let captured={};
  try{captured=await capture(source)}catch{}
  const desc=pick?.description||captured.description||'';
  dialog('Connect the employer form',`<form class="stack" id="employer" data-tab="${source}" data-url="${E(tab.url)}">
    <div class="notice stack"><b>${E(new URL(tab.url).hostname)}</b><span class="break">${E(new URL(tab.url).origin+new URL(tab.url).pathname)}</span></div>
    <label>Saved application<select id="routePick" name="job" required><option value="">Choose the matching job</option>${available.map(j=>`<option value="${E(j.id)}" ${j===pick?'selected':''}>${E(j.title+' · '+j.company)}</option>`).join('')}</select></label>
    ${field('title','Job title',pick?.title||captured.title||'','text','required maxlength="150"')}
    ${field('company','Employer',pick?.company||captured.company||'','text','required maxlength="120"')}
    ${field('description','Job description',desc,'area','required minlength="20" maxlength="24000" rows="5"','Check the role, company and description against the posting. Paste missing details here.')}
    <p class="sub">A changed destination clears earlier form answers. Fill shares contact details and may upload the tailored PDF. No submit button is pressed.</p>
    <label class="check"><input type="checkbox" required> I checked the employer and this form belongs to the selected job.</label>
    <div class="actions">${button('close','Cancel','','quiet')}<button name="connect" type="submit" class="${user.email?'':'primary'}">Connect only</button>${user.email?'<button type="submit" value="fill" class="primary">Connect & fill</button>':''}</div>
    ${user.email?'':'<p class="sub">Save a reviewed profile before filling this form.</p>'}</form>`);
  const el=$('#employer');
  const setFields=j=>{
    el.elements.title.value=j?.board==='Imported link'&&j.title.startsWith('Review opening on ')?captured.title||'':j?.title||'';
    el.elements.company.value=j?.board==='Imported link'&&j.company===new URL(j.url).hostname.replace(/^www\./,'')?captured.company||'':j?.company||'';
    el.elements.description.value=j?.description||captured.description||'';
    el.querySelector('input[type=checkbox]').checked=false;
  };
  if(pick)setFields(pick);
  $('#routePick').onchange=()=>setFields(byId($('#routePick').value));
}
async function finishForm(form,v,fill){
  const id=Number(form.dataset.tab),url=form.dataset.url;
  if(!installed||source!==id||(await chrome.tabs.get(id)).url!==url)throw Error('The tab changed. Click the extension again on the actual form.');
  const j=byId(v.job),name=v.company.trim(),title=v.title.trim();
  if(!name||!title)throw Error('Check the employer and title.');
  const records=cleanHistory(await get('history'));
  checkForm(j,url,await get('jobs')||[],records);
  checkForm({...j,title,company:name},url,jobs,records);
  await update(j,{...bindChanges(j,url,v.description),title,company:name});
  await bindTab(j,id);source=0;linkJob='';highlight.delete(j.id);go('home',byId(j.id));
  if(fill&&user.email)askRun([byId(j.id)],false)
}
function flowBanner(j){
  if(locked(j)||!secureURL(j.url))return '';
  return `<div class="card padded stack route-panel"><h2 class="inline">${I('ArrowUpRight')} Employer application</h2>
   <p class="sub">${E(labels(j))}</p>
   ${j.linked?'':`<p>Open the listing and follow <b>${portal(j.url)==='SmartRecruiters'?'I’m interested':'Apply'}</b> until you reach the employer’s form. On that tab, click the Applylane icon, choose <b>Connect employer form</b>, check the details and select <b>Connect & fill</b>.</p>`}
   ${j.original&&j.linked?link(j.original,'Original posting'):button('openlisting',installed?'Open listing to fill':'Open listing','ArrowUpRight','block primary',j.id)}
   ${!installed?button('transfer','Get the Chrome extension','Monitor','block'):''}
   ${installed&&source?button('route','Connect employer form','Link','primary block'):''}
  </div>`;
}

function answerDialog(){
  const q=current.questions||[];
  const fields=q.map(({label,options},i)=>options?.length?`<label>${E(label)}<select name="a${i}"><option value="">Answer in portal</option>${options.map(o=>`<option>${E(o)}</option>`).join('')}</select></label>`:field('a'+i,label,'','text','maxlength="1000" placeholder="Leave blank to answer on the portal"')).join('');
  dialog('Answer application questions',`<form id="answers" class="stack">${notice('Answers are used only for this job. Enter sensitive details, consent and declarations directly in the portal.')}${fields}<button class="primary">Save answers</button></form>`);
}
function confirmDialog(title,text,label,ac,id='',danger=false){
  dialog(title,`<p>${text}</p><div class="actions">${button('close','Cancel','','quiet')}${button(ac,label,'',danger?'danger':'primary',id)}</div>`);
}
let batch=[],auto=true,incomingPack=null;
function askRun(list,submit){
  if(!installed)return transfer();
  if(!user.email){go('profile');return toast('Save your profile first.')}
  batch=list.filter(j=>j&&canRun(j));if(batch.length&&batch.every(j=>['Workday','SmartRecruiters'].includes(portal(j.url))))submit=false;auto=submit;if(!batch.length)return toast('Select a supported job first.');
  dialog(submit?'Auto-apply to selected jobs':'Fill application form',`<div class="scroll stack">${batch.map(j=>`<div><h3>${E(j.title)}</h3><p class="sub">${E(j.company)} · ${E(new URL(j.url).hostname)}</p>${portal(j.url)==='SmartRecruiters'?notice('Easy Apply fills supported personal details. Choose your city, check your résumé and continue with Next on the portal. Applylane will not submit this form.'):''}${desk.previewRun(j)}${link(destination(j.url),'Check destination','ExternalLink','link btn')}</div>`).join('')}</div>
  ${notice(submit?'Complete supported forms will be submitted immediately using your saved profile and a tailored PDF. Incomplete jobs will pause. Other selected jobs will continue.':'Filling shares your information and may upload your résumé to the selected portal. Review the form and submit it yourself.','warn')}
  <p class="sub">Confirm that these are the right openings and the sites allow this use. Leave this dashboard open while it runs.</p>
  <div class="actions">${button('d-inspect','Check fields first','Search','small')}${button('close','Cancel','','quiet')}${button('start',submit?'Apply to '+batch.length+(batch.length===1?' job':' jobs'):'Fill form',submit?'Zap':'Pencil','primary')}</div>`);
}
function showRunResults(attempted){
  const records=batch.map(j=>byId(j.id));
  const review=records.some(j=>!j||!attempted.has(j.id)||['Needs input','Check receipt'].includes(j.status));
  const rows=records.map((j,i)=>{
    const {title,company}=j||batch[i],ran=j&&attempted.has(j.id);
    const note=!j?'The job was removed.':!ran?'Skipped this run. Open the job to check its current status.':j.note||'Open the job to review the next step.';
    const actions=j?button('detail','Review job','','small',j.id)+(ran&&secureURL(j.url)&&['Needs input','Ready','Check receipt'].includes(j.status)?button('resultPortal','Open portal','ExternalLink','primary small',j.id):''):'';
    return `<div class="card padded stack"><div class="between"><div class="grow"><b>${E(title)}</b><p class="sub">${E(company)}</p></div>${badge(j?.status||'Removed')}</div><p class="break">${E(note)}</p><div class="actions">${actions}</div></div>`;
  });
  dialog(stop?'Run stopped':review?'Review needed':auto?'Run complete':'Review the form',`<div class="scroll stack">${rows.join('')}</div>${button('close','Done','Check','primary')}`);
}
async function runBatch(){
  if(busy)return;
  const attempted=new Set();
  busy=true;stop=false;
  dialog('Working on your applications',`<div id="runlog" aria-live="polite"></div><div class="bar"><div id="percent" style="width:1%"></div></div>${button('stop','Stop run','Square','danger')}<small>Stopping prevents further actions. A submission already in progress can still complete.</small>`);
  try{
    await navigator.locks.request('applylane-apply',{ifAvailable:true},async lock=>{
      if(!lock)throw Error('A run is already active in another tab.');
      await desk.checkBatch(await get('jobs')||[],batch,auto);
      for(let i=0;i<batch.length&&!stop;i++){
        const item=batch[i],j=(await get('jobs')||[]).find(j=>j.id===item.id);
        if(!j||!canRun(j)||j.updated!==item.updated||prior(j,cleanHistory(await get('history'))))continue;
        const progress=msg=>{$('#runlog').innerHTML=`<b>${E(j.company)} · ${E(j.title)}</b><p class="sub">${i+1} of ${batch.length} · ${E(msg)}</p>`};
        await checkActive();
        attempted.add(j.id);
        if(auto){
          const check=await verifyPosting(j);
          if(check){await update(j,{status:'Needs input',note:check});continue}
        }
        await runOne({job:j,profile:jobProfile(j),auto,update,stopped:()=>stop,progress,onPrepared:desk.freeze});
        $('#percent').style.width=((i+1)/batch.length*100)+'%';
      }
    });
    jobs=await get('jobs')||[];if(current)current=byId(current.id);
    highlight.clear();render();busy=false;
    showRunResults(attempted);
  }catch(e){modal.close();toast(e.message)}finally{busy=false}
}
let simStage=0;
async function practice(){
  simStage=0;
  dialog('Practice application',`<div class="sub">Example Systems · Junior Security Analyst</div>
  ${notice('This form uses fictional details and has no network connection.','','FlaskConical')}
  <iframe class="sim" id="sim" title="Practice employer form" sandbox="allow-same-origin"></iframe>
  <div id="simstatus" aria-live="polite">${button('simulate','Run auto-apply','Zap','primary block')}</div>`);
  const frame=$('#sim');
  frame.srcdoc=`<!doctype html><meta http-equiv="Content-Security-Policy" content="default-src 'none'; style-src 'unsafe-inline'; form-action 'none'"><style>body{font:14px Arial;padding:8px;color:#183c34}label{display:block;margin:0 0 10px}input,select{display:block;margin-top:4px;padding:6px;border:1px solid #cad6d1;border-radius:5px;width:100%;box-sizing:border-box}button{border:0;border-radius:6px;padding:7px 14px;background:#dcebe0;color:#175740}</style><form><label>Full name *<input name="name" required></label><label>Email *<input type="email" required></label><label>Résumé *<input type="file" accept=".pdf" name="resume" required></label><label>Preferred shift *<select required><option value="">Select a shift</option><option>Day</option><option>Evening</option></select></label><button type="button">Submit application</button></form>`;
  frame.addEventListener('load',()=>frame.contentDocument.querySelector('button')?.addEventListener('click',()=>{frame.contentDocument.body.innerHTML='<h2>Application received</h2><p>Practice run only. No data was sent.</p>'}),{once:true});
}
async function simulate(){
  const frame=$('#sim'),doc=frame.contentDocument;
  const pdf=await makePDF(layout(tailor(sampleProfile,sampleJob)));
  const task={...taskFor(sampleProfile,sampleJob,pdf),pdf:base64(pdf),demo:true,answers:simStage?[{label:'Preferred shift',answer:$('#shift').value}]:[]};
  const r=await handleForm({...task,phase:'fill'},doc);
  if(r.ready){
    const s=await handleForm({...task,phase:'submit',authorized:true},doc);
    if(!s.clicked||!doc.body.innerText.includes('Application received'))throw Error('Practice form did not confirm. Try again.');
    $('#simstatus').innerHTML=notice('Practice complete. The résumé was attached and the local form confirmed submission.','','CircleCheck')+'<br>'+button('close','Done','Check','primary block');
  }else if(r.questions.length){
    simStage=1;
    $('#simstatus').innerHTML=`<div class="stack">${notice('Paused for a required answer. Your sample PDF and contact details are already filled.','warn')}<label>Preferred shift<select id="shift"><option>Day</option><option>Evening</option></select></label>${button('simulate','Resume practice run','Play','primary block')}</div>`;
  }else throw Error(r.issues.join(' · '));
}
async function submitForm(form,submitter){
  const v=data(form);
  if(form.dataset.tool)return desk.submit(form,v);
  switch(form.id){
    case 'profile':{
      const nextSources=readSources(form,v.keepCV?(sourceDraft||sources).cv:'');const p=cleanProfile(v);if(!p.first||!p.last||!p.email||!p.phone||!p.skills||![p.education,p.experience,p.projects].some(Boolean))throw Error('Complete the contact details, skills and at least one education, project or experience entry.');
      if(!/^\+?[\d ()-]{7,30}$/.test(p.phone))throw Error('Check your phone number, including country code.');
      historyList=v.keepHistory?(pendingHistory||historyList):[];await set('history',historyList);pendingHistory=null;
      running++;searching=false;await set('profile',p);user=p;await set('sources',nextSources);sources=nextSources;results=null;
      go(v.findAfter?'find':'home');toast('Profile saved on this device.');if(v.findAfter)await searchNow();break;
    }
    case 'domainPicker':{
      const value=pickValue(),parent=$('#find')||$('#prefs');
      if(!parent||!value)return;
      parent.elements.domains.value=value;
      parent.querySelector('.domain-summary').innerHTML=summary(value);
      modal.close();
      if(parent.id==='find')await searchNow(data(parent));
      break;
    }
    case 'prefs':running++;searching=false;lastAttempt=0;await set('filter',v);filter=v;results=null;go('find');toast('Search preferences saved.');break;
    case 'sources':{
      const next=readSources(form);
      await set('sources',next);sources=next;
      const nextFilter=$('#find')?data($('#find')):filter;
      results=null;go('find');await searchNow(nextFilter);break;
    }
    case 'find':if(!searching)await searchNow(v);break;
    case 'question':await savePractice(form,v,submitter?.value);break;
    case 'letters':await saveLetter(form,v,submitter?.value);break;
    case 'reminder':await saveTask(form.dataset.task,v);break;
    case 'linklist':await saveLinks(v);break;
    case 'employer':await finishForm(form,v,submitter?.value==='fill');break;
    case 'jobform':{
      for(const k of Object.keys(v))v[k]=v[k].trim();
      if(v.url&&!secureURL(v.url))throw Error('Use an HTTPS link without embedded credentials.');
      if(!v.title||!v.company||v.description.length<20)throw Error('Enter the job title, employer and description.');
      if(v.url)v.url=secureURL(v.url);
      const edit=byId(form.dataset.id);
      if(edit&&locked(edit))throw Error('This record is locked to prevent duplicate applications.');
      if(edit&&jobs.some(j=>j.id!==edit.id&&sameJob(j,v)))throw Error('This job is already saved.');
      const cap=Number(form.dataset.source);let j;
      if(edit){await update(edit,{...v,lead:false,linked:edit.url===v.url&&edit.linked,original:edit.original||(edit.url!==v.url&&edit.fromBoard?edit.url:''),status:'Saved',note:'',questions:[],answers:[]});j=byId(edit.id)}
      else j=await add(v);
      if(cap&&v.url&&!manual(v.url)&&(await chrome.tabs.get(cap)).url===v.url)await bindTab(j,cap);
      source=0;linkJob='';go('home',j);break;
    }
    case 'answers':{
      const answers=[...(current.answers||[])];
      current.questions.forEach(({label,options},i)=>{const a=v['a'+i]?.trim();if(!a)return;
        const old=answers.find(o=>o.label===label);const entry={label,answer:a,options,expiry:plusDays(localDay(),30)};if(old)Object.assign(old,entry);else answers.push(entry)});
      await update(current,{answers,questions:[],note:'Answers saved for this role. Run Auto-apply again to recheck the form.'});modal.close();render();break;
    }
  }
}
function exportCSV(){
  const vals=[['Company','Title','Location','URL','Status','Updated','Note'],...jobs.map(j=>[j.company,j.title,j.location,j.url,j.status,new Date(j.updated).toISOString(),j.note||''])];
  const quote=x=>'"'+String(x).replace(/^[\s]*[=+@-]/,m=>"'"+m).replaceAll('"','""')+'"';
  saveFile('Applications.csv','\uFEFF'+vals.map(row=>row.map(quote).join(',')).join('\r\n'),'text/csv');
}
async function onAction(action,id){
  if(busy&&action!=='stop')return;
  if(action.startsWith('d-'))return desk.act(action.slice(2),id);
  switch(action){
    case 'relax':return dialog('Hidden by '+id,results.samples[id].map(j=>`<p>${E(j.title)} · ${E(j.company)} · ${E(j.location)} ${link(j.url,'Posting')}</p>`).join(''));
    case 'boost':case 'hideRole':case 'mute':{
      const j=results.jobs[+id],k=action==='boost'?'favour':action==='mute'?'ban':'exclude';
      if(!j)break;
      const v=[filter[k],action==='mute'?j.company:j.title].filter(Boolean).join(', ');
      const f={...filter,[k]:v};if(k==='exclude')delete f.ignoreExclusions;
      await searchNow(f);break;
    }
    case 'catalog':saveFile('Applylane_Job_Domains.csv',catalogCSV(),'text/csv;charset=utf-8');break;
    case 'smartinfo':{
      const item=results.jobs[Number(id)],btn=document.querySelector('[data-action="smartinfo"][data-id="'+Number(id)+'"]');
      if(!btn||btn.disabled||!item)break;
      btn.disabled=true;btn.textContent='Loading…';
      try{
        const description=await smartDescription(item);
        if(results?.jobs[Number(id)]!==item||!$('#results'))break;
        Object.assign(item,{description,lead:false});item.facts=enrich(item,filter);
        item.match={...assess(item,infer(user,sources)),titleHit:item.match.titleHit};
        const card=btn.closest('article'),index=[...document.querySelectorAll('#results article')].indexOf(card);
        $('#results').innerHTML=showResults();
        const target=document.querySelectorAll('#results article')[index]?.querySelector('details');
        if(target)target.open=true;
      }catch{
        btn.disabled=false;btn.textContent='Load description';
        toast('Could not load this description. Open the posting and copy it from the employer.');
      }
      break;
    }
    case 'pickdomains':{
      const parent=$('#find')||$('#prefs');
      dialog('Choose job domains',picker(parent.elements.domains.value,parent.id==='find'));
      updatePicker();$('#domainQuery').focus();break;
    }
    case 'onlydomain':case 'selectdomains':case 'cleardomains':case 'shown':case 'pickgroup':updatePicker(action,id);break;
    case 'loadpack':{
      if(!incomingPack)break;
      const pack=incomingPack;incomingPack=null;
      await mutate(state=>{
        const seen=new Set(state.flatMap(keys));
        for(const j of pack.jobs)if(!keys(j).some(k=>seen.has(k))){
          state.push({...j,id:crypto.randomUUID(),created:Date.now(),updated:Date.now(),answers:[],questions:[]});
          keys(j).forEach(k=>seen.add(k));
        }
      });
      if(!pack.profile.email){running++;searching=false;sources=pack.sources;await set('sources',sources);results=null}else sourceDraft=pack.sources;
      pendingHistory=pack.priorApplications?.length?pack.priorApplications:null;if(pack.profile.email)editProfile(pack.profile,'Jobs imported. Confirm the profile below before saving.');
      else {go('home');toast('Job records imported.')}
      break;
    }
    case 'transfer':transfer();break;
    case 'pack':saveFile('Applylane_Workspace.json',JSON.stringify({applylane:1,profile:user,sources,priorApplications:historyList,jobs:jobs.map(({company,title,url,location,description,status,original,board,fromBoard,lead,tasks})=>({company,title,url,location,description,status,original,board,fromBoard,lead,tasks:(tasks||[]).map(({note,...rest})=>rest)}))},null,2),'application/json');break;
    case 'nav':if(id==='home'){query='';status='';highlight.clear()}go(id);break;
    case 'close':modal.close();break;
    case 'import':$('#importFile').click();break;
    case 'backupprofile':if(!user.email)return toast('Save a profile first.');saveFile('My_Profile.json',JSON.stringify({...user,sources,priorApplications:historyList},null,2),'application/json');break;
    case 'export':exportCSV();break;
    case 'demo':go('home',sampleJob);break;
    case 'practice':await practice();break;
    case 'simulate':await simulate();break;
    case 'add':jobDialog();break;
    case 'edit':if(locked(current))return toast('This application is locked.');jobDialog(current);break;
    case 'filter':status=status===id?'':id;highlight.clear();render();break;
    case 'reset':query='';status='';highlight.clear();render();break;
    case 'detail':go('home',byId(id));break;
    case 'pdf':{
      const p=jobProfile(current);
      const bytes=await makePDF(layout(resumeFor(p,current)));saveFile(fileName(p,current),bytes,'application/pdf');break;
    }
    case 'sources':editSources();if(id==='1')$('#sources').elements.ghHandle.focus();else if(id==='2')$('#sources').elements.liText.focus();break;
    case 'readli':$('#liFile').click();break;
    case 'readcv':$('#cvFile').click();break;
    case 'syncRepos':await refreshRepos();break;
    case 'remind':case 'edittask':reminderForm(id);break;
    case 'deleteTask':await changeTask(id,true);break;
    case 'dropTask':confirmDialog('Remove reminder?','This removes it from the planner. An event already imported into your calendar will stay there.','Remove','deleteTask',id,true);break;
    case 'toggleTask':await changeTask(id,false);break;
    case 'calendar':saveFile('Applylane_calendar.ics',calendar(agenda(jobs.filter(j=>!j.archived&&!j.closed))),'text/calendar;charset=utf-8');break;
    case 'interview':interview(getRole(id));break;
    case 'writes':letters(getRole(id));break;
    case 'follow':letters(getRole(id),'follow');break;
    case 'refreshdraft':case 'copydraft':case 'txtdraft':await draftAction(action);break;
    case 'links':bulkLinks();break;
    case 'route':await chooseForm();break;
    case 'openlisting':await startListing(byId(id));break;
    case 'startlisting':{const {match,...listing}=results.jobs[Number(id)];const j=await add(listing);await startListing(j);break}
    case 'savejob':{const {match,...listing}=results.jobs[Number(id)];await add(listing);if($('#results'))$('#results').innerHTML=showResults();toast('Saved to Applications.');break}
    case 'more':limit+=25;$('#results').innerHTML=showResults();break;
    case 'defaults':$('#prefs').elements.ignoreExclusions.checked=false;for(const [k,v] of Object.entries(newFilters))if($('#prefs').elements[k])$('#prefs').elements[k].value=v;$('#prefs .domain-summary').innerHTML=summary('*');toast('Save preferences to keep these defaults.');break;
    case 'delete':confirmDialog('Remove this application?','This also deletes the local record that protects against duplicate submissions. The employer will still have any information already sent.','Remove','remove',id,true);break;
    case 'remove':await mutate(state=>{const i=state.findIndex(j=>j.id===id);if(i>=0)state.splice(i,1)});highlight.delete(id);go('home');break;
    case 'wipe':confirmDialog('Clear the current workspace?','This deletes the active profile, saved jobs, archived files, preferences and duplicate protection in this workspace. Other workspaces remain available.','Clear data','erase','',true);break;
    case 'erase':await clearSpace();location.reload();break;
    case 'capture':if(source)jobDialog(await capture(source),source);break;
    case 'dismiss':source=0;linkJob='';render();break;
    case 'linkform':{
      linkJob=current.id;
      if(source)return chooseForm();
      dialog('Connect an application form',`<p>Open the employer’s application form, then click Applylane in the browser toolbar. Choose <b>Connect employer form</b> and select <b>${E(current.title)}</b>.</p>${button('portal','Open employer site','ExternalLink','primary') }`);break;
    }
    case 'connect':{
      const j=byId($('#existing').value),url=(await chrome.tabs.get(source)).url;
      if(!j||locked(j)||manual(url)||url!==$('#jobform').elements.url.value)throw Error('Check the connected page and saved opening.');
      if(jobs.some(t=>t.id!==j.id&&sameJob(t,{url})))throw Error('This form is already connected to a different job.');
      confirmDialog('Use this form?','Connect <b>'+E(j.title)+' at '+E(j.company)+'</b> to<br><span class="break">'+E(url)+'</span><br><br>Verify the employer and job before continuing. This replaces the previous link and clears saved form answers.','Connect form','bind',j.id);
      pending={id:j.id,url,source};break;
    }
    case 'bind':{
      if(pending?.id!==id||pending.source!==source||(await chrome.tabs.get(source)).url!==pending.url)throw Error('The tab changed. Reconnect it from the toolbar.');
      const j=byId(id);if(!j||locked(j))throw Error('Application locked.');
      checkForm(j,pending.url,jobs,historyList);await update(j,bindChanges(j,pending.url,j.description));
      await bindTab(j,source);source=0;pending=null;linkJob='';go('home',byId(id));break;
    }
    case 'resultPortal':{
      const j=byId(id);if(!j)return toast('Open this job again.');
      go('home',j);await viewPortal(j);break;
    }
    case 'portal':await viewPortal(current);if(modal.open)modal.close();break;
    case 'run':askRun([current],true);break;
    case 'fill':askRun([current],false);break;
    case 'batch':askRun([...highlight].map(byId),true);break;
    case 'start':await runBatch();break;
    case 'stop':stop=true;$('#runlog').textContent='Stopping after the current step…';break;
    case 'answer':answerDialog();break;
    case 'status':await update(current,{status:id,note:'Status updated manually.',questions:[],attemptedAt:locked({status:id})?current.attemptedAt:null});highlight.delete(current.id);modal.close();render();break;
  }
}
function transfer(){
  dialog('Auto-apply in Chrome',`<div class="stack help"><p>The web version creates PDFs and tracks jobs here. The free desktop extension can fill and submit forms in other tabs.</p>
  <ol><li>Download the extension and extract the ZIP. Keep the extracted folder.</li><li>In desktop Chrome open <b>chrome://extensions</b>, switch on <b>Developer mode</b> and click <b>Load unpacked</b>. Select the folder containing <b>manifest.json</b>.</li><li>Choose <b>Import profile</b> inside Applylane. Use your profile JSON or transfer your saved workspace below.</li></ol>
  <a href="Applylane_Extension.zip" download class="btn primary">${I('Download')} Download extension</a>
  ${jobs.length||user.email?button('pack','Export workspace for Chrome','FileDown'):''}
  ${button('d-tab','Transfer with a passphrase','LockKeyhole','small','privacy')}
  <p class="sub">The two versions store data separately. The standard workspace export is unencrypted. It includes your saved profile, matching sources, prior records and jobs. It includes reminder dates but omits notes, drafts, practice and form answers. Keep this file private.</p></div>`);
}
let pending=null;
function error(e){toast(e?.message||String(e))}
document.addEventListener('click',e=>{const el=e.target.closest('[data-action]');if(!el||el.disabled)return;e.preventDefault();onAction(el.dataset.action,el.dataset.id).catch(error)});
document.addEventListener('submit',e=>{e.preventDefault();submitForm(e.target,e.submitter).catch(error)});
function updateLinks(){
  const role=$('#customRole').value.trim()||$('#externalRole').value;
  $('#externalLinks').innerHTML=outsideLinks(role,$('#find').elements.location.value);
}
document.addEventListener('input',e=>{desk.input(e.target);
  if(e.target.id==='domainQuery'){updatePicker();return}
  if(e.target.id==='customRole'){updateLinks();return}
  if(e.target.closest('#find'))filterDirty=true;if(e.target.id==='gapFilter'){skillFilter=e.target.value;$('#skillRows').innerHTML=skillRows()}if(e.target.id==='q'){query=e.target.value;highlight.clear();refreshTable()}});
document.addEventListener('change',async e=>{
  const el=e.target;
  try{
    if(el.closest('.desk'))await desk.change(el);if(el.closest('#find'))filterDirty=true;
    if(el.id==='sector'){updatePicker();return}
    if(el.name==='pick'&&el.closest('#domainPicker')){updatePicker('checked');return}
    if(el.id==='resultDomain'){resultDomain=el.value;limit=25;$('#results').innerHTML=showResults();return}
    if(el.id==='cvFile'||el.id==='liFile'){await evidenceFile(el);return}
    if(el.id==='externalRole'||(el.name==='location'&&el.closest('#find'))){if(el.id==='externalRole')$('#customRole').value='';updateLinks();return}
    if(el.id==='resultView'){resultView=el.value;limit=25;$('#results').innerHTML=showResults();return}
    if(el.id==='gapView'){gapView=el.value;$('#skillRows').innerHTML=skillRows()}
    if(el.id==='stage'){status=el.value;highlight.clear();render()}
    if(el.id==='all'){highlight=new Set(el.checked?visibleJobs().filter(canRun).map(j=>j.id):[]);refreshTable()}
    if(el.classList.contains('pick')){if(el.checked)highlight.add(el.dataset.id);else highlight.delete(el.dataset.id);refreshTable()}
    if(el.id==='manualstatus'){
      const val=el.value;el.value=current.status;
      const unlocking=locked(current)&&!locked({status:val});
      confirmDialog(unlocking?'Unlock this application?':'Update status?',unlocking?'Only unlock if you have confirmed the employer did not receive your application. Unlocking allows another submission.':'Mark this job as <b>'+E(val)+'</b> in your local records. This will not send an application.',unlocking?'I verified no submission':'Update status','status',val,unlocking);
    }
    if(el.id==='importFile'){
      const f=el.files[0];el.value='';if(!f)return;
      if(f.size>8*1024*1024)throw Error('Use a profile or résumé smaller than 8 MB.');
      const json=/\.json$/i.test(f.name);
      const incoming=json?JSON.parse(await f.text()):null;
      if(incoming?.applylane===1&&Array.isArray(incoming.jobs)){
        const valid=incoming.jobs.map(j=>({
          ...cleanLinks(j),tasks:cleanPlan(j.tasks),title:String(j.title||'').trim().slice(0,150),company:String(j.company||'').trim().slice(0,120),url:secureURL(j.url),
          location:String(j.location||'').slice(0,180),description:String(j.description||'').slice(0,24000),
          status:stages.includes(j.status)?j.status:'Saved'
        })).filter(j=>j.title&&j.company&&(j.description||j.url));
        incomingPack={sources:cleanSources(incoming.sources),priorApplications:cleanHistory(incoming.priorApplications),jobs:valid,profile:cleanProfile(incoming.profile)};
        confirmDialog('Import workspace?',E(valid.length)+' job records will be merged. Existing jobs stay unchanged. You can review the imported profile before saving. No applications will be sent.','Import','loadpack');
        return;
      }
      const urls=[],raw=json?'':await readDocument(f,urls,toast);
      const p=json?cleanProfile(incoming):parseResume(raw);
      if(!json){const extracted=profileLinks(raw,urls);for(const k of ['linkedin','github'])if(extracted[k])p[k]=extracted[k]}
      sourceDraft=incoming?.sources?cleanSources(incoming.sources):user.email&&p.email&&p.email.toLowerCase()!==user.email.toLowerCase()?cleanSources():sources;
      if(!Object.values(p).some(Boolean))throw Error('No profile fields found. Use an Applylane JSON, a PDF, DOCX, image or TXT file.');
      pendingHistory=incoming?.priorApplications?.length?cleanHistory(incoming.priorApplications):null;editProfile(p,json?'Profile imported. Verify every field below, then confirm and save at the bottom.':'Check the draft carefully. PDF and text imports can split lines or omit fields. Correct dates, role headings, phone number and all other details before saving.');
    }
  }catch(e){error(e)}
});
modal.addEventListener('cancel',e=>{if(busy)e.preventDefault()});
window.addEventListener('beforeunload',e=>{if(busy){e.preventDefault();e.returnValue=''}});
let currentWindow;
const requestedDesk=new URLSearchParams(location.search).get('desk');
const desk=await createDesk({
  state:()=>({user,filter,sources,jobs,results,historyList}),heading,go,toast,dialog,saveFile,update,mutate,add,
  windowId:()=>currentWindow,batch:()=>batch,filename:fileName,inspect:inspectOne,
  async search(v){filter={...v};go('find');await searchNow(v)},
  async saveFilters(v){filter=v;await set('filter',v)},
  async saveHistory(v){historyList=v;await set('history',v)},
  importLinks(s){bulkLinks();$('#linklist').elements.lines.value=s}
});
window.addEventListener('storage',e=>{if(e.key==='activeSpace')location.reload()});
if(installed){
  chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&changes.activeSpace)location.reload()});
  const self=await chrome.tabs.getCurrent();currentWindow=self.windowId;
  await chrome.storage.session.set({['dashboard_'+self.windowId]:self.id});source=Number(new URLSearchParams(location.search).get('tab'))||0;
  if(source)history.replaceState(null,'','index.html');
  chrome.runtime.onMessage.addListener((msg,sender,reply)=>{
    if(sender.id!==chrome.runtime.id||msg.type!=='source'||msg.forTab!==self.id)return;
    reply({ok:true});if(!msg.source)return;source=msg.source;
    if(!busy&&!modal.open&&page!=='profile'&&page!=='settings')render();
    else if(!busy)toast('Tab connected. Return to Applications to use it.');
  });
}
if(requestedDesk==='watch')desk.show('watch');else render();
