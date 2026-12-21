export const extension=!!globalThis.chrome?.storage?.local&&location.protocol==='chrome-extension:';
const web=typeof localStorage!=='undefined';
export async function readRaw(k){return extension?(await chrome.storage.local.get(k))[k]:web?JSON.parse(localStorage.getItem(k)||'null'):null}
export async function writeRaw(k,v){if(extension)await chrome.storage.local.set({[k]:v});else if(web)localStorage.setItem(k,JSON.stringify(v))}
export const active=(await readRaw('activeSpace'))||'';
export const prefix=active?'space.'+active+'.':'';
export const get=k=>readRaw(prefix+k);
export const set=(k,v)=>writeRaw(prefix+k,v);
export async function checkActive(){if((await readRaw('activeSpace')||'')!==active)throw Error('Workspace changed. Reopen the dashboard before continuing.')}
export const spaces=async()=>await readRaw('spaces')||[{id:'',name:'Main workspace'}];
export const dataKeys=['jobs','filter','sources','lastSearch','history','profile','desk','digest','alarmState','schedules','summary','alerts'];
export async function clearSpace(){
 if(extension){await chrome.storage.local.remove(dataKeys.map(k=>prefix+k));await chrome.storage.session.clear()}
 else for(const k of dataKeys)localStorage.removeItem(prefix+k);
 await vault('clear');
}
export async function changeSpace(id){
 if(extension){await chrome.storage.session.clear();await chrome.alarms.clear('applylaneCheck')}
 await writeRaw('activeSpace',id);
 location.replace(location.pathname);
}
const stores=new Map();
export async function vault(action,id,value,space=active){
 let db=stores.get(space);
 if(!db)db=await new Promise((ok,no)=>{const req=indexedDB.open('ApplylaneFiles'+space,1);req.onupgradeneeded=()=>req.result.createObjectStore('records');req.onsuccess=()=>ok(req.result);req.onerror=()=>no(req.error)});
 return new Promise((ok,no)=>{
   stores.set(space,db);const tx=db.transaction('records',action==='get'||action==='getAllKeys'?'readonly':'readwrite'),s=tx.objectStore('records');
   const r=action==='put'?s.put(value,id):action==='clear'?s.clear():action==='getAllKeys'?s.getAllKeys():s[action](id);
   tx.oncomplete=()=>ok(r.result);tx.onabort=()=>no(tx.error);tx.onerror=()=>no(tx.error)
 });
}
export const encode=b=>{let a='';for(let i=0;i<b.length;i+=8192)a+=String.fromCharCode(...b.subarray(i,i+8192));return btoa(a)};
export const decode=s=>Uint8Array.from(atob(s),x=>x.charCodeAt(0));
const utf=new TextEncoder();
async function key(password,salt){
 if(!password||password.length<12)throw Error('Use at least 12 characters for your backup passphrase.');
 const raw=await crypto.subtle.importKey('raw',utf.encode(password),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',hash:'SHA-256',salt,iterations:600000},raw,{name:'AES-GCM',length:256},false,['encrypt','decrypt']);
}
export async function protect(value,password){
 const iv=crypto.getRandomValues(new Uint8Array(12)),salt=crypto.getRandomValues(new Uint8Array(16)),k=await key(password,salt);
 return JSON.stringify({format:'applylane-2',iv:encode(iv),salt:encode(salt),data:encode(new Uint8Array(await crypto.subtle.encrypt({name:'AES-GCM',iv},k,utf.encode(JSON.stringify(value)))))});
}
export async function unprotect(source,password){
 const box=JSON.parse(source);if(box.format!=='applylane-2')throw Error('Choose a protected Applylane backup.');
 const k=await key(password,decode(box.salt));
 try{return JSON.parse(new TextDecoder().decode(await crypto.subtle.decrypt({name:'AES-GCM',iv:decode(box.iv)},k,decode(box.data))))}
 catch{throw Error('Incorrect passphrase or damaged backup.')}
}
