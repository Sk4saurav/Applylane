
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


function describe(){return {mode:'Calendar',hint:'Choose Applylane calendar JSON. Review all times. Uses your default calendar, no attendees. An existing event ID updates its time and title.',label:'Create or update events'}}
function apply_(data,store){
 const cal=CalendarApp.getDefaultCalendar(),rows=batch_(data.events);let edited=0,added=0,skipped=0;
 for(const x of rows){
  const key='calendar-'+x.id,start=new Date(x.start),end=new Date(start.getTime()+60000*x.minutes);
  if(!x.title||!Number.isFinite(end.getTime())||end<=start)throw Error('Invalid calendar event.');
  const existing=store.getProperty(key);
  if(existing){
   const e=existing==='pending'?null:cal.getEventById(existing);
   if(!e||!e.isOwnedByMe()||e.getGuestList().length){skipped++;continue}
   e.setTime(start,end);e.setTitle(x.title);edited++;
  }else{
   store.setProperty(key,'pending');
   const e=cal.createEvent(x.title,start,end,{sendInvites:false});store.setProperty(key,e.getId());e.addPopupReminder(15);added++
  }
 }
 return {status:added+' created, '+edited+' updated and '+skipped+' skipped. Check removed, shared or pending events yourself.'}
}
