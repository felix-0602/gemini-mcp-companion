# 排查文件调用问题

[English](#english) · [返回首页](../README.md)

先关闭自动发送，用演示目录逐步检查。按第一个没出现的结果定位问题。

| 现象 | 处理方法 |
| --- | --- |
| 左下角没有四个按钮 | 在 `chrome://extensions/` 找到 **Gemini MCP Insert 修复**，确认已启用。重载扩展，再刷新 Gemini 标签页。 |
| 侧栏没有 Connected | 检查代理终端是否还在运行。确认 SSE 端口、路径和来源 ID 与[演示配置](setup.md)一致。 |
| 已连接，但 Gemini 说没有工具 | 点击**启用本地文件**并发送插入的说明。新对话需要重新提供协议。若按钮无法插入，可手动复制 [protocol.txt](../extension/protocol.txt)。 |
| 回复只显示代码 | 检查 Gemini 是否输出完整的 `jsonl` 围栏代码块。核对上游扩展的站点访问权限和工具开关。 |
| 卡片报 Connection closed | 从 1.6.0 起会等待 2 秒和 6 秒，最多重试两次。侧栏明确断线时会请求重连。持续失败时检查代理，若在整读大文件，先用 get_file_info 查看大小，再用 read_text_file 的 head 或 tail 读取少量行。 |
| 提示 Tool not found | 核对服务名为 `filesystem`。卡片中的完整名称应与上游工具列表一致。 |
| 开了自动读，旧卡片没有动 | 打开开关不会重放历史回复。清空或保存草稿后，点**继续本轮**。它只处理最后一轮。 |
| 已有 Result，草稿为空 | 先检查输入框是否已有文字。然后试一次卡片的 **Insert**。仍无效时，展开完整结果再用 **Copy** 粘贴。 |
| 显示需核对 | 查看按钮上的原因。配置、私密路径、异常格式或混合工具需要人工检查。不要把凭据发送给模型。 |
| 让你跑脚本再粘贴 | 查时间用 get_file_info，查文件用 read_text_file。若服务器支持 start_line、end_line 和 contains_any，可直接查询行号和关键词。每轮只调用一次。没有终端工具时不会执行脚本。 |
| 已填入但没发送 | 看左下角的短提示。检查自动发送、路径、重复请求、附件、敏感文本和输入框改动。确认可分享后再手动发送。 |
| 切换后任务中断 | 在原会话开启自动发送，用普通左键点击侧栏对话。保留原标签页。页面被回收后请重新核对会话和草稿，再决定是否继续。 |
| 同一结果出现两次 | 检查是否加载了两个补丁副本或开启了上游自动化。仅保留一套执行与发送逻辑。 |

## 更新或卸载

更新前先保存草稿并暂停自动化。将新版运行文件替换到原安装文件夹。在 Chrome 扩展管理页重载一次，再刷新所有 Gemini 标签页。检查版本号和开关状态。

卸载时，在扩展管理页移除 **Gemini MCP Insert 修复** 并刷新网页。另行停止本地代理。卸载不会清除已发送到 Gemini 的内容。

## English

1. If the controls are missing, reload the unpacked extension and refresh Gemini.
2. If **Connected** is missing, check the proxy terminal, SSE URL and upstream extension ID against the [demo](setup.md#english).
3. If Gemini cannot see tools, send [protocol.txt](../extension/protocol.txt) in this chat. Check for a fenced `jsonl` response and the exact `filesystem.` names.
4. If a card predates the toggle, review the draft and use **继续本轮**. This targets only the latest reply.
5. If insertion fails, save any draft and try **Insert**. Expand and copy the full result as a fallback.
6. If submission pauses, check for edits, attachments, repeated calls, unsupported tools or sensitive content. Review the result before sending manually.
7. Keep active tabs open. If the browser discarded a tab, recheck its contents and controls before resuming. Disable duplicate automation in other extensions.

To update, save drafts, stop automation, replace files in the same folder, reload the extension and refresh Gemini. To uninstall, remove the companion in Chrome, refresh the page and stop the local proxy separately. Previously submitted content stays in Gemini.
