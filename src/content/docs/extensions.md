The **Extensions** panel is a directory of integrations built into comπle. Enabling an item turns on the corresponding editor feature. comπle does not run a general-purpose VS Code extension host or install arbitrary `.vsix` packages from this panel.

## Find and enable an integration

1. Open the **Extensions** panel in the desktop IDE.
2. Browse **Explore** or use the search field to find an integration or theme.
3. Enable the item you want. **Installed** shows the enabled entries.

## What you can enable

- **Language support.** The catalog includes TypeScript, Python (Pyright), Java, C/C++ (clangd), Go (gopls), and Rust Analyzer. Install the language server or toolchain where required.
- **Editor tools.** Use the formatting, diagnostics, Git, Docker, HTTP request, or Live Server tools provided by comπle.
- **Themes.** Open **Settings → Workbench → Color Theme** to choose comπle Dark, Dark Plus, Light Modern, Dracula, or the forest-green `0x43423035` theme. You can also activate a theme from **Extensions**.

In v2.0.0, native integrations such as language servers, Git, and developer tools are managed by Go services through Wails v3.
