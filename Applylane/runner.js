import {portal,direct,manual,destination,secureURL,identity,tailor,fullName} from './core.js';
import {layout,makePDF} from './pdf.js';
import {handleForm,receipt} from './portal.js';
const sleep=n=>new Promise(resolve=>setTimeout(resolve,n));
export const installed=location.protocol==='chrome-extension:'&&!!globalThis.chrome?.scripting;
export {get,set} from './space.js';
import {resumeFor} from './documents.js';
import {localDay} from './coach.js';
export const locked=j=>['Applied','Check receipt','Interview','Offer','Rejected'].includes(j.status);
export function fileName(p,j){
  return (fullName(p)+'_'+j.title).normalize('NFKD').replace(/[^a-z0-9]+/gi,'_').slice(0,100)+'_Resume.pdf';
}
export function base64(data){
  let a='';for(let i=0;i<data.length;i+=8192)a+=String.fromCharCode(...data.subarray(i,i+8192));return btoa(a);
}
export function taskFor(p,j,bytes){
  const {first,last,email,phone,city,country,linkedin,github,website,school,degree,year}=p;
  return {profile:{first,last,email,phone,city,country,linkedin,github,website,school,degree,year,name:fullName(p)},
    answers:(j.answers||[]).filter(a=>!a.expiry||a.expiry>=localDay()),filename:fileName(p,j),size:bytes.length,url:destination(j.url),hosted:direct(j.url),workday:portal(j.url)==='Workday'};
}
const tabKey=j=>'tab_'+j.id;
export async function bindTab(job,id){if(installed)await chrome.storage.session.set({[tabKey(job)]:id})}
export async function bound(job,any=false){
  if(!installed)return null;
  const key=tabKey(job),id=(await chrome.storage.session.get(key))[key];
  if(!id)return null;
  try{
    const tab=await chrome.tabs.get(id);
    if(any||tab.url===destination(job.url)||direct(job.url)&&identity({url:tab.url})===identity(job)&&(!['Lever','Ashby'].includes(portal(job.url))||new URL(tab.url).pathname.replace(/\/$/,'')===new URL(destination(job.url)).pathname.replace(/\/$/,'')))return tab;
  }catch{}
  return null;
}
export async function viewPortal(j){
  const t=await bound(j,true);
  if(t&&secureURL(t.url)&&new URL(t.url).origin===new URL(j.url).origin){
    await chrome.windows.update(t.windowId,{focused:true});await chrome.tabs.update(t.id,{active:true});
  }else if(secureURL(j.url))window.open(destination(j.url),'_blank','noopener,noreferrer');
}
async function inject(id,func,args=[]){
  const [r]=await chrome.scripting.executeScript({target:{tabId:id},func,args});
  if(!r||r.result==null)throw Error('This page did not allow form access. Review the portal.');
  return r.result;
}
async function readyTab(id){
  for(let i=0;i<50;i++){const tab=await chrome.tabs.get(id);if(tab.status==='complete'){await sleep(700);return}await sleep(400)}
  throw Error('The page is still loading. Check the portal.');
}
export async function runOne({job:j,profile,auto,update,stopped,progress,onPrepared}){
  if(!installed||locked(j)||manual(j.url)||j.lead||j.fromBoard&&!j.linked&&!direct(j.url))throw Error('This application requires manual review.');
  let attempted=false;
  const pause=async (note,questions=[])=>update(j,{status:'Needs input',note,questions});
  try{
    const url=destination(j.url),hosted=direct(j.url);
    if(!secureURL(url))return pause('Add an HTTPS application link.');
    let tab=await bound(j);
    if(!tab){
      if(!hosted)return pause('No connected form. Open the employer tab, follow Apply or “I’m interested” until the fields appear, then click the Applylane toolbar icon. Choose Connect employer form and select this job.');
      tab=await chrome.tabs.create({url,active:false});await bindTab(j,tab.id);
    }
    progress('Preparing PDF');const bytes=await makePDF(layout(resumeFor(profile,j)));
    const task={...taskFor(profile,j,bytes),pdf:base64(bytes)};progress('Opening form');await readyTab(tab.id);
    if(stopped())return pause('Stopped before filling.');
    if(onPrepared)await onPrepared(j,bytes,task.filename,'Prepared for portal');
    if(stopped())return pause('Stopped before filling.');
    progress('Filling application');
    const state=await inject(tab.id,handleForm,[{...task,phase:'fill'}]);
    const count=state.filled||0;
    const note=count+(count===1?' field filled. ':' fields filled. ')+(state.attached?'PDF attached. ':'')+state.issues.join(' · ');
    if(!state.ready||portal(url)==='SmartRecruiters')return pause(note,state.questions);
    if(!auto||stopped())return update(j,{status:'Ready',note:note+'Review and submit in the portal, or run Auto-apply.',questions:[]});
    // Commit a durable guard BEFORE the only irreversible action, including if the page navigates mid-click.
    if(!await bound(j))return pause('Page changed. Review the employer before proceeding.');
    progress('Checking submission');
    await update(j,{status:'Check receipt',note:'Submission may have started. Check the portal before retrying.',questions:[],attemptedAt:Date.now()});
    if(stopped())return update(j,{status:'Ready',note:'Stopped before submitting.',attemptedAt:null});
    attempted=true;
    const answer=await inject(tab.id,handleForm,[{...task,phase:'submit',authorized:true}]);
    if(!answer.clicked){attempted=false;return update(j,{status:'Needs input',note:answer.issues.join(' · ')||'Review the form.',questions:answer.questions,attemptedAt:null})}
    progress('Checking receipt');
    for(let i=0;i<12;i++){
      await sleep(850);
      try{
        const t=await chrome.tabs.get(tab.id);
        if(t.url&&new URL(t.url).origin===new URL(url).origin&&await inject(t.id,receipt))
          return update(j,{status:'Applied',note:'The portal displayed an application confirmation.',questions:[]});
      }catch{}
      if(stopped())break;
    }
    return update(j,{status:'Check receipt',note:'Submit was clicked. Check the confirmation page or email before taking any further action.'});
  }catch(e){
    if(attempted)return update(j,{status:'Check receipt',note:'The page changed during submission. Check for a confirmation. No automatic retry.'});
    if(/cannot access|host permission|no tab with id|unable to access|cannot find tab/i.test(e.message))return pause('Chrome lost access to this tab. Click the Applylane toolbar icon on the application page again and choose Connect employer form.');
    return pause(e.message||'Check the application tab.');
  }
}

export async function inspectOne(j,p){
 if(!installed||locked(j)||manual(j.url)||j.lead||j.closed||j.archived||j.fromBoard&&!j.linked&&!direct(j.url))throw Error('Open a complete supported employer form first.');
 let tab=await bound(j);
 if(!tab){
  if(!direct(j.url))throw Error('Connect the matching employer tab before inspecting.');
  tab=await chrome.tabs.create({url:destination(j.url),active:false});await bindTab(j,tab.id);
 }
 await readyTab(tab.id);
 return inject(tab.id,handleForm,[{...taskFor(p,j,[]),phase:'inspect'}]);
}
