// Runs in Chrome's isolated world, in the top frame of a selected tab only.
// All helpers are local because chrome.scripting serializes this function.
export async function handleForm(task,fixture=null){
  const doc=fixture||document,win=doc.defaultView;
  const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms));
  const norm=s=>String(s||'').replace(/([a-z])([A-Z])/g,'$1 $2').toLowerCase().replace(/[\s_.*:/()[\]?-]+/g,' ').trim();
  const compact=s=>String(s||'').trim().replace(/\s+/g,' ');
  const visible=e=>!!e?.getClientRects().length&&!e.closest('[hidden],[inert],[aria-hidden="true"]')&&win.getComputedStyle(e).visibility!=='hidden'&&win.getComputedStyle(e).display!=='none';
  const text=e=>compact(e?.innerText||e?.textContent);
  const all=(sel,root=doc)=>Array.from(root.querySelectorAll(sel));
  const fail=(reason,more={})=>({ready:false,issues:[reason],questions:[],...more});
  function samePage(){
    if(fixture)return doc.URL==='about:srcdoc'&&task.demo===true;
    const here=new URL(doc.URL),expected=new URL(task.url);
    if(here.protocol!=='https:'||here.origin!==expected.origin||/(^|\.)himalayas\.app$/.test(here.hostname)||/(^|\.)(linkedin|naukri|indeed)\.com$/.test(here.hostname))return false;
    if(task.hosted)return here.pathname.replace(/\/$/,'')===expected.pathname.replace(/\/$/,'')&&here.searchParams.get('gh_jid')===expected.searchParams.get('gh_jid');
    return here.href===expected.href;
  }
  if(!samePage())return fail('The page address changed. Check the employer and application link.');
  if(all('input[type="password"],input[autocomplete="one-time-code"]').some(visible))return fail('Sign in or finish verification in the portal first.');
  const labelText=node=>{
    if(!node)return '';
    const copy=node.cloneNode(true);
    copy.querySelectorAll('input,select,textarea,script,style,button').forEach(e=>e.remove());
    return compact(copy.textContent);
  };
  const labelOf=e=>{
    const group=e.closest('fieldset,[role="radiogroup"],.application-question,.application-field,[data-automation-id^="formField"]');
    const label=Array.from(e.labels||[]).map(labelText).filter(Boolean).join(' ')||
      (e.getAttribute('aria-labelledby')||'').split(/\s+/).map(id=>text(doc.getElementById(id))).filter(Boolean).join(' ')||
      e.getAttribute('aria-label')||labelText(group?.querySelector('legend,.application-label,label'))||e.placeholder||e.name||e.dataset.automationId||e.id;
    if(e.type==='radio')return text(group?.querySelector('legend,.application-label,[role="heading"]'))||e.name||label;
    return compact(label).slice(0,280);
  };
  const files=e=>e.type==='file'&&/(\b(resume|cv|curriculum vitae)\b|uploadresume|attachresume)/.test(norm([e.name,e.id,labelOf(e),e.dataset.automationId].join(' ')).replace(/é/g,'e'))&&!/cover|letter|additional|photo|portfolio/.test(norm([e.name,e.id,labelOf(e)].join(' ')));
  const keyOf=e=>{
    if(e.type==='file')return files(e)?'pdf':'';
    const k=norm(labelOf(e)).replace(/^(please enter |your )/,'').replace(/ (required|optional)$/,'');
    const rules={
      first:/^(first name|given name|first|legal first name|legal name section first name|given name western script|first name western script)$/,
      last:/^(last name|family name|last|surname|legal last name|legal name section last name|family name western script|last name western script)$/,
      name:/^(full name|name|legal name|candidate name|full legal name|name as per resume)$/,
      email:/^(email|email address|e mail|e mail address|personal email|primary email|contact email|confirm email|confirm email address)$/,
      phone:/^(phone|phone number|telephone|contact number|mobile|mobile number|mobile phone|mobile phone number|cell phone|cell phone number|phone mobile)$/,
      city:/^(city|location|current city|current location|location city|city of residence|city or town|town city)$/,
      country:/^(country|country of residence|current country|country region|country of residence region)$/,
      linkedin:/^(linkedin|linked in)( profile)?( url| link)?$/,github:/^(github|git hub)( profile)?( url| link)?$/,
      website:/^(website|portfolio|personal website|portfolio url|personal site)$/,
      school:/^(university|college|university name|college name|school|school name|school or university|institution name)$/,
      degree:/^(degree|degree name|qualification)$/,year:/^(graduation year|year of graduation|expected graduation year|year of passing)$/
    };
    for(const [key,re] of Object.entries(rules))if(re.test(k))return key;
    if(!k||/^(input|applicant|candidate) \d+$/.test(k))return ({'given-name':'first','family-name':'last','email':'email','tel':'phone','name':'name'})[e.autocomplete]||'';
    return '';
  };
  const sensitive=s=>/\b(consent|agree|certify|attest|privacy|declaration|signature|password|passport|credit|debit|bank|social security|otp|one time|verification code|captcha|ssn|aadhar|aadhaar|pan number|gender|disability|disabled|veteran|ethnicity|race|religion|sexual|birth|nationality|criminal|terms|policy|acknowledge|accept|waiver|voluntary|affirm|self identification)\b/.test(norm(s));
  const controls=root=>all('input,textarea,select',root).filter(e=>!e.disabled&&!['submit','reset','button','hidden','image','search'].includes(e.type)&&(visible(e)||(e.type==='file'&&files(e))));
  let form=all('form').map(f=>{
    const keys=controls(f).map(keyOf);
    return {f,score:(keys.includes('pdf')?6:0)+(keys.includes('email')?3:0)+(keys.includes('first')||keys.includes('name')?3:0)};
  }).sort((a,b)=>b.score-a.score)[0];
  const selected=form?.score>=3?form.f:doc.querySelector('[data-automation-id="applyFlowPage"],.application-form,main')||doc.body;
  const root=selected;
  if(!root)return fail('Open the application form first.');
  const p=task.profile||{},answers=task.answers||[];
  const fields=controls(root),keys=fields.map(keyOf);
  if(!keys.includes('pdf')&&!(keys.includes('email')&&(keys.includes('first')||keys.includes('name')))&&!(task.workday&&keys.some(Boolean)))return fail('Open the application form, then click the extension icon on that page.');
  if(root.tagName==='FORM'&&!fixture&&new URL(root.action||doc.URL,doc.URL).origin!==new URL(doc.URL).origin)return fail('The form posts to another site. Review and apply manually.');
  if(fields.some(e=>keyOf(e)==='email'&&e.value&&compact(e.value).toLowerCase()!==compact(p.email).toLowerCase()))return fail('The existing email belongs to a different profile. Review it in the portal.');
  const result={filled:0,attached:false,issues:[],questions:[],ready:false};
  const issue=s=>{if(!result.issues.includes(s))result.issues.push(s)};
  const groupOf=e=>e.closest('fieldset,.application-question,.application-field,[data-automation-id^="formField"],[role="radiogroup"]');
  const required=e=>!!(e.required||e.getAttribute('aria-required')==='true'||/\*|\brequired\b/i.test(labelOf(e))||groupOf(e)?.querySelector('.required,.asterisk,[aria-required="true"]'));
  function ask(e){
    const label=labelOf(e).replace(/\*/g,'').trim();
    if(e.type!=='radio'&&fields.filter(t=>labelOf(t)===labelOf(e)).length!==1)return;
    if(!label||label.length>=270||sensitive(label)||e.type==='checkbox'||e.type==='file'||e.getAttribute('role')==='combobox')return;
    if(result.questions.some(q=>q.label===label))return;
    const options=e.type==='radio'?controls(root).filter(t=>t.type==='radio'&&t.name===e.name).map(t=>text(t.labels?.[0])||t.value):e.tagName==='SELECT'?[...e.options].filter(o=>!o.disabled&&o.value).map(o=>o.text):[];
    result.questions.push({label,options:options.length<=60?options:[]});
  }
  const getValue=e=>{
    const label=labelOf(e),key=keyOf(e);
    if(sensitive(label)||e.type==='checkbox'||e.type==='file'||e.getAttribute('role')==='combobox')return '';
    if(e.type!=='radio'&&fields.filter(t=>labelOf(t)===label).length!==1)return '';
    if(key&&p[key]){
      if(['school','degree','year','city','phone'].includes(key)&&keys.filter(k=>k===key).length>1)return '';
      return p[key]
    }
    const opts=e.type==='radio'?controls(root).filter(t=>t.type==='radio'&&t.name===e.name).map(t=>text(t.labels?.[0])||t.value):e.tagName==='SELECT'?[...e.options].filter(o=>!o.disabled&&o.value).map(o=>o.text):[];
    return answers.find(a=>(!a.options||JSON.stringify(opts)===JSON.stringify(a.options))&&compact(a.label).replace(/\*/g,'').trim().toLowerCase()===compact(label).replace(/\*/g,'').trim().toLowerCase())?.answer||'';
  };
  if(task.phase==='inspect'){
    result.preview=[];
    for(const e of fields){
      const label=labelOf(e),value=getValue(e);
      if(required(e)&&!value&&!files(e)&&(!e.value||e.type==='radio'))ask(e);
      result.preview.push({label:label||e.type,value:files(e)?task.filename:sensitive(label)?'Manual':e.value&&e.type!=='radio'?'Already entered · check on portal':value||(required(e)?'Required · manual':'Leave blank')})
    }
    return result;
  }
  function setField(e,value){
    const proto=e.tagName==='SELECT'?win.HTMLSelectElement.prototype:e.tagName==='TEXTAREA'?win.HTMLTextAreaElement.prototype:win.HTMLInputElement.prototype;
    const setter=Object.getOwnPropertyDescriptor(proto,'value')?.set;
    if(!setter)return;
    setter.call(e,value);
    e.dispatchEvent(new win.Event('input',{bubbles:true}));
    e.dispatchEvent(new win.Event('change',{bubbles:true}));
    e.dispatchEvent(new win.FocusEvent('blur',{bubbles:true}));
  }
  if(task.phase==='fill'){
    const input=fields.find(files);
    if(input&&!input.files?.length&&task.pdf){
      try{
        if(input.accept&&!/pdf|\*\/\*/i.test(input.accept))throw Error('PDF not accepted');
        const bytes=Uint8Array.from(atob(task.pdf),c=>c.charCodeAt(0));
        const dt=new win.DataTransfer();
        dt.items.add(new win.File([bytes],task.filename,{type:'application/pdf'}));
        input.files=dt.files;
        input.dispatchEvent(new win.Event('input',{bubbles:true}));input.dispatchEvent(new win.Event('change',{bubbles:true}));
        await wait(fixture?5:850);
      }catch{issue('Attach the PDF manually.')}
    }
    for(const e of controls(root)){
      if(!samePage()||!root.isConnected)return fail('The form changed while filling. Review it in the portal.');
      const v=getValue(e);
      if(!v||e.readOnly||!visible(e)||!['text','tel','email','url','number','date','textarea','select-one','radio'].includes(e.type))continue;
      if(e.type==='radio'){
        if(!e.name||controls(root).some(r=>r.type==='radio'&&r.name===e.name&&r.checked))continue;
        if(compact(text(e.labels?.[0])||e.value).toLowerCase()===compact(v).toLowerCase()){e.click();result.filled++}
      }else if(e.tagName==='SELECT'){
        const opt=[...e.options].find(o=>!o.disabled&&o.value&&norm(o.text)===norm(v));
        if(opt&&!e.value){setField(e,opt.value);result.filled++}
      }else if(!e.value.trim()&&(!e.maxLength||e.maxLength<0||v.length<=e.maxLength)){
        setField(e,v);result.filled++;
      }
    }
    await wait(fixture?5:450);
  }
  if(!samePage()||!root.isConnected)return fail('The page changed. Check the new step before continuing.');
  const now=controls(root),checked=new Set();
  for(const e of now){
    const k=keyOf(e),label=labelOf(e).replace(/\*/g,'').trim()||'Unnamed field';
    if(e.type==='file'){
      if(k==='pdf'&&task.pdf&&e.files?.length===1&&e.files[0].name===task.filename&&e.files[0].size===task.size){
        const expected=atob(task.pdf),file=new Uint8Array(await e.files[0].arrayBuffer());
        result.attached=file.length===expected.length&&file.every((byte,i)=>byte===expected.charCodeAt(i));
        if(!result.attached)issue('The uploaded PDF differs from this résumé. Review the attachment.');
      }
      else if(k==='pdf'||(required(e)&&!e.files?.length))issue('Review the file for '+label);
      continue;
    }
    if(e.type==='radio'&&e.name&&now.some(t=>t.type==='radio'&&t.name===e.name&&t.checked))continue;
    const empty=['radio','checkbox'].includes(e.type)?!e.checked:!String(e.value||'').trim();
    if(e.getAttribute('aria-invalid')==='true'||(e.validity&&!e.validity.valid)||required(e)&&empty){
      issue(label);if(empty)ask(e);
    }
    if(k&&k!=='pdf'&&!p[k]&&!empty&&!answers.some(a=>compact(a.label).toLowerCase()===label.toLowerCase()))issue('Review prefilled '+label+' on the portal.');
    if(k&&['first','last','name','email','phone'].includes(k)&&!empty){
      const identical=k==='phone'?e.value.replace(/\D/g,'')===(p[k]||'').replace(/\D/g,''):compact(e.value).toLowerCase()===compact(p[k]).toLowerCase();
      if(identical)checked.add(k);else issue('Check the existing '+label+' value.');
    }
  }
  if(!result.attached&&!task.workday)issue('Confirm the tailored résumé attachment.');
  if(!task.workday&&(!checked.has('email')||!(checked.has('name')||checked.has('first')&&checked.has('last'))))issue('Confirm your full name and email on this form.');
  if(all('iframe[src*="captcha" i],iframe[src*="challenges.cloudflare"],.g-recaptcha,.h-captcha,.cf-turnstile,[data-sitekey],[id*="captcha" i]').some(visible)||/verify (that )?you are human|complete the security check|enter (the )?verification code/i.test(doc.body.innerText))issue('Finish verification on the portal.');
  if(all('[aria-invalid="true"],[role="alert"],.field-error,.error-message,[data-testid="error-message"]',root).some(e=>visible(e)&&(e.getAttribute('aria-invalid')==='true'||text(e))))issue('Review the portal validation messages.');
  if(all('[aria-required="true"]:not(input,select,textarea),[role="combobox"][aria-required="true"],[contenteditable="true"]',root).some(visible))issue('Review the custom fields on the portal.');
  if(root.tagName==='FORM'&&!root.checkValidity())issue('The form still has invalid fields.');
  const buttons=all('button,input[type="submit"],[role="button"]',root).filter(visible);
  const submits=buttons.filter(b=>/^(submit application|submit my application|send application|apply for this job|apply now|submit)$/i.test(text(b)||b.value||''));
  if(submits.length!==1||submits[0]?.disabled||submits[0]?.getAttribute('aria-disabled')==='true')issue('Use the portal’s final submission button.');
  if(buttons.some(b=>/^(next|continue|save and continue|review|review application)$/i.test(text(b)||b.value||'')))issue('Complete the remaining steps in the portal.');
  if(/by (clicking|selecting|submitting|applying|pressing)[^.!?]{0,200}\b(agree|accept|consent|certify|acknowledge|attest|authorize)\b/i.test(root.innerText||''))issue('Review the terms and submit directly on the portal.');
  if(!fixture&&!task.hosted&&root.tagName==='FORM'&&String(root.method).toLowerCase()!=='post')issue('Review this custom submission method yourself.');
  if(fields.some(e=>e.type!=='radio'&&e.type!=='checkbox'&&labelOf(e)&&fields.some(t=>t!==e&&labelOf(t)===labelOf(e))))issue('Review repeated fields directly in the portal.');
  if(task.workday||root.tagName!=='FORM')issue('Finish this step in the portal.');
  const submit=submits[0];
  if(submit?.hasAttribute('formaction')&&!fixture&&new URL(submit.formAction,doc.URL).origin!==new URL(doc.URL).origin)issue('Review the submission destination.');
  if(submit&&submit.form&&submit.form!==root)issue('Review the linked form.');
  result.ready=!result.issues.length;
  if(task.phase==='submit'&&result.ready&&task.authorized===true&&samePage()){
    submit.click();result.clicked=true;
  }
  return result;
}
export function receipt(){
  const headline=[...document.querySelectorAll('h1,h2,h3,[role="status"],.thank-you,.application-confirmation,[data-testid*="success"]')].map(e=>e.innerText).join('\n');
  const msg=/thank(s| you) for (your application|applying)|application (has been |was )?(successfully )?(received|submitted)|we( have|['’]ve) received your application/i;
  return msg.test(headline)||(!document.querySelector('input[type="file"]')&&msg.test(document.body.innerText.slice(0,1800)));
}
