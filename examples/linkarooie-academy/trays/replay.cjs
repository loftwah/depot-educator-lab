const {readFileSync} = require('node:fs')
const {createHash} = require('node:crypto')
const assert = require('node:assert/strict')
const {join} = require('node:path')
const hash = b => createHash('sha256').update(b).digest('hex')
const where = process.argv[2]
const key = ['fern:A','fern:A','fern:B','moss:A','fern:C']
const transfer = ['fern:A','fern:C','fern:C','moss:C','moss:B']
function count(events, rule) {
  const seen = new Set()
  const totals = {fern:0,moss:0}
  for(const pair of events){
    const [tenant,id] = pair.split(':')
    const key = rule==='global' ? id : pair
    if(rule==='delivery'||!seen.has(key))totals[tenant]++
    seen.add(key)
  }
  return totals
}
const rules = ['delivery','insert','global']
if(!rules.includes(where)) {
  console.error('node replay.cjs delivery|insert|global [worker-directory]')
  process.exitCode=2
} else {
  let fixture=key
  if(process.argv[3]){
    const src=process.argv[3]
    const data=readFileSync(join(src,'src/test/resources/deliveries.jsonl'))
    assert.equal(hash(data),'3f747011bcd1ca3bba403bec886ba4c630a437e6e23b06d715ace0674c0a2945')
    assert.equal(hash(readFileSync(join(src,'duplicate-count.patch'))),
      '4f44b9011f8857ef1065c3eae0c373e83aff4652568f8fe91ad226db6bccdaee')
    fixture=data.toString().trim().split('\n').map(line=>{
      const row=JSON.parse(line)
      return row.tenantId+':'+row.eventId
    })
    assert.deepEqual(fixture,key)
  }
  const results=[
    [fixture.slice(0,4),{fern:2,moss:1}],
    [fixture,{fern:3,moss:1}],
    [transfer,{fern:2,moss:2}]
  ].map(([input,expected])=>{
    const observed=count(input,where)
    const pass=observed.fern===expected.fern && observed.moss===expected.moss
    return {input,expected,observed,pass}
  })
  console.log(JSON.stringify({rule:where,matchedSource:!!process.argv[3],
    script:hash(readFileSync(__filename)),results},null,2))
  if(!results.every(x=>x.pass))process.exitCode=1
}
