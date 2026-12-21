import {domains} from './domains.js';
export const defaults={
  mode:'both',community:'on',
  terms:'cybersecurity, cyber security, security intern, security consultant, security analyst, security engineer, network engineer, network operations, network support, networking, SOC analyst, VAPT, application security, information security, penetration tester, NOC engineer',
  location:'India', exclude:'senior, manager, director, principal, staff, lead, architect, engineer III, engineer IV, sr., data center security, physical security',
  boards:'https://job-boards.greenhouse.io/cloudflare\nhttps://job-boards.greenhouse.io/razorpaysoftwareprivatelimited\nhttps://jobs.lever.co/meesho\nhttps://jobs.lever.co/zeta\nhttps://job-boards.greenhouse.io/cloudsek\nhttps://jobs.lever.co/fampay'
};
export const blank={first:'',last:'',email:'',phone:'',city:'',country:'',linkedin:'',github:'',website:'',school:'',degree:'',year:'',summary:'',skills:'',experience:'',projects:'',education:'',extra:''};
export const sampleProfile={...blank,first:'Alex',last:'Rao',email:'alex@example.com',phone:'+91 0000000000',city:'Pune',country:'India',skills:'SQL, Git, Python, Wireshark, TCP/IP, Linux, SIEM, VLANs, DNS, Incident response, Log analysis',experience:'Campus IT Lab | Network Support Intern | Jan–Jun 2026\nInspected TCP/IP traffic with Wireshark to investigate intermittent packet loss and DNS issues.\nWrote Python scripts to group Linux sign-in logs by source IP and flag repeated failures.\nDocumented the lab network and configured VLANs in a simulated office environment.',projects:'Alert investigation lab | Python and SQL\nLoaded sample authentication events into a SIEM and investigated suspicious login patterns.\nCreated an incident response checklist with severity levels and escalation steps.',education:'Example Institute of Technology | 2023–2027\nB.Tech in Electronics and Communication Engineering'};
export const sampleJob={id:'demo',title:'Junior Security Analyst',company:'Example Systems',location:'Pune, India',url:'',status:'Saved',description:'Triage SIEM alerts and investigate unusual login activity using Python and Linux logs. Support incident response and log analysis. Familiarity with Wireshark, Splunk, TCP/IP and DNS is helpful. Document findings and escalation steps.'};
export const safe=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export const fullName=p=>[p.first,p.last].filter(Boolean).join(' ');
export const csv=s=>[...new Set(String(s||'').split(/[,;\n]/).map(x=>x.trim()).filter(Boolean))];
const fold=s=>String(s??'').normalize('NFKC').toLowerCase().replace(/[‐‑–—]/g,'-').replace(/\s+/g,' ').trim();
const aliases={'cybersecurity':['cyber security'],'penetration testing':['pentesting','pen testing'],'owasp top 10':['owasp','owasp top ten'],'rest apis':['rest api','restful apis','restful api'],'node.js':['nodejs'],'react':['react.js','reactjs'],'javascript':['js'],'machine learning':['ml'],'vapt':['vulnerability assessment and penetration testing'],'vlans':['vlan'],'tcp/ip':['tcp ip'],'siem':['security information and event management'],'network engineer':['network engineering']};
const baseSkills=csv('Python, JavaScript, Java, Go, Ruby, C++, C#, SQL, PHP, React, Node.js, HTML, CSS, Git, Bash, TypeScript, PowerShell, Machine Learning, Pandas, XGBoost, SHAP, MySQL, Docker, Kubernetes, AWS, Azure, Terraform, Linux, Windows, Cisco, CCNA, TCP/IP, VLANs, Routing, Switching, Wireshark, DNS, DHCP, OSPF, BGP, Firewalls, VPN, SIEM, Splunk, SOC, Incident response, Log analysis, Threat hunting, EDR, IDS, IPS, OWASP Top 10, Penetration Testing, VAPT, Burp Suite, Nmap, REST APIs, Active Directory, Microsoft Sentinel, Nessus, Security+, Power BI, Excel, Tableau, MongoDB, PostgreSQL, Django, FastAPI, Spark, Grafana, Figma, AutoCAD, MATLAB, VHDL, FPGA, SystemVerilog, Verilog, RTL, VLSI, ASIC, Embedded Systems, ESP32, IoT');
const skills=[...new Map([...domains.flatMap(d=>d.skills),...baseSkills].map(t=>[fold(t),t])).values()];
function has(text,term){
  const a=fold(term),names=[a,...(aliases[a]||[])];
  const match=Object.keys(aliases).find(k=>aliases[k].includes(a)); if(match)names.push(match);
  return names.some(n=>n&&new RegExp('(?:^|[^a-z0-9+#])'+n.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'(?=$|[^a-z0-9+#])','i').test(text));
}
function words(s){return [...new Set(fold(s).match(/[a-z][a-z0-9.+#/-]{2,}/g)||[])].filter(w=>!stop.has(w))}
const stop=new Set('our the this and you are with for will your that from what have has years job their can one all team work using build skills who strong they able more than experience such also role company candidate looking through including working within about into help good responsibilities must other required based support'.split(' '));
export function blocks(value){
  return String(value||'').trim().split(/\n\s*\n/).filter(Boolean).map(g=>{
    const [heading,...lines]=g.split('\n').map(l=>l.replace(/^\s*[•▪●-]\s*/,'').trim()).filter(Boolean);
    return {heading,lines};
  });
}
export function tailor(profile,job){
  const p={...blank,...profile},focus=fold(job.title+' '+job.description),terms=new Set(words(focus));
  const corpus=fold([p.skills,p.summary,p.experience,p.projects,p.education,p.extra].join(' '));
  const list=csv(p.skills),matched=list.filter(t=>has(focus,t)),rest=list.filter(t=>!matched.includes(t));
  const requested=skills.filter(t=>has(focus,t)),found=[...matched];
  for(const t of requested)if(has(corpus,t)&&!found.some(m=>has(fold(m),t)))found.push(t);
  const missing=requested.filter(t=>!has(corpus,t)&&!found.some(m=>has(fold(m),t)));
  const score=s=>words(s).reduce((v,w)=>v+Number(terms.has(w)),0)+found.filter(t=>has(fold(s),t)).length*4;
  function rank(text,maxBullets,limit){
    return blocks(text).map(b=>({...b,lines:b.lines.sort((a,c)=>score(c)-score(a)).slice(0,maxBullets)}))
    .sort((a,b)=>score([b.heading,...b.lines].join(' '))-score([a.heading,...a.lines].join(' '))).slice(0,limit);
  }
  const exp=rank(p.experience,4,5),projects=rank(p.projects,3,3);
  const rankedSkills=[...matched,...rest].slice(0,matched.length?Math.min(24,Math.max(15,matched.length)):24);
  if(projects.length===3&&score([projects[0].heading,...projects[0].lines].join(' '))>=5&&score([projects[2].heading,...projects[2].lines].join(' '))<2)projects.pop();
  return {name:fullName(p),contact:[[p.city,p.country].filter(Boolean).join(', '),p.phone,p.email].filter(Boolean).join('   |   '),
    links:[p.linkedin,p.github,p.website].filter(Boolean).map(l=>l.replace(/^https?:\/\/(www\.)?/i,'')).join('   |   '),
    target:job.title,summary:p.summary,skills:rankedSkills,experience:exp,projects,
    education:p.education||[p.school,p.degree,p.year].filter(Boolean).join(' | '),
    extra:p.extra.split('\n').filter(Boolean).sort((a,b)=>score(b)-score(a)).slice(0,4),found,missing};
}
export function matches(job,filter){
  const t=fold(job.title),loc=fold(job.location);
  const any=(value,text)=>csv(value).some(n=>n.length<=3?has(text,n):text.includes(fold(n)));
  const india=/\b(india|bengaluru|bangalore|mumbai|hyderabad|delhi|noida|gurugram|gurgaon|pune|chennai|kolkata|ahmedabad|kochi|trivandrum|jaipur|coimbatore|chandigarh|kerala|karnataka|telangana|maharashtra|bhubaneswar|ranchi|indore|vadodara|goa|tamil nadu|mysore|mysuru|thiruvananthapuram|visakhapatnam|mohali|mangalore|lucknow|gujarat|odisha|west bengal|nagpur|patna|punjab|uttar pradesh|rajasthan|madhya pradesh|andhra pradesh|jamshedpur|jharkhand|sikkim|orissa|bokaro|surat|ernakulam|gandhinagar|assam|bihar|haryana|uttarakhand|himachal pradesh|chhattisgarh|arunachal pradesh|manipur|meghalaya|mizoram|nagaland|tripura|puducherry|ladakh|jammu|kashmir|daman|diu|andaman|nicobar|lakshadweep|guwahati|bhopal|nashik|faridabad|ludhiana|vijayawada|rajkot|kanpur|raipur|dehradun|vadodra|bhilai|hosur|cuttack|kozhikode|madurai|jodhpur|agartala|siliguri|jalandhar|trichy|thrissur|udaipur|tirupati|bhubaneshwar|tiruchirappalli|ghaziabad|kochi|panaji|mohali|visakhapatnam|vellore|patiala|jamshedpur|dhanbad|durgapur|rourkela|navi mumbai|guwahati)\b/i;
  return (!csv(filter.terms).length||any(filter.terms,t))&&!csv(filter.exclude).some(k=>has(t,k))&&
    (!csv(filter.location).length||csv(filter.location).some(k=>fold(k)==='india'?india.test(loc):loc.includes(fold(k))));
}
export function secureURL(s){
  try {const u=new URL(s);if(u.protocol==='https:'&&!u.username&&!u.password)return u.href}catch{}return '';
}
export function portal(url){
  if(!secureURL(url))return 'Manual';
  const u=new URL(url),h=u.hostname;
  if(/(^|\.)himalayas\.app$/.test(h))return 'Himalayas';
  if(/(^|\.)indeed\.com$/.test(h))return 'Indeed';
  if(/(^|\.)linkedin\.com$/.test(h))return 'LinkedIn';
  if(/(^|\.)naukri\.com$/.test(h))return 'Naukri';
  if(/(^|\.)(myworkdayjobs|myworkdaysite|workday)\.com$/.test(h))return 'Workday';
  if(/^(boards|job-boards)\.greenhouse\.io$/.test(h)&&/^\/[\w.-]+\/jobs\/\d+\/?$/.test(u.pathname))return 'Greenhouse';
  if(/^jobs(\.eu)?\.lever\.co$/.test(h)&&/^\/[\w.-]+\/[\w-]+(\/apply)?\/?$/.test(u.pathname))return 'Lever';
  if(h==='jobs.smartrecruiters.com')return 'SmartRecruiters';
  if(h==='jobs.ashbyhq.com'&&/^\/[\w.-]+\/[\w-]+(\/application)?\/?$/.test(u.pathname))return 'Ashby';
  return 'Company site';
}
export const direct=url=>['Lever','Greenhouse','Ashby'].includes(portal(url));
export const manual=url=>['Manual','LinkedIn','Naukri','Indeed','Himalayas'].includes(portal(url));
export function destination(s){
  if(!secureURL(s))return '';
  const url=new URL(s);const type=portal(s);
  if(type==='Lever'||type==='Ashby'){
    const suffix=type==='Lever'?'/apply':'/application';
    url.pathname=url.pathname.replace(/\/$/,''); if(!url.pathname.endsWith(suffix))url.pathname+=suffix;
  }
  return url.href;
}
export function identity(job){
  if(!secureURL(job.url))return fold(job.company+'|'+job.title+'|'+job.location);
  const u=new URL(destination(job.url));
  const smart=u.hostname==='jobs.smartrecruiters.com'&&u.pathname.match(/^\/([\w-]+)\/(\d+)(?:-|\/|$)/);
  if(smart)return 'SmartRecruiters:'+smart[1].toLowerCase()+'/'+smart[2];
  if(direct(job.url))return portal(job.url)+':'+u.pathname.replace(/\/$/,'');
  if(u.searchParams.has('gh_jid'))return 'gh:'+u.searchParams.get('gh_jid');
  for(const k of [...u.searchParams.keys()])if(/^(utm_|ref$|source$|tracking|trk$|gh_src)/i.test(k))u.searchParams.delete(k);
  u.searchParams.sort();return u.href.replace(/\/$/,'');
}
export function cleanProfile(input){
  return Object.fromEntries(Object.keys(blank).map(k=>[k,typeof input?.[k]==='string'?input[k].trim().slice(0,15000):'']));
}
export function parseResume(raw){
  const lines=raw.replace(/\u00ad/g,'').replace(/[•\u0088▪●]/g,'\n• ').split(/\r?\n/).map(t=>t.trim()).filter(Boolean);
  const p={...blank},name=(lines[0]||'').split(/\s+/);
  if(name.length<=5&&!/[@\d]/.test(lines[0]||'')){p.first=name.shift()||'';p.last=name.join(' ')}
  p.email=raw.match(/[\w.+-]+@[\w.-]+\.[a-z]{2,}/i)?.[0]||'';
  p.phone=raw.match(/(?:\+?\d[\d ().-]{7,}\d)/)?.[0]||'';
  for(const k of ['linkedin','github'])p[k]=raw.match(new RegExp('https?://(?:www\\.)?'+k+'\\.com/[^\\s|]+','i'))?.[0]||'';
  let key='',prevBullet=false;
  for(const line of lines){
    const h=fold(line).replace(/:$/,'');
    if(/^(technical |core |key |professional )?(skills|competencies|technologies|expertise)$/.test(h))key='skills';
    else if(/^(work |professional |internship |relevant |employment )?(experience|history|internships)$/.test(h))key='experience';
    else if(/^(personal |academic |selected |technical )?projects$/.test(h))key='projects';
    else if(/^(education|academics|academic qualifications)$/.test(h))key='education';
    else if(/^(professional )?(summary|profile|objective)$/.test(h))key='summary';
    else if(/^(leadership|achievements|certifications|awards|activities|languages|interests)/.test(h)&&h.length<40)key='extra';
    else if(key){
      const bullet=/^[•*-]\s*/.test(line);
      if(key==='skills')p[key]+=(p[key]?', ':'')+line.replace(/^[^:]{1,28}:\s*/,'');
      else if(['experience','projects'].includes(key)){
        const continuation=prevBullet&&!bullet&&!/[.!?]$/.test(p[key])&&!/\b20\d\d\b/.test(line);
        p[key]+=(p[key]?(bullet?'\n':continuation?' ':prevBullet?'\n\n':'\n'):'')+line.replace(/^[•*-]\s*/,'');
        prevBullet=bullet||continuation;
      }else p[key]+=(p[key]?(key==='summary'?' ':'\n'):'')+line;
      continue;
    }else continue;
    prevBullet=false;
  }
  if(![p.skills,p.experience,p.education,p.projects,p.extra].some(Boolean))p.extra=lines.slice(1).join('\n');
  return cleanProfile(p);
}

export function cleanHistory(records){
  if(!Array.isArray(records))return [];
  return records.filter(r=>r&&r.title&&r.company).slice(0,3000).map(r=>({
    title:String(r.title).slice(0,150),company:String(r.company).slice(0,120),
    posting:/^[a-zA-Z0-9_-]{5,100}$/.test(r.posting||'')?r.posting:'',
    status:r.status==='Applied'?'Applied':'Check receipt'
  }));
}
export function priorMatch(j,history){
  const key=s=>fold(s).replace(/[^a-z0-9]+/g,'');
  const url=secureURL(j.url)?new URL(j.url):null;
  const ids=url?[...url.pathname.split('/'),...url.searchParams.values()].map(fold):[];
  return history.find(r=>r.posting&&ids.includes(fold(r.posting))||
    key(r.company)===key(j.company)&&key(r.title)===key(j.title));
}
