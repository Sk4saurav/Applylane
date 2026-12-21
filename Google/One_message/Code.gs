
function showMessage(e){
 GmailApp.setCurrentMessageAccessToken(e.gmail.accessToken);
 const m=GmailApp.getMessageById(e.gmail.messageId);
 const text=m.getSubject()+'\n'+m.getPlainBody().slice(0,1300);
 const input=CardService.newTextInput().setFieldName('summary').setTitle('Copy to Applylane → Employer replies').setMultiline(true).setValue(text);
 const section=CardService.newCardSection().addWidget(input);
 return [CardService.newCardBuilder().setHeader(CardService.newCardHeader().setTitle('Applylane')).addSection(section).build()]
}
