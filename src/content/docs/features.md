comπle brings the editor, terminal, source control, and AI agent into one desktop workspace. In v2.0.0, React and Monaco still handle the editing interface while Go services handle desktop work through Wails v3.

## Work in a project

- Open a folder, browse its file tree, and work across editor tabs and split panes. A Go file watcher keeps the explorer in sync with changes on disk.
- Run commands from the integrated terminal. comπle manages the shell session through its Go pseudoterminal service.
- Review repository history and work with Git from the editor. The Git service runs the Git executable against the active workspace.

## Navigate and debug code

- Use the **Codebase Visualizer** to inspect file dependencies in 2D or 3D and open a file from the map.
- Set up language servers for completions, diagnostics, and navigation. C and C++ support uses **clangd** and can work with a `compile_commands.json` compilation database.
- Debug supported JavaScript, Python, and C/C++ programs with the matching runtime and debugger installed.
- Use the **DSA Explainer** to step through a supported algorithm and inspect the active line, variable values, and data structures. Use Docker-backed runs when you need isolated execution.

## Work with the agent

Ask about your project, request an inline suggestion, or review proposed changes in the editor. The agent streams responses from the selected provider through the Go backend. You can inspect context details and review edits before applying them.

## Current desktop release

Compile v2.0.9 is available for Windows x64, macOS on Apple Silicon and Intel, and Linux x64. Background workspace tasks with personal API keys remain available through the dedicated private pilot build. [Read the v2.0.9 release notes](https://github.com/iamkartik0704/compile/releases/tag/v2.0.9).

## What’s new in v2.0.8

When the hosted model is busy, Compile AI queues requests and displays their waiting status in the agent. Each metered request is settled once, even if the client retries it.

[Read the v2.0.8 release notes](https://github.com/iamkartik0704/compile/releases/tag/v2.0.8).

## Workspace and replay tools

- **AI workspace tasks** can search the repository, prepare edits for review, and test changes with local Docker.
- **CI failure replay** lets you capture and rerun failed tests for C/C++, Python, Node.js, Go, and Rust.
- **C++ debug replays** can be exported as JSON or shared as a read-only HTML file that opens offline.

[Read the v2.0.0 migration write-up](https://iamkartik0704.substack.com/p/why-i-rewrote-my-ides-backend-in).

### Personal-key background tasks

In the private pilot, queue a Node.js workspace task, close Compile, and return to review its diff and test results. Google Gemini and Groq have passed live staging runs. OpenRouter, Anthropic, DeepSeek and OpenAI have automated integration coverage, with live verification pending. A Compile cloud day pass covers task starts, and the provider bills model usage separately. Access requires an approved account and a dedicated build. [Read the pilot guide](https://github.com/iamkartik0704/compile/blob/main/docs/cloud-workspace.md).
