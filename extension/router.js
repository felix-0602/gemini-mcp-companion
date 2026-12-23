// Resolve routes only on a real sidebar click. No prompts, tool data or tab titles
// are sent here. Ask our own content scripts for live paths instead of persisting URLs.
const origin = 'https://gemini.google.com';
const valid = path => typeof path === 'string' && /^\/(?:u\/\d+\/)?app(?:\/[a-zA-Z0-9_-]+)?$/.test(path);
const blank = path => /\/app$/.test(path);
async function ask(id, message) {
  try {
    return await chrome.tabs.sendMessage(id, message, {frameId:0});
  } catch {
    return null; // No Gemini content script, or the tab has already closed.
  }
}
async function peers(tab) {
  const tabs = await chrome.tabs.query({windowId:tab.windowId});
  return tabs.filter(t=>t.id!==tab.id && !t.discarded);
}
async function discover(tab) {
  const others = await peers(tab);
  const replies = await Promise.all(others.map(async t=>({id:t.id,info:await ask(t.id,{type:'gemini:where'})})));
  return replies.filter(r=>valid(r.info?.path));
}
async function route(msg,tab) {
  if (msg.type==='gemini:refresh') {
    const list=await discover(tab);
    return {active:list.filter(r=>r.info.on&&!blank(r.info.path)).map(r=>r.info.path)};
  }
  if (msg.type==='gemini:changed') {
    const other=await peers(tab);
    await Promise.all(other.map(t=>ask(t.id,{type:'gemini:changed-elsewhere'})));
    return {ok:true};
  }
  if (msg.type!=='gemini:visit' || !valid(msg.path)) return {error:true};
  const list=blank(msg.path) ? [] : await discover(tab);
  const matches=list.filter(r=>r.info.path===msg.path).sort((a,b)=>Number(b.info.on)-Number(a.info.on));
  const current=await chrome.tabs.get(tab.id);
  if (!current.active || current.windowId!==tab.windowId) return {skipped:true};
  for (const match of matches) {
    const live=await ask(match.id,{type:'gemini:where'});
    if (live?.path!==msg.path || (!msg.keep && !live.on)) continue;
    const target=await chrome.tabs.get(match.id).catch(()=>null);
    if (target?.windowId!==tab.windowId || target.discarded) continue;
    await chrome.tabs.update(match.id,{active:true});
    return {ok:true};
  }
  if (!msg.keep) return {native:true};
  await chrome.tabs.create({windowId:tab.windowId,active:true,openerTabId:tab.id,url:origin+msg.path+msg.suffix});
  return {ok:true};
}
chrome.runtime.onMessage.addListener((msg,sender,respond)=>{
  if (sender.id!==chrome.runtime.id || sender.frameId!==0 || !sender.tab ||
      sender.origin!==origin || !msg?.type?.startsWith('gemini:')) return;
  if (msg.type==='gemini:visit' && (typeof msg.suffix!=='string'|| !/^(?:[?#].*)?$/.test(msg.suffix))) return;
  route(msg,sender.tab).then(respond,()=>respond({error:true}));
  return true;
});
