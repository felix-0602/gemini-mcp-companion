# Optional Linux MCP services

[中文](#中文) · [Browser extension](../README.en.md)

These two stdio services are optional and separate from the Chrome ZIP. Only install them for trusted, shareable projects. They use Node 24. From the source checkout, install the SDK under the server directory. The filesystem dependency is only needed for the file guard.

```sh
npm install --prefix server/proxy --ignore-scripts @modelcontextprotocol/sdk@1.32.3
npm install --prefix server/fs --ignore-scripts @modelcontextprotocol/server-filesystem@2.5.0
```

The research service also needs Linux user namespaces, /usr/bin/bwrap, prlimit, Git and Python 3. It targets a specific project layout. The first argument is a trusted Git checkout containing kit/ict.py, problems/ and scratch/judge_ranking/. The second is the associated kernel checkout. The ICT CLI and project data are not distributed. The two Git queries work without the CLI. The service loads extension/queries.js from the same checkout. Keep the two directories together.

Example entries for an MCP SuperAssistant proxy configuration, using placeholders to replace with absolute paths. Remove either service if unused. Keep the proxy on loopback and restrict allowed browser origins.

```json
{
  "mcpServers": {
    "research": {
      "command": "/usr/bin/node",
      "args": ["/opt/companion/server/research.mjs", "/projects/ict", "/projects/kernel"]
    },
    "filesystem": {
      "command": "/usr/bin/node",
      "args": ["/opt/companion/server/filesystem-guard.mjs", "/projects/ict", "/projects/kernel"]
    }
  }
}
```

Restart the proxy, refresh tools in the upstream sidebar, reload the unpacked extension and refresh Gemini. Send the starter protocol in the intended conversation. Verify one result with auto-send off. Enable automatic submission only if both the tools and the results can be shared. Use the exact prefixes shown here. Example for one request in the assistant's reply:

```jsonl
{"type":"function_call_start","name":"research.git_log","call_id":1}
{"type":"description","text":"Recent commits"}
{"type":"parameter","key":"repo","value":"kernel"}
{"type":"parameter","key":"count","value":5}
{"type":"function_call_end","call_id":1}
```

| Tool | Accepted input |
| --- | --- |
| research.git_log | repo is ict or kernel. Optional problem and count (1–30, default 10). Summaries on HEAD. |
| research.git_diff | repo, optional problem, base and target commit IDs (7–40 lowercase hex digits, target requires base). Defaults to tracked changes vs HEAD. mode defaults to stat. patch requires a problem. |
| research.ict_status | Optional lowercase problem slug. Reads local status and the decision card. |
| research.ict_score_diff | problem, before and after. Only JSON filenames in scratch/judge_ranking. No paths or symlinks. |

These commands use fixed executables and arguments without a shell. The sandbox mounts /usr and both projects read-only, with isolated networking. There is no unsandboxed fallback. Each query has a 20-second timeout and a 2 MiB output buffer. Results above 24,000 characters are shortened. Two queries can run at a time. A rejected or failed query returns an error. Review issues locally. Only point this service at trusted repositories because it runs their CLI and Git reads repository configuration. Source, history and status may contain private data, and credential pattern matching is incomplete.

The separate file guard wraps the official read-only filesystem server. It retries lost connections, checks whole-text reads against 190,000 bytes and adds optional numbered-line selection to filesystem.read_text_file. Use start_line and end_line (inclusive, one-based), contains_any (up to 32 literal strings), and max_matches (up to 300). Do not combine these with head or tail. Large reads and partial results are labeled.

## 中文

这两个可选服务随源码发布。浏览器 ZIP 仅包含插件。按上面的命令安装依赖，在代理配置中填写本地绝对路径。只连接可信且允许分享的仓库。research 需要 Linux、Bubblewrap 和两个仓库。ict 命令还需要已有的项目工具链，开源包不含项目数据和工具链。

- git_log 查询当前分支最近提交。git_diff 默认查看已跟踪文件的改动统计。指定 problem 后可选 patch 模式。
- ict_status 读取总览或单题状态。ict_score_diff 只接受排名目录内的两个快照文件名和题名。
- 没有通用终端入口。查询不会启动构建、设备测试或提交。隔离环境不可用时直接报错。
- filesystem 提供只读文件、断线重试与行号筛选，可单独启用。更新后重启代理、刷新工具列表，加载新版扩展，并在对应会话发送左下角的工具说明。
- 开启自动发送前，先确认结果可以分享。敏感词检查无法覆盖所有秘密。
