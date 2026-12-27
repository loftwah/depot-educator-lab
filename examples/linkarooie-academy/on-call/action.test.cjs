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
     assert.ok(output.send.prompt.includes('builds.js#L18-L23'));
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

test('OpenCode sees one direct reader call and the manual lesson clock reaches recovery',async()=>{
 const {execFileSync}=require('node:child_process');
 const print=(...args)=>JSON.parse(execFileSync(process.execPath,[require.resolve('./action.cjs'),...args]));
 const normal=print(),manual=print('--lesson-clock');
 assert.equal(normal.code,require('./action.cjs'));
 for(const {type,code} of [normal,manual]){
   assert.equal(type,'code');
   assert.deepEqual(code.match(/\btools\b/g),['tools']);
   assert.match(code,/tools\.lesson\.read_status\(/);
 }
 const replay=new (async()=>{}).constructor('input','tools',manual.code);
 const polls=[],sends=[];
 let state=null;
 for(let runs=0;runs<11;runs++){
   const out=await replay({runs,now:1000+runs,state},{lesson:{read_status:async args=>{
     polls.push(args.poll);
     return require('./reader.cjs').read(args);
   }}});
   state=out.state;
   if(out.send)sends.push(runs);
   if(runs===9)assert.equal(state.observation,'recovered');
   assert.equal(Boolean(out.done),runs===10);
 }
 assert.deepEqual(polls,Array.from({length:11},(_,i)=>i));
 assert.deepEqual(sends,[2]);
 assert.equal(state.observation,'healthy');
});

test('reversing the first workspace moves the missing click only on the broken build',()=>{
 const {analytics,deliveries}=require('../../../academy/linkarooie/checks.js');
 const base=deliveries.slice(0,4);
 const mossFirst=[base[3], ...base.slice(0,3)];
 assert.deepEqual(analytics('global',base),{fern:2,moss:0});
 assert.deepEqual(analytics('global',mossFirst),{fern:1,moss:1});
 for(const order of [base,mossFirst]){
   assert.deepEqual(analytics('logical',order),{fern:2,moss:1});
 }
});
