import { createEditor, $getRoot } from 'lexical'
import { registerPlainText } from '@lexical/plain-text'
import { registerRichText } from '@lexical/rich-text'

const box = document.querySelector('[data-test-id=prompt-input]')
const editor = createEditor({
  namespace: 'demo',
  onError: (e) => {
    throw e
  },
})
editor.setRootElement(box)
if (location.pathname.endsWith('/B')) registerRichText(editor)
else registerPlainText(editor)

// Only the DOM contract is represented. No MCP server or account is involved.
const tag = location.pathname.split('/').pop()
const scenario = new URLSearchParams(location.search).get('case')
const oid='a'.repeat(40)
const gitCases={
  trees:['list_directory','worktrees','[DIR] demo-branch'],
  refs:['list_directory','refs','[DIR] heads'],
  packed:['read_text_file','packed-refs',oid+' refs/heads/demo\n'+oid+' refs/stash\n'+oid+' refs/codex/checkpoints/abcd'],
  info:['get_file_info','packed-refs','size: 320\nisFile: true'],
  head:['read_text_file','HEAD','ref: refs/heads/demo'],
  config:['read_text_file','config','ref: refs/heads/demo'],
  traverse:['read_text_file','refs/heads/../../config',oid],
  unexpected:['read_text_file','HEAD','unrecognized content'],
}
const git=gitCases[scenario]
const query = {
  git_log: {repo:'ict',count:2}, git_diff:{repo:'kernel',problem:'demo',mode:'patch'},
  ict_status:{problem:'demo'}, ict_score_diff:{problem:'demo',before:'a.json',after:'b.json'},
  invalid:{repo:'ict',command:'other'}
}[scenario]
const tool = query ? 'research.'+(scenario==='invalid'?'git_log':scenario) : git ? 'filesystem.'+git[0] :
  scenario === 'unknown' ? 'example.unknown' : 'filesystem.read_text_file'
const path = git ? '/demo/.git/'+git[1] : scenario === 'private' ? '/demo/.env' : '/demo/hello.txt'
const article = document.querySelector('article')
article.innerHTML = `<div data-testid="latest-turn-exchange" id="turn-demo">
<section data-test-id="model-response" data-turn-status="settled">
<div class="function-block" data-block-id="one">
<span class="function-name-text"></span><button class="execute-button">Run</button>
<pre class="xml-results-panel"></pre>
<div class="function-results-panel" data-call-id="1"></div>
</div></section></div>`
const panel = article.querySelector('.function-results-panel')
panel.dataset.functionName = tool
article.querySelector('.function-name-text').textContent = tool
article.querySelector('pre').textContent = [
  { type: 'function_call_start', name: tool, call_id: 1 },
  ...Object.entries(query||{path}).map(([key,value])=>({type:'parameter',key,value})),
  { type: 'function_call_end', call_id: 1 },
]
  .map((v) => JSON.stringify(v))
  .join('\n')
const run = article.querySelector('button')
const transportError = 'Failed to send message after 3 retries: MCP error -32000: MCP error -32000: Connection closed'
if (scenario === 'recover' || scenario === 'connected') {
  const host = document.createElement('div')
  host.id = 'mcp-sidebar-shadow-host'
  document.body.append(host)
  const root = host.attachShadow({ mode: 'open' })
  root.innerHTML = '<div><span></span><div><button aria-label="Reconnect to server"></button></div></div>'
  root.querySelector('span').innerText = scenario === 'connected' ? 'Connected' : 'Disconnected'
  root.querySelector('button').onclick = () => {
    host.dataset.reconnect = 'yes'
    root.querySelector('span').innerText = 'Connected'
  }
}
let runs = 0
run.onclick = () => {
  document.body.dataset.runs = String(++runs)
  panel.replaceChildren()
  run.disabled = true
  setTimeout(() => {
    run.disabled = false
    if (scenario === 'offline' || scenario === 'denied' ||
        (runs === 1 && ['recover', 'connected', 'cancel', 'changed', 'draft'].includes(scenario))) {
      panel.innerHTML = '<div class="function-result-error"></div>'
      panel.firstChild.textContent = scenario === 'denied' ? 'Access denied' : transportError
      return
    }
    panel.innerHTML =
      '<div class="function-result-success"><pre class="result-pre">preview</pre><button class="result-show-all">Show all</button></div>'
    const expand = panel.querySelector('button')
    expand.onclick = () => {
      panel.querySelector('pre').textContent = git ? git[2] : tag + ' RESULT\nline two'
      expand.remove()
    }
  }, 150)
}
document.querySelector('form').onsubmit = (e) => {
  e.preventDefault()
  document.body.dataset.sends = String(Number(document.body.dataset.sends || 0) + 1)
  document.querySelector('output').textContent = editor
    .getEditorState()
    .read(() => $getRoot().getTextContent())
  editor.update(() => $getRoot().clear(), { discrete: true })
  article.innerHTML =
    '<div data-testid="latest-turn-exchange" id="turn-done"><section data-test-id="model-response" data-turn-status="settled">done</section></div>'
}

if (scenario==='long' || scenario==='mixed' || scenario==='secretTail') {
  const card=article.querySelector('.function-block')
  const section=card.parentElement
  for(let i=1;i<=4;i++){
    const item=i===1?card:card.cloneNode(true)
    item.classList.add('exec-success')
    item.dataset.blockId='card'+i
    const panel=item.querySelector('.function-results-panel')
    panel.dataset.callId=String(i)
    const raw=item.querySelector('.xml-results-panel')
    raw.textContent=raw.textContent.replaceAll(/"call_id":\d+/g,'"call_id":'+i)
    panel.innerHTML='<div class="function-result-success"><pre class="result-pre"></pre></div>'
    panel.querySelector('pre').textContent=('data'+i+' example line\n').repeat(900)+(scenario==='secretTail'?'password: exampleValue':'')
    if(i!==1)section.append(item)
  }
  section.insertAdjacentHTML('beforeend','<div class="function-block function-loading" data-block-id="pending"><span class="function-name-text">'+(scenario==='mixed'?'other.write':'filesystem.read_text_file')+'</span></div>')
}
