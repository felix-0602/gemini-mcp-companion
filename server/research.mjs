import {Server} from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/server/index.js'
import {StdioServerTransport} from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/server/stdio.js'
import {CallToolRequestSchema,ListToolsRequestSchema} from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/types.js'
import {execFile} from 'node:child_process'
import {promisify} from 'node:util'
import {realpathSync,statSync} from 'node:fs'
import {join} from 'node:path'
import queries from '../extension/queries.js'

const [ict,kernel]=process.argv.slice(2).map(p=>realpathSync(p))
if (!ict || !kernel || ict==='/' || kernel==='/' || ict===kernel) throw Error('Two distinct project roots required')
const rank=join(ict,'scratch/judge_ranking')
const env={PATH:'/usr/bin:/bin',LANG:'C.UTF-8',HOME:'/nonexistent',ICT_KERNEL:kernel,
  GIT_CONFIG_NOSYSTEM:'1',GIT_CONFIG_GLOBAL:'/dev/null',GIT_OPTIONAL_LOCKS:'0',GIT_TERMINAL_PROMPT:'0',GIT_NO_LAZY_FETCH:'1'}
function command(name,a) {
  if (!queries.valid(name,a)) throw Error('Invalid query')
  if (a.problem) {
    const dir=join(ict,'problems',a.problem)
    if (realpathSync(dir)!==dir || !statSync(dir).isDirectory()) throw Error('Unknown problem')
  }
  if (name==='ict_status'||name==='ict_score_diff') {
    const argv=['/usr/bin/python3','-IB',join(ict,'kit/ict.py')]
    if (name==='ict_status') return [...argv,'status',...(a.problem?[a.problem]:[])]
    const files=[a.before,a.after].map(file=>{
      const path=join(rank,file)
      if (realpathSync(path)!==path || !statSync(path).isFile()) throw Error('Invalid snapshot')
      return path
    })
    return [...argv,'score-diff',...files,a.problem]
  }
  const cwd=a.repo==='kernel'?kernel:ict
  const git=['/usr/bin/git','--no-pager','--literal-pathspecs','-C',cwd,
    '-c','core.fsmonitor=false','-c','core.hooksPath=/dev/null','-c','log.showSignature=false']
  const scope=a.problem?[a.repo==='kernel'?a.problem:'problems/'+a.problem]:[]
  if (name==='git_log') return [...git,'log','--no-decorate','--format=%h %cs %s','-n',String(a.count??10),'HEAD','--',...scope]
  if (name!=='git_diff') throw Error('Unknown query')
  return [...git,'diff','--no-ext-diff','--no-textconv','--no-color','--ignore-submodules',
    a.mode==='patch'?'--patch':'--stat',a.base??'HEAD',...(a.target?[a.target]:[]),'--',...scope]
}
const run=promisify(execFile)
let active=0
async function query(name,args) {
  const argv=command(name,args)
  if (active>=2) throw Error('Busy')
  active++
  try {
    const {stdout}=await run('/usr/bin/bwrap',['--unshare-all','--die-with-parent','--new-session',
      '--ro-bind','/usr','/usr','--symlink','usr/lib','/lib','--symlink','usr/lib64','/lib64',
      '--symlink','usr/bin','/bin','--dev','/dev','--ro-bind',ict,ict,'--ro-bind',kernel,kernel,
      '--chdir',ict,'--remount-ro','/','/usr/bin/prlimit','--cpu=15','--as=2147483648','--',...argv],
      {env,cwd:ict,timeout:20000,killSignal:'SIGKILL',maxBuffer:2097152})
    if (/PRIVATE KEY-----|\b(?:password|secret|api[_-]?key|authorization|cookie|access_token|refresh_token)["']?\s*[:=]|gh[pousr]_[\w-]{20,}|sk-[\w-]{20,}|github_pat_|AKIA[A-Z0-9]{16}/i.test(stdout))
      return '[withheld] Possible credential in output. Review locally.'
    return stdout.length>24000 ? stdout.slice(0,Math.max(0,stdout.lastIndexOf('\n',24000)))+'\n[partial output] Narrow the query.' : stdout.trimEnd()||'[no output]'
  } finally { active-- }
}
const server=new Server({name:'research',version:'1.7.0'},{capabilities:{tools:{}}})
server.setRequestHandler(ListToolsRequestSchema,()=>({tools:queries.tools}))
server.setRequestHandler(CallToolRequestSchema,async({params})=>{
  try { return {content:[{type:'text',text:await query(params.name,params.arguments??{})}]} }
  catch { return {isError:true,content:[{type:'text',text:'Query rejected or failed. Check the operation, arguments, resources and local sandbox.'}]} }
})
await server.connect(new StdioServerTransport())
