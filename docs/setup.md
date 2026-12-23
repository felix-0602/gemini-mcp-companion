# 让 Gemini 读取一个演示文件

[English](#english) · [返回首页](../README.md)

本例适用于 Linux、Bash、Node.js 24 和 npm。它在临时目录里创建一个单独的 `demo-files` 文件夹。代理只在本机监听。首次运行时，`npx` 会下载并执行两个指定版本的第三方包。

如果你已经有可用的 `filesystem` 只读服务，请跳过搭建步骤。不要在同一个端口启动两份代理。

## 1. 准备文件和代理

安装 [MCP SuperAssistant](https://mcpsuperassistant.ai/)。从 GitHub 的 [v1.5.0 源码包](https://github.com/felix-0602/gemini-mcp-companion/archive/refs/tags/v1.5.0.zip) 解压仓库，或使用 Git 克隆。扩展安装包只包含运行所需文件和许可证。

在仓库根目录打开终端。确认 Node.js 主版本至少为 24。检查[示例生成脚本](../examples/make-demo.mjs)后运行下面的命令。

```bash
node --version
demo=$(mktemp -d)
node_script="$PWD/examples/make-demo.mjs"
cd "$demo"
node "$node_script"
npx --yes @srbhptl39/mcp-superassistant-proxy@0.1.9 \
  --config ./config.json --host 127.0.0.1 --port 3006 \
  --cors chrome-extension://kngiafgkdnlkgmefdafaibkibegkcaef https://gemini.google.com \
  --logLevel none
```

终端会打印演示目录。保留这个终端窗口。`config.json` 位于授权目录外，文件服务器以 `--read-only --confine-roots` 运行。

`--cors` 参数包含 Chrome 商店版 MCP SuperAssistant 的扩展 ID。如果使用别的构建，先在 `chrome://extensions/` 核对它的 ID。请勿将本补丁的 ID 填入该位置。CORS 不能替代身份验证，请勿将代理暴露到公网或不可信局域网。

## 2. 确认连接

在 MCP SuperAssistant 的服务器设置中选 SSE，地址填 `http://127.0.0.1:3006/sse`。点击重新连接。确认侧栏显示 **Connected**，并且 `filesystem` 组中出现 `list_allowed_directories`。如果扩展只显示 `read_text_file` 这类无前缀名称，请核对配置中的 `mcpServers.filesystem`。

按[安装说明](../README.md)加载本补丁。先保持自动发送关闭，在新对话里点击**启用本地文件**，然后发送说明。检查目录查询的结果。只应出现本次创建的 `demo-files` 目录。

## 3. 读取文件并停止

让 Gemini 先列目录，再读取 `hello.txt`。每次回传前查看草稿。最后一次文件读取应包含 `The demo bird is a kingfisher.`。

回到代理终端按 Ctrl+C 停止。临时目录可手动删除。要改用自己的数据，请先筛选可分享文件，再把生成的 `config.json` 中最后一个路径换成对应绝对路径。用同一条代理命令重启，并再次核对允许目录。不要把生成的配置提交到公开仓库。

## English

Use Linux, Bash, Node.js 24 and npm. If a read-only `filesystem` server already works, skip this setup. The example uses a temporary folder and downloads two pinned packages with `npx`. Review [the generator](../examples/make-demo.mjs) first.

Install [MCP SuperAssistant](https://mcpsuperassistant.ai/). Run the command block above from a Git checkout or an extracted [source archive](https://github.com/felix-0602/gemini-mcp-companion/archive/refs/tags/v1.5.0.zip). Leave the terminal open. The generator creates a read-only demo folder and a proxy configuration outside that folder.

The Chrome extension ID in the command belongs to MCP SuperAssistant. Check your build's ID if it differs. Keep the proxy on loopback. CORS does not authenticate local clients.

In MCP SuperAssistant, connect via SSE at `http://127.0.0.1:3006/sse`. Look for **Connected** and the `filesystem` tool group. [Load the companion](../README.en.md) and keep auto-send off. Send the protocol prompt. Check that the only allowed directory is the temporary `demo-files` folder. Ask Gemini to read `hello.txt` and look for `The demo bird is a kingfisher.` in the result.

Press Ctrl+C in the proxy terminal to stop it. Delete the temporary folder when done. If you replace the final path in `config.json`, use an absolute path to a folder you can share. Restart the proxy and verify the directory list again.

## 相关资料

- [MCP SuperAssistant 入门手册](https://mcpsuperassistant.ai/docs/getting-started/introduction)
- [文件服务器源码与参数](https://github.com/modelcontextprotocol/servers/tree/main/src/filesystem)
- [Chrome 加载本地扩展](https://developer.chrome.com/docs/extensions/get-started/tutorial/hello-world#load-unpacked)
