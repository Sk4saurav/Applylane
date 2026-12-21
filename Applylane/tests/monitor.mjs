
import assert from 'node:assert/strict'
import {defaults,sampleProfile} from '../core.js'
const s={profile:sampleProfile,schedules:{saved:[{name:'Pune entry',id:'entry',filter:{...defaults,mode:'all',every:'60',community:'off',boards:'https://job-boards.greenhouse.io/example'}}],enabled:true,notify:true,max:1,at:0,quiet:0,until:0}}
let current,alerts=0,hits=0;
const on={addListener(){}}
globalThis.chrome={
 runtime:{getURL:v=>v,onStartup:on,onInstalled:on},
 action:{onClicked:on},storage:{local:{get:async()=>s,set:async v=>Object.assign(s,v)},onChanged:on},
 alarms:{get:async()=>current,clear:async()=>{current=undefined},create:async(k,v)=>{current=v},onAlarm:on},
 notifications:{create:async()=>alerts++,onClicked:on}
}
globalThis.fetch=async url=>{hits++;assert(url.startsWith('https://boards-api.greenhouse.io/'));return new Response(JSON.stringify({jobs:[{title:'Network Engineer',location:{name:'Pune, India'},id:123,absolute_url:'https://job-boards.greenhouse.io/example/jobs/123',content:'Review network performance and maintain VLAN records.'}]}))}
await import('../background.js');
const {configure,tick}=await import('../watch.js')
await configure();assert.equal(current.periodInMinutes,15);
await tick();assert.equal(s.digest?.[0]?.title,'Network Engineer');assert.equal(alerts,1);
await tick();assert.equal(hits,1);assert.equal(alerts,1);
s.schedules.enabled=false;await configure();assert(!current)
console.log('PASS  Simulated extension worker loads, respects interval, delivers one digest, stops when disabled.')

