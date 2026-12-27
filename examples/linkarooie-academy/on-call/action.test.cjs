const test=require('node:test');
const assert=require('node:assert/strict');
const {reply}=require('./reader.cjs');
// Compile the literal action printed by this checkout, never external input.
const run = new (async()=>{}).constructor('input','tools',require('./action.cjs'));
test('one delivered case after a rejected send, no new case after restart',async()=>{
 let state=null,accepted=0,attempts=0,reads=0;
 const tools={lesson:{read_status:async args=>{
   reads++;
   return reply({jsonrpc:'2.0',id:1,method:'tools/call',params:{name:'read_status',arguments:args}}).result;
 }}};
 for(let runs=0;runs<11;runs++){
   const output=await run({state,now:300000*runs,runs},tools);
   if(output.send){
     attempts++;
     if(runs===2) continue; // Host rejected this send and did not commit the state.
     accepted++;
     assert.match(output.send.prompt,/Moss: 0/);
   }
   state=JSON.parse(JSON.stringify(output.state));
   if(runs===5)assert.equal(state.observation,'stale');
   if(runs===6||runs===7)assert.equal(state.observation,'unknown');
   if(runs===9)assert.equal(state.observation,'recovered');
   assert.equal(!!output.done,runs===10);
 }
 assert.deepEqual([attempts,accepted,reads],[2,1,11]);
 assert.equal((await run({runs:11},tools)).done,true);
 assert.equal(reads,11);
});
test('unavailable transport retains evidence and backs off before reading',async()=>{
 let reads=0;
 const tools={lesson:{read_status:async()=>{reads++;throw Error('offline')}}};
 const {state}=await run({runs:1,state:{lastGood:'prior'},now:0},tools);
 assert.equal(state.lastGood,'prior');
 assert.equal(state.observation,'unknown');
 await run({runs:2,state,now:1000},tools);
 assert.equal(reads,1);
});
