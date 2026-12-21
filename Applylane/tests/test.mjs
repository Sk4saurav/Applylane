// Run with Node.js 22+ from any folder. No third-party dependencies or live requests.
import assert from 'node:assert/strict';
import fs from 'node:fs';
import {defaults,identity,secureURL,priorMatch,cleanHistory,manual,destination,portal,tailor,parseResume,sampleProfile,sampleJob,matches} from '../core.js';
import {layout,makePDF} from '../pdf.js';
import {boardURL,parseJobs} from '../jobs.js';
const read=name=>fs.readFileSync(new URL('../'+name,import.meta.url));
const manifest=JSON.parse(read('manifest.json'));
assert.equal(manifest.manifest_version,3);
for(const path of [manifest.background.service_worker,manifest.options_page,...Object.values(manifest.icons)])assert.ok(read(path).length);
assert(!manifest.host_permissions.includes('<all_urls>'));
assert.equal(secureURL('javascript:alert(1)'),'');
assert.equal(secureURL('https://x@evil.invalid/'),'');
assert.equal(secureURL('http://example.org/'),'');
const L='https://jobs.lever.co/acme/12345',G='https://job-boards.greenhouse.io/acme/jobs/98765';
assert.equal(portal(G),'Greenhouse');
assert.equal(portal('https://jobs.lever.co.fake.org/acme/1'),'Company site');
assert.equal(portal('https://a.myworkdayjobs.com/jobs/2'),'Workday');
assert.equal(destination(L),L+'/apply');
assert.equal(destination('https://jobs.ashbyhq.com/acme/12345'),'https://jobs.ashbyhq.com/acme/12345/application');
for(const h of ['www.linkedin.com','www.naukri.com'])assert(manual('https://'+h+'/jobs/123'));
assert.equal(identity({url:L+'?x=1'}),identity({url:L+'/apply'}));
assert.equal(identity({url:G+'?gh_src=news'}),identity({url:G}));
const past=cleanHistory([{company:'Acme',title:'IT intern',posting:'12345',status:'Check receipt'}]);
assert(priorMatch({url:L},past));
assert(priorMatch({company:'Acme',title:'IT, Intern'},past));
assert(!priorMatch({company:'Acme',title:'Frontend Intern'},past));
assert(matches({title:'Network Engineer',location:'Bengaluru'},defaults));
assert(matches({title:'Junior SOC Analyst',location:'India'},defaults));
assert(!matches({title:'Senior Network Engineer',location:'Bengaluru'},defaults));
assert(!matches({title:'Cyber Security Intern',location:'Berlin'},defaults));
assert.throws(()=>boardURL('https://example.org/foo'));
const g=boardURL(G),l=boardURL(L);
assert.equal(g.endpoint,'https://boards-api.greenhouse.io/v1/boards/acme/jobs?content=true');
assert.equal(l.endpoint,'https://api.lever.co/v0/postings/acme?mode=json');
assert.equal(parseJobs(g,{jobs:[{id:98765,title:'Engineer',absolute_url:G,location:{name:'India'},content:'networking'}]},s=>s)[0].location,'India');
assert.equal(parseJobs(l,[{id:'12345',text:'Test',hostedUrl:L,descriptionPlain:'Python'}],s=>s)[0].description,'Python');
const result=tailor(sampleProfile,sampleJob);assert(result.missing.includes('Splunk'));assert(!result.skills.includes('Splunk'));
assert.equal(result.skills[0],'Python');assert.equal(tailor(sampleProfile,{title:'Database analyst',description:'SQL'}).skills[0],'SQL');
const p=parseResume('Example User\nuser@example.com\nTechnical Skills\nPython, Git\nEducation\nState University');
assert.equal(p.first,'Example');assert.equal(p.email,'user@example.com');assert.equal(p.education,'State University');
const d=layout(result);assert.equal(d.pages.length,1);assert(!d.unsupported.length);
const bytes=await makePDF(d,async name=>read('vendor/'+name+'.ttf'));
assert.equal(new TextDecoder().decode(bytes.slice(0,8)),'%PDF-1.7');
const long=layout({...result,summary:'long text on a second page '.repeat(350)});assert(long.pages.length>1);
for(const p of long.pages)for(const line of p)assert(line.y>=0&&line.y<842);
console.log('PASS  Manifest, portal restrictions, URLs, history, filtering, board parsing, résumé ranking, parsing and PDF.');
// Browser adapter fixture. Nothing opens a real tab or connects to an employer.
globalThis.location={protocol:'chrome-extension:'};
let state={},scenario='',calls=[],steps=[];
const fast=globalThis.setTimeout;globalThis.setTimeout=cb=>{cb();return 0};
globalThis.fetch=async url=>{
  assert.equal(url.protocol,'file:');
  return {arrayBuffer:async()=>fs.readFileSync(url)};
};
globalThis.chrome={
  storage:{session:{get:async()=>state,set:async v=>Object.assign(state,v)}},
  tabs:{create:async({url})=>{assert.equal(url,L+'/apply');return {id:101}},get:async()=>({id:101,url:L+'/apply',status:'complete'})},
  scripting:{executeScript:async ({args,func})=>{
    const arg=args[0];calls.push(arg?.phase||func.name);
    if(!arg)return [{result:scenario==='success'}];
    assert(arg.pdf&&atob(arg.pdf).length===arg.size);
    if(arg.phase==='fill')return [{result:{ready:scenario!=='missing',issues:scenario==='missing'?['Shift']:[],filled:3,attached:true,questions:[{label:'Shift'}]}}];
    assert.equal(steps.at(-1),'Check receipt');assert.equal(arg.authorized,true);
    if(scenario==='error')throw Error('Navigation');
    return [{result:{clicked:true}}];
  }}
};
const {runOne,locked}=await import('../runner.js');
for(const s of ['success','missing','error','unknown','fill','stop']){
  const job={...sampleJob,id:s,url:L};scenario=s;calls=[];steps=[];state={};
  await runOne({job,profile:sampleProfile,auto:s!=='fill',progress:()=>{},stopped:()=>s==='stop',update:async(j,c)=>{steps.push(c.status);Object.assign(j,c)}});
  assert.equal(job.status,({success:'Applied',missing:'Needs input',error:'Check receipt',unknown:'Check receipt',fill:'Ready',stop:'Needs input'})[s]);
  assert.equal(calls.filter(c=>c==='submit').length,['success','error','unknown'].includes(s)?1:0);
  if(locked(job))await assert.rejects(runOne({job}));
  if(s==='missing')assert.equal(job.questions[0].label,'Shift');
}
globalThis.setTimeout=fast;
console.log('PASS  Single submission, missing fields, uncertain outcomes, navigation errors, fill-only, stop and retry protection.');

