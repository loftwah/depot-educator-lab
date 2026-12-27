// Print the OpenCode 2.6.1 code action. This command never starts a watch.
const {decide}=require('./watch.js');
async function action(input){
  if(input.runs>=11)return {done:true};
  if(input.state?.retryAt>input.now)return {state:input.state};
  let job,excerpt;
  try{
    const raw=await tools.lesson.read_status({poll:input.runs});
    const value=raw.structuredContent ?? (typeof raw==='string'?JSON.parse(raw):
      raw.content?JSON.parse(raw.content[0].text):raw);
    job=value.job;
    excerpt=value.excerpt;
  } catch { job=null; }
  const {state,result,send}=decide(input.state,job,excerpt??null,input.now);
  return {state:{...state, observation:result},...(send?{send}:{}),...(input.runs===10?{done:true}:{})};
}
function code(lessonClock){
  const argument=lessonClock?'{...input,now:input.runs*300000}':'input';
  return decide.toString()+'\nreturn await ('+action.toString()+')('+argument+');';
}
if(require.main===module){
  const args=process.argv.slice(2);
  if(args.length>1||(args.length&&args[0]!=='--lesson-clock')){
    console.error('Usage: node action.cjs [--lesson-clock]');
    process.exitCode=2;
  }else console.log(JSON.stringify({type:'code',code:code(args.length===1)},null,2));
}
module.exports=code(false);
