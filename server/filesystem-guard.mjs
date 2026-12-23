// Installed beside proxy/ and fs/. The official filesystem server checks every path.
import { Client } from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/client/index.js'
import { StdioClientTransport } from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/client/stdio.js'
import { Server } from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/server/index.js'
import { StdioServerTransport } from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/server/stdio.js'
import { CallToolRequestSchema, ListToolsRequestSchema } from './proxy/node_modules/@modelcontextprotocol/sdk/dist/esm/types.js'
import { fileURLToPath } from 'node:url'
import { setTimeout as sleep } from 'node:timers/promises'

const dirs = process.argv.slice(2)
if (!dirs.length || dirs.some(d => !d.startsWith('/'))) throw new Error('Absolute roots required')
const executable = fileURLToPath(new URL('./fs/node_modules/.bin/mcp-server-filesystem', import.meta.url))
const reads = new Set(['read_file','read_text_file','read_multiple_files','read_media_file',
  'list_directory','list_directory_with_sizes','search_files','directory_tree','get_file_info','list_allowed_directories'])
const version = {name:'local-read-guard', version:'1.1.0'}
const server = new Server(version, {capabilities:{tools:{}}})
let current, opening, closing = false
async function connect() {
  const client = new Client(version)
  const entry = {client, closed:false, overflow:false}
  client.onclose = () => {
    entry.closed = true
    if (current === entry) current = undefined
  }
  client.onerror = e => {
    if (/ReadBuffer exceeded maximum size/.test(e.message)) entry.overflow = true
  }
  try {
    await client.connect(new StdioClientTransport({
      command:executable, args:['--read-only','--confine-roots',...dirs], env:process.env
    }))
    const {tools} = await client.listTools()
    entry.tools = tools.filter(t => reads.has(t.name) && t.annotations?.readOnlyHint === true)
    if (!entry.tools.some(t => t.name === 'get_file_info')) throw new Error('Missing metadata tool')
    if (entry.closed || closing) throw new Error('Connection closed')
    return current = entry
  } catch (e) {
    await client.close().catch(()=>{})
    throw e
  }
}
async function run(fn,signal) {
  for (const delay of [0,500,1500,3500]) {
    if (delay) await sleep(delay,undefined,{signal})
    signal.throwIfAborted()
    if (closing) throw new Error('Shutting down')
    let entry
    try {
      entry = current ?? await (opening ??= connect().finally(()=>{opening=undefined}))
      return await fn(entry)
    } catch (e) {
      if (entry?.overflow) {
        if (current === entry) current = undefined
        return omitted('单条响应超出传输上限')
      }
      if (closing || signal.aborted || delay === 3500 ||
          !(entry?.closed || /Connection closed|Not connected|EPIPE|ECONNRESET/i.test(e.message))) throw e
      if (entry && current === entry) {
        current = undefined
        await entry.client.close().catch(()=>{})
      }
      console.error('Filesystem disconnected, retrying read-only request')
    }
  }
}
function omitted(reason) {
  const content = '[本地读取限制] '+reason+'。未返回文件内容。请勿重复原请求。文本可用 read_text_file 的 head 或 tail 数字参数读取少量行，其他请求请缩小范围。'
  return {content:[{type:'text',text:content}],structuredContent:{content}}
}
// These options operate only on text supplied by the read-only file server.
function lineQueryTool(tool) {
  if (tool.name !== 'read_text_file') return tool
  const integer = {type:'integer',minimum:1,maximum:100000}
  return {...tool,description:tool.description+' Optional numbered lines: start_line and end_line (1-based inclusive), contains_any (literal strings), max_matches (1..300). Do not combine with head/tail.',
    inputSchema:{...tool.inputSchema,properties:{...tool.inputSchema.properties,
      start_line:integer,end_line:integer,
      contains_any:{type:'array',minItems:1,maxItems:32,items:{type:'string',minLength:1,maxLength:128}},
      max_matches:{type:'integer',minimum:1,maximum:300}
    }}}
}
function parseQuery(args) {
  if (!['start_line','end_line','contains_any','max_matches'].some(k=>Object.hasOwn(args,k))) return null
  const {start_line:start=1,end_line:end=100000,contains_any:terms,max_matches:limit=300}=args
  if (args.head!==undefined || args.tail!==undefined ||
      ![start,end,limit].every(Number.isInteger) || start<1 || end<start || end>100000 || limit<1 || limit>300 ||
      (terms!==undefined && (!Array.isArray(terms) || !terms.length || terms.length>32 ||
        terms.some(s=>typeof s!=='string' || !s.length || s.length>128 || /[\r\n]/.test(s))))) {
    throw new Error('Invalid line query. Check ranges and literal terms. Do not combine with head/tail.')
  }
  return {start,end,terms,limit}
}
function selectLines(value,{start,end,terms,limit}) {
  const rows=value.split(/\r?\n/)
  if (rows.at(-1)==='') rows.pop()
  const matches=[]
  let length=0
  for(let n=start;n<=Math.min(end,rows.length);n++){
    const line=rows[n-1]
    if (terms && !terms.some(term=>line.includes(term))) continue
    if (matches.length>=limit || length+line.length>48000) {
      matches.push('[部分结果] 从第 '+n+' 行起未返回，请缩小范围。')
      break
    }
    matches.push(n+'\t'+line)
    length+=line.length+8
  }
  if (end===100000 && rows.length>end) matches.push('[部分结果] 仅检索前 100000 行。')
  const content=matches.join('\n') || '[指定范围内无匹配行]'
  return {content:[{type:'text',text:content}],structuredContent:{content}}
}
async function guarded(entry, params, signal) {
  const {name,arguments:args={}} = params
  if (!entry.tools.some(t => t.name===name)) throw new Error('Unsupported tool')
  const call = p=>entry.client.callTool(p,undefined,{signal})
  const query = name==='read_text_file' ? parseQuery(args) : null
  const text = name==='read_file'||name==='read_text_file'
  const sliced = text && (args.head!==undefined || args.tail!==undefined)
  if ((text && !sliced) || name==='read_multiple_files' || name==='read_media_file') {
    const paths = name==='read_multiple_files' ? args.paths : [args.path]
    if (!Array.isArray(paths) || paths.length>100) return omitted('每批最多 100 个文件')
    let total=0
    for (const path of paths) {
      const info=await call({name:'get_file_info',arguments:{path}})
      if (info.isError) return info
      const size=/^size: (\d+)$/m.exec(info.content[0]?.text)
      if (!size) throw new Error('File size unavailable')
      total+=Number(size[1])
      if (total > (name==='read_media_file'? 3000000 : 190000)) {
        if (name==='read_media_file') return {isError:true,content:[{type:'text',text:'Media file too large'}]}
        return omitted('整读大小已达 '+total+' 字节，超过 190000 字节')
      }
    }
  }
  const result=await call(query ? {name,arguments:{path:args.path}} : params)
  if (result.isError || name==='read_media_file') return result
  if (query) return selectLines(result.content[0].text,query)
  // Keep whole lines from the requested end. Never present a preview as a full read.
  if (sliced && result.content[0]?.text?.length > 190000) {
    const tail = args.tail !== undefined
    const value = result.content[0].text
    const sample = tail ? value.slice(-32000) : value.slice(0,32000)
    const cut = tail ? sample.indexOf('\n') : sample.lastIndexOf('\n')
    if (cut >= 0) {
      const body = tail ? sample.slice(cut+1) : sample.slice(0,cut)
      if (body) {
        const content = '[部分结果] 原结果 '+value.length+' 字符，仅保留'+(tail?'末尾':'开头')+
          ' '+body.split('\n').length+' 个完整行。其余行未返回。\n'+body
        return {content:[{type:'text',text:content}],structuredContent:{content}}
      }
    }
  }
  if (result.content.reduce((n,c)=>n+(c.text?.length||0),0)>190000) return omitted('结果超过 190000 字符')
  return result
}
server.setRequestHandler(ListToolsRequestSchema,(_, {signal})=>run(({tools})=>({tools:tools.map(lineQueryTool)}),signal))
server.setRequestHandler(CallToolRequestSchema,({params},{signal})=>run(e=>guarded(e,params,signal),signal))
async function stop() {
  if (closing) return
  closing=true
  await current?.client.close().catch(()=>{})
  await server.close()
}
process.stdin.once('end',stop)
process.once('SIGTERM',stop)
process.once('SIGINT',stop)
await server.connect(new StdioServerTransport())
