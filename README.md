# Gemini MCP Companion

**1.7** · [可选的只读 Git 和 ICT 查询服务](server/README.md#中文)。自动读文件开关也控制四种受限查询。浏览器安装包不含服务端。

简体中文 · [English](README.en.md) · [下载安装包](https://github.com/felix-0602/gemini-mcp-companion/releases/latest) · [隐私与安全](SECURITY.md)

给 Gemini 网页版和 [MCP SuperAssistant](https://mcpsuperassistant.ai/) 配套的 Chrome 扩展。它把文件工具的多行结果填回 Gemini 输入框。你可以先检查草稿，也可以让某个对话连续读取文件并自动回传结果。

如果你想让一个对话查代码、另一个对话读文档，可以让两个标签页各自工作。点左侧会话列表时，开启自动发送的对话保留在原标签页。切回时，扩展优先复用同一窗口里的对应标签页。

> **先用演示目录测试。** 自动读文件默认开启，自动发送默认关闭。读取结果会显示在网页中。打开自动发送后，文件内容可能直接发给 Gemini。请只授权可分享的目录。

## 什么时候需要这个补丁

[MCP SuperAssistant 0.7.3](https://github.com/srbhptl39/MCP-SuperAssistant/blob/30bb2045e630d7db3547179f374c15af6f308924/pages/content/src/components/mcpPopover/mcpPopover.tsx#L1271-L1273) 已有 Auto Execute、Auto Insert 和 Auto Submit。在输入框旁的 MCP 菜单里启用 MCP 和 Auto Insert 后，Auto Submit 才可用。见[官方菜单位置与测试截图](docs/upstream.md)。若官方控件能正常运行，你可以直接使用它们。

部分 Gemini 页面换用了 Lexical 编辑器，输入框旁的 MCP 菜单可能缺失，或出现 [Run 成功但 Insert 留空](https://github.com/srbhptl39/MCP-SuperAssistant/issues/227)。这个补丁为这种页面提供独立控件，还能让多个会话各自回传结果。

## 第一次安装

1. 安装 [MCP SuperAssistant](https://mcpsuperassistant.ai/)。按[只读演示教程](docs/setup.md)连接名为 `filesystem` 的 MCP 服务。已有这个服务的用户可直接检查侧栏中是否出现 `filesystem.list_allowed_directories`。
2. 从 [Releases](https://github.com/felix-0602/gemini-mcp-companion/releases/latest) 下载 `gemini-mcp-companion-v1.7.0.zip`。解压到一个长期保留的位置。
3. 在 Chrome 地址栏输入 `chrome://extensions/`。开启开发者模式，点击**加载已解压的扩展程序**，选择包含 `manifest.json` 的 `GeminiInsert` 文件夹。用 Git 克隆仓库时，选择 `extension/`。
4. 刷新 [Gemini](https://gemini.google.com/app)。左下角应出现四个按钮。Chrome 扩展列表里的名称是 **Gemini MCP Insert 修复**。

扩展本身无需构建，也不要求填入 API 密钥。MCP SuperAssistant、代理和文件服务器分别安装。为避免重复调用，请关闭上游扩展里重叠的自动执行、插入和提交选项。

## 验证第一轮读取

保持**自动发送 · 关**。点击**启用本地文件**，检查输入框里的工具说明，然后手动发送。等 Gemini 完成回复，工具卡片应显示 `Result`，输入框应出现含 `Allowed directories` 的结果。核对路径后再发送。

如果你使用了演示目录，可以继续问：

> 请用 filesystem.list_directory 列出获准目录的第一层，再用 filesystem.read_text_file 读取 hello.txt。返回文件中提到的鸟名。没有收到工具结果前不要猜。

每轮检查草稿并发送。文件中写的是 `kingfisher`。如果没看到工具卡片，先查[故障排除](docs/troubleshooting.md)。

## 日常使用

| 左下角按钮 | 作用 | 生效范围 |
| --- | --- | --- |
| 启用本地文件 | 将工具调用说明追加到草稿，等你发送 | 当前输入框 |
| 自动读文件 | 在新回复结束后依次执行允许的只读卡片，将结果合并到空草稿 | 默认开。偏好在同一浏览器配置的标签页间同步 |
| 自动发送 | 检查结果后等待 2 秒，再点击发送 | 默认关。仅当前标签页的当前对话 |
| 继续本轮 | 处理最新回复的已有卡片，适合刷新后接续 | 若已开启自动发送，也会尝试回传 |

**需要中断时，在对应标签页按 Esc。** 这会关闭该页自动发送，已经发出的内容无法撤回。要停止后续自动读取，请关闭**自动读文件**。关闭它也会关闭各页的自动发送。

打开自动发送后，用普通左键点 Gemini 侧栏中的其他对话。新对话需要单独开启自动发送。请保留原标签页，浏览器休眠、回收页面或网络中断都可能暂停任务。刷新后自动发送恢复关闭。

## 文档与开发

- [搭建只读演示环境](docs/setup.md) · [排查连接、卡片和后台问题](docs/troubleshooting.md)
- [工具范围、调用限制与工作原理](docs/reference.md) · [隐私与安全](SECURITY.md)
- [运行测试、打包和贡献](CONTRIBUTING.md) · [版本记录](CHANGELOG.md)

此项目独立维护，与 Google 和 MCP SuperAssistant 无隶属关系。扩展依赖网页和工具卡片的 DOM 结构。上游改版可能影响兼容性。项目代码采用 [MIT 许可证](LICENSE)。
