import {configure,tick} from "./watch.js";
// A toolbar click authorizes temporary access to one HTTPS tab. No page-load script.
const home=chrome.runtime.getURL('index.html');
chrome.runtime.onInstalled.addListener(({reason})=>{
  if(reason==='install')chrome.tabs.create({url:home});
});
chrome.action.onClicked.addListener(async tab=>{
  const source=/^https:\/\//i.test(tab.url||'')?tab.id:null;
  const key='dashboard_'+tab.windowId;
  const open=(await chrome.storage.session.get(key))[key];
  if(open){
    try{
      const reply=await chrome.runtime.sendMessage({type:'source',source,forTab:open});
      if(reply?.ok){await chrome.tabs.update(open,{active:true});return}
    }catch{}
  }
  await chrome.tabs.create({url:home+(source?'?tab='+source:'')});
});
chrome.runtime.onInstalled.addListener(()=>configure());
chrome.runtime.onStartup.addListener(()=>configure());
chrome.storage.onChanged.addListener((changes,area)=>{if(area==='local'&&Object.keys(changes).some(k=>k.endsWith('schedules')||k==='activeSpace'))configure()});
chrome.alarms.onAlarm.addListener(a=>{if(a.name==='applylaneCheck')tick().catch(()=>{})});
chrome.notifications.onClicked.addListener(id=>{if(id==='applylaneDigest')chrome.tabs.create({url:home+'?desk=watch'})});
