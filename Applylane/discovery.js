import {identity,secureURL,matches,csv,safe as E} from './core.js';
import {rankJobs} from './recommend.js';
export const clean=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[^\p{L}\d+#]+/gu,' ').trim();
const present=(s,v)=>csv(v).some(x=>clean(x)&&(' '+s+' ').includes(' '+clean(x)+' '));
export const host=url=>secureURL(url)?new URL(url).hostname:'';
export function warnings(j){
 const s=[j.description,j.title].join(' '),out=[];
 if(/\b(pay (?:a |the )?(?:fee|deposit)|refundable (?:fee|deposit)|registration (?:charge|fee)|processing fee|training fee|security deposit|transfer money|gift card)\b/i.test(s))out.push('Payment request mentioned. Verify the original notice before sharing anything.');
 if(/(?:bank (?:info|account|details)|aadhaar|one.time password|cvv|UPI PIN|credit card|passport number)/i.test(s))out.push('A request for sensitive information needs manual review.');
 if(/(?:guaranteed (?:job|income)|easy money|telegram only|whatsapp only)/i.test(s))out.push('Unusual hiring or income claim. Check the employer independently.');
 if(host(j.original)&&host(j.url)!==host(j.original))out.push('Application host differs from the listing. Check both domains.');
 if(/(?:xn--|(?:^|\.)(?:bit\.ly|tinyurl\.com|t\.co)$)/i.test(host(j.url)))out.push('Shortened or encoded web address.');
 return out;
}
export function eligibility(j,f={}){
 const s=String(j.description||'')+' '+j.title,checks=[];
 const add=(key,match,state)=>{if(match)checks.push({key,line:String(match[0]).slice(0,160),state:state==null?'Review':state?'Fits':'Check'})};
 const yr=s.match(/(?:batch|graduat(?:ing|ion|es)|pass(?:ing|out))[^.\n]{0,20}?(20[12]\d)(?:\s*(?:to|or|and|[-–/,])\s*(20[12]\d))?|(20[12]\d)(?:\s*[-–/,]\s*(20[12]\d))?\s*(?:batch|grads?|graduates?|pass.out)/i);
 if(yr){const lo=+(yr[1]||yr[3]),hi=+(yr[2]||yr[4]||lo);add('Batch',yr,f.grad?+f.grad>=Math.min(lo,hi)&&+f.grad<=Math.max(lo,hi):null)}
 const exp=s.match(/\b(\d{1,2})\s*(?:\+|[-–]\s*\d{1,2})?\s*(?:years?|yrs?)\s*(?:of |relevant |professional |work ){0,3}experience/i);
 add('Experience',exp,exp&&String(f.years??'')!==''?+f.years>=+exp[1]:null);
 const min=s.match(/(?:minimum|at least|min\.?)\s*(?:of\s*)?(\d+(?:\.\d+)?)\s*(%|CGPA|GPA)/i);
 const mark=min?.[2]==='%'?f.marks:f.gpa;add('Marks',min,min&&mark?+mark>=+min[1]:null);
 const b=s.match(/(?:zero|no)\s*(?:active |standing |current )?backlogs?/i);add('Backlogs',b,f.backlog?f.backlog==='None':null);
 for(const [key,test,v] of [['Degree',/(?:B\.?Tech|B\.?E\.?\b|bachelor.?s degree|diploma|MBA\b|BCA\b|MCA\b|ITI\b|M\.?Tech|Ph\.?D\b)[^\n.;]{0,70}/i,f.degreeFilter],['Branch',/(?:computer science|electronics|mechanical|electrical|civil|commerce|human resources|\bECE\b|\bCSE\b)[^\n.;]{0,65}/i,f.branch]]){
   const m=s.match(test);add(key,m,v&&m&&csv(v).some(x=>clean(m[0]).replaceAll(' ','').includes(clean(x).replaceAll(' ','')))?true:null)
 }
 return checks;
}
export function payInfo(s){
 const m=String(s).replace(/(\d),(?=\d)/g,'$1').match(/(?:(?:₹|INR|Rs\.?)\s*)?(\d+(?:\.\d+)?)\s*(?:[-–]|to)?\s*(?:(?:₹|INR|Rs\.?)\s*)?(\d+(?:\.\d+)?)?\s*(LPA|lakhs?(?: per annum)?|lacs?|k?\s*(?:per |\/\s*)(?:month|mo\b|year|annum)|p\.?a\.?\b)/i);
 if(!m||(!/₹|INR|Rs\b|LPA|lakh|lac/i.test(m[0])))return null;
 const factor=/lpa|lak|lac/i.test(m[3])?100000:(/^k/i.test(m[3])?1000:1)*(/month|mo\b/i.test(m[3])?12:1);
 return {min:+m[1]*factor,max:+(m[2]||m[1])*factor,raw:m[0].trim()}
}
export function classifyRemote(loc,title=''){
 const l=String(loc||'').toLowerCase(),r=/remote|work from home|wfh/i.test(l+' '+title);
 if(!r)return '';
 if(/except india|excluding india|us only|usa only|eu only|uk only/i.test(l+' '+title))return 'Restricted remote';
 if(/\bindia\b|worldwide|everywhere|anywhere in the world/i.test(l))return 'India / global remote';
 return 'Check remote region';
}
export const timeValue=v=>{if(!v)return 0;let n=typeof v==='number'?v:Date.parse(v);return Number.isFinite(n)?(n<1e11?n*1000:n):0};
export function enrich(j,f={}){
 const s=[j.title,j.types,j.description].join(' '),body=clean(s),pay=payInfo((j.pay||'')+' '+s),remote=classifyRemote(j.location,j.title);
 const end=s.match(/(?:deadline|closing date|apply by|last date(?: to apply)?)\s*[:–-]?\s*(20\d\d-\d\d-\d\d|\d{1,2} [a-z]{3,9} 20\d\d)/i)?.[1];
 const posted=timeValue(j.published),deadline=timeValue(j.deadline||end&&end+' 23:59:59'),age=posted?Math.max(0,(Date.now()-posted)/86400000):null;
 const checks=eligibility(j,f),watch=present(clean(j.company),f.watch);
 const jobTypes=['Intern','Apprentice','Full time','Part time','Contract','Permanent','PPO','Fresher'].filter((v,i)=>[/\bintern(?:ship|s)?\b/,/apprentic/,/\bfull time/,/part time/,/\bcontract/,/permanent/,/pre placement offer|\bppo\b|internship to hire/,/fresher|graduate|entry level|\btrainee|0 [12] years/][i].test(body));
 const shift=['Night','Rotational','Five days','Day shift','Hybrid'].filter((v,i)=>[/night shift|night duty/,/rotati|24 7/,/(?:five|5) days?/,/day shift/,/hybrid/][i].test(body));
 const block=present(clean(j.company),f.ban)?'Muted employer':present(body,f.forbidden)?'Excluded phrase':f.onlyWatch==='on'&&!watch?'Outside watchlist':f.kind&&!jobTypes.includes(f.kind)?'Work type':f.shift&&!shift.includes(f.shift)?'Shift':f.onlyRemote==='on'&&remote!=='India / global remote'?'Remote location':f.age&&age!=null&&age>+f.age?'Age':f.dateKnown==='on'&&!posted?'Missing date':f.noClosed==='on'&&deadline&&deadline<Date.now()?'Past deadline':f.salary&&pay&&pay.max<+f.salary*(f.unit==='month'?12:100000)?'Pay':f.payKnown==='on'&&!pay?'Missing INR pay':f.eligible==='on'&&checks.some(c=>c.state==='Check')?'Eligibility flag':'';
 return {pay,posted,deadline,age,remote,jobTypes,shift,watch,checks,block};
}
export function runFilters(items,f,model){
 const aliases={'मानव संसाधन':'human resources, hr','यांत्रिक अभियंता':'mechanical engineer','साइबर सुरक्षा':'cyber security, cybersecurity','नेटवर्क इंजीनियर':'network engineer','डेटा विश्लेषक':'data analyst','लेखाकार':'accountant','शिक्षक':'teacher','बिक्री':'sales','विपणन':'marketing','नर्स':'nurse','सॉफ्टवेयर इंजीनियर':'software engineer','प्रशिक्षु':'trainee, apprentice'};
 f={...f,terms:String(f.terms||'').split(',').map(t=>aliases[t.trim()]||t).join(',')};
 const samples={},explain={},merged=[],seen=new Map();
 const drop=(k,j)=>{explain[k]=(explain[k]||0)+1;if(j){const a=samples[k]??=[];if(a.length<12)a.push({title:j.title,company:j.company,location:j.location,url:j.url})}};
 for(const item of items){
  const key=[item.company,item.title,item.location].map(clean).join('|'),old=seen.get(key);
  if(old&&item.company&&item.location&&host(item.url)!==host(old.url)&&!(old.req&&item.req&&String(old.req)!==String(item.req))){
   const prefer=(old.lead&&!item.lead)||(old.fromBoard&&!item.fromBoard&&!!item.description);
   const alt=[...(old.also||[]),prefer?old.url:item.url];if(prefer)Object.assign(old,item);
   old.also=alt;drop('Cross-site duplicates');continue;
  }
  const j={...item};seen.set(key,j);merged.push(j)
 }
 const local=merged.filter(j=>{
  if(!matches(j,{location:f.location})){drop('Location',j);return false}
  if(!matches(j,{exclude:f.ignoreExclusions==='on'?'':f.exclude})){drop('Excluded title',j);return false}
  j.facts=enrich(j,f);if(j.facts.block){drop(j.facts.block,j);return false}return true;
 });
 const jobs=rankJobs(local,f,model);if(local.length>jobs.length){const matched=new Set(jobs.map(identity));for(const j of local)if(!matched.has(identity(j)))drop('Domain or scope',j)}
 for(const j of jobs){
  const m=j.match,x=j.facts;
  m.score+=(x.watch?22:0)+(present(clean(j.title),f.favour)?20:0)+(Number(f.wSkills||0)*m.shared.length)+(Number(f.wEntry||0)*(m.entry||/intern|graduate|trainee|fresher|entry.level|junior/i.test(j.title)?1:0))+(Number(f.wPay||0)*Math.min(3,(x.pay?.min||0)/500000))+(Number(f.wLocation||0)*(present(clean(j.location),f.preferCity)?1:0));
 }
 jobs.sort((a,b)=>f.order==='latest'?b.facts.posted-a.facts.posted:f.order==='pay'?(b.facts.pay?.min||0)-(a.facts.pay?.min||0):b.match.score-a.match.score);
 return {jobs,explain,samples};
}
export function extraFields(f){
 const input=(k,t,p='',number=false)=>`<label>${E(t)}<input name="${k}" value="${E(f[k])}" placeholder="${E(p)}" ${number?'type="number" min="0" step="any"':''}></label>`;
 const options=(k,label,arr)=>`<label>${label}<select name="${k}">${arr.map(v=>`<option value="${E(v)}" ${String(f[k])===v?'selected':''}>${E(v||'Any')}</option>`).join('')}</select></label>`;
 const check=(k,t)=>`<label class="allow-titles"><input type="checkbox" name="${k}" ${f[k]==='on'?'checked':''}>${E(t)}</label>`;
 const box=(label,inside)=>`<details class="filter-detail"><summary>${label}</summary><div class="stack">${inside}</div></details>`;
 return box('Pay, work type & dates',options('order','Sort by',['best match','latest','pay'])+options('kind','Employment',['','Intern','Apprentice','Full time','Part time','Contract','Permanent','PPO','Fresher'])+options('shift','Schedule',['','Night','Rotational','Day shift','Five days','Hybrid'])+input('salary','Minimum INR pay','e.g. 6 or 25000',true)+options('unit','Salary unit',['LPA','month'])+check('payKnown','Require disclosed INR pay')+options('age','Posted within days',['','1','3','7','14','30'])+check('dateKnown','Require posting date')+check('noClosed','Hide known past deadlines')+check('onlyRemote','Remote with India or global label only')+'<p class="sub">Pay and shift filters use the text provided. Dates and eligibility can be incomplete. Check the original posting.</p>')+
 box('Fresher eligibility',input('grad','Graduation year','2027',true)+input('degreeFilter','Degree','B.Tech')+input('branch','Branch aliases','ECE, Electronics')+input('marks','Percentage','',true)+input('gpa','CGPA','',true)+input('years','Full years of experience','0',true)+options('backlog','Active backlogs',['','None','Yes'])+check('eligible','Hide explicit eligibility conflicts')+'<p class="sub">These preferences stay on this device. Unclear requirements remain for review.</p>')+
 box('Employers & ranking',input('watch','Watch employers','Bosch, Accor')+check('onlyWatch','Watchlist only')+input('ban','Mute employers')+input('forbidden','Exclude phrases','unpaid, commission only')+input('favour','Boost phrases')+input('preferCity','Preferred cities')+['Skills','Entry','Pay','Location'].map((l,i)=>options('w'+l,['Shared skill boost','Entry role boost','Salary boost','City boost'][i],['0','3','6','12','20'])).join(''))+
 box('Extra feeds & data use',options('pages','SmartRecruiters pages per employer',['1','2','3','5','10'])+input('department','SmartRecruiters department contains')+check('lean','Low data · omit Greenhouse descriptions')+check('recomp','Request Ashby compensation')+input('remoteTerm','Himalayas query if enabled','All remote roles')+check('wwr','We Work Remotely · RSS')+check('remotive','Remotive · delayed by 24 h')+check('remoteok','Remote OK')+check('arbeit','Arbeitnow · Europe')+'<p class="sub">Extra feeds are optional. Location and domain filters still apply. Availability depends on browser access and provider rules.</p>');
}
export function jobFacts(j){
 const x=j.facts||enrich(j);
 const dt=v=>v?new Date(v).toLocaleDateString('en-IN'):'';
 return [x.watch?'★ Watched employer':'',x.remote,...x.jobTypes,...x.shift,x.pay?.raw||j.pay||'INR pay unknown',x.posted?'Posted '+dt(x.posted):'Posting date unknown',j.firstSeen?'First seen '+dt(j.firstSeen):'',x.deadline?'Closes '+dt(x.deadline):'',j.relisted?'Possible repost':'',j.also?.length?'Also on '+j.also.map(host).join(', '):''].filter(Boolean).join(' · ');
}
export function explainFacts(j){
 const x=j.facts||enrich(j);
 return `<p class="sub">${E(jobFacts(j))}</p>${x.checks.length?`<details><summary>Eligibility · ${x.checks.length} signals</summary>${x.checks.map(c=>`<p class="sub"><b>${c.key} · ${c.state}</b> — ${E(c.line)}</p>`).join('')}</details>`:''}${warnings(j).map(w=>`<p class="sub risk">${E(w)}</p>`).join('')}${(j.also||[]).filter(secureURL).map(u=>`<a href="${E(u)}" target="_blank" rel="noreferrer">${E(host(u))} ↗</a>`).join(' ')}`;
}
