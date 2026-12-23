# 隐私与安全

[English](#english) · [返回首页](README.md)

## 文件内容会去哪里

1. MCP SuperAssistant 解析 Gemini 输出的调用。它通过你配置的代理和文件服务器读取文件。
2. 工具卡片将结果放在网页里。本补丁可以将结果填进输入框。**即使没有点击发送，网页和有权限访问该页面的其他扩展也可能读到内容。**
3. 手动发送或开启自动发送后，Gemini 会收到结果。文件名、路径和源代码都可能包含隐私信息。只读限制保护文件免于修改，无法阻止信息外发。

## 配置建议

开启自动读取后，插件也可执行 [research 白名单](server/README.md) 中的四种查询。只连接可信服务。目录权限、提交历史和差异内容都应在可分享范围内。

- 只开放专门的可分享目录。让文件服务器强制执行只读和目录边界。避免授权整个用户目录、密钥目录或带生产数据的项目。
- 只连接你信任的扩展、代理和工具服务器。插件按工具名称识别只读操作，无法验证服务器内部行为。
- 把网页、文件和模型生成的指令当作不可信输入。提示注入可能诱导模型请求更多文件。处理陌生资料时，关闭自动读和自动发送，逐次核对路径。
- 敏感关键词检查只覆盖部分路径和文本。它发生在读取之后、自动提交之前。它不阻止手动发送，也不保证发现所有秘密。
- 在需要停止的标签页按 Esc。要停止所有标签页的后续自动读取，关闭**自动读文件**。已开始的服务器调用可能继续完成。
- 如果秘密已发送，立即停止自动化，撤销或轮换相关凭据，并按提供方的数据管理流程处理已发送的内容。

## 权限与存储

| 范围 | 用途 |
| --- | --- |
| `https://gemini.google.com/*` | 读取工具卡片、编辑草稿、在开启自动发送时点击发送，并处理侧栏链接 |
| `storage` | 只持久化自动读文件开关 `autoFiles`。自动发送开关保存在当前网页内存里 |
| 标签页操作 | 服务工作线程查询同一窗口，在本扩展脚本之间传递对话路径、导航参数和开关状态。用户点击链接时，它会打开或激活 Gemini 标签页 |

本补丁未内置遥测或独立后端。路由消息不包含工具结果。手动插入失败时，补丁可能将结果写入系统剪贴板。自动回填不会使用这个剪贴板后备步骤。上游扩展、代理、浏览器及 Gemini 有各自的数据处理行为。

## 报告安全问题

若 GitHub 的 **Security** 标签提供 **Report a vulnerability**，请使用私密报告。若该入口不可用，请先提交不含敏感细节的 Issue 联系维护者。只提供版本、脱敏后的复现步骤和虚构样例。请勿公开真实对话、访问令牌、项目文件或含个人路径的日志。

## English

The upstream extension and MCP server read files. Results enter the page DOM and may be visible to page scripts and other extensions **before submission**. Sending shares them with Gemini. Read-only access prevents changes to files, but it cannot prevent disclosure.

Use a small directory containing only shareable files. Enforce read-only boundaries on the server. Untrusted content can prompt a model to request additional files. Tool names and partial secret checks cannot guarantee safety. Filters apply after reading and only to automatic submission. Disable both automation controls for unfamiliar content.

This extension runs on `https://gemini.google.com/*`. It saves only the auto-read preference in Chrome storage. Auto-send lives in the page. The service worker exchanges chat paths, link parameters and toggle state within a window to route sidebar clicks. It does not receive file results. Manual insertion may fall back to the clipboard. The companion has no analytics or separate backend.

Press Esc in the affected tab to stop auto-send. Turning off auto-read also disables auto-send across tabs. Calls already in progress can finish. Revoke exposed credentials promptly.

Use GitHub private vulnerability reporting when available. Otherwise open a minimal issue requesting private contact. Omit real conversations, files, credentials, sensitive logs and exploit details.
