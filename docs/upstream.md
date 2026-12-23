# 官方扩展的 Auto Submit 在哪里

MCP SuperAssistant 0.7.3 把执行开关放在**输入框旁的 MCP 菜单**。侧栏 Settings 中的秒数只设置延迟。如果你同时安装了 Companion，先关闭它的自动读文件和自动发送，再单独测试官方扩展。

1. 点击输入框旁的 **MCP**。
2. 开启 **MCP** 和 **Auto Insert**。此时 **Auto Submit** 应可以选择。
3. 如果只想自动填入草稿，请保持 **Auto Submit** 关闭。开启后，结果可能发送到当前对话。**Auto Execute** 单独控制工具执行。

以下截图来自本地 Chromium 测试页，只使用模拟结果。它展示了上游适配器修复后的菜单位置。它不是实际 Gemini 对话，也不表示官方已经发布修复。

![模拟输入框旁的 MCP 按钮及已可选择的 Auto Submit 控件](upstream-lexical.png)

## 菜单缺失或 Insert 留空

在部分新版 Gemini 页面，输入框标有 `data-lexical-editor="true"`，原来用于挂载按钮的容器不存在。此时重装同一版本可能没有效果。上游 [Issue #227](https://github.com/srbhptl39/MCP-SuperAssistant/issues/227) 记录了工具执行成功但 Insert 没有写入文字的情况。

本地对照测试使用上游提交 [30bb204](https://github.com/srbhptl39/MCP-SuperAssistant/tree/30bb2045e630d7db3547179f374c15af6f308924) 和 Lexical 0.54.0。测试直接检查编辑器内部的文本。原版返回成功时，编辑器仍为空。修改后，普通文本编辑器保留了换行，富文本编辑器保留了已有草稿。拒绝粘贴的测试返回失败。这个测试没有发起真实模型请求。

## English

In MCP SuperAssistant 0.7.3, open the MCP popover beside the composer. Enable MCP and Auto Insert to make Auto Submit selectable. The sidebar delay fields only change timing. Avoid running two automation systems at once.

The screenshot shows an isolated Chromium fixture with the patched upstream adapter and a synthetic result. It demonstrates the control placement and editor behavior. It does not establish an upstream release or a successful live submission.

The popover shown here is from [MCP SuperAssistant](https://github.com/srbhptl39/MCP-SuperAssistant), copyright 2025 Saurabh Patel, under the [MIT license](https://github.com/srbhptl39/MCP-SuperAssistant/blob/30bb2045e630d7db3547179f374c15af6f308924/LICENSE).
