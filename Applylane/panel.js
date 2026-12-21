const root=document.getElementById('info');
function line(tag,text){const x=document.createElement(tag);x.textContent=text;root.append(x);return x}
async function render(){
 const {panelData:v}=await chrome.storage.session.get('panelData');root.replaceChildren();
 if(!v){line('p','Select a job in Career tools → Forms & safety, then open the side panel.');return}
 line('h3',v.title);line('p',v.version+' · '+v.url);if(v.step)line('p','Checkpoint · '+v.step);
 for(const [k,value] of Object.entries(v.fields)){
  const b=line('button','Copy '+k);b.onclick=async()=>{try{await navigator.clipboard.writeText(value);b.textContent='Copied '+k}catch{b.textContent=value}}
 }
 line('h3','Open questions');for(const q of v.questions)line('p',q);
 line('button','Clear panel').onclick=()=>chrome.storage.session.remove('panelData')
}
chrome.storage.onChanged.addListener((v,area)=>{if(area==='session'&&v.panelData)render()});render();
