# Changelog

## 1.7.0

- Add four validated Git and ICT queries and opt-in result submission.
- Include optional Linux server sources, line selection and disconnect recovery.
- Include the previously local 1.6.x changes below.

## 1.6.1 (local)

- Recognize selected Git metadata, filter packed refs and display a persistent review reason.
- Bound combined drafts to 28,000 units, mark partial results and handle incomplete read placeholders.
- Ask for one call per turn and describe optional line and keyword queries on compatible servers.

## 1.6.0 (local)

- Retry a failed read after a transport disconnect. Preserve successful cards and stop if the user edits a draft or the request changes.
- Ask the upstream sidebar to reconnect when it reports a disconnected or error state.
- Explain bounded file reads in the starter prompt and cover failure and cancellation paths in Chromium.

## 1.5.0

First public release. The version follows the original unpacked extension.

- Keep an auto-sending conversation in its own tab when following Gemini sidebar links.
- Reuse a matching tab in the same window and keep results in the originating composer.
- Include multiline insertion, read-only card automation, optional submission and a manual resume button.
- Provide a disposable filesystem example and a local Chromium test suite.

The browser integration depends on Gemini's DOM and the card layout tested with MCP SuperAssistant 0.7.3. The controls and bundled prompt are in Chinese.
