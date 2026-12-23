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
const tool =
  scenario === 'unknown' ? 'example.unknown' : 'filesystem.read_text_file'
const path = scenario === 'private' ? '/demo/.env' : '/demo/hello.txt'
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
  { type: 'parameter', key: 'path', value: path },
  { type: 'function_call_end', call_id: 1 },
]
  .map((v) => JSON.stringify(v))
  .join('\n')
const run = article.querySelector('button')
run.onclick = () => {
  run.disabled = true
  setTimeout(() => {
    panel.innerHTML =
      '<div class="function-result-success"><pre class="result-pre">preview</pre><button class="result-show-all">Show all</button></div>'
    const expand = panel.querySelector('button')
    expand.onclick = () => {
      panel.querySelector('pre').textContent = tag + ' RESULT\nline two'
      expand.remove()
    }
  }, 150)
}
document.querySelector('form').onsubmit = (e) => {
  e.preventDefault()
  document.querySelector('output').textContent = editor
    .getEditorState()
    .read(() => $getRoot().getTextContent())
  editor.update(() => $getRoot().clear(), { discrete: true })
  article.innerHTML =
    '<div data-testid="latest-turn-exchange" id="turn-done"><section data-test-id="model-response" data-turn-status="settled">done</section></div>'
}
