
/** @OnlyCurrentDoc */
function onOpen(){
 SpreadsheetApp.getUi().createMenu('Applylane').addItem('Open '+describe().mode,'openPanel').addToUi();
}
function openPanel(){SpreadsheetApp.getUi().showSidebar(HtmlService.createHtmlOutputFromFile('Panel').setTitle('Applylane'))}
function processSelection(data){
 const lock=LockService.getUserLock();lock.waitLock(20000);
 try{return apply_(data,PropertiesService.getUserProperties())}finally{lock.releaseLock()}
}
function batch_(rows){
 if(!Array.isArray(rows)||!rows.length||rows.length>50||rows.some(x=>!/^[a-z0-9-]{1,80}$/i.test(x.id)))throw Error('Review the export. Select 1 to 50 items.');
 return rows;
}


function describe(){return {mode:'Inbox',hint:'Find up to 30 recent recruitment messages with read-only Gmail permission. Saves subjects and snippets for local review. The file may contain sensitive data.',label:'Find recent messages'}}
function apply_(){
 const res=Gmail.Users.Messages.list('me',{q:'newer_than:30d -in:sent -in:drafts {subject:application subject:interview subject:offer subject:shortlisted subject:assessment subject:recruitment}',maxResults:30});
 const messages=(res.messages||[]).map(x=>{
  const m=Gmail.Users.Messages.get('me',x.id,{format:'metadata',metadataHeaders:['Subject'],fields:'snippet,internalDate,payload/headers'});
  const subject=(m.payload?.headers||[]).find(h=>h.name.toLowerCase()==='subject')?.value||'No subject';
  return {subject,snippet:m.snippet||subject,date:new Date(+m.internalDate).toISOString()}
 });
 return {status:messages.length+' messages found. Import the file in Employer replies.',messages}
}
