// Offline hand-off test. No live portal or network calls.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {defaults,sampleJob,sampleProfile,identity,manual} from '../core.js';
import {interval,due,observe} from '../updates.js';
import {questions,skillReport,buildDraft,learn,onStatus,reminder,validDay,plusDays,calendar,agenda,cleanPlan} from '../coach.js';
import {labels,linkList,prior,cleanLinks,checkForm,bindChanges,rememberJob,linkedRole,sameJob,parseHimalayas} from '../handoff.js';
import {parseJobs,boardURL} from '../jobs.js';
const {jobs,skipped}=linkList('Network Engineer | Example Networks | Pune | https://www.linkedin.com/jobs/view/8723\nhttps://www.linkedin.com/jobs/view/8723?utm_campaign=abc\nhttp://example.invalid\nhttps://example.invalid/2');
assert.equal(jobs.length,2);assert.equal(skipped,2);
assert.equal(linkList(Array.from({length:51},(_,i)=>'https://example.org/'+i).join('\n')).jobs.length,50);
const j={...jobs[0],id:'xyz',status:'Saved',answers:[{label:'Sample',answer:'after 2pm'}]},url='https://employer.example.org/careers/378044/apply';
assert(j.lead&&j.fromBoard&&j.title==='Network Engineer'&&j.location==='Pune');
assert(manual(j.url)&&manual('https://himalayas.app/job/1'));
assert.equal(labels(j),'Imported link · linkedin.com');
for(const u of ['http://example.invalid/','javascript:alert(1)','https://www.linkedin.com/jobs/1','https://naukri.com/jobs','https://himalayas.app/list'])assert.throws(()=>checkForm(j,u,jobs,[]));
for(const status of ['Check receipt','Applied','Interview','Rejected','Offer'])assert.throws(()=>checkForm({...j,status},url,[],[]));
assert.throws(()=>checkForm(j,url,[{id:'x',url}],[]));
assert.throws(()=>checkForm(j,url,[],[{posting:'378044',title:'old',company:'older'}]));
assert.throws(()=>bindChanges(j,url,'No details.'));
checkForm(j,url,[j],[]);
const description='Maintain systems and provide DNS support. Investigate Python, TCP/IP and OSPF. Use Python to prepare reports.';
const target={...j,...bindChanges(j,url,description)};
assert(sameJob(j,target));assert(sameJob({url},target));assert.equal(target.original,j.url);
assert(target.linked&&!target.lead&&target.answers.length===0);assert(!cleanLinks(target).linked);
assert(prior(target,[{posting:'8723',company:'Old',title:'old'}]));
const board=boardURL('https://jobs.ashbyhq.com/meter');
assert.equal(board.endpoint,'https://api.ashbyhq.com/posting-api/job-board/meter');
const item={title:'Analyst',location:'India',jobUrl:'https://jobs.ashbyhq.com/meter/abcd',descriptionPlain:description};
assert.equal(parseJobs(board,{jobs:[item,{...item,isListed:false},{...item,jobUrl:'javascript:alert(0)'}]}).length,1);
const remote={companyName:'Example',title:'Network Engineer',locationRestrictions:['IN'],applicationLink:'https://himalayas.app/companies/ex/jobs/test',description};
assert.equal(parseHimalayas({jobs:[remote,{...remote,locationRestrictions:['US']},{...remote,applicationLink:url}]},s=>s).length,1);
assert.equal(interval('5'),0);assert.equal(interval('240'),14400000);
assert.equal(due('30',700,1800699),false);assert(due('30',700,1800700));assert(!due('0',700,20000000));
const first=observe([j],null,200);assert(!first.started&&!first.fresh.size);
const second=observe([j,target],first.memory,300);assert.deepEqual([...second.fresh],[identity(target)]);
const third=observe([{...j,description}],second.memory,400);assert(third.changed.has(identity(j)));
assert.equal(observe([target],third.memory,500).fresh.size,0);
assert(!JSON.stringify(third.memory).includes('employer.example'));
const q=questions(sampleProfile,target);assert.equal(q.length,6);assert(q[2].prompt.includes('workstation'));assert(q[0].prompt.includes(j.company));
assert(questions(sampleProfile,sampleJob)[2].prompt.includes('sign-in failures'));
for(const type of ['letter','intro','follow']){
  const draft=buildDraft(type,sampleProfile,target);
  assert(draft.includes(j.title)&&draft.includes(j.company)&&draft.includes(sampleProfile.first)&&!draft.includes('OSPF'));
}
const report=skillReport([target,sampleJob,{...target,status:'Rejected'},j],sampleProfile);
assert.equal(report.total,2);assert.equal(report.rows.find(t=>t.term==='Python').jobs.length,2);
assert(report.rows.find(t=>t.term==='Python').known);
assert(!report.rows.find(t=>t.term==='OSPF').known);assert(learn('Cisco').includes('network'));
assert(!validDay('2026-02-29'));assert(validDay('2028-02-29'));assert.equal(plusDays('2026-12-29',7),'2027-01-05');
const tasks=onStatus(target,'Applied','2026-12-29');
assert.equal(tasks[0].date,'2027-01-05');
assert.equal(onStatus({...target,tasks},'Applied').length,1);
assert.equal(onStatus({...target,tasks},'Rejected').length,0);
assert.throws(()=>reminder({kind:'Interview',date:'2026-12-20',time:'24:00'}));
const meet=reminder({date:'2027-01-01',time:'12:30',kind:'Interview',note:'Private notes'});
assert.equal(cleanPlan([meet,meet,{},null]).length,1);
const list=agenda([{...target,title:'Network Engineer, test\nBEGIN:VEVENT Ω'.repeat(4),tasks:[...tasks,meet,{...meet,done:true}]}]);
assert.equal(list[0].kind,'Interview');const ics=calendar(list);
assert(!ics.includes('Private notes'));assert.equal(ics.match(/\r\nBEGIN:VEVENT\r\n/g).length,2);
assert(ics.includes('TRIGGER:-PT15M'));assert(ics.split('\r\n').every(l=>Buffer.byteLength(l)<=75));
console.log('PASS  Refresh intervals, history, skill gaps, interview practice, letters, dates, alarms and calendar escaping.');
let state={},tabs={},phases=[];
globalThis.location={protocol:'chrome-extension:'};
globalThis.chrome={
 storage:{session:{get:async()=>state,set:async val=>Object.assign(state,val)}},
 tabs:{create:async({url})=>{assert.equal(url,j.url);return tabs[41]={url,id:41}},get:async id=>tabs[id]},
 scripting:{executeScript:async args=>{
  assert.equal(args.target.tabId,42);
  const task=args.args[0];phases.push(task.phase);
  assert.equal(task.phase,'fill');assert.equal(task.url,url);
  assert.equal(task.profile.first,sampleProfile.first);assert(task.size>60000);
  assert(!JSON.stringify(task).includes('Private message'));
  return [{result:{filled:4,attached:true,issues:[],questions:[],ready:true}}]
 }}
};
globalThis.fetch=async url=>{assert.equal(url.protocol,'file:');return {arrayBuffer:async()=>fs.readFileSync(url)}};
const {bindTab,runOne}=await import('../runner.js');
await rememberJob(j);assert.equal(await linkedRole(41),j.id);
tabs[42]={id:42,openerTabId:41,url,status:'complete'};
assert.equal(await linkedRole(42),j.id);
await assert.rejects(runOne({job:j}));assert(!phases.length);
target.writing={letter:'Private message'};
await bindTab(target,42);
const run=()=>runOne({job:target,profile:sampleProfile,auto:false,progress:()=>{},stopped:()=>false,update:async(o,c)=>Object.assign(o,c)});
await run();assert.deepEqual(phases,['fill']);assert.equal(target.status,'Ready');
tabs[42].url='https://elsewhere.example/other';await run();
assert.deepEqual(phases,['fill']);assert.equal(target.status,'Needs input');
console.log('PASS  External board → new tab → employer form → fill-only with real PDF bytes. Changed tab stopped. Browser API simulated.');
