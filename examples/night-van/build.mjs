import { deflateSync, inflateSync, crc32 } from 'node:zlib'
import { createHash } from 'node:crypto'
import { createServer } from 'node:http'
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
import { width, height, frames, fps, draw } from './van.mjs'

const [out, fault] = process.argv.slice(2)
assert(out && (!fault || fault === '--jam'), 'node build.mjs NEW_DIRECTORY [--jam]')
assert.equal(process.version,'v22.23.4')
const sha = b => createHash('sha256').update(b).digest('hex')
const source = Object.fromEntries(['build.mjs','van.mjs'].map(name =>
  [name, sha(readFileSync(new URL(name,import.meta.url)))]))
mkdirSync(out)
const stride = width*frames*4+1
const start = performance.now()
const pixels = Buffer.alloc(height*stride)
for (let f=0;f<frames;f++) {
  draw(fault ? 0 : f,(x,y,w,h,rgb) => {
    assert(x>=0 && y>=0 && x+w<=width && y+h<=height)
    const color=Buffer.from(rgb.length===6 ? rgb+'ff' : rgb,'hex')
    for(let row=y;row<y+h;row++){
      const i=row*stride+1+4*(width*f+x)
      pixels.fill(color,i,i+4*w)
    }
  })
}
const rendered = performance.now()
function word(n) {
  const b=Buffer.alloc(4)
  b.writeUInt32BE(n)
  return b
}
function chunk(name, data) {
  const payload=Buffer.concat([Buffer.from(name),data])
  return Buffer.concat([word(data.length),payload,word(crc32(payload))])
}
const dimensions=Buffer.concat([word(width*frames),word(height),Buffer.from([8,6,0,0,0])])
const compressed=deflateSync(pixels,{level:9})
const image=Buffer.concat([
  Buffer.from('89504e470d0a1a0a','hex'), chunk('IHDR',dimensions),
  chunk('IDAT',compressed), chunk('IEND',Buffer.alloc(0))
])
const encoded=performance.now()
const file=out+'/van.png'
const server=createServer((req,res)=>{
  if(req.method!=='PUT'||req.url!=='/van.png'||req.headers['content-length']!==String(image.length)){
    res.writeHead(400).end()
    return
  }
  const parts=[]
  req.on('data', part=>parts.push(part))
  req.on('end',()=>{
    const body=Buffer.concat(parts)
    if(!body.equals(image)) return res.writeHead(422).end()
    writeFileSync(file,body,{flag:'wx'})
    res.writeHead(201).end()
  })
})
await new Promise(resolve=>server.listen(0,'127.0.0.1',resolve))
const ready=performance.now()
try {
  const result=await fetch('http://127.0.0.1:'+server.address().port+'/van.png',{method:'PUT',body:image})
  assert.equal(result.status,201)
} finally {
  server.close()
}
const uploaded=performance.now()
const sheet=readFileSync(file)
assert.deepEqual(sheet,image)
assert.deepEqual([sheet.readUInt32BE(16),sheet.readUInt32BE(20),fps],[512,40,8])
const decoded=inflateSync(sheet.subarray(41,41+sheet.readUInt32BE(33)))
const hashes=[]
for(let f=0;f<frames;f++){
  const rows=Array.from({length:height},(_,y)=>{
    const offset=y*stride+1+4*f*width
    return decoded.subarray(offset,offset+width*4)
  })
  assert.equal(rows[39][3],0)
  assert.equal(rows[32][16*4+3],255)
  hashes.push(sha(Buffer.concat(rows)))
}
const ok=new Set(hashes).size===8
const checked=performance.now()
const ms={setup: start+ready-encoded,render:rendered-start,encode:encoded-rendered,
  uploadLoopback:uploaded-ready,validate:checked-uploaded,processToCheck:checked}
const report={ok,source,node:process.version,os:process.platform,cpu:process.arch,
  command:'node build.mjs NEW_DIRECTORY'+(fault?' --jam':''),ms,width,height,frames,fps,
  bytes:sheet.length,png:sha(sheet),rgba:sha(decoded),hashes}
writeFileSync(out+'/job.json',JSON.stringify(report,null,2)+'\n')
console.log(ok?'PASS':'HOLD',new Set(hashes).size,'distinct frames',report.png)
if(!ok) process.exitCode=1
