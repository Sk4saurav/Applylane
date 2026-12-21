// One text layout drives both the screen preview and a searchable A4 PDF.
import {faces} from './font.js';
import {safe} from './core.js';
const W=595,H=842,left=40,right=W-left,ink='#172930',teal='#075942',sub='#34494e';
const tidy=s=>String(s||'').normalize('NFC').replace(/[\u00a0\t]/g,' ').replace(/[\u00ad\u200b\ufeff]/g,'').replace(/[‒‑−]/g,'-').replace(/[▪●]/g,'•').replace(/ﬁ/g,'fi').replace(/ﬂ/g,'fl').replace(/₹/g,'INR ');
function measure(text,b,size){
  let w=0;
  for(const ch of text)w+=(faces[b].glyph[ch]?.[1]||540)*size/1000;
  return w;
}
function wrap(str,width,b,size){
  const lines=[];
  for(const part of tidy(str).split('\n')){
    let current='';
    for(let word of part.trim().split(/\s+/)){
      if(current&&measure(current+' '+word,b,size)>width){lines.push(current);current=''}
      while(measure(word,b,size)>width){
        let i=1;
        while(i<word.length&&measure(word.slice(0,i+1),b,size)<=width)i++;
        lines.push(word.slice(0,i));word=word.slice(i);
      }
      current+=(current?' ':'')+word;
    }
    if(current)lines.push(current);
  }
  return lines;
}
function compose(r,scale){
  const pages=[[]],unsupported=new Set();let y=39,page=pages[0];
  function keep(space){if(y+space>H-36){page=[];pages.push(page);y=39}}
  function rule(color=teal,h=1){page.push({x:left,y,h,color})}
  function write(text,size=10.6,b=0,color=ink,indent=0,bullet=false){
    if(!text)return;
    const fs=size*scale,lh=fs*1.34,lines=wrap(text,right-left-indent,b,fs);
    if(lines.length<7)keep(lh*lines.length);
    for(const [i,s] of lines.entries()){
      keep(lh);
      for(const c of s)if(!faces[b].glyph[c])unsupported.add(c);
      if(bullet&&i===0)page.push({x:left+1,y:y+fs,s:'•',fs,b:0,color:teal});
      page.push({x:left+indent,y:y+fs,s,fs,b,color});
      y+=lh;
    }
  }
  function title(s){
    keep(74*scale);y+=9*scale;write(s.toUpperCase(),10.7,1,teal);y+=2;rule('#b6c9c3',.75);y+=4*scale;
  }
  write(r.name,24,1);write('Application for '+r.target,12.3,1,teal);y+=3;
  write(r.contact,10,0,sub);write(r.links,9.7,0,sub);
  if(r.summary){title('Profile');write(r.summary)}
  if(r.format==='Academic'&&r.education){title('Education');write(r.education)}
  if(r.skills.length){title('Skills');write(r.skills.join(', '))}
  for(const [key,label] of [['experience','Experience'],['projects','Selected projects']]){
    if(!r[key].length)continue;
    title(label);
    for(const [i,block] of r[key].entries()){
      if(i)y+=5*scale;
      keep(block.lines.length?52*scale:20);
      write(block.heading,11.2,1);y+=1;
      for(const line of block.lines){write(line,10.45,0,ink,12,true);y+=1.8*scale}
    }
  }
  if(r.format!=='Academic'&&r.education){title('Education');write(r.education)}
  if(r.extra.length){title('Additional highlights');for(const l of r.extra)write(l,10.4,0,ink,12,true)}
  return {pages,unsupported:[...unsupported]};
}
export function layout(r){
  const first=compose(r,1);
  if(first.pages.length>1)for(const n of [.965,.93,.9]){
    const fit=compose(r,n);if(fit.pages.length===1)return fit;
  }
  return first;
}
export function preview(doc){
  return doc.pages.map((page,i)=>`<svg class="paper" viewBox="0 0 ${W} ${H}" role="img" aria-label="Résumé page ${i+1}">${page.map(l=>l.s?`<text x="${l.x}" y="${l.y}" font-size="${l.fs}" font-weight="${l.b?700:400}" fill="${l.color}">${safe(l.s)}</text>`:`<rect x="${l.x}" y="${l.y}" width="${right-left}" height="${l.h}" fill="${l.color}"/>`).join('')}</svg>`).join('');
}
const enc=s=>new TextEncoder().encode(s),hex=n=>n.toString(16).padStart(4,'0'),dec=n=>Number(n.toFixed(3));
function color(c){return c.slice(1).match(/../g).map(h=>dec(parseInt(h,16)/255)).join(' ')+' rg'}
export async function makePDF(doc,loadFont=async name=>new Uint8Array(await (await fetch(new URL('./vendor/'+name+'.ttf',import.meta.url))).arrayBuffer())){
  if(doc.unsupported.length)throw Error('Please replace unsupported characters in your profile or job title before export: '+doc.unsupported.join(' '));
  const objects=[null,null,null],add=data=>objects.push(data)-1;
  function stream(bytes,attr=''){return add([enc('<< /Length '+bytes.length+' '+attr+' >>\nstream\n'),bytes,enc('\nendstream')])}
  const ids=[];
  for(const [i,f] of faces.entries()){
    const used=new Map();
    for(const l of doc.pages.flat())if(l.s&&l.b===i)for(const ch of l.s)used.set(f.glyph[ch][0],ch);
    const bytes=await loadFont(f.font);
    const file=stream(bytes,'/Length1 '+bytes.length);
    const fd=add(`<< /Type /FontDescriptor /FontName /${f.name} /Flags 32 /FontBBox [${f.bbox.join(' ')}] /Ascent ${f.a} /Descent ${f.d} /CapHeight ${f.cap} /StemV 90 /ItalicAngle 0 /FontFile2 ${file} 0 R >>`);
    const entries=[...used].sort((a,b)=>a[0]-b[0]);
    const widths=entries.map(([gid,c])=>gid+' ['+f.glyph[c][1]+']').join(' ');
    const cid=add(`<< /Type /Font /Subtype /CIDFontType2 /BaseFont /${f.name} /CIDSystemInfo << /Registry (Adobe) /Ordering (Identity) /Supplement 0 >> /FontDescriptor ${fd} 0 R /CIDToGIDMap /Identity /W [${widths}] >>`);
    let map='/CIDInit /ProcSet findresource begin\n12 dict begin\nbegincmap\n/CIDSystemInfo << /Registry (Adobe) /Ordering (UCS) /Supplement 0 >> def\n/CMapName /Adobe-Identity-UCS def\n/CMapType 2 def\n1 begincodespacerange\n<0000> <FFFF>\nendcodespacerange\n';
    for(let j=0;j<entries.length;j+=80){
      const group=entries.slice(j,j+80);
      map+=group.length+' beginbfchar\n'+group.map(([gid,c])=>'<'+hex(gid)+'> <'+hex(c.codePointAt(0))+'>').join('\n')+'\nendbfchar\n';
    }
    const cmap=stream(enc(map+'endcmap\nCMapName currentdict /CMap defineresource pop\nend\nend\n'));
    ids.push(add(`<< /Type /Font /Subtype /Type0 /BaseFont /${f.name} /Encoding /Identity-H /DescendantFonts [${cid} 0 R] /ToUnicode ${cmap} 0 R >>`));
  }
  const pages=[];
  for(const page of doc.pages){
    const data=page.map(l=>{
      if(!l.s)return `${color(l.color)} ${left} ${dec(H-l.y)} ${right-left} ${l.h} re f`;
      const glyphs=[...l.s].map(c=>hex(faces[l.b].glyph[c][0])).join('');
      return `BT ${color(l.color)} /F${l.b} ${dec(l.fs)} Tf ${l.x} ${dec(H-l.y)} Td <${glyphs}> Tj ET`;
    }).join('\n');
    const contents=stream(enc(data));
    pages.push(add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F0 ${ids[0]} 0 R /F1 ${ids[1]} 0 R >> >> /Contents ${contents} 0 R >>`));
  }
  objects[1]='<< /Type /Catalog /Pages 2 0 R >>';
  objects[2]=`<< /Type /Pages /Count ${pages.length} /Kids [${pages.map(p=>p+' 0 R').join(' ')}] >>`;
  const parts=[],offsets=[];let count=0;
  function push(block){const bytes=typeof block==='string'?enc(block):block;parts.push(bytes);count+=bytes.length}
  push('%PDF-1.7\n%âãÏÓ\n');
  for(let n=1;n<objects.length;n++){
    offsets.push(count);push(n+' 0 obj\n');
    if(Array.isArray(objects[n]))objects[n].forEach(push);else push(objects[n]);push('\nendobj\n');
  }
  const start=count;
  push('xref\n0 '+objects.length+'\n0000000000 65535 f \n');
  offsets.forEach(o=>push(String(o).padStart(10,'0')+' 00000 n \n'));
  push(`trailer\n<< /Size ${objects.length} /Root 1 0 R >>\nstartxref\n${start}\n%%EOF\n`);
  const out=new Uint8Array(count);let pos=0;for(const p of parts){out.set(p,pos);pos+=p.length}
  return out;
}
export async function pdfText(file,links=[]){
  const lib=await import('./vendor/pdf.min.mjs');
  lib.GlobalWorkerOptions.workerSrc=new URL('./vendor/pdf.worker.min.mjs',import.meta.url).href;
  const doc=await lib.getDocument({data:await file.arrayBuffer(),isEvalSupported:false,useWasm:false,useSystemFonts:true}).promise;
  let txt='';
  try{
    for(let i=1;i<=Math.min(12,doc.numPages);i++){
      const pg=await doc.getPage(i),{items}=await pg.getTextContent();let y=0;
      try{for(const a of await pg.getAnnotations())if(a.url&&/^https?:\/\/(?:[a-z]+\.)?(github|linkedin)\.com\//i.test(a.url))links.push(a.url)}catch{}
      for(const a of items){
        if(!a.str)continue;
        if(Math.abs(y-a.transform[5])>3)txt+='\n';
        txt+=a.str;y=a.transform[5];if(a.hasEOL)txt+='\n';
      }
      txt+='\n';
    }
  }finally{await doc.destroy()}
  if(txt.trim().length<40)throw Error('This PDF has too little selectable text. Enter your details manually or use a text PDF.');
  return txt;
}
