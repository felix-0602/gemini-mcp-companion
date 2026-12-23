const { chromium } = require('playwright-core')
const { buildSync } = require('esbuild')
const path = require('node:path')
const fs = require('node:fs')
const os = require('node:os')
const http = require('node:http')
const assert = require('node:assert/strict')
const bundle = buildSync({
  entryPoints: [path.join(__dirname, 'fixture.js')],
  bundle: true,
  write: false,
  define: { 'process.env.NODE_ENV': '"production"' },
}).outputFiles[0].contents
const server = http.createServer((req, res) => {
  if (req.url === '/fixture.js') {
    res.setHeader('Content-Type', 'text/javascript')
    res.end(bundle)
    return
  }
  res.setHeader('Content-Type', 'text/html; charset=utf-8')
  res.end(`<!doctype html><body><nav><a href="/app/A">A tab</a><a href="/app/B">B tab</a><a href="/app">New chat</a></nav>
 <article></article><form><div data-test-id="prompt-input" contenteditable="true" style="white-space:pre-wrap;min-height:36px"></div>
 <button data-test-id="send-button" type="submit">Send message</button></form><output></output><script src="/fixture.js"></script></body>`)
})
const temp = fs.mkdtempSync(path.join(os.tmpdir(), 'gemini-companion-test-'))
const dir = path.join(temp, 'extension')
const click = (page, text) => page.getByText(text, { exact: true }).click()
const on = async (page) => {
  await click(page, '自动发送 · 关')
  await page.getByText('自动发送 · 开', { exact: true }).waitFor()
}
const ready = async (page) =>
  page.getByText('自动发送 · 关', { exact: true }).waitFor()
