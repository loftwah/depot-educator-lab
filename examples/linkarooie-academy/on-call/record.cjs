// Three real commits in a disposable repo. The CLI assertion stays outside it.
const {execFileSync,spawnSync}=require('node:child_process')
const fs=require('node:fs'), os=require('node:os'), path=require('node:path')
const assert=require('node:assert/strict')
const dir=fs.mkdtempSync(path.join(os.tmpdir(),'moss-'))
const env={PATH:process.env.PATH,HOME:dir,GIT_CONFIG_NOSYSTEM:'1',
 GIT_AUTHOR_NAME:'Workshop',GIT_COMMITTER_NAME:'Workshop',
 GIT_AUTHOR_EMAIL:'lab@example.invalid',GIT_COMMITTER_EMAIL:'lab@example.invalid'}
const git=(...args)=>execFileSync('git',args,{cwd:dir,env,encoding:'utf8'}).trim()
function commit(label,strategy,minute){
 const stamp='2026-12-20T08:'+minute+':00Z'
 env.GIT_AUTHOR_DATE=env.GIT_COMMITTER_DATE=stamp
 fs.writeFileSync(path.join(dir,'strategy'),strategy+'\n')
 git('add','strategy'); git('commit','-qm',label)
 const sha=git('rev-parse','HEAD')
 const selected=git('show',sha+':strategy')
 const checks=['base','transfer'].map(scenario=>{
   const run=spawnSync(process.execPath,[path.join(__dirname,'../replay.cjs'),'ci',selected,...(scenario==='base'?[]:['transfer'])],{encoding:'utf8',cwd:dir,env})
   assert.equal(run.status,strategy==='global'?1:0)
   return {scenario,exit:run.status,line:run.stdout.trim()}
 })
 return {sha,checks}
}
try{
 git('init','-q','-b','counter')
 const records=[commit('Count retries by workspace','logical','00'),commit('Simplify the key','global','05'),commit('Include the workspace again','logical','30')]
 const content='const builds = '+JSON.stringify(records,null,2)+';\nif(typeof module!=="undefined") module.exports=builds;\n'
 if(process.argv.includes('--check'))assert.equal(content,fs.readFileSync(path.join(__dirname,'builds.js'),'utf8'))
 else fs.writeFileSync(path.join(__dirname,'builds.js'),content)
 console.log(records.map(r=>[r.sha,r.checks[0].line]))
}finally{fs.rmSync(dir,{recursive:true,force:true})}
