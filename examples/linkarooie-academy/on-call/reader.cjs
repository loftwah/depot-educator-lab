#!/usr/bin/env node
// Local, read-only MCP over stdio. No GitHub access or credentials.
const {createInterface} = require('node:readline');
const {workshop} = require('./watch.js');
const builds = require('./builds.js');
const clock = workshop(builds);
const rows = Array.from({length:clock.length}, () => clock.step().job);
const tool = {
  name:'read_status',
  description:'Read one simulated Linkarooie check. Polls start at zero.',
  annotations:{readOnlyHint:true, openWorldHint:false},
  inputSchema:{type:'object', required:['poll'], additionalProperties:false,
    properties:{poll:{type:'integer', minimum:0, maximum:rows.length-1}}},
};

function read(args) {
  if (!args || Object.keys(args).length !== 1 || !Number.isInteger(args.poll) ||
      args.poll < 0 || args.poll >= rows.length) return;
  const job = rows[args.poll];
  const excerpt = job.status === 'fail' ? builds.find(b => b.sha === job.sha).checks[0].line : null;
  return {job, excerpt};
}

function reply(request) {
  const {id, method, params} = request || {};
  const error = (code,message) => ({jsonrpc:'2.0', id:id ?? null, error:{code,message}});
  if (request?.jsonrpc !== '2.0' || typeof method !== 'string') return error(-32600,'Invalid request');
  if (id === undefined) return;
  const ok = result => ({jsonrpc:'2.0',id,result});
  if (method === 'initialize') {
    const versions = ['2025-11-25','2025-06-18','2025-03-26','2024-11-05'];
    return ok({protocolVersion:versions.includes(params?.protocolVersion) ? params.protocolVersion : versions[0],
      capabilities:{tools:{}}, serverInfo:{name:'lesson',version:'1.0.0'}});
  }
  if (method === 'ping') return ok({});
  if (method === 'tools/list') return ok({tools:[tool]});
  if (method !== 'tools/call') return error(-32601,'Method not found');
  if (params?.name !== tool.name) return error(-32602,'Unknown tool');
  const data = read(params.arguments);
  if (!data) return error(-32602,'Supply one poll number from 0 to '+(rows.length-1));
  return ok({structuredContent:data,content:[{type:'text',text:JSON.stringify(data)}]});
}

if (require.main === module) {
  createInterface({input:process.stdin,crlfDelay:Infinity}).on('line',line => {
    let result;
    try { result = reply(JSON.parse(line)); }
    catch { result = {jsonrpc:'2.0',id:null,error:{code:-32700,message:'Invalid JSON'}}; }
    if (result) console.log(JSON.stringify(result));
  });
}
module.exports = {read,reply};
