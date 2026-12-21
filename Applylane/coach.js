import {tailor,fullName} from './core.js';
import {assess,infer} from './recommend.js';

const scenarios=[
 [/recruit|talent acquisition|staffing|candidate sourcing/i,'Candidates keep dropping out between the first interview and the offer. How would you find the cause?','Map each stage and compare waiting times and withdrawals. Ask for candidate feedback and test one change with a clear measure.','Use fictional applicants to measure interview wait times and conversion by stage. Write a candidate update.'],
 [/\bhr\b|hrbp|human resources?|employee relations|people operations|onboarding|payroll|HRIS/i,'Two new hires start on Monday and their onboarding records are incomplete. How would you handle it?','Identify essential records, contact the right owners privately, agree deadlines and check that each new hire has the access they need.','Create a fictional first-week onboarding checklist with owners and due dates.'],
 [/mechanical|\bCAD\b|solidworks|CATIA|machine design|GD&T|ANSYS/i,'A part fits in the CAD assembly but binds during assembly on the shop floor. What would you check?','Explain how you would check drawing revisions, datums, measured dimensions and tolerance stack-up. Describe how you would verify a proposed change.','Model two mating parts, add dimensions and prepare a drawing that identifies the most important tolerance.'],
 [/production engineer|industrial engineer|manufacturing|supplier quality|quality control|assembly line|maintenance engineer|CNC|lean manufacturing/i,'A production line has more rework than last month. Where would you start?','Compare defects by batch, station and shift. Check the measurement process, isolate a likely cause and explain how you would verify improvement.','Chart sample defects by station and explain the first process check you would prioritise.'],
 [/civil engineer|structural|architecture|site engineer|construction|BIM|Revit/i,'Two drawings disagree on a critical dimension. How would you resolve it before site work continues?','Check revision history and project requirements. Explain how to record the conflict, obtain approval and communicate the corrected drawing.','Prepare a sample request for information using two drawing revisions.'],
 [/electrical|power system|instrumentation|SCADA|substation/i,'A project schedule and an equipment specification refer to different revisions. What would you do?','Trace the change to its owner, document the effect on downstream work and agree a review before implementation.','Build a revision log for a sample project and identify who should approve each change.'],
 [/accountant|accounts|finance|audit|financial|banking|bookkeeping|reconciliation/i,'An invoice appears twice during month-end reconciliation. How would you investigate?','Compare references, amounts, dates and source entries. Explain how you would report the discrepancy and prevent a repeat.','Use fictional transactions to prepare a reconciliation sheet and document exceptions.'],
 [/\bsales\b|account executive|business development|retail|CRM/i,'A customer likes the product but says the price is too high. How would you respond?','Ask which outcome matters most, clarify the constraint and discuss available options. Agree a concrete follow-up.','Write a short discovery call plan and a follow-up note for a mock customer.'],
 [/marketing|SEO|content writer|brand|copywriting/i,'A campaign is getting more clicks but fewer enquiries. What would you investigate?','Check tracking, audience changes and the landing page. State a hypothesis and how you would test it.','Draft a campaign brief with a target audience, two messages and a success metric.'],
 [/teacher|tutor|teaching|lecturer|professor|educator|lesson planning/i,'Half your class is struggling with a topic that the rest have understood. How would you plan the next lesson?','Identify the misconception, offer a second explanation, plan an extension task and check learning with a short exercise.','Prepare a ten-minute lesson with a clear goal, a worked example and a quick assessment.'],
 [/supply chain|procurement|logistics|warehouse|inventory|purchas/i,'A supplier says an important order will be late. What would you do first?','Confirm stock levels and deadlines, compare options and communicate the impact to the affected teams.','Make a mock inventory tracker with reorder dates, lead time and a late delivery scenario.'],
 [/hotel|guest relations|hospitality|front office|restaurant|chef|travel consultant/i,'A guest arrives and the confirmed service is unavailable. How would you help?','Verify the booking, acknowledge the disruption, explain available alternatives and follow up with the guest.','Draft a guest recovery plan for a booking discrepancy.'],
 [/healthcare|medical|nurs(e|ing)|pharma|hospital|patient care|clinical/i,'A handover record is incomplete during a busy shift. How would you get the right person to resolve it?','Explain how you would verify the record, protect confidentiality, involve the responsible professional and document the handover.','Use fictional records to practise a concise administrative handover checklist.'],
 [/network|router|tcp\/ip|vlan|\bnoc\b|bgp|cisco/i,'A workstation reaches its gateway but cannot open an internal website. What would you check first?','Separate name resolution from connectivity. Explain how you would compare a working host, check the route, test DNS and confirm service recovery.','Build two small networks in a simulator. Explain how you would isolate an addressing, routing or DNS error.'],
 [/soc\b|siem|threat|incident response|security analyst/i,'A monitoring tool flags repeated sign-in failures followed by a success. How would you triage the alert?','Establish the account, device, time and normal activity. Correlate events, assess business impact and explain when to escalate and what to record.','Use a sample log dataset to build a timeline and a short incident summary. Include your escalation criteria.'],
 [/security|vapt|owasp|vulnerability|appsec/i,'A release is due today and a security review has raised two findings. How would you decide what to fix first?','Compare affected data, exposure, business impact and existing safeguards. Explain how to agree on ownership and verify a fix.','Write a short risk assessment for an example application. Include the impact, recommended controls and how to verify them.'],
 [/machine learning|data scien|xgboost|\bml\b|model evaluation|pytorch/i,'Your model performs well in validation and poorly after release. How would you investigate?','Check the split, leakage, drift and differences in feature preparation. Compare with a simple baseline, segment the errors and define a monitoring metric.','Build a small baseline model on a public dataset. Document the split, errors and a metric that reflects the real cost.'],
 [/data analyst|sql|power bi|analytics|tableau|dashboard|excel/i,'Two dashboards disagree on a weekly total. How would you reconcile the numbers?','Align definitions, time zones and filters. Compare row counts before and after joins, inspect duplicates and validate against the source.','Reconcile two reports from a public dataset. Document your query, the metric definition and an edge case.'],
 [/qa\b|test|sdet|quality/i,'How would you test a checkout form that sometimes records a duplicate order?','Clarify expected outcomes, isolate the failure, cover normal and repeated actions, then add a regression check.','Write a small test plan for a sample app with happy paths, failure cases and one automated regression check.'],
 [/embedded|rtl|vhdl|fpga|verilog|electronics/i,'A circuit works in simulation but fails intermittently on the board. What evidence would you gather?','Check reset, clock, input assumptions and timing constraints. Compare waveforms and isolate the smallest failing case.','Create a small design and a self-checking testbench. Explain expected outputs and one timing assumption.'],
 [/cloud|devops|aws|kubernetes|linux|docker|sre/i,'Error rates rose after a service deployment. What would you do in the first ten minutes?','Confirm the impact, compare telemetry before and after the change, define rollback criteria, communicate and check recovery.','Run a small service locally, add a health check, then document how you would observe and recover it.'],
 [/frontend|react|css|javascript|ui developer/i,'A user reports that submitting a form appears to do nothing on a phone. How would you investigate?','Reproduce the issue, inspect validation and network states, test accessible feedback and verify on a small screen.','Create a responsive form with validation, loading and error states. Verify keyboard access.'],
 [/software|backend|api|python|java|developer|programming/i,'A service gets slower as traffic increases. How would you find and verify the bottleneck?','Define a baseline and examine traces. Compare database, network and CPU costs, make one change and measure again.','Build a small example with tests, then measure and explain one design trade-off.']
];
function scenario(s){return scenarios.find(([re])=>re.test(s))}
export function learn(skill){
  return scenario(skill)?.[3]||'Choose a saved job that mentions '+skill+'. Try one small task from that description in a practice project and document the result.';
}
export function skillReport(jobs,p){
  const model=infer(p),groups=new Map(),included=jobs.filter(j=>j.status!=='Rejected'&&!j.lead&&j.description?.trim().length>=20);
  for(const j of included){
    const m=assess(j,model);
    for(const t of new Set([...m.shared,...m.gaps])){
      if(!groups.has(t))groups.set(t,{term:t,known:model.known.has(t),jobs:[]});
      groups.get(t).jobs.push(j);
    }
  }
  return {total:included.length,rows:[...groups.values()].sort((a,b)=>b.jobs.length-a.jobs.length||a.term.localeCompare(b.term))};
}
const line=t=>String(t||'').replace(/\s+/g,' ').trim();
const list=items=>new Intl.ListFormat('en',{type:'conjunction'}).format(items);
function proof(p,j){
  const cv=tailor(p,j);
  const evidence=[...cv.experience,...cv.projects].filter(b=>b.lines.length).map(b=>{
    const title=line(b.heading.split('|')[0]);
    const detail=line(b.lines[0]);
    const tokens=[...new Set((detail.toLowerCase().match(/[a-z0-9+#.]{3,}/g)||[]).filter(t=>!['from','with','and','for','the','that','our','are','your','using'].includes(t)))];
    const job=line(j.title+' '+j.description).toLowerCase();
    return {title,detail,score:tokens.filter(t=>job.includes(t)).length};
  }).sort((a,b)=>b.score-a.score);
  return {skills:cv.found.slice(0,4),gaps:cv.missing,examples:evidence};
}
export function questions(p,j){
  const {skills,gaps,examples}=proof(p,j),role=line(j.title),employer=line(j.company),example=examples[0];
  const test=scenario(role)||scenario(skills.join(' '))||scenario(j.description);
  const focus=list(skills.slice(0,2));
  return [
    ['Introduction','Why are you interested in the '+role+' position at '+employer+'?', 'Choose one responsibility in the posting. Connect it to one real piece of work'+(focus?' involving '+focus:'')+' and describe what you want to learn.'],
    ['Your contribution',example?'Walk me through '+example.title+'. Which decision was yours and how did it affect the result?':'Tell me about a project or assignment that prepared you for this role.',(example?'Your résumé mentions “'+example.detail+'” ':'')+'Describe the situation, your responsibility, what you did and what changed. Explain how you verified the result.'],
    ['Role scenario',test?.[1]||'Your first deliverable is due tomorrow and a key requirement is unclear. How would you proceed?',test?.[2]||'Clarify the user, deadline and success criteria. Share a small example and ask for feedback before committing.'],
    ['Technical judgement',skills.length?'When would you use '+skills[0]+' and when would another approach work better?':'Pick a tool mentioned in the description. What would make you choose it over an alternative?','Give one use case, a constraint, an alternative and a test that would tell you whether the choice worked.'],
    ['Learning',gaps.length?'The posting mentions '+gaps[0]+'. What is your experience with it, and how would you close any gaps?':'Which part of this job would be new to you? How would you get up to speed?','Separate what you have actually done from what you would learn. '+learn(gaps[0]||'the unfamiliar skill')],
    ['Working with others','Describe a time someone challenged your approach. How did you decide what to do?','Explain the shared goal, the evidence you considered and the outcome. End with a question for '+employer+' about how the team reviews work.']
  ].map(([topic,prompt,hint])=>({topic,prompt,hint}));
}
export const formats={letter:'Cover letter',intro:'Recruiter message',follow:'Follow-up'};
export function buildDraft(type,p,j){
  const {skills,examples}=proof(p,j),role=line(j.title),company=line(j.company);
  const name=fullName(p)||'[Your name]',focus=list(skills.slice(0,3)),contact=[p.email,p.phone].filter(Boolean).join(' · ');
  const parts=examples.slice(0,2).map(({title,detail})=>{
    const first=/^(?:built|created|led|managed|developed|implemented|documented|designed|tested|analysed|analyzed|supported|configured|assessed|wrote|delivered|maintained|automated|improved|reduced|worked|inspected|used|integrated|conducted|prepared|deployed|reviewed|monitored|reported|identified|collaborated|trained|optimized|performed|investigated|loaded)\b/i.test(detail);
    const action=first?'I '+detail[0].toLowerCase()+detail.slice(1):detail;
    return (first?'In my work with '+title+', '+action:title+' — '+action)+(/[.!?]$/.test(action)?'':'.');
  });
  const opener='I’m interested in the '+role+' role at '+company+'.';
  if(type==='follow')return 'Subject: '+role+' — application follow-up\n\nHello '+company+' hiring team,\n\nI’m following up on my application for the '+role+' position. '+(focus?'I’d be glad to share more about my work with '+focus+'. ':'')+'Could you let me know if there’s an update on the hiring timeline or anything else I can provide?\n\nThank you,\n'+name;
  if(type==='intro')return 'Hello '+company+' team,\n\n'+opener+' '+(focus?'My background includes '+focus+'. ':parts[0]?parts[0]+' ':'')+'Is there a particular project or skill you’d like candidates to highlight? I’d be happy to share my résumé.\n\nBest,\n'+name;
  const example=parts.length?parts.join('\n\n'):'[Add a relevant example, your contribution and the outcome.]';
  return 'Dear '+company+' hiring team,\n\nI’m applying for the '+role+' position at '+company+'. '+(focus?'The opportunity to use '+focus+' is what drew me to this role.':'[Describe one responsibility that interests you.]')+'\n\n'+example+'\n\nI’d welcome the chance to discuss how I could contribute to your team and what you’d like the person in this role to accomplish first. Thank you for considering my application.\n\nBest regards,\n'+name+(contact?'\n'+contact:'');
}
export const taskTypes=['Follow up','Application deadline','Interview','Prepare','Check receipt','Other'];
const pad=x=>String(x).padStart(2,'0');
export function localDay(d=new Date()){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
export function plusDays(date,n){const d=new Date(date+'T12:00');d.setDate(d.getDate()+n);return localDay(d)}
export function validDay(v){return typeof v==='string'&&/^20\d\d-\d\d-\d\d$/.test(v)&&localDay(new Date(v+'T12:00'))===v}
export function reminder(value){
  const {date,time,kind}=value;
  if(!validDay(date)||!/^([01]\d|2[0-3]):[0-5]\d$/.test(time)||!taskTypes.includes(kind))throw Error('Check date, time and reminder type.');
  if(new Date(date+'T'+time).getHours()!==+time.slice(0,2))throw Error('This local time does not exist on the selected date.');
  const id=/^[a-zA-Z0-9-]{1,80}$/.test(value.id||'')?value.id:crypto.randomUUID();
  return {id,kind,date,time,done:value.done===true,automatic:value.automatic===true,note:line(value.note).slice(0,500)};
}
export function onStatus(j,status,today=localDay()){
  const list=(j.tasks||[]).filter(t=>!t.automatic||t.done||status==='Applied');
  if(status==='Applied'&&j.status!=='Applied'&&!list.some(t=>t.kind==='Follow up'&&!t.done)){
    list.push(reminder({kind:'Follow up',date:plusDays(today,7),time:'10:00',automatic:true}));
  }
  return list;
}
export function agenda(jobs){
  return jobs.flatMap(job=>(job.tasks||[]).map(t=>({...t,job}))).sort((a,b)=>(a.date+a.time).localeCompare(b.date+b.time));
}
export function cleanPlan(value){
  const tasks=[];
  for(const row of (Array.isArray(value)?value:[]).slice(0,100)){
    try{const t=reminder(row);if(!tasks.some(r=>r.id===t.id))tasks.push(t)}catch{}
  }
  return tasks;
}
export function calendar(items,now=new Date()){
  const stamp=d=>d.toISOString().replace(/[-:]/g,'').replace(/\.\d{3}/,'');
  const esc=s=>line(s).replace(/([\\;,])/g,'\\$1');
  function fold(text){
    let row='',count=0;const enc=new TextEncoder();
    for(const ch of text){const n=enc.encode(ch).length;if(count+n>72){row+='\r\n ';count=1}row+=ch;count+=n}
    return row;
  }
  const lines=['BEGIN:VCALENDAR','VERSION:2.0','PRODID:-//Applylane//Planner//EN','CALSCALE:GREGORIAN'];
  for(const t of items.filter(t=>!t.done)){
    const when=new Date(t.date+'T'+t.time),summary=esc(t.kind+' · '+t.job.company+' · '+t.job.title);
    lines.push('BEGIN:VEVENT','UID:'+t.id+'@applylane.local','DTSTAMP:'+stamp(now),'DTSTART:'+stamp(when),'DTEND:'+stamp(new Date(when.getTime()+(+t.duration||(t.kind==='Interview'?60:15))*60000)),'SUMMARY:'+summary,'CLASS:PRIVATE','BEGIN:VALARM','ACTION:DISPLAY','TRIGGER:-PT15M','DESCRIPTION:'+summary,'END:VALARM','END:VEVENT');
  }
  return lines.map(fold).join('\r\n')+'\r\n';
}
