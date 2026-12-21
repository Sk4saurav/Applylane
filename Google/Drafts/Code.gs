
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


function describe(){return {mode:'Drafts',hint:'Choose your reviewed Applylane drafts JSON. This creates Gmail drafts with attachments and never sends. Check the PDF and recipient in Gmail.',label:'Create these Gmail drafts'}}
function apply_(data,store){
 const rows=batch_(data.messages);
 for(const m of rows){
  if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(m.to)||!m.body||!m.subject||/[\r\n]/.test(m.subject)||!m.pdf.startsWith('JVBER')||!/^[a-z0-9_]+\.pdf$/i.test(m.filename))throw Error('Check recipient, subject or attachment.');
 }
 let n=0;
 for(const m of rows){
  const key='draft-'+m.id;
  if(store.getProperty(key))continue;
  const pdf=Utilities.newBlob(Utilities.base64Decode(m.pdf),'application/pdf',m.filename);
  store.setProperty(key,'pending');
  const created=GmailApp.createDraft(m.to,m.subject,m.body,{attachments:[pdf]});
  store.setProperty(key,created.getId());n++
 }
 return {status:n+' created. '+(rows.length-n)+' previous or pending entries skipped. Verify in Gmail.'}
}
