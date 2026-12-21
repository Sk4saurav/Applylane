import {strToU8,strFromU8,zipSync,unzipSync} from './vendor/fflate.mjs';
import {safe as E,secureURL,blocks,tailor,cleanProfile,fullName,csv} from './core.js';
import {pdfText,makePDF,layout} from './pdf.js';
import {clean} from './discovery.js';
export function docx(r){
 const run=(str,size=21,bold=false)=>`<w:p><w:pPr><w:spacing w:after="85"/></w:pPr><w:r><w:rPr>${bold?'<w:b/><w:color w:val="154936"/>':''}<w:sz w:val="${size}"/></w:rPr><w:t xml:space="preserve">${E(str).replace(/[\x00-\x08\x0B-\x1F]/g,'')}</w:t></w:r></w:p>`;
 const lines=(s,n=21)=>String(s||'').split('\n').filter(Boolean).map(t=>run(t,n)).join('');
 const head=s=>run(s,24,true);
 let body=run(r.name,34,true)+head(r.target)+lines(r.contact)+lines(r.links)+lines(r.summary)+(r.skills.length?head('Skills')+lines(r.skills.join(', ')):'');
 const school=r.education?head('Education')+lines(r.education):'';
 if(r.format==='Academic')body+=school;
 for(const [k,l] of [['experience','Experience'],['projects','Projects']])if(r[k].length)body+=head(l)+r[k].map(b=>run(b.heading,22,true)+b.lines.map(x=>run('• '+x)).join('')).join('');
 if(r.format!=='Academic')body+=school;
 if(r.extra.length)body+=head('Highlights')+lines(r.extra.join('\n'));
 return zipSync({
 '[Content_Types].xml':strToU8('<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>'),
 '_rels/.rels':strToU8('<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>'),
 'word/document.xml':strToU8('<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>'+body+'<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="760" w:bottom="760" w:left="900" w:right="900"/></w:sectPr></w:body></w:document>')
 });
}
export async function readDocument(file,links=[],progress=()=>{}){
 if(file.size>12e6)throw Error('Choose a file under 12 MB.');
 if(/\.docx$/i.test(file.name)){
  const bin=unzipSync(new Uint8Array(await file.arrayBuffer()),{filter:x=>x.name==='word/document.xml'&&x.originalSize<5e6})['word/document.xml'];
  if(!bin)throw Error('No readable Word document found.');
  const xml=new DOMParser().parseFromString(strFromU8(bin),'application/xml');
  return [...xml.getElementsByTagNameNS('*','p')].map(p=>[...p.getElementsByTagNameNS('*','t')].map(a=>a.textContent).join('')).join('\n')
 }
 const pdf=/\.pdf$/i.test(file.name);
 if(pdf)try{return await pdfText(file,links)}catch(e){if(!/selectable text/.test(e.message))throw e}
 if(!pdf&&!/\.(jpeg|jpg|png|webp)$/i.test(file.name))return file.text();
 progress('Reading scanned text locally. Please wait…');
 const ocr=(await import('./vendor/ocr/tesseract.esm.min.js')).default;
 const asset=x=>new URL('./vendor/ocr/'+x,import.meta.url).href;
 const worker=await ocr.createWorker('eng',1,{workerPath:asset('worker.min.js'),workerBlobURL:false,corePath:asset('tesseract-core-lstm.wasm.js'),langPath:asset(''),gzip:false,cacheMethod:'none'});
 let doc,text='';
 try{
  if(pdf){
   const lib=await import('./vendor/pdf.min.mjs');
   doc=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useWasm:false}).promise;
  }
  for(let i=1;i<=Math.min(doc?.numPages||1,6);i++){
   let img=file;
   if(doc){
    const pg=await doc.getPage(i),s=pg.getViewport({scale:1}),vp=pg.getViewport({scale:Math.min(2.1,2500/Math.max(s.height,s.width))});
    img=document.createElement('canvas');img.width=vp.width;img.height=vp.height;
    await pg.render({canvasContext:img.getContext('2d'),viewport:vp}).promise;
   }
   progress('Recognising English text · page '+i);
   text+=(await worker.recognize(img)).data.text+'\n'
  }
 }finally{await doc?.destroy();await worker.terminate()}
 if(text.trim().length<15)throw Error('Too little text was recognised. Please paste the content.');
 return text;
}
export function prepareProfile(base,job){
 let p=job.resume?.profile?cleanProfile(job.resume.profile):{...base};
 const omit=job.omit||[];
 for(const k of ['city','country','phone','linkedin','github','website','school','year','degree','extra'])if(omit.includes(k))p[k]='';
 if(omit.includes('school')||omit.includes('year')||omit.includes('degree'))p.education='';
 return p;
}
export function resumeFor(p,j){
 const r=tailor(p,j),format=j.resume?.format||'Standard';r.format=format;
 if(format==='Compact'){
  r.projects=r.projects.slice(0,2);r.experience=r.experience.slice(0,3);
  for(const b of [...r.projects,...r.experience])b.lines=b.lines.slice(0,2);
  r.skills=r.skills.slice(0,16);
 }else if(format==='Complete'||format==='Academic'){r.experience=blocks(p.experience);r.projects=blocks(p.projects);r.skills=csv(p.skills);r.extra=p.extra.split('\n').filter(Boolean)}
 return r;
}
export function compare(p,r){
 const old=[...blocks(p.experience),...blocks(p.projects)].flatMap(b=>[b.heading,...b.lines]);
 const now=[...r.experience,...r.projects].flatMap(b=>[b.heading,...b.lines]);
 return {old,now,removed:[...old.filter(x=>!now.includes(x)),...csv(p.skills).filter(t=>!r.skills.includes(t))]};
}
export function requirements(p,j){
 const strings=[p.summary,p.skills,p.experience,p.projects,p.education,p.extra].filter(Boolean).join('\n').split('\n').map(x=>x.trim()).filter(Boolean);
 const known=tailor(p,j);
 let group='Review';
 return (j.description||'').split(/\n|[•▪]|(?<=[.!?])\s+/).map(t=>t.trim()).filter(Boolean).map(t=>{
   if(/preferred|nice to have|bonus|desirable|good to have/i.test(t))group='Preferred';
   else if(/requirements?|must have|essential|minimum|mandatory|required/i.test(t))group='Required';
   const terms=[...new Set([...known.found,...known.missing])].filter(s=>(' '+clean(t)+' ').includes(' '+clean(s)+' '));
   const proof=strings.map(line=>({line,hits:terms.filter(s=>(' '+clean(line)+' ').includes(' '+clean(s)+' '))})).sort((a,b)=>b.hits.length-a.hits.length)[0];
   return {text:t.slice(0,600),group,terms,evidence:proof?.hits.length?proof.line:'',state:!terms.length?'Unclear':!proof?.hits.length?'No evidence':proof.hits.length===terms.length?'Terms present':'Partial'};
 }).filter(x=>x.text.length>6&&(x.terms.length||x.group!=='Review'||/experience|degree|years|qualification/i.test(x.text))).slice(0,60)
}
export async function auditPdf(p,j){
 const r=resumeFor(p,j),doc=layout(r),bin=await makePDF(doc),txt=await pdfText(new Blob([bin])),issues=[];
 const has=v=>clean(txt).replaceAll(' ','').includes(clean(v).replaceAll(' ',''));
 for(const v of [fullName(p),p.email,p.phone,...r.skills,...r.projects.map(b=>b.heading),...r.experience.map(b=>b.heading)])if(v&&!has(v))issues.push('Could not recover '+v);
 if(!p.email)issues.push('No email');
 if(!p.phone)issues.push('No phone');
 if(doc.pages.some(pg=>pg.some(x=>x.y>821)))issues.push('Check bottom margin');
 return {txt,issues,pages:doc.pages.length,bin}
}
export function portfolio(p,v){
 const urls=[p.github,p.linkedin,p.website].filter(secureURL);
 return `<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>${E(fullName(p))} · Portfolio</title><style>body{max-width:820px;margin:8vh auto;background:#f4f7f3;color:#18332a;font:17px/1.6 system-ui;padding:22px}h1{font-size:42px;letter-spacing:-1.2px}h2{margin-top:38px}article{margin:20px 0;padding:24px;background:white;border-radius:16px}a{color:#075b47}p{white-space:pre-line;overflow-wrap:anywhere}</style><main><h1>${E(fullName(p))}</h1><p>${E(v.summary)}</p>${v.contact?`<p>${E(p.email)} · ${urls.map(x=>`<a href="${E(secureURL(x))}" rel="noreferrer">${E(hostname(x))}</a>`).join(' · ')}</p>`:''}<h2>Selected work</h2>${blocks(v.projects).map(x=>`<article><b>${E(x.heading)}</b><p>${E(x.lines.join('\n'))}</p></article>`).join('')}<p>${E(v.extra)}</p></main></html>`;
}
const hostname=x=>new URL(x).hostname;