const out = (page) => page.locator('output').innerText()
async function test(ctx, base) {
  const a = ctx.pages()[0] || (await ctx.newPage())
  const create = async (page, name) => {
    const [other] = await Promise.all([
      ctx.waitForEvent('page'),
      click(page, name),
    ])
    await ready(other)
    return other
  }
  const active = async (page) => {
    const worker = ctx.serviceWorkers()[0]
    const expected = new URL(page.url()).pathname
    const deadline = Date.now() + 5000
    let current
    do {
      current = await worker.evaluate(async () => {
        const [tab] = await chrome.tabs.query({
          active: true,
          lastFocusedWindow: true,
        })
        return chrome.tabs.sendMessage(tab.id, { type: 'gemini:where' })
      })
      if (current.path === expected) return
      await new Promise((resolve) => setTimeout(resolve, 100))
    } while (Date.now() < deadline)
    assert.equal(current.path, expected)
  }
  await a.goto(base + '/app/A')
  await ready(a)
  await on(a)
  await click(a, '继续本轮')
  const b = await create(a, 'B tab')
  assert.equal(a.url(), base + '/app/A')
  assert.equal(b.url(), base + '/app/B')
  await active(b)
  await on(b)
  await click(b, '继续本轮')
  await Promise.all(
    [a, b].map((p) =>
      p
        .locator('output')
        .getByText('RESULT', { exact: false })
        .waitFor({ timeout: 25000 }),
    ),
  )
  for (const [page, label, other] of [
    [a, 'A', 'B'],
    [b, 'B', 'A'],
  ]) {
    const text = await out(page)
    assert(text.includes(label + ' RESULT') && text.includes('line two'))
    assert(!text.includes(other + ' RESULT'))
  }
  await active(b)
  console.log('PASS independent results and active tab')
  await click(b, 'A tab')
  await a.waitForFunction(() => document.hasFocus() || !document.hidden)
  await active(a)
  assert.equal(ctx.pages().length, 2)
  await click(a, '自动发送 · 开')
  await click(a, 'B tab')
  await active(b)
  assert.equal(ctx.pages().length, 2)
  const c = await create(b, 'New chat')
  await active(c)
  await click(c, 'B tab')
  await active(b)
  assert.equal(ctx.pages().length, 3)
  console.log('PASS sidebar routing and tab reuse')
  await b.close()
  await c.bringToFront()
  await click(c, 'B tab')
  await c.waitForURL(base + '/app/B')
  await ready(c)
  console.log('PASS closing a tab clears auto-send')
  for (const mode of ['git_log','git_diff','ict_status','ict_score_diff','invalid']) {
    await c.goto(base+'/app/C?case='+mode)
    await ready(c)
    await on(c)
    await click(c,'继续本轮')
    if (mode==='invalid') {
      await c.getByText('查询参数不符合白名单',{exact:true}).waitFor()
      assert.equal(await c.locator('body').getAttribute('data-runs'),null)
    } else {
      await c.locator('output').getByText('research.'+mode,{exact:false}).waitFor()
      assert.equal(await c.locator('body').getAttribute('data-sends'),'1')
    }
    console.log('PASS research:',mode)
  }
  for (const mode of ['long','mixed','secretTail']) {
    await c.goto(base+'/app/C?case='+mode)
    await ready(c)
    await on(c)
    await click(c,'继续本轮')
    if (mode==='long') {
      await c.locator('output').getByText('function_result',{exact:false}).waitFor({timeout:15000})
      const text=await out(c)
      assert.equal((text.match(/<\/function_result>/g)||[]).length,4)
      assert.equal((text.match(/部分结果/g)||[]).length,4)
      assert(text.includes('未执行') && text.length<=28000)
    } else {
      await c.getByText(mode==='mixed'?'需核对 · 混合工具':'需核对 · 敏感内容',{exact:true}).waitFor()
      assert.equal(await out(c),'')
    }
    console.log('PASS batch:',mode)
  }
  for (const mode of ['trees','refs','packed','info','head','config','traverse','unexpected']) {
    await c.goto(base + '/app/C?case=' + mode)
    await ready(c)
    await on(c)
    await click(c, '继续本轮')
    if (['config','traverse','unexpected'].includes(mode)) {
      await c.getByText('需核对 · 路径或格式', {exact:true}).waitFor()
      assert.equal(await out(c),'')
    } else {
      await c.locator('output').getByText('function_result',{exact:false}).waitFor()
      if (mode==='packed') {
        const text=await out(c)
        assert.match(text,/refs\/heads\/demo/)
        assert.doesNotMatch(text,/refs\/(stash|codex)/)
      }
      assert.equal(await c.locator('body').getAttribute('data-sends'),'1')
    }
    console.log('PASS git:',mode)
  }
  for (const mode of ['recover', 'connected', 'denied', 'cancel', 'changed', 'draft', 'offline']) {
    await c.goto(base + '/app/C?case=' + mode)
    await ready(c)
    await on(c)
    await click(c, '继续本轮')
    await c.locator('.function-result-error').waitFor()
    if (mode === 'cancel') await c.keyboard.press('Escape')
    if (mode === 'changed') await c.locator('.xml-results-panel').evaluate(e => {
      e.textContent = e.textContent.replace('hello.txt', 'other.txt')
    })
    if (mode === 'draft') await c.locator('[data-test-id=prompt-input]').fill('my draft')
    const recover = ['recover', 'connected'].includes(mode)
    if (recover) {
      await c.locator('output').getByText('C RESULT', {exact:false}).waitFor()
      assert.equal(await c.locator('#mcp-sidebar-shadow-host').getAttribute('data-reconnect'),
        mode === 'recover' ? 'yes' : null)
    } else if (mode === 'offline') {
      await c.getByText('重连未成功', {exact:false}).waitFor({timeout:15000})
    } else {
      await new Promise(resolve => setTimeout(resolve, 3000))
      assert.equal(await out(c), '')
    }
    assert.equal(await c.locator('body').getAttribute('data-runs'), recover ? '2' : mode === 'offline' ? '3' : '1')
    assert.equal(await c.locator('body').getAttribute('data-sends'), recover ? '1' : null)
    console.log('PASS transport:', mode)
  }
  for (const mode of ['private', 'escape', 'manual']) {
    await c.goto(base + '/app/C?case=' + mode)
    await ready(c)
    if (mode !== 'manual') await on(c)
    await click(c, '继续本轮')
    await c
      .locator('[data-test-id=prompt-input]')
      .getByText('C RESULT', { exact: false })
      .first()
      .waitFor()
    if (mode === 'escape') await c.keyboard.press('Escape')
    // Observe past the two-second grace period.
    await new Promise((resolve) => setTimeout(resolve, 2700))
    assert.equal(await out(c), '')
    assert(
      (await c.locator('[data-test-id=prompt-input]').innerText()).includes(
        'line two',
      ),
    )
    console.log('PASS draft only:', mode)
  }
}
async function main() {
  await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
  const base = 'http://127.0.0.1:' + server.address().port
  fs.cpSync(path.join(__dirname, '../extension'), dir, { recursive: true })
  for (const file of ['router.js', 'manifest.json']) {
    const p = path.join(dir, file)
    fs.writeFileSync(
      p,
      fs
        .readFileSync(p, 'utf8')
        .replaceAll(
          'https://gemini.google.com',
          file === 'manifest.json' ? 'http://127.0.0.1' : base,
        ),
    )
  }
  const ctx = await chromium.launchPersistentContext(
    path.join(temp, 'profile'),
    {
      channel: 'chromium',
      headless: true,
      args: [
        '--disable-extensions-except=' + dir,
        '--load-extension=' + dir,
        '--disable-background-networking',
      ],
    },
  )
  ctx.setDefaultTimeout(10000)
  try {
    await test(ctx, base)
  } finally {
    await ctx.close()
  }
}
main()
  .catch((e) => {
    console.error(e)
    process.exitCode = 1
  })
  .finally(() => {
    server.close()
    fs.rmSync(temp, { recursive: true, force: true })
  })
