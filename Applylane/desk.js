import {githubUser} from './recommend.js';
import {sites,features} from './catalog.js';
import {get,set,active,changeSpace,spaces,writeRaw,checkActive,protect,unprotect,vault,encode,decode,extension} from './space.js';
import {clean,eligibility,host,warnings,explainFacts} from './discovery.js';
import {safe as E,cleanProfile,parseResume,fullName,identity,secureURL,cleanHistory,tailor,defaults,blank,portal,priorMatch} from './core.js';
import {agenda,localDay,plusDays,questions,buildDraft,reminder,calendar,skillReport} from './coach.js';
import {docx,readDocument,compare,prepareProfile,resumeFor,auditPdf,requirements,portfolio} from './documents.js';
import {preview,layout,makePDF} from './pdf.js';
import {money,calcOffer,extractLinks,historyRows,replyGuess,reviewQueue,groupQuestions,stats,done,noticeInfo,istRange,clash,sampleExercises,duplicate} from './actions.js';
import {boardURL,plain} from './jobs.js';
import {xmlJobs} from './channels.js';
import {icon as I} from './icons.js';
const $=s=>document.querySelector(s),el=id=>document.getElementById(id);
const tabs={start:'All tools',watch:'Search centre',sites:'60 websites',imports:'Import listings',resume:'Résumé studio',portfolio:'Projects & writing',forms:'Forms & safety',archive:'Receipts & files',board:'Application board',reports:'Analytics',contacts:'Outreach',inbox:'Employer replies',events:'Dates & drives',practice:'Mock interviews',stories:'STAR stories',offers:'Offer comparison',privacy:'Data & language'};
const intro={watch:'Save search profiles and receive new listings in Chrome.',sites:'Open a portal or search its public pages. Import chosen jobs from the destination.',imports:'Bring job alerts, authorised feeds and previous applications into one place.',resume:'Choose a reviewed résumé and see how it fits this opening.',portfolio:'Collect evidence for the skills you choose to show.',forms:'Review data, shared questions and application limits.',archive:'Keep the posting, PDF and evidence together.',contacts:'Manage contacts and prepare messages. Nothing is sent here.',events:'Track deadlines, interviews, campus drives and tasks.',practice:'Rehearse away from live tests and interviews.',privacy:'Manage applicant workspaces and private backups.'};
const hints={watch:'Search schedules, employers and daily digest',sites:'Job portals, employer pages and public feeds',imports:'Alerts, XML, CSV and prior applications',resume:'Versions, evidence, readable PDFs and Word',portfolio:'Portfolio export, GitHub and bullets',forms:'Preflight, shared answers, limits and checkpoints',archive:'Receipts, screenshots and description history',board:'Custom stages and overdue applications',reports:'Weekly conversion, sources and résumé results',contacts:'Referrals, drafts and follow-ups',inbox:'Status suggestions and Google options',events:'Drives, exams, job fairs and interviews',practice:'Voice practice, exercises and weekly learning',stories:'Save and reuse examples from your experience',offers:'Compare CTC, city budgets and internships',privacy:'Backups, separate applicants and Hindi'};
const uid=()=>crypto.randomUUID(),today=()=>localDay(),when=n=>n?new Date(n).toLocaleString('en-IN'):'—';
const B=(action,label,id='',cls='small')=>`<button type="button" data-action="d-${action}" data-id="${E(id)}" class="${cls}">${E(label)}</button>`;
const L=(url,label)=>secureURL(url)?`<a href="${E(secureURL(url))}" class="btn small" rel="noreferrer noopener" target="_blank">${E(label)} ↗</a>`:'';
const X=(q,t)=>L('https://www.google.com/search?q='+encodeURIComponent(q),t);
const F=(name,label,value='',type='text',attr='')=>`<label>${E(label)}${type==='area'?`<textarea name="${name}" rows="4" ${attr}>${E(value)}</textarea>`:type==='check'?`<input type="checkbox" name="${name}" ${value?'checked':''} ${attr}>`:`<input type="${type}" name="${name}" value="${E(value)}" ${attr}>`}</label>`;
const S=(key,label,arr,sel='')=>`<label>${E(label)}<select name="${key}">${arr.map(a=>{const [v,l]=Array.isArray(a)?a:[a,a];return `<option value="${E(v)}" ${v===sel?'selected':''}>${E(l)}</option>`}).join('')}</select></label>`;
const row=content=>'<div class="actions">'+content+'</div>',grid=content=>'<div class="toolGrid">'+content+'</div>',sub=t=>'<p class="sub">'+E(t)+'</p>',bold=t=>'<b>'+E(t)+'</b>';
const card=(h,content)=>`<div class="card padded stack desk-card"><h2>${E(h)}</h2>${content}</div>`,panel=(title,content,open=false)=>`<details class="card padded desk-card" ${open?'open':''}><summary>${E(title)}</summary><div class="stack">${content}</div></details>`;
const form=(code,content,label='Save',id='')=>`<form class="stack" data-tool="${code}" data-id="${E(id)}">${content}<div class="actions"><button type="submit" class="primary">${E(label)}</button></div></form>`;
const note=t=>`<div class="notice">${E(t)}</div>`,line=t=>`<div class="toolLine">${t}</div>`;
const title=j=>j?j.title+' · '+j.company:'No role selected';
const target=(tab,label=tabs[tab])=>B('tab',label,tab);
const jobButton=(j,label='Open application')=>B('job',label,j.id);
const entry=(key,label,arr,values={},defaults={})=>arr.map(s=>{let [k,t,l]=s.split('|');return F(k,t,values[k]??defaults[k]??'',l||'text',l==='number'?'step="any" min="0"':'')}).join('');
const siteStatus={U:'Existing feed',E:'External search',F:'Optional feed',B:'Fill only',K:'External only · no API'};
const mainCards=['watch','sites','imports','resume','portfolio','forms','archive','board','reports','contacts','inbox','events','practice','stories','offers','privacy'];
export const hindi={'Applications':'आवेदन','Find jobs':'नौकरियाँ खोजें','Planner':'योजनाएँ','Skill gaps':'कौशल','My profile':'मेरी प्रोफ़ाइल','Preferences':'सेटिंग्स','Help & privacy':'सहायता','Career tools':'करियर साधन','All tools':'सभी साधन','Search centre':'नौकरी खोज','60 websites':'60 वेबसाइटें','Résumé studio':'रिज़्यूमे','Data & language':'डेटा और भाषा','Import listings':'नौकरियाँ जोड़ें','Projects & writing':'परियोजनाएँ','Forms & safety':'फॉर्म और सुरक्षा','Receipts & files':'रसीदें','Application board':'आवेदन बोर्ड','Analytics':'विश्लेषण','Outreach':'संपर्क','Employer replies':'जवाब','Dates & drives':'महत्वपूर्ण तारीखें','Mock interviews':'साक्षात्कार अभ्यास','STAR stories':'अनुभव','Offer comparison':'ऑफ़र तुलना'};
const numberFields=['fixed|Fixed annual cash','variable|Annual variable pay','joining|One-time joining bonus','benefits|Annual employer benefits','equity|Annual equity estimate','inhand|Expected monthly take-home','rent|Rent per month','travel|Travel per month','expenses|Other monthly costs','moving|One-time move costs'];
const criteria=['role|Role fit','learn|Learning','place|City','time|Hours & shifts','salary|Pay','terms|Terms'];
const jobTools=['resume','forms','archive','contacts','inbox','events','practice','stories','offers','portfolio'];
export async function createDesk(api){
 let tab='start',jid='',data=await get('desk')||{},schedules=await get('schedules')||{saved:[]},savedSpaces=await spaces(),digest=await get('digest')||[],alarm=await get('alarmState')||{};
 let role='Network Engineer',place='India',websiteQ='',region='',restoring,voice,media,rec,tick,clock,mode='HR',round=0,trial=null,buffer=[],tempStory='',editing=null,recording=false;
 const jobs=()=>api.state().jobs,byId=id=>jobs().find(j=>j.id===id),current=()=>byId(jid)||jobs()[0],profile=()=>api.state().user,pFor=j=>prepareProfile(profile(),j),go=api.go;
 const list=k=>data[k]||[],ajax=async()=>{digest=await get('digest')||[];alarm=await get('alarmState')||{}};
 const add=(k,v)=>{data[k]=[{...v,created:Date.now(),id:uid()},...list(k)].slice(0,500)};
 const save=async event=>{
  await checkActive();
  if(event)add('log',{name:event});
  const oldest=Date.now()-(Number(data.retention)||90)*86400000;
  data.log=list('log').filter(x=>x.created>=oldest).slice(0,150);
  data.bank=list('bank').filter(x=>x.expiry>=today());
  await set('desk',data)
 };
 const t=s=>data.hindi&&hindi[s]||s;
 const show=(k=tab,id='')=>{release();if(k!==tab||id&&id!==jid)editing=null;if(id)jid=id;tab=tabs[k]?k:'start';if(!current()||!byId(jid))jid=jobs()[0]?.id||'';go('tools')};
 const doneSave=async(event,redraw=true)=>{await save(event);if(redraw)show();api.toast(event)};
 const update=async(j,v)=>{if(!j)throw Error('Choose a saved job.');await api.update(j,v)};
 const choose=()=>`<div class="tool-select">${S('deskJob','Selected job',jobs().map(j=>[j.id,title(j)]),current()?.id)}${current()?jobButton(current()):''}</div>`;
 const noJob=()=>card('Choose an opening',sub('Save a job to use its description here.')+row(target('find','Find jobs')+target('imports')));
 function release(){clearInterval(tick);if(rec&&rec.state!=='inactive')rec.stop();media?.getTracks().forEach(x=>x.stop());if(voice)URL.revokeObjectURL(voice);voice='';recording=false}
 function view(){
  const j=current(),section=jobTools.includes(tab),needs=['resume','archive','practice'].includes(tab);
  const nav=tab==='start'?'':`<div class="between toolNav">${target('start','← '+t('All tools'))}${S('deskTab','Go to',mainCards.map(k=>[k,t(tabs[k])]),tab)}</div>`;
  const lead=section&&jobs().length?choose():'';
  const page={start,watch,sites:directory,imports,resume,portfolio:writing,forms,archive,board,reports,contacts,inbox,events,practice,stories,offers,privacy};
  return `<div class="desk stack">${nav}${api.heading(tab==='start'?t('Career tools'):t(tabs[tab]),intro[tab]||hints[tab]||'Search for a tool by name or number.')}${lead}${!j&&needs?noJob():page[tab](j)}</div>`;
 }
 function start(){
  return `<div class="deskHero"><div><span>${E(savedSpaces.find(x=>x.id===active)?.name)} · ${jobs().length} saved</span><h2>${data.hindi?'अपनी अगली नौकरी खोजें':'Find your next role'}</h2></div>${row(target('find',t('Find jobs'))+target('sites',t('60 websites')))}</div>
  <input id="toolQuery" type="search" aria-label="Find tool" placeholder="Search tools or feature numbers, e.g. 32, salary, Gmail">
  <div id="toolMatches" class="toolCards" hidden></div><div class="toolCards" id="toolIndex">${mainCards.map((k,i)=>`<button type="button" class="toolCard" data-action="d-tab" data-id="${k}">${I(['Search','ExternalLink','FileUp','FileText','Files','ShieldCheck','Bookmark','LayoutDashboard','ChartNoAxesColumn','ContactRound','MessagesSquare','CalendarDays','MessageCircleQuestion','Sparkles','SlidersHorizontal','LockKeyhole'][i],20)}<span><b>${E(t(tabs[k]))}</b><span class="sub">${E(hints[k])}</span></span></button>`).join('')}</div>`
 }
 function watch(){
 const currentFilter=api.state().filter;
 return card('Saved searches',sub('Run a search in Find jobs first, then save its filters here. Timed checks are opt-in in the extension.')+form('saveSearch',grid(F('name','Search name','','text','required maxlength="55"')+S('every','Interval',[['0','Manual'],['30','30 minutes'],['60','Hourly'],['240','4 hours']],currentFilter.every)),'Save current filters')+row(target('find','Edit search filters')+target('sites'))+
 schedules.saved.map(v=>line(bold(v.name)+sub([v.filter.location||'Anywhere',v.filter.every==='0'?'Manual':v.filter.every+' min',alarm[v.id]?.count!=null?alarm[v.id].count+' matches':'',alarm[v.id]?.error||'',alarm[v.id]?.tried?when(alarm[v.id].tried):''].filter(Boolean).join(' · '))+row(B('search','Run search',v.id)+B('dropSearch','Remove',v.id)))).join(''))+
 card('Background checks',extension?form('timing',grid(F('enabled','Check timed searches in Chrome',schedules.enabled,'check')+F('notify','Daily notification',schedules.notify,'check')+F('max','Top results per search',schedules.max||10,'number','min="1" max="30"')+['at|Digest hour|9','quiet|Quiet from|22','until|Quiet until|7'].map(x=>{const [k,n,v]=x.split('|');return F(k,n,schedules[k]??v,'number','min="0" max="23" required')}).join(''))+sub('Hours use your device clock. Up to eight saved searches. Sleep or a closed browser can delay checks. No form runs from a timer.')):sub('Install the desktop extension for closed-dashboard checks. The web page can refresh while Find jobs stays open.'))+
 card('Latest shortlist',row(B('reload','Refresh view'))+digest.map(x=>line(bold(title(x))+sub([x.name,x.location,when(x.date),x.skills?.join(', '),x.deadline?'Due '+when(x.deadline):''].filter(Boolean).join(' · '))+L(x.url,'Posting')+B('saveDigest','Save job',x.url))).join('')+(digest.length?'':sub('The first successful scheduled check will populate this list.')))+
 panel('Watch another employer',form('boardURL',F('url','Company careers or board URL','','url','required')+sub('Greenhouse, Lever, SmartRecruiters, Ashby and Recruitee employer boards can be added. Other sites open as links.'),'Check board')+list('companyLinks').map(x=>line(L(x.url,host(x.url))+sub('Saved '+when(x.created))+B('remove','Remove','companyLinks|'+x.id))).join(''))+
 card('Saved job availability',sub('Uses the latest search in this tab. Missing results can reflect a filter, an incomplete page or an outage. Check the source before applying.')+
 jobs().slice(0,120).map(j=>{const r=api.state().results,exists=r?.inventory?.find(x=>x.id===identity(j)),similar=r?.inventory?.find(x=>duplicate(j,x)&&identity(j)!==x.id);return line(bold(title(j))+sub(exists?'Seen on latest feed':similar?'Possible repost or alternate listing':r?'Not seen · verify manually':'No current search')+row(L(j.url,'Verify')+(similar?L(similar.url,'Similar posting'):'')+B('markClosed',j.closed?'Reopen locally':'Mark closed',j.id)))}).join(''));
 }
 function siteCards(){
  return sites.filter(x=>(!region||region===x[3])&&clean(x.join(' ')).includes(clean(websiteQ))).map(([id,name,url,g,status])=>{
   const s=host(url).replace('www.',''),watch=list('pins').some(p=>p.code===id);
   return `<div class="card padded stack siteCard"><span class="sub">${id} · ${['P46','P47'].includes(id)?'XML or RSS import':siteStatus[status]}</span><h3>${E(name)}</h3>${sub(g)}${row(X('site:'+s+' "'+role+'" '+place,'Search')+L(url,'Visit')+B('pin',watch?'★ Pinned':'Pin',id))}</div>`;
  }).join('')||sub('No matching portal.');
 }
 function directory(){
  return card('Search job websites',grid(F('webRole','Role',role)+F('webCity','City or country',place)+F('webTerm','Filter websites',websiteQ,'search')+S('webGroup','Category',[['','All websites'],...new Set(sites.map(x=>x[3]))],region))+sub('Search opens a site-specific Google query with the role and location. Visit opens the destination. Check availability, fees and the original employer. LinkedIn, Indeed and Naukri stay manual. Adzuna and Jooble are link-only.')+row(target('imports')+target('find','Configure feeds')+target('events','Track an event')+target('watch','Add employer board'))+row(list('pins').map(p=>{let x=sites.find(s=>s[0]===p.code);return x?L(x[2],x[1]):''}).join('')))+`<div class="toolCards" id="siteCards">${siteCards()}</div>`
 }
 function imports(){
  return card('Import an alert',form('alert',F('text','Paste public job links or alert text','','area','required')+sub('Remove personal links, tracking tokens and private invitations. Review the extracted text before saving.'),'Review links'))+
  card('Prior applications',form('history',F('csv','CSV or tab-separated file','','file','accept=".csv,.tsv,.txt"')+F('text','Or paste rows · Company, Title, Job ID','','area')+sub('A single confirmation can be entered as a row. Matching records block automatic submission.'),'Review history'))+
  panel('Employer XML or RSS feeds',form('xml',F('name','Employer or feed name','','text','required')+F('xml','Select authorised Workable XML, Teamtailor RSS or similar','','file','accept=".xml,.rss,.txt" required'),'Preview openings'));
 }
 function resume(j){
  const p=pFor(j),r=resumeFor(p,j),c=compare(p,r),variants=list('versions'),v=j.resume?.name||'Main résumé';
  const version=variants.map(x=>[x.id,x.name+' · '+tailor(x.profile,j).found.length+' shared terms']);
  const suggestions=variants.slice().sort((a,b)=>tailor(b.profile,j).found.length-tailor(a.profile,j).found.length);
  if(j.resume?.id&&!variants.some(x=>x.id===j.resume.id))version.unshift([j.resume.id,v+' · this job only']);
  const req=requirements(p,j);
  return card('Choose a version',sub(v+' · '+fullName(p)+' · '+(p.email||'Add your profile')+(suggestions.length?' · Most shared terms among saved versions: '+suggestions[0].name:''))+
  form('version',grid(S('version','Résumé',[['','Main résumé · '+tailor(profile(),j).found.length+' shared terms'],...version],j.resume?.id)+S('format','Layout',['Standard','Compact','Complete','Academic'],j.resume?.format))+sub('Compact shortens long lists. Complete retains all blocks. Check the preview and actual page count before applying.'),'Use for this job')+row(B('createVersion','Save main as a version')+B('newVersion','Import a version')+jobButton(j,'PDF preview')+B('readability','Check PDF text')+B('word','Export DOCX')+B('snapshot','Archive PDF'))+
  variants.map(x=>line(bold(x.name)+sub(x.profile.email)+row(B('remove','Remove version','versions|'+x.id)))).join(''))+
  panel('Review changes · '+layout(r).pages.length+(layout(r).pages.length===1?' PDF page':' PDF pages'),grid('<div><h3>Reviewed source</h3>'+c.old.map(x=>sub(x)).join('')+'</div><div><h3>Tailored order</h3>'+c.now.map(x=>sub(x)).join('')+'</div>')+bold('Dropped or shortened content')+sub(c.removed.join(' · ')||'No missing project or experience lines detected.')+form('restore',F('lines','Restore selected lines into extra highlights',c.removed.join('\n'),'area'),'Restore as a reviewed job version')+sub('Edit the selection above, or choose Complete to restore full sections.'))+
  card('Evidence by requirement',sub('Text overlap is a review aid. Verify qualifications and years independently.')+(req.map(a=>line(bold(a.group+' · '+a.state)+sub(a.text)+sub(a.evidence?'Evidence · '+a.evidence:'No supporting line found.'))).join('')||sub('Add the full job description for a comparison.')))+row(target('portfolio')+target('archive'))
 }


 const remove=(k,x)=>B('remove','Remove',k+'|'+x.id), details=v=>'<p class="long">'+E(v||'')+'</p>';
 const record=(key,x,content)=>line(content+row(B('edit','Edit',key+'|'+x.id)+remove(key,x)));
 const edit=k=>editing?.key===k?list(k).find(x=>x.id===editing.id)||{}:{};
 const editForm=(k,fields)=>form('record',fields+(edit(k).id?B('cancel','Cancel editing'):''),edit(k).id?'Update':'Save',k);
 const mapLink=s=>s?L('https://www.google.com/maps/search/?api=1&query='+encodeURIComponent(s),'Directions'):'';
 const selectedJob=j=>S('job','Link to job',[['','No link'],...jobs().map(a=>[a.id,title(a)])],j);
 const labels=['phone','city','country','github','linkedin','website','school','degree','year','extra'];
 const versionName=j=>j.resume?.name||'Main résumé';
 const canModify=j=>{if(!j||done(j)||j.status==='Check receipt')throw Error('Keep this application unchanged while it is final or waiting for a receipt.')};
 const filesOf=j=>list('files').filter(x=>x.job===j.id);
 const fileItems=items=>items.map(x=>line(bold(x.name)+sub(when(x.created)+' · '+x.note)+row(B('file','Download',x.id)+B('deleteFile','Delete file',x.id)))).join('');
 function writing(j){
  const p=j?pFor(j):profile(),lines=[p.experience,p.projects].join('\n').split('\n').map(t=>t.replace(/^[•\s*-]+/,'')).filter(Boolean),verbs=lines.map(x=>x.split(' ')[0].toLowerCase());
  const flagged=lines.filter((x,i)=>verbs.indexOf(verbs[i])!==i||/^(worked|helped|responsible|assisted|participated)/i.test(x));
  return card('Portfolio page',sub('Edit this public copy. Check project names, links and personal details. Downloads a self-contained HTML file.')+form('portfolio',F('summary','Introduction',p.summary,'area')+F('projects','Selected projects · separate blocks with blank lines',p.projects,'area')+F('extra','Certifications and samples',p.extra,'area')+F('contact','Include email and profile links',false,'check'),'Download portfolio'))+
  card('Public project notes',form('readme',F('repo','GitHub repository URL','','url','required')+row(String(api.state().sources.repos||'').split('\n').map(l=>l.split('|')[0].trim()).filter(l=>/^[\w.-]+$/.test(l)&&githubUser(api.state().sources.github)).slice(0,15).map(r=>L('https://github.com/'+githubUser(api.state().sources.github)+'/'+r,r)).join('')),'Read public README')+list('proofs').map(x=>line(L(x.repo,host(x.repo))+details(x.note)+remove('proofs',x))).join(''))+
  card('Improve a bullet',sub('Check repeated opening words or vague claims.' )+flagged.map(sub).join('')+form('bullet',grid(F('action','What you did','','text','required')+F('tool','Tool or approach')+F('result','Verified result, including a measure if available')),'Draft a bullet')+list('bullets').map(x=>line(details(x.note)+remove('bullets',x))).join('')+sub('Copy your approved wording into My profile. Edits here never change a résumé automatically.'))
 }
 function forms(j){
  const issues=j?warnings(j):[];
  return card('Submission limits',form('limits',grid(F('dayMax','Daily maximum · 0 for unlimited',data.dayMax||0,'number','min="0"')+F('companyMax','Per employer per day',data.companyMax||0,'number','min="0"'))+sub('Counts extension attempts in this workspace including unconfirmed receipts.')))+
  card('Approved answers',sub('Check selected forms before filling to group identical questions. Saved suggestions require review. Sensitive declarations stay in the portal.')+row(B('questions','Review open questions')+(extension&&j?B('panel','Open side panel')+B('inspectJob','Check selected form'):''))+list('bank').map(x=>line(bold(x.label)+sub(x.answer+' · expires '+x.expiry)+remove('bank',x))).join(''))+
  (j?card('Destination and privacy',sub([host(j.original||j.url),host(j.url),portal(j.url)].join(' → '))+row(L(j.url,'Check employer')+X(j.company+' official careers','Find official website')+L('https://www.ncs.gov.in/','NCS')+mapLink(j.location))+sub(istRange(j.description?.match(/.{0,32}\bUTC\b.{0,24}/i)?.[0]||''))+
  (issues.length?(!j.dismissed?issues.map(note).join(''):'')+B('dismissRisk',j.dismissed?'Show warnings':'Dismiss warnings',j.id):sub('Verify the employer independently. Warning rules can miss scams.'))+
  form('omit',bold('Omit these fields from this job’s profile and generated files')+grid(labels.map(k=>F(k,k,j.omit?.includes(k),'check')).join(''))+sub('Free text can still contain personal data. Check your PDF and any saved answers. Required omissions need manual entry.'))+
  form('checkpoint',F('step','Last step completed',j.checkpoint?.step)+F('url','Resume page on the same domain',j.checkpoint?.url,'url')+F('note','Remaining steps, commute or relocation',j.checkpoint?.note,'area')+sub('Avoid session links and private codes. Resume after signing in and completing verification yourself.'),'Save checkpoint')+row(L(j.checkpoint?.url,'Return to saved step')+jobButton(j))):noJob())
 }
 async function freeze(j,bytes,filename,reason='Manual snapshot'){
  const copies=[{name:filename,content:encode(bytes),mime:'application/pdf'},{name:'Application_record.json',content:encode(new TextEncoder().encode(JSON.stringify({title:j.title,company:j.company,url:j.url,version:versionName(j),description:j.description,letter:j.writing?.letter||'',at:new Date()},null,2))),mime:'application/json'}];
  for(const copy of copies)await putFile(j,copy,reason+' · '+versionName(j));
  await save(reason)
 }
 async function putFile(j,copy,note){
  const id=uid();await vault('put',id,copy);
  data.files=[{id,created:Date.now(),name:copy.name,note,job:j.id},...list('files')];
 }
 function archive(j){
  const diff=(a,b)=>String(a||'').split(/\n|(?<=\.) /).filter(x=>x.trim()&&!String(b||'').includes(x)).slice(0,30);
  return card('Confirmation log',sub(j.status+' · '+(j.attemptedAt?when(j.attemptedAt):'No automatic attempt recorded'))+form('receipt',F('code','Reference or confirmation number')+F('note','What the portal confirmed','','area')+F('shot','Optional screenshot · PNG or JPEG','','file','accept=".png,.jpg,.jpeg"'),'Log confirmation')+sub('Use the job’s status controls to confirm an outcome. A screenshot alone does not unlock a retry.')+(j.receipts||[]).map(x=>line(bold(when(x.at))+details(x.code+' '+x.note))).join(''))+
  card('Archived files',sub('A copy is made before the extension fills a form. Check the portal receipt to confirm submission. The record includes any saved letter, even when only the PDF is uploaded.')+B('snapshot','Archive current version')+fileItems(filesOf(j)))+
  card('Description changes',form('revision',F('text','Current posting',j.description,'area','required'),'Update and keep previous copy')+(j.revisions||[]).map(x=>panel(when(x.at),bold('Added since this copy')+diff(j.description,x.text).map(sub).join('')+bold('Removed since this copy')+diff(x.text,j.description).map(sub).join('')+details(x.text))).join(''))
 }
 const lanes=()=>data.lanes||['Saved','Referral','Applied','Assessment','Interview','Offer','Closed'];
 const stage=j=>j.lane||j.status;
 const age=j=>Math.max(0,Math.floor((Date.now()-(j.laneAt||j.created||j.updated))/86400000));
 function board(){
  const stages=[...new Set([...lanes(),...jobs().filter(x=>!x.archived).map(stage)])],late=jobs().filter(x=>!x.archived&&(x.status==='Check receipt'||(!x.closed&&!['Offer','Rejected'].includes(x.status)&&age(x)>=(+data.days||10))));
  return panel('Customise stages',form('lanes',F('lanes','Stages, separated by commas',lanes().join(', '))+F('days','Days until stale',data.days||10,'number','min="1"')))+
  sub('Drag cards or choose a stage. This board keeps the verified application status separate. Archive hides a card here and silences its reminders.')+
  '<div class="kanban">'+stages.map(s=>`<section data-lane="${E(s)}"><h3>${E(s)}</h3>${jobs().filter(j=>!j.archived&&stage(j)===s).map(j=>`<article draggable="true" data-drag="${E(j.id)}" class="card padded stack">${bold(j.title)}${sub(j.company+' · '+age(j)+' days · '+j.status)}${S('lane','Stage',stages,s)}${row(jobButton(j,'Open')+B('archive','Archive',j.id))}</article>`).join('')}</section>`).join('')+'</div>'+
  card('Needs review · '+late.length,late.map(j=>line(bold(title(j))+sub(j.status==='Check receipt'?'Check receipt':age(j)+' days in stage')+jobButton(j))).join('')+(late.length?B('reviewLate','Review stale jobs',late.map(x=>x.id).join(',')):sub('No stale jobs.')))+panel('Archived cards',jobs().filter(j=>j.archived).map(j=>line(bold(title(j))+B('archive','Restore card',j.id))).join(''))+panel('Stage history',list('moves').map(x=>sub(when(x.created)+' · '+x.title+' → '+x.lane)).join(''))
 }
 function reports(){
  const f=data.report||{},all=jobs().filter(x=>clean(x.title).includes(clean(f.role))&&(!f.date||localDay(new Date(x.appliedOn||x.updated))>=f.date));
  return card('Application outcomes',form('report',grid(F('role','Role contains',f.role)+F('date','From date',f.date,'date')),'Filter reports')+sub(all.filter(done).length+' recorded applications · '+all.filter(x=>x.status==='Check receipt').length+' unresolved receipts · '+all.filter(x=>x.status==='Applied'&&!x.replied).length+' awaiting replies. Older records use their latest edit date when the application date is unknown.'))+
  ['week','source','version','role'].map(k=>card('By '+k,sub('Replies, interviews and offers are counted per application. Groups under five are marked *. These comparisons cannot establish causation.')+(stats(all,k).map(x=>line(bold(x.key+(x.n<5?' *':''))+sub(x.n+' applications · '+x.replies+' replies · '+x.interviews+'/'+x.n+' interviews ('+Math.round(100*x.interviews/x.n)+'%) · '+x.offers+' offers · '+x.rejected+' rejected'))).join('')||sub('Confirm your first application to see outcomes.')))).join('')
 }


 function drafts(){
  return reviewQueue(list('queue').map(x=>{
   const c=list('people').find(a=>a.id===x.contact),j=byId(x.job);
   return {...x,person:c?.person,email:c?.email,block:!c||c.block,last:c?.last,file:j&&pFor(j).email&&versionName(j)}
  }))
 }
 function contacts(j){
  const x=edit('people'),q=drafts(),p=j?pFor(j):profile();
  return card('Contacts and alumni',row(X('site:linkedin.com/in '+p.school+' '+(j?.company||''),'Look up alumni')+X((j?.company||'')+' official recruiting contact','Employer contact'))+
  editForm('people',grid(F('person','Name',x.person,'text','required')+F('email','Email',x.email,'email')+F('source','Where you met or profile URL',x.source)+F('last','Last contact',x.last,'date')+S('state','Referral',['New','Asked','Replied','Referred','Declined'],x.state)+F('next','Next action',x.next)+F('block','Do not contact',x.block,'check'))+bold('Associated jobs')+grid(jobs().map(a=>F('j'+a.id,title(a),x['j'+a.id]||!x.id&&a.id===j?.id,'check')).join('')))+
  list('people').map(x=>record('people',x,bold(x.person+' · '+(x.block?'Do not contact':x.state))+sub([x.email,x.source,x.last,x.next,...jobs().filter(a=>x['j'+a.id]).map(title)].filter(Boolean).join(' · ')))).join(''))+
  (j?card('Prepare a message',form('compose',S('contact','Recipient',list('people').filter(c=>!c.block).map(c=>[c.id,c.person+' · '+c.email]))+S('kind','Purpose',['Referral','Introduction','Follow up'])+F('a','First reason for referral')+F('b','Second reason for referral')+sub('Attachment · '+versionName(j)+' · '+fullName(p)),'Preview message')+
  form('follow',grid(F('first','Follow-up one',plusDays(today(),5),'date','required')+F('second','Follow-up two',plusDays(today(),12),'date','required'))+sub('Replaces automatic follow-ups. Recording a reply stops them.'),'Schedule reminders')):'')+
  card('Outreach review',sub('Review every recipient and attachment. Exported JSON includes private PDFs. Import it with the optional Google helper to create drafts only.')+
  (q.length?form('queue',q.map(x=>line(F(x.id,x.email||'No recipient',false,'check',x.block||!x.file?'disabled':'')+bold(x.subject)+details(x.body)+sub([x.file,...x.issues].filter(Boolean).join(' · '))+row(remove('queue',x)+(byId(x.job)?jobButton(byId(x.job),'Check PDF'):'')))).join(''),'Export checked drafts'):sub('No drafts queued.'))+target('inbox'))
 }
 const setup=()=>panel('Optional Google tools',sub('Open the Google folder in the download for setup. Each helper is optional and runs under your own account. Review the access it requests. Copying a reply here and downloading a calendar file also work without a connection.')+row(target('contacts')+target('events')+(!extension?'<a class="btn small" href="Applylane_Extension.zip" download>Get optional helpers</a>':'')));
 function inbox(j){
  return card('Log a response',form('reply',F('text','Paste an employer response or one message summary','','area','required')+sub('The original text stays out of the log. Review any suggested status and ISO date.'),'Review suggestion'))+
   card('Gmail suggestions',form('messages',F('file','Optional helper output','','file','accept=".json" required'),'Review messages')+buffer.map?.((x,i)=>line(bold(x.subject)+sub(x.date)+B('message','Review',i))).join('')||'')+setup()
 }
 const eventItems=()=>[...list('events').map(x=>({...x,kind:x.type,note:x.notes,job:byId(x.job)||{company:x.name,title:x.venue||''}})),...agenda(jobs().filter(x=>!x.archived&&!x.closed)).filter(x=>!x.done)].sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
 function events(j){
  const x=edit('events'),all=eventItems(),z=edit('research');
  return card('Next dates',sub('Times use your device zone. Each deadline or round has its own entry. Check for clashes before confirming.')+row(B('ics','Download calendar')+B('calendar','Export Google updates')+target('watch'))+
   (all.map(x=>{
    const others=all.filter(y=>x!==y&&clash(x,y));
    return line(bold([x.date,x.time,x.kind,x.name||title(x.job)].join(' · '))+sub([x.venue,x.contact,x.note,x.url].filter(Boolean).join(' · '))+(others.length?note('Overlap with '+others.map(y=>y.name||title(y.job)).join(', ')):'')+row(mapLink(x.venue)+L(x.url,'Official notice')+(x.type?B('edit','Reschedule or edit','events|'+x.id)+B('thanks','Thank-you draft',x.id)+remove('events',x):jobButton(x.job))))
   }).join('')||sub('No scheduled dates yet.')))+
   card('Add a round, notice or deadline',editForm('events',grid(F('name','Event name',x.name,'text','required')+selectedJob(x.id?x.job:j?.id)+S('type','Event',['Interview','Assessment','Campus drive','Application deadline','Apprenticeship','Exam','Result','Job fair','Walk-in','Registration','Learning','Other'],x.type)+F('date','Date',x.date||today(),'date','required')+F('time','Reporting or start time',x.time||'10:00','time','required')+F('duration','Minutes',x.duration||60,'number','min="1" required')+F('contact','Interviewer or organiser',x.contact)+F('venue','Venue, city or format',x.venue)+F('url','Notice or registration URL',x.url,'url'))+F('notes','Eligibility, questions, materials, equipment, feedback and next steps',x.notes||tempStory,'area')+grid(['Registration complete','Documents ready','Equipment checked','Materials allowed'].map((s,i)=>F('ok'+i,s,x['ok'+i],'check')).join(''))))+
   panel('Campus and exam notices',form('notice',F('text','Paste announcement','','area','required'),'Extract details for review')+row(sites.filter(x=>[11,12,13,14,17,18,19,20].includes(+x[0].slice(1))).map(x=>L(x[2],x[1])).join('')))+
   panel('Interview research',row(X((j?.company||'')+' careers interviews','Official sources')+X((j?.company||'')+' interview site:glassdoor.co.in','Glassdoor')+X((j?.company||'')+' site:ambitionbox.com interviews','AmbitionBox'))+editForm('research',grid(F('name','Company',z.name||j?.company)+S('type','Source',['Employer statement','Candidate report','Personal note'],z.type)+F('url','Source URL',z.url,'url'))+F('notes','Notes',z.notes,'area'))+list('research').map(a=>record('research',a,bold(a.name+' · '+a.type)+details(a.notes)+L(a.url,'Open'))).join(''))+setup()
 }
 function mock(j){return questions(pFor(j),j)[({HR:[0,5,1],Technical:[2,3,4],Manager:[5,1,2]})[mode][round%3]]}
 function practice(j){
  const q=mock(j),gaps=skillReport(jobs(),profile()).rows.filter(r=>!r.known).slice(0,8),weak=list('reviews').filter(x=>x.rating==='Needs work'),story=list('stories').find(x=>x.tag===({'Working with others':'Conflict','Your contribution':'Teamwork'}[q.topic]||'Problem solving'));
  return card(mode+' · '+q.topic,row(['HR','Technical','Manager'].map(m=>B('mode',m,m)).join(''))+bold(q.prompt)+sub(q.hint)+sub('Follow-up · What would you change next time, and how would you measure it?')+(story?details('Try this example · '+story.action):'')+
   row('<strong id="seconds">90 s</strong>'+B('startClock','Start 90 seconds')+B('next','Next prompt')+target('stories'))+
   row(B('mic','Record answer')+B('stopMic','Stop')+B('eraseMic','Delete audio'))+'<audio id="playback" controls hidden></audio>'+sub('Optional microphone playback stays in memory. Leaving this tool deletes it. Transcribe your answer below.')+
   form('pace',F('transcript','Edited transcript','','area','required')+F('seconds','Actual seconds',90,'number','required min="1"'),'Check delivery')+
   form('review',S('rating','Did you address the prompt, your action and a verifiable result?',['Needs work','Adequate','Strong'])+F('notes','Feedback and next improvement','','area')+F('again','Practise again on','','date'),'Save review'))+
   card('Feedback trends',sub([...new Set(weak.map(x=>x.topic))].map(s=>s+' · '+weak.filter(y=>y.topic===s).length+' to revisit').join(' | ')||'No recurring issues logged yet.')+list('reviews').slice(0,20).map(x=>line(bold(x.topic+' · '+x.rating)+sub(x.prompt)+details(x.notes)+remove('reviews',x))).join(''))+
   panel('Practice exercises',sub('These examples are for private practice only.')+sampleExercises.map(([k,s,a])=>line(bold(k)+details(s)+panel('Review answer',sub(a)))).join(''))+
   card('Weekly learning and project ideas',sub('Choose free study material. Certification and assessments may cost extra.')+row(L('https://www.theforage.com/','Job simulations')+L('https://swayam.gov.in/','SWAYAM'))+gaps.map(r=>line(bold(r.term+' · '+r.jobs.length+' jobs')+sub('Use '+r.term+' for one requirement from '+r.jobs[0].title+'. Show a sample input, output and a check. Save your method and results in a one-page case study.')+row(X(r.term+' free lessons site:learn.microsoft.com','Study')+B('learn','Plan this week',r.term)))).join('')+target('events','View plan'))
 }
 function stories(){
  const x=edit('stories');
  return card('Real examples',editForm('stories',S('tag','Theme',['Teamwork','Conflict','Problem solving','Leadership'],x.tag)+grid(['situation','task','action','result'].map(s=>F(s,s,x[s],'area','required')).join('')))+list('stories').map(x=>record('stories',x,bold(x.tag)+details([x.situation,x.task,x.action,x.result].join('\n')))).join(''))
 }
 function offers(j){
  const x=edit('offers'),offers=list('offers').map(v=>({...v,...calcOffer(v,data.weights)})).sort((a,b)=>b.score-a.score),z=edit('benchmarks');
  return card('Offer comparison in INR',sub('Enter recurring amounts annually and your own take-home estimate. With no take-home figure, the budget uses fixed pay divided by 12 before deductions. Equity and variable amounts are estimates.')+
  (offers.map(a=>record('offers',a,bold(a.name+' · '+a.city+' · '+a.score.toFixed(1)+'/5')+details((a.type==='Internship'?'Stipend '+money(a.stipend)+'/mo · '+a.months+' months · balance over term '+money(a.net*a.months-a.moving)+'\n':'Recurring CTC estimate '+money(a.total)+' · fixed '+money(a.cash)+' · first-year cash including variable '+money(a.year1)+'\n')+'Monthly balance '+money(a.net)+' · '+(a.type==='Internship'?'':'year after moving '+money(a.after)))+sub([a.deadline?'Decision by '+a.deadline:'',a.start?'Start '+a.start:'',a.notes].filter(Boolean).join(' · '))+B('negotiation','Draft questions',a.id))).join('')||sub('Add two offers to compare their monthly balances and weighted fit.')))+
  panel('Adjust importance · 0 to 5',form('weights',grid(criteria.map(a=>{const [k,l]=a.split('|');return F(k,l,data.weights?.[k]??1,'number','min="0" max="5" required')}).join('')),'Recalculate'))+
  card('Offer or internship',editForm('offers',grid(F('name','Employer or offer',x.name||j?.company,'text','required')+F('city','City and work mode',x.city)+S('type','Offer type',['Full-time','Internship'],x.type)+F('stipend','Monthly stipend',x.stipend,'number','min="0"')+F('months','Internship months',x.months,'number','min="1"')+entry('','',numberFields.map(s=>s+'|number'),x))+bold('Rate each factor from 0 to 5')+grid(criteria.map(a=>{const [k,l]=a.split('|');return F(k,l,x[k]??3,'number','min="0" max="5" required')}).join(''))+grid(F('deadline','Decision deadline',x.deadline,'date')+F('start','Joining date',x.start,'date')+['Documents checked','Notice period confirmed','Questions resolved'].map((n,i)=>F('ok'+i,n,x['ok'+i],'check')).join(''))+F('notes','Conversion terms, notice period, documents and open questions',x.notes,'area')))+
  panel('Dated salary benchmarks',row(...[X((j?.title||'')+' salary India site:levels.fyi','Levels.fyi')+X((j?.title||'')+' salary site:ambitionbox.com','AmbitionBox')])+editForm('benchmarks',F('date','As of',z.date||today(),'date')+F('url','Source',z.url,'url')+F('notes','Estimate and context',z.notes,'area'))+list('benchmarks').map(a=>record('benchmarks',a,bold(a.date)+details(a.notes)+L(a.url,'Reference'))).join(''))
 }


 const baseKeys=['jobs','profile','history','filter','sources','schedules'];
 const readFile=async f=>{if(!f?.size||f.size>12000000)throw Error('Choose a file up to 12 MB.');return f.text()};
 const json=(name,v)=>api.saveFile(name+'.json',JSON.stringify(v,null,2),'application/json');
 const spaceName=()=>savedSpaces.find(x=>x.id===active)?.name||'Main workspace';
 function privacy(){
  return card('Applicant · '+spaceName(),sub('Workspaces keep data separate in this browser. Anyone with access to this browser profile can switch between them. Use separate Chrome profiles on shared computers.')+row(savedSpaces.filter(x=>x.id!==active).map(x=>B('switch',x.name,x.id)).join(''))+form('space',F('name','New applicant name','','text','required maxlength="55"'),'Create empty workspace'))+
   card('Language and storage',form('privacy',F('hindi','हिन्दी नेविगेशन · Hindi navigation',data.hindi,'check')+F('retention','Keep activity entries for this many days',data.retention||90,'number','min="1" max="365" required')+F('fileDays','Auto-delete archive files after days · 0 keeps them',data.fileDays||0,'number','min="0" max="3650" required')+sub('Retention runs when this workspace opens or settings change. Original employer text is preserved.'))+fileItems(list('files'))+B('clearLog','Clear activity')+panel('Recent activity',list('log').slice(0,50).map(x=>sub(when(x.created)+' · '+x.name)).join('')))+
   card('Transfer selected data',sub('Protected snapshots work between devices, the web app and the extension. Move the encrypted file yourself using a drive or storage you control. Changes do not merge automatically. Last transfer · '+when(data.sync))+
   form('backup',grid([['profile','Profile and versions'],['jobs','Applications and history'],['filter','Searches and schedules'],['sources','Matching sources'],['contacts','Contacts and drafts'],['answers','Answers and answer bank'],['notes','Notes, events and other tools'],['files','Archived documents']].map(([k,l])=>F(k,l,true,'check')).join(''))+F('pass','New backup passphrase · at least 12 characters','','password','minlength="12" required autocomplete="new-password"')+sub('Applications can include a job-specific résumé. Archived files and drafts can contain personal information. Passphrases cannot be recovered.'),'Encrypt and export')+
   form('restoreBackup',F('file','Your protected snapshot','','file','required accept=".json"')+F('pass','Passphrase','','password','required autocomplete="off"'),'Preview restore'))+
   panel('Where data goes',details('Searches contact enabled job providers and public job directories. Profile matching and document processing run locally. GitHub requests use public usernames or repositories. External search links send their displayed query to Google. Opening a portal contacts that website. Filling shares approved details and can upload a file before submission. Google account tools require a separate installation. Local workspace contents are not encrypted by the backup passphrase. Use Preferences to erase this workspace.'))
 }
 async function newSpace(name,pack={}){
  const id=uid();await checkActive();
  if(pack.files?.length){
   await vault('getAllKeys');
   for(const [k,value] of pack.files)await vault('put',k,value,id);
  }
  for(const k of [...baseKeys,'desk'])if(pack[k]!=null)await writeRaw('space.'+id+'.'+k,pack[k]);
  await writeRaw('spaces',[...await spaces(),{id,name:name.trim().slice(0,55)||'Restored'}]);await changeSpace(id)
 }
 async function backup(v){
  const pack={time:Date.now(),desk:{sync:Date.now()}};
  for(const k of baseKeys)if(v[k]||k==='history'&&v.jobs||k==='schedules'&&v.filter)pack[k]=await get(k);
  if(pack.jobs)for(const j of pack.jobs){
   if(!v.answers){j.answers=[];j.questions=[]}
   if(!v.notes)for(const k of ['tasks','writing','practice','replyNote','receipts','note','checkpoint','revisions','interview','letters','notes'])delete j[k];
   if(!v.contacts)delete j.referral
  }
  for(const [k,value] of Object.entries(data)){
   const group=({people:'contacts',queue:'contacts',bank:'answers',versions:'profile',files:'files'})[k]||'notes';
   if(v[group]&&k!=='log')pack.desk[k]=value;
  }
  if(v.files){pack.files=[];for(const x of list('files'))pack.files.push([x.id,await vault('get',x.id)])}
  delete pack.desk.log;delete pack.desk.audit;
  if(!v.profile&&pack.jobs)for(const x of pack.jobs)delete x.resume;
  if(!v.answers&&pack.jobs)for(const x of pack.jobs)delete x.answers;
  if(!v.notes&&pack.jobs)for(const x of pack.jobs)delete x.note;
  const blob=await protect(pack,v.pass);
  if(blob.length>119000000)throw Error('Choose fewer categories or download archive files separately to keep the backup under 120 MB.');api.saveFile('Applylane_private_'+today()+'.json',blob,'application/json');
  data.sync=Date.now();await doneSave('Protected backup created')
 }
 async function cleanOld(){
  if(data.fileDays>0)for(const x of [...list('files')])if(Date.now()-x.created>+data.fileDays*86400000)await dropFile(x.id);
  if(data.fileDays||list('log').length||list('bank').length)await save()
 }
 async function dropFile(id){await vault('delete',id);data.files=list('files').filter(x=>x.id!==id)}
 function versionForm(p){
  api.dialog('Review résumé text',form('saveVersion',F('name','Version name','','text','required')+sub('Correct any recognition or section errors before saving. Check every name, date and number.')+grid(Object.keys(blank).map(k=>F(k,k,p[k],['skills','extra','experience','education','projects','summary'].includes(k)?'area':'text')).join('')),'Save independent version'))
 }
 function response(text){
  const g=replyGuess(text,jobs());
  api.dialog('Review proposed change',form('confirmReply',sub(text.slice(0,1400))+selectedJob(g.job||'')+S('status','Outcome',[['','Keep status'],'Applied','Interview','Offer','Rejected'],g.status)+F('date','Date for next action',g.date,'date')+F('next','Next action',g.next)+sub('Check the sender, job and dates. This records a reply and stops automatic follow-ups.'),'Confirm reply'))
 }
 let grouped=[],importRows=[],priorRows=[];
 function askMany(batch,review=''){
  grouped=groupQuestions(batch.filter(j=>!done(j)&&j.status!=='Check receipt'));
  api.dialog('Check fields and questions',review+sub('No data has been entered by this check. Blank answers stay manual. Check the exact wording and choices. Reopen the job to confirm a run.')+(grouped.length?form('grouped',grouped.map((q,i)=>{
   const keep=q.common&&list('bank').find(x=>x.label===q.label&&JSON.stringify(x.opts)===JSON.stringify(q.opts)&&x.expiry>=today());
   return line(sub(q.ids.map(id=>title(byId(id))).join(', '))+(q.opts.length?S('a'+i,q.label,[['','Leave blank'],...q.opts],keep?.answer):F('a'+i,q.label,keep?.answer))+(q.common?F('remember'+i,'Suggest this answer for 30 days',false,'check'):''))
  }).join(''),'Approve answers for the listed jobs'):sub('No additional reusable questions detected.')))
 }
 async function inspect(batch){
  let body='';
  for(const j of batch){
   canModify(j);
   try{
    const r=await api.inspect(j,pFor(j));body+=line(bold(title(j))+sub((r.issues||[]).join(' · '))+(r.preview||[]).map(x=>sub(x.label+' · '+x.value)).join(''));
    if(r.preview)await update(j,{questions:r.questions||[]});
   }catch(e){body+=note(e.message)}
  }
  askMany(batch,body)
 }
 function previewRun(j){
  const p=pFor(j);
  return sub(spaceName()+' · '+versionName(j)+' · '+fullName(p)+' · '+p.email)+
  panel('Profile, attachment and job answers',Object.entries(p).filter(([k,v])=>v&&!['experience','projects','summary','education','extra','skills'].includes(k)).map(([k,v])=>sub(k+' · '+v)).join('')+sub(api.filename(p,j))+(j.answers||[]).filter(x=>!x.expiry||x.expiry>=today()).map(x=>sub(x.label+' · '+x.answer)).join('')+sub((j.questions||[]).length+' open questions'))+
  (!j.dismissed?warnings(j).map(note).join(''):'')+row(B('privacyJob','Omit fields',j.id)+B('resumeJob','Review résumé',j.id))
 }
 function deadline(j){const x=j.facts?.deadline;return x&&localDay(new Date(x))<today()}
 async function checkBatch(all,batch,submit){
  await checkActive();
  const settings=await get('desk')||{};
  const e=submit&&limits(all,batch,settings);
  if(e)throw Error(e);
  for(const j of batch){
   if(!pFor(j).email||!pFor(j).first)throw Error('Check the applicant name and email for '+j.title);
   if(j.closed||j.archived||deadline(j))throw Error('Check closed, archived or expired job · '+j.title);
   if(submit&&all.some(x=>x.id!==j.id&&(done(x)||x.status==='Check receipt')&&duplicate(x,j)))throw Error('Check a possible previous application for '+j.title)
  }
 }
 async function move(id,lane){
  const j=byId(id);await update(j,{lane,laneAt:Date.now()});add('moves',{lane,title:title(j)});await doneSave('Stage updated')
 }
 function stopVoice(){
  if(rec&&rec.state!=='inactive')rec.stop();
  media?.getTracks().forEach(x=>x.stop());recording=false
 }
 async function act(action,id){
  const j=current(),v=byId(id),[k,key]=String(id??'').split('|');
  switch(action){
   case 'tab':editing=null;return id==='find'?go('find'):show(id);
   case 'job':return go('home',v);
   case 'privacyJob':return show('forms',id);
   case 'resumeJob':return show('resume',id);
   case 'open':return show(k,key);
   case 'remove':data[k]=list(k).filter(x=>x.id!==key);editing=null;return doneSave('Removed');
   case 'edit':editing={key:k,id:key};show();$('form[data-tool="record"][data-id="'+k+'"]')?.scrollIntoView({block:'center'});return;
   case 'cancel':editing=null;return show();
   case 'dropSearch':schedules.saved=schedules.saved.filter(x=>x.id!==id);await set('schedules',schedules);return show();
   case 'search':return api.search(schedules.saved.find(x=>x.id===id).filter);
   case 'reload':await ajax();return show();
   case 'saveDigest':await api.add(digest.find(x=>x.url===id));return api.toast('Saved to Applications');
   case 'pin':if(list('pins').some(x=>x.code===id))data.pins=list('pins').filter(x=>x.code!==id);else add('pins',{code:id});return doneSave('Website list updated');
   case 'markClosed':await update(v,{closed:!v.closed});return show();
   case 'createVersion':return versionForm(profile());
   case 'newVersion':return api.dialog('Import a version',form('importVersion',F('file','PDF, DOCX, image or text','','file','required accept=".pdf,.txt,.docx,.jpg,.jpeg,.webp,.png"'),'Read locally'));
   case 'readability':{
    const a=await auditPdf(pFor(j),j);return api.dialog('PDF text check · '+a.pages+(a.pages===1?' page':' pages'),note(a.issues.join(' · ')||'Text checks passed. Verify the page breaks and layout visually.')+details(a.txt))
   }
   case 'word':return api.saveFile(api.filename(pFor(j),j).replace('.pdf','.docx'),docx(resumeFor(pFor(j),j)),'application/vnd.openxmlformats-officedocument.wordprocessingml.document');
   case 'snapshot':await snapshot(j);return show('archive');
   case 'inspect':return inspect(api.batch());
   case 'inspectJob':return inspect([j]);
   case 'questions':return askMany(jobs());
   case 'dismissRisk':await update(v,{dismissed:!v.dismissed});return show();
   case 'panel':{
    const open=chrome.sidePanel.open({windowId:api.windowId()});
    const p=pFor(j);await chrome.storage.session.set({panelData:{title:title(j),version:versionName(j),url:j.url,fields:Object.fromEntries(Object.entries(p).filter(([k,a])=>a&&!['summary','extra','experience','projects','skills','education'].includes(k))),questions:(j.questions||[]).map(q=>q.label),step:j.checkpoint?.step}});
    return open
   }
   case 'file':{const a=await vault('get',id);return api.saveFile(a.name,decode(a.content),a.mime)}
   case 'deleteFile':if(confirm('Permanently delete this archived file?')){await dropFile(id);return doneSave('Deleted file')}return;
   case 'archive':await update(v,{archived:!v.archived});return show();
   case 'reviewLate':return api.dialog('Review stale jobs',form('late',id.split(',').map(x=>F(x,title(byId(x)),false,'check')).join('')+S('what','Action',['Add follow-up','Archive locally']),'Update selected'));
   case 'message':return response(buffer[+id].subject+'\n'+buffer[+id].snippet);
   case 'ics':return api.saveFile('Applylane.ics',calendar(eventItems()),'text/calendar');
   case 'calendar':return json('Applylane_calendar',{events:eventItems().map(x=>({id:x.id,title:x.kind+' · '+(x.name||title(x.job)),start:new Date(x.date+'T'+x.time).toISOString(),minutes:+x.duration||30}))});
   case 'thanks':{const a=list('events').find(x=>x.id===id);return draft('Thank-you note','Hello '+(a.contact||'team')+',\n\nThank you for taking the time to discuss '+a.name+'. I appreciated learning about [specific topic]. I’d be happy to share [relevant example] if useful.\n\nBest,\n'+fullName(profile()))}
   case 'mode':mode=id;round=0;return show();
   case 'next':round++;return show();
   case 'startClock':clearInterval(tick);clock=Date.now()+90000;tick=setInterval(()=>{const s=Math.max(0,Math.ceil((clock-Date.now())/1000));if(el('seconds'))el('seconds').textContent=s+' s';if(!s)clearInterval(tick)},250);return;
   case 'mic':{
    if(recording)return;
    release();media=await navigator.mediaDevices.getUserMedia({audio:true});const audio=el('playback');if(!audio)return release();
    rec=new MediaRecorder(media);const chunks=[],began=Date.now();recording=true;rec.ondataavailable=e=>chunks.push(e.data);
    rec.onstop=()=>{if(!audio.isConnected)return;audio.src=voice=URL.createObjectURL(new Blob(chunks,{type:chunks[0]?.type||'audio/webm'}));audio.hidden=false;$('[name=seconds]').value=Math.max(1,Math.round((Date.now()-began)/1000))};rec.start();return api.toast('Recording locally')
   }
   case 'stopMic':return stopVoice();
   case 'eraseMic':if(rec)rec.onstop=null;release();el('playback').removeAttribute('src');el('playback').hidden=true;return;
   case 'learn':add('events',{name:'Practise '+id,type:'Learning',date:plusDays(today(),6),time:'18:00',duration:45,job:j.id,notes:'Complete a sample task and save evidence.'});return doneSave('Learning session added');
   case 'negotiation':{const a=list('offers').find(x=>x.id===id);return draft('Offer questions','Hello '+a.name+' team,\n\nThank you for the offer. Could you confirm the fixed and variable components, review cycle and joining terms? Is there flexibility on [amount or term] given [relevant experience or benchmark]?\n\nRegards,\n'+fullName(profile()))}
   case 'switch':return changeSpace(id);
   case 'clearLog':data.log=[];await save();return show();
  }
 }
 const draft=(h,s)=>api.dialog(h,F('text','Review and copy',s,'area','rows="12"'));
 async function snapshot(j){const p=pFor(j);await freeze(j,await makePDF(layout(resumeFor(p,j))),api.filename(p,j))}


 async function submit(f,v){
  const id=f.dataset.id,j=current(),tool=f.dataset.tool;
  await checkActive();
  switch(tool){
   case 'saveSearch':
    if(schedules.saved.length>=8)throw Error('Remove a search to make room for another.');
    schedules.saved.push({id:uid(),name:v.name,filter:{...api.state().filter,every:v.every}});await set('schedules',schedules);return doneSave('Saved search');
   case 'timing':schedules={...v,saved:schedules.saved};await set('schedules',schedules);return doneSave('Schedule updated');
   case 'boardURL':{
    let b;try{b=boardURL(v.url)}catch{
     if(!secureURL(v.url))throw Error('Use a public HTTPS careers page.');
     add('companyLinks',{url:v.url});await doneSave('Saved as a manual careers link');return api.dialog('Find a public board',sub('No recognised employer board. Look for a direct careers link and paste its URL here.')+X(host(v.url)+' hiring jobs careers apply','Find employer listings'))
    }
    const filter=api.state().filter,boards=[...new Set([...(filter.boards||'').split('\n'),v.url])].join('\n');
    await api.saveFilters({...filter,boards});return doneSave(b.kind+' board added')
   }
   case 'alert':{const s=extractLinks(v.text);if(!s)throw Error('No public HTTPS links found.');return api.importLinks(s)}
   case 'history':{
    priorRows=cleanHistory(historyRows(v.csv?.size?await readFile(v.csv):v.text));
    if(!priorRows.length)throw Error('Use a CSV with Company and Title columns.');
    return api.dialog('Review prior applications',form('prior',priorRows.map((x,i)=>F(i,title(x)+(priorMatch(x,api.state().historyList)||jobs().some(a=>priorMatch(a,[x]))?' · possible duplicate':''),false,'check')).join(''),'Add checked records'))
   }
   case 'prior':await api.saveHistory(cleanHistory([...api.state().historyList,...priorRows.filter((x,i)=>v[i])]));return doneSave('History updated');
   case 'xml':importRows=xmlJobs(await readFile(v.xml),v.name,plain).slice(0,150);return api.dialog('Review openings',form('xmlRows',importRows.map((x,i)=>F(i,title(x)+' · '+host(x.url),false,'check')).join(''),'Save selected jobs'));
   case 'xmlRows':for(const [i,x] of importRows.entries())if(v[i])await api.add(x);return doneSave('Jobs saved');
   case 'version':{
    canModify(j);const a=list('versions').find(x=>x.id===v.version)||(j.resume?.id&&j.resume.id===v.version?j.resume:null);
    await update(j,{resume:a?{id:a.id,name:a.name,profile:a.profile,format:v.format}:{format:v.format}});return doneSave('Résumé selected')
   }
   case 'importVersion':return versionForm(parseResume(await readDocument(v.file,[],api.toast)));
   case 'saveVersion':if(!v.first||!v.email)throw Error('Check the first name and email.');add('versions',{name:v.name,profile:cleanProfile(v)});return doneSave('Version saved');
   case 'restore':{
    canModify(j);let p=pFor(j);p.extra=[p.extra,v.lines].filter(Boolean).join('\n');
    await update(j,{resume:{name:'Reviewed · '+j.title,profile:p,format:'Complete',id:uid()}});return doneSave('Restored highlights')
   }
   case 'portfolio':return api.saveFile('Portfolio.html',portfolio(j?pFor(j):profile(),v),'text/html');
   case 'readme':{
    const u=new URL(v.repo),m=u.pathname.match(/^\/([\w.-]+)\/([\w.-]+)\/?$/);
    if(u.origin!=='https://github.com'||!m)throw Error('Enter https://github.com/owner/repository');
    const r=await fetch('https://api.github.com/repos/'+m[1]+'/'+m[2]+'/readme',{headers:{Accept:'application/vnd.github.raw+json'},credentials:'omit'});
    if(!r.ok)throw Error('No accessible README. Check the public URL or try later.');
    return api.dialog('Check your contribution',form('proof',F('repo','Source',v.repo,'url','readonly')+F('note','Keep only claims you can personally verify',(await r.text()).slice(0,4500),'area','rows="12" required')+F('approved','I checked the evidence',false,'check','required'),'Pin evidence'))
   }
   case 'proof':add('proofs',v);return doneSave('Evidence pinned');
   case 'bullet':return api.dialog('Check wording',form('keepBullet',F('note','Edit your statement',v.action+(v.tool?' using '+v.tool:'')+(v.result?', '+v.result:'')+'.','area','required'),'Save statement'));
   case 'keepBullet':add('bullets',v);return doneSave('Statement saved');
   case 'limits':data.dayMax=+v.dayMax;data.companyMax=+v.companyMax;return doneSave('Limits updated');
   case 'omit':canModify(j);await update(j,{omit:labels.filter(k=>v[k]),answers:[],questions:[]});return doneSave('Privacy updated · review answers again');
   case 'checkpoint':if(v.url&&(!secureURL(v.url)||new URL(v.url).origin!==new URL(j.url).origin))throw Error('Choose a page on the connected employer site.');await update(j,{checkpoint:v});return doneSave('Checkpoint saved');
   case 'grouped':{
    const map=new Map();
    for(const [i,g] of grouped.entries()){
     const a=v['a'+i]?.trim();if(!a)continue;
     for(const jobId of g.ids){
      const job=byId(jobId);canModify(job);
      const answers=map.get(jobId)||job.answers||[];
      map.set(jobId,[...answers.filter(x=>x.label!==g.label),{label:g.label,options:g.opts,answer:a,expiry:plusDays(today(),30)}])
     }
     if(g.common&&v['remember'+i]){data.bank=list('bank').filter(x=>x.label!==g.label);add('bank',{label:g.label,opts:g.opts,answer:a,expiry:plusDays(today(),30)})}
    }
    for(const [jobId,answers] of map){
     const job=byId(jobId);await update(job,{answers,questions:(job.questions||[]).filter(q=>!answers.some(a=>a.label===q.label))})
    }
    return doneSave('Answers approved · confirm a new run to fill')
   }
   case 'receipt':{
    if(v.shot?.size){if(!/^image\/(jpeg|png)$/.test(v.shot.type)||v.shot.size>6e6)throw Error('Choose a PNG or JPEG under 6 MB.');
     await putFile(j,{name:'Receipt.'+(v.shot.type==='image/png'?'png':'jpg'),mime:v.shot.type,content:encode(new Uint8Array(await v.shot.arrayBuffer()))},'Screenshot')}
    await update(j,{receipts:[{at:Date.now(),code:v.code,note:v.note},...j.receipts||[]]});return doneSave('Receipt logged')
   }
   case 'revision':await update(j,{description:v.text});return doneSave('Description saved');
   case 'lanes':data.lanes=v.lanes.split(',').map(x=>x.trim()).filter(Boolean).slice(0,20);data.days=v.days;return doneSave('Updated stages');
   case 'late':
    for(const x of jobs().filter(x=>v[x.id]))await update(x,v.what==='Archive locally'?{archived:true}:{tasks:[...x.tasks||[],reminder({kind:x.status==='Check receipt'?'Check receipt':'Follow up',date:today(),time:'16:00'})]});
    return doneSave('Review saved');
   case 'report':data.report=v;return doneSave('Report filtered');
   case 'record':{
    if(id==='offers'&&v.type==='Internship'){if(!v.months||!v.stipend)throw Error('Enter stipend and duration.');v.fixed=12*v.stipend}
    const prev=edit(id);
    if(prev.id)data[id]=list(id).map(x=>x.id===prev.id?{...v,id:x.id,created:x.created}:x);else add(id,v);
    editing=null;tempStory='';return doneSave('Saved')
   }
   case 'compose':{
    const c=list('people').find(x=>x.id===v.contact);
    if(!c||c.block||!c.email)throw Error('Choose a contact with an email address.');
    const p=pFor(j),name=fullName(p);
    if(v.kind==='Referral'&&(!v.a||!v.b))throw Error('Add both reasons for the referral.');
    const body=v.kind==='Referral'?'Hello '+c.person+',\n\nI’m '+name+'. Would you be open to referring me for '+j.title+' at '+j.company+'?\n\n'+v.a+'\n'+v.b+'\n\n'+j.url+'\n\nThank you,\n'+name:buildDraft(v.kind==='Follow up'?'follow':'intro',p,j).replace(/^Subject:.*\n+/,'').replace(/^Hello .*?,/,'Hello '+c.person+',');
    return api.dialog('Review message',form('addDraft',sub(c.email+' · '+versionName(j))+F('subject','Subject',v.kind+' · '+j.title+' · '+j.company+(j.req?' · '+j.req:''),'text','required')+F('body','Message',body,'area','rows="10" required'),'Add to review queue',c.id))
   }
   case 'addDraft':add('queue',{...v,contact:id,job:j.id});return doneSave('Added to review queue');
   case 'queue':{
    const messages=[];
    for(const a of drafts().filter(x=>v[x.id])){
     if(a.block||!a.file||a.issues.includes('Check email'))throw Error('Check recipient and résumé.');
     const role=byId(a.job),p=pFor(role);
     messages.push({id:a.id,to:a.email,subject:a.subject,body:a.body,filename:api.filename(p,role),pdf:encode(await makePDF(layout(resumeFor(p,role))))})
    }
    if(!messages.length)throw Error('Select a draft.');return json('Applylane_drafts',{messages})
   }
   case 'follow':{
    if(j.replied||j.closed||['Interview','Offer','Rejected'].includes(j.status)||v.second<=v.first)throw Error('Check the dates and application outcome.');
    await update(j,{tasks:[...(j.tasks||[]).filter(x=>!x.automatic||x.done),...[v.first,v.second].map((date,i)=>reminder({date,time:'10:00',kind:'Follow up',automatic:true,note:'Follow-up '+(i+1)}))]});return doneSave('Follow-ups scheduled')
   }
   case 'messages':{const r=JSON.parse(await readFile(v.file));if(!Array.isArray(r.messages))throw Error('Choose a helper reply file.');buffer=r.messages.filter(x=>typeof x.snippet==='string').slice(0,50);return show()}
   case 'reply':return response(v.text);
   case 'confirmReply':{
    const a=byId(v.job);if(!a)throw Error('Choose the matching job.');
    const tasks=(a.tasks||[]).filter(t=>!t.automatic||t.done);
    if(v.date)tasks.push(reminder({date:v.date,kind:'Other',note:v.next,time:'10:00'}));
    await update(a,{status:v.status||a.status,replied:Date.now(),tasks,replyNote:v.next});buffer=[];return doneSave('Reply recorded')
   }
   case 'notice':tempStory=noticeInfo(v.text);editing=null;show();$('textarea[name=notes]')?.focus();return api.toast('Review details and enter the correct date');
   case 'pace':{const n=v.transcript.trim().split(/\s+/).length;return api.dialog('Speaking review',bold(Math.round(60*n/v.seconds)+' words per minute')+sub((v.transcript.match(/\b(um+|uh+|erm|actually|basically|you know|like)\b/gi)||[]).length+' possible fillers · check in context.'))}
   case 'review':{
    const q=mock(j);add('reviews',{...v,job:j.id,prompt:q.prompt,topic:q.topic});if(v.again)add('events',{type:'Learning',date:v.again,time:'17:00',duration:30,name:'Mock · '+q.topic,job:j.id});return doneSave('Practice review saved')
   }
   case 'weights':data.weights=v;return doneSave('Comparison updated');
   case 'space':return newSpace(v.name);
   case 'privacy':Object.assign(data,{hindi:!!v.hindi,retention:+v.retention,fileDays:+v.fileDays});await cleanOld();return doneSave('Preferences updated');
   case 'backup':return backup(v);
   case 'restoreBackup':{
    if(v.file.size>120e6)throw Error('Choose a backup under 120 MB.');
    const x=await unprotect(await v.file.text(),v.pass);
    if(!Number.isFinite(x.time)||!x.desk||x.jobs?.some(a=>!/^[a-z0-9-]{1,80}$/i.test(a.id)||!secureURL(a.url)&&a.url))throw Error('Invalid workspace file.');
    const conflicts=(x.jobs||[]).filter(a=>jobs().some(b=>duplicate(a,b)));
    restoring=x;
    return api.dialog('Restore into a new workspace',form('finishBackup',sub(when(x.time)+' · '+(x.jobs?.length||0)+' jobs · '+(x.files?.length||0)+' files')+sub(conflicts.length+' possible overlaps in the current workspace. The current workspace stays unchanged.')+conflicts.slice(0,20).map(x=>sub(title(x))).join('')+F('name','New workspace name','Restored '+today(),'text','required')+F('skip','Leave overlapping applications out',false,'check')+F('trust','I created and trust this backup',false,'check','required'),'Restore separate copy'))
   }
   case 'finishBackup':{
    const x=restoring;
    if(!x||!v.trust)throw Error('Reopen your backup.');
    if(x.jobs)x.jobs=x.jobs.filter(a=>!v.skip||!jobs().some(b=>duplicate(a,b))).map(a=>({...a,linked:false}));
    if(x.schedules)x.schedules.enabled=false;
    x.profile=cleanProfile(x.profile);
    if(x.history)x.history=cleanHistory(x.history);
    x.desk.sync=Date.now();return newSpace(v.name,x)
   }
  }
 }
 function input(x){
  if(x.id==='toolQuery'){
   const q=clean(x.value);el('toolIndex').hidden=!!q;el('toolMatches').hidden=!q;
   el('toolMatches').innerHTML=features.filter(([i,n,k])=>clean([i,n,tabs[k],hints[k]].join(' ')).includes(q)).map(([i,n,k])=>target(k,i+' · '+n)).join('')||sub('Try a shorter phrase or a feature number.');
  }
  if(['webRole','webCity','webTerm','webGroup'].includes(x.name)){
   role=$('[name=webRole]').value;place=$('[name=webCity]').value;websiteQ=$('[name=webTerm]').value;region=$('[name=webGroup]').value;el('siteCards').innerHTML=siteCards()
  }
 }
 async function change(x){
  if(x.name==='deskJob')show(tab,x.value);
  if(x.name==='deskTab'){editing=null;show(x.value)}
  if(x.name==='lane')await move(x.closest('[data-drag]').dataset.drag,x.value)
 }
 document.addEventListener('dragstart',e=>{const id=e.target.closest('[data-drag]')?.dataset.drag;if(id)e.dataTransfer.setData('application/x-applylane',id)});
 document.addEventListener('dragover',e=>{if(e.target.closest('[data-lane]'))e.preventDefault()});
 document.addEventListener('drop',e=>{const x=e.target.closest('[data-lane]'),id=e.dataTransfer.getData('application/x-applylane');if(x&&byId(id)){e.preventDefault();move(id,x.dataset.lane).catch(e=>api.toast(e.message))}});
 await cleanOld();
 return {view,show,input,change,act,submit,release,checkBatch,previewRun,freeze,spaceName,t};
}

