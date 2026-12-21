import {safe as E} from './core.js';
import {domains,groups,byDomain,includeSpecialties,rolesCount,selectedIds,catalogSearch} from './domains.js';
import {icon as I} from './icons.js';

const $=s=>document.querySelector(s);
const label=id=>byDomain.get(id)?.label||'Other titles';
export function summary(value){
  const ids=selectedIds(value);
  const heading=value==='*'||!value?'All job domains':ids.length<=2?ids.map(label).join(' + '):ids.length+' domains selected';
  const examples=value==='*'||!value?domains.length+' fields and other titles':ids.length<=2?'Choose domains':ids.slice(0,2).map(label).join(' • ')+' + '+(ids.length-2);
  return `<span><strong>${E(heading)}</strong><span class="sub">${E(examples)}</span></span>${I('SlidersHorizontal',18)}`;
}
export function domainControl(value='*'){
  return `<div><div class="between domain-key"><b>Job domains</b><button class="small link" type="button" data-action="pickdomains">Choose domains</button></div>
  <input type="hidden" name="domains" value="${E(value)}"><button class="domain-summary" type="button" data-action="pickdomains">${summary(value)}</button></div>`;
}
export function picker(value,search){
  const picked=new Set(selectedIds(value));
  return `<form id="domainPicker">
    <div class="domain-tools"><input type="search" aria-label="Search domains, roles or skills" autofocus id="domainQuery" placeholder="Try HR, mechanical, teaching or AutoCAD">
    <select aria-label="Sector" id="sector"><option value="">All ${groups.length} sectors</option>${groups.map(g=>`<option>${E(g)}</option>`).join('')}</select></div>
    <div class="between pick-actions"><div class="inline">${[['selectdomains','Select all'],['cleardomains','Clear'],['shown','Only shown']].map(([a,l])=>`<button type="button" class="small" data-action="${a}">${l}</button>`).join('')}</div><button type="button" class="small link" data-action="catalog" title="Download all job titles as CSV">${I('Download',15)}<span id="shownCount"></span></button></div>
    <div id="domainList">
    ${groups.map(g=>`<section data-group="${E(g)}"><div class="between"><h3>${E(g)}</h3><button type="button" class="link small" data-action="pickgroup" data-id="${E(g)}">Add group</button></div>
      <div class="domain-grid">${domains.filter(d=>d.group===g).map(d=>`<div class="domain-cell" data-key="${d.id}">
        <div class="between"><label><input type="checkbox" name="pick" value="${d.id}" ${picked.has(d.id)?'checked':''}>${E(d.label)}</label><button type="button" class="small link" data-action="onlydomain" data-id="${d.id}" aria-label="Only ${E(d.label)}">Only</button></div>
        <details><summary>${d.roles.length} roles · ${E(d.roles[0])}</summary><p class="sub">${d.roles.map(E).join(' · ')}</p></details>
      </div>`).join('')}</div></section>`).join('')}
      <div id="noDomains" hidden><h3>Try a shorter search</h3><p class="sub">All domains also includes titles outside the list. Use Target titles or type a role in Search other portals.</p></div>
    </div>
    <div class="between domain-apply"><div><b id="domainCount" aria-live="polite"></b><p class="sub" id="domainHint"></p></div>
    <button class="primary" id="useDomains">${search?'Find matches':'Use selection'}</button></div>
  </form>`;
}
const boxes=()=>[...document.querySelectorAll('#domainList input[name=pick]')];
export function pickValue(){
  const values=boxes().filter(x=>x.checked).map(x=>x.value);
  return values.length===domains.length?'*':values.join(',');
}
export function updatePicker(action='',id=''){
  const q=$('#domainQuery').value,g=$('#sector').value;
  let shown=0,selected=0;
  for(const box of boxes()){
    const d=byDomain.get(box.value),show=(!g||d.group===g)&&catalogSearch(d,q);
    const cell=box.closest('.domain-cell');cell.hidden=!show;
    if(show)shown++;
    if(action==='selectdomains')box.checked=true;
    if(action==='cleardomains')box.checked=false;
    if(action==='onlydomain')box.checked=d.id===id;
    if(action==='shown')box.checked=show;
    if(action==='pickgroup'&&show&&id===d.group)box.checked=true;
    if(box.checked)selected++;
  }
  for(const el of document.querySelectorAll('#domainList section'))el.hidden=!el.querySelector('.domain-cell:not([hidden])');
  if(!action)$('#domainList').scrollTop=0;
  $('#noDomains').hidden=!!shown;
  $('[data-action="shown"]').textContent=shown===domains.length?'Only shown':'Only shown ('+shown+')';
  $('#shownCount').textContent=shown===domains.length?rolesCount+' roles · CSV':'CSV';
  $('[data-action="shown"]').disabled=!shown;
  $('#domainCount').textContent=selected===domains.length?'All '+selected+' domains':selected+' of '+domains.length+' selected';
  $('#domainHint').textContent=selected===domains.length?'Includes titles outside the catalog.':selected?'A job can match any selected domain.':'Choose at least one domain.';
  $('#useDomains').disabled=!selected;
}
export function resultDomains(items,current){
  const counts=new Map();
  for(const j of items)for(const k of j.match.domains)counts.set(k,(counts.get(k)||0)+1);
  if(current&&!counts.has(current))counts.set(current,0);
  return `<div class="domain-results"><select id="resultDomain" aria-label="Filter by job domain"><option value="">All domains in results</option>${[...counts.keys()].sort((a,b)=>label(a).localeCompare(label(b))).map(k=>`<option value="${E(k)}" ${current===k?'selected':''}>${E(label(k))} (${counts.get(k)})</option>`).join('')}</select></div>`;
}
export function domainTags(ids){
  return ids.filter(k=>k!=='other').slice(0,2).map(id=>`<span class="tag neutral">${E(label(id))}</span>`).join('');
}
export function portalRoles(model,val){
  const ids=includeSpecialties(selectedIds(val));
  const allowed=domains.filter(d=>ids.has(d.id));
  const suggested=[...new Set([...model.roles.filter(d=>ids.has(d.id)).map(d=>d.name),...(!val||val==='*'?['Cybersecurity Analyst','Network Engineer','SOC Analyst','Software Engineer']:allowed.slice(0,6).map(d=>d.name))])];
  return {role:suggested[0]||'',options:`<optgroup label="Suggested roles">${suggested.map(n=>`<option>${E(n)}</option>`).join('')}</optgroup>${allowed.map(d=>`<optgroup label="${E(d.label)}">${d.roles.map(n=>`<option>${E(n)}</option>`).join('')}</optgroup>`).join('')}`};
}
