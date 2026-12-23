# How Gemini MCP Companion works

[中文首页](../README.md) · [English overview](../README.en.md)

## Components

```mermaid
flowchart LR
    G[Gemini reply] --> M[MCP SuperAssistant card]
    C[Companion] -->|Run| M
    M --> P[Local proxy]
    P --> F[Filesystem server]
    F -->|Result via proxy| M
    M -->|Result text| C
    C --> D[Gemini draft]
    D -->|Manual or opt-in send| G
```

[insert.js](../extension/insert.js) operates on the DOM. It looks for the latest exchange, a settled model response and a matching tool card. It verifies the tool name in both the label and results panel. It takes the text from the rendered result, expands long previews and uses a plain-text paste event for the editor. A fallback handles editors that ignore paste.

[router.js](../extension/router.js) handles sidebar navigation. It asks this extension's content scripts in the same window which Gemini paths they serve. It prefers a matching active automation tab. It opens a new tab when the current conversation needs to keep running and the requested path has no match. It does not switch tabs when a tool finishes.

[protocol.txt](../extension/protocol.txt) mirrors the Chinese prompt embedded in the content script. The package script checks that both copies match. The upstream extension parses JSONL. The companion does not implement an MCP transport.

## Automatic reads

All names use the `filesystem.` prefix. The allowlist contains the following suffixes.

| Purpose | Suffixes |
| --- | --- |
| Discover roots | `list_allowed_directories` |
| Inspect directories | `list_directory`, `list_directory_with_sizes`, `directory_tree` |
| Find paths and metadata | `search_files`, `get_file_info` |
| Read text | `read_file`, `read_text_file`, `read_multiple_files` |

A user send, a verified automatic send or **继续本轮** arms one reply. The extension processes recognized cards in display order and combines successful results into `function_result` blocks. It skips unsupported cards such as browser tools and `read_media_file`. Mixed replies require manual submission. Manual **Insert** remains independent of the automatic allowlist.

## Limits in v1.5.0

| Check | Behavior |
| --- | --- |
| Wait for a turn | The scan expires after 10 minutes. A settled reply has up to 15 seconds to produce a recognized card. |
| Card execution | The extension stops waiting after 45 seconds per card. The server may still finish. |
| Combined result | More than 200,000 JavaScript string units including wrappers requires manual selection. Gemini may impose a lower limit. |
| Draft | A nonempty composer prevents automatic insertion. The send check compares normalized text and then checks exact draft stability during the two-second delay. |
| Paths | Auto-send expects absolute paths starting with `/` except for the root listing. Windows drive paths require manual review. |
| Repetition | An immediately repeated request signature or a proposed 21st automatic submission turns off auto-send. A manual send or explicit resume starts a fresh count. |
| Scope | Auto-read is shared across tabs. Auto-send belongs to one conversation in one document. Reload, navigation away, or closing the tab clears it. |

Gemini's sidebar and composer markup may change. Tab throttling and suspension can delay or interrupt automation. There is no durable task queue. The extension never retries a failed submit by sending a second copy.
