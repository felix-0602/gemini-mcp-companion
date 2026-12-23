# Contribute to Gemini MCP Companion

Use a synthetic chat when reporting a change. Remove personal paths, account identifiers, tool output and file contents from screenshots or logs. Follow the [security policy](SECURITY.md) for private reports.

## Run the unpacked extension

Open `chrome://extensions/`, enable Developer mode and load `extension/`. Reload the extension and refresh the Gemini tab after editing the runtime files. If the prompt changes, update both `extension/protocol.txt` and the string in `extension/insert.js`.

## Test your changes

Use Node.js 24 with npm. Run these commands in a checkout.

```bash
node --check extension/insert.js
node --check extension/router.js
cd tests
npm ci --ignore-scripts
npx --no-install playwright-core install chromium
npm test
```

On an Ubuntu 24.04 runner, use `npx --no-install playwright-core install --with-deps chromium` to install the native browser dependencies.

The tests serve synthetic cards on loopback and load a temporary copy of the extension into Chromium. They replace the Gemini origin only in the temporary copy. They use plain-text and rich-text Lexical editors. No Google login, proxy or project files are required. The tests cover separate conversations, tab reuse, stopping with Esc, manual review and a private path. They cannot detect changes to the live Gemini DOM.

For browser changes, include the browser version, the upstream extension version and a minimal test using the [demo directory](docs/setup.md). Verify that results stay in the originating conversation. Document what you could not test.

## Build the release archive

From the repository root, run the following with Python 3.9 or newer.

```bash
python3 scripts/package.py
cd dist
sha256sum -c SHA256SUMS
```

The archive contains a `GeminiInsert` directory with the manifest, two scripts, the protocol prompt and the MIT license. Use the version in the manifest as the release tag with a leading `v`. Update the download links in both READMEs and the demo guide when changing versions.
