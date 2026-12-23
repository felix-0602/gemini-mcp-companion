# Gemini MCP Companion

**1.7** · [Optional read-only Git and ICT queries](server/README.md). Auto-read also controls these four tools. Install the servers separately.

[简体中文](README.md) · English · [Download](https://github.com/felix-0602/gemini-mcp-companion/releases/latest) · [Security](SECURITY.md#english)

This Chrome extension works with [MCP SuperAssistant](https://mcpsuperassistant.ai/) on the Gemini website. It inserts multiline filesystem results into the composer. Review each draft yourself or enable automatic replies for one conversation.

When auto-send is on, a normal click on another chat in the sidebar keeps the original chat in its own tab. The extension reuses matching tabs in the same window. Separate chats can read files without taking turns in a shared input box.

> Auto-read defaults to on. Auto-send defaults to off. Results appear on the page even before submission. Auto-send can share local file contents with Gemini. Start with a disposable folder that contains no secrets.

## When to use the companion

[MCP SuperAssistant 0.7.3](https://github.com/srbhptl39/MCP-SuperAssistant/blob/30bb2045e630d7db3547179f374c15af6f308924/pages/content/src/components/mcpPopover/mcpPopover.tsx#L1271-L1273) already provides Auto Execute, Auto Insert and Auto Submit. Enable MCP and Auto Insert in the composer menu to make Auto Submit available. See the [menu in a local test](docs/upstream.md#english). If those controls work for you, you can use them directly.

Some Gemini layouts use a Lexical composer. The MCP menu may be missing, or [Insert may leave an empty draft](https://github.com/srbhptl39/MCP-SuperAssistant/issues/227). This companion supplies separate controls and keeps auto-sending chats in independent tabs.

## Install

1. Install MCP SuperAssistant. Connect a read-only server named `filesystem` using the [demo setup](docs/setup.md#english). Check for `filesystem.list_allowed_directories` in its sidebar.
2. Download `gemini-mcp-companion-v1.7.0.zip` from [Releases](https://github.com/felix-0602/gemini-mcp-companion/releases/latest). Extract it to a folder you intend to keep.
3. Open `chrome://extensions/`. Enable **Developer mode** and choose **Load unpacked**. Select the extracted `GeminiInsert` folder containing `manifest.json`. For a Git checkout, select `extension/`.
4. Refresh [Gemini](https://gemini.google.com/app). Look for four Chinese buttons at the bottom left. Chrome lists the extension as **Gemini MCP Insert 修复**.

The extension needs no build step or API key. Install the proxy and server separately. Disable overlapping automation in MCP SuperAssistant to avoid duplicate requests.

## Try a read

Leave auto-send off. Click **启用本地文件** to insert the Chinese protocol prompt. Review and send it. When the reply finishes, look for a tool card marked **Result** and a draft containing `Allowed directories`. Verify the paths before sending the draft.

For the demo, ask Gemini to list the directory, read `hello.txt` and identify the bird. Review and send each result. The expected answer is `kingfisher`.

| Control | Behavior |
| --- | --- |
| 启用本地文件 | Append the tool protocol to this draft. Send it manually. |
| 自动读文件 | Run supported read cards from new replies. This preference persists across tabs. |
| 自动发送 | Submit eligible results after a two-second delay in this chat only. |
| 继续本轮 | Process cards from the latest reply. This can send results if auto-send is on. |

**开** means on. **关** means off. Press **Esc** in the relevant tab to stop auto-send. Disable auto-read to stop future automatic calls across tabs. Refreshing clears auto-send. A discarded or sleeping tab may stop processing.

## More information

[Setup](docs/setup.md#english) · [Troubleshooting](docs/troubleshooting.md#english) · [Technical reference](docs/reference.md) · [Tests and packaging](CONTRIBUTING.md) · [Changes](CHANGELOG.md)

This independent project has no affiliation with Google or MCP SuperAssistant. Changes to either interface may break the integration. The [MIT license](LICENSE) covers this repository.
