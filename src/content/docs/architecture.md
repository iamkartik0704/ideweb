comπle 2.0 uses **Go and Wails v3** for the desktop backend. The editor still runs on React, Vite, and Monaco. On Windows, Wails displays that interface in WebView2 instead of shipping a bundled Chromium browser with the installer.

## How the editor talks to Go

1. React calls the editor’s existing `window.api` interface when you open a file, start a terminal, or ask the agent a question.
2. The `wailsApiBridge.js` adapter forwards those calls through generated Wails bindings.
3. The Go services registered in `main.go` handle desktop tasks such as file dialogs and delegate backend work to packages under `internal/`. Wails events carry file changes, terminal output, and AI response chunks back to the editor.

Keeping the renderer’s API in place let the backend move over one feature at a time. The desktop build embeds the compiled frontend in the Go executable.

## What the backend handles

- **Workspace and Git.** The Go backend serves file operations, watches for workspace changes, and runs Git commands for the editor’s source control and history tools.
- **Terminal and debugging.** Go manages pseudoterminal sessions and debugger subprocesses. Language servers provide completions, diagnostics, and navigation in Monaco. These tools depend on which runtimes and servers you have installed.
- **AI.** Go streams responses from the selected provider. The editor receives incremental updates through Wails events.
- **Docker runs.** The desktop app and the separate HTTP sidecar share the Go packages that handle workspace files and Docker execution. The browser edition runs the Linux desktop build and displays it through noVNC.

## Files, execution, and credentials

- **Workspace access.** The workspace filesystem service opens the selected folder with Go’s `os.OpenRoot` and resolves workspace paths relative to that handle.
- **Docker isolation.** Docker-backed runs use disposable containers with networking disabled and limits on resources, runtime, and output. The integrated terminal runs your local shell.
- **Provider keys.** The app encrypts saved provider keys at rest with AES-256-GCM. The operating system’s keyring holds the encryption key. AI requests can include workspace context or attachments you choose to send to your provider.

## Install comπle v2.0.4 preview

- **Windows x64.** Run the `.exe` installer. The app uses the Microsoft Edge WebView2 Runtime. SmartScreen may flag the unsigned preview installer.
- **macOS 13 or later.** Open **Apple menu → About This Mac** to check whether your Mac has Apple Silicon or an Intel processor. Unzip the matching package and move `Compile.app` into **Applications**. These preview builds use ad hoc signing and have not been notarized by Apple. [Apple’s guide to opening apps safely](https://support.apple.com/en-us/102445).
- **Linux x64.** Choose the `.deb` for Debian-based distributions or the portable `.tar.gz`. Both require GTK 4 and WebKitGTK 6.0. The Debian package declares those dependencies so your package manager can install them when they are available.

Compare your file’s hash with the [published SHA-256 checksums](https://github.com/iamkartik0704/compile/releases/download/v2.0.4-preview/SHA256SUMS.txt) before installing. If the checksum differs, discard the download. Language servers, compilers, debuggers, and Docker have their own setup requirements.

## Read more

- [Kartik’s migration write-up on Substack](https://iamkartik0704.substack.com/p/why-i-rewrote-my-ides-backend-in)
- [comπle v2.0.4 preview release notes and downloads](https://github.com/iamkartik0704/compile/releases/tag/v2.0.4-preview)
- [comπle’s frontend adapter at v2.0.0](https://github.com/iamkartik0704/compile/blob/91c90a5a83e31e49ac085a64b3e270fdf6468152/src/renderer/src/services/wailsApiBridge.js)
- [How the Wails v3 architecture works](https://v3.wails.io/concepts/architecture/)
