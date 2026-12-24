The agent can answer questions about code in your workspace, suggest edits, and help explain errors. In comπle 2.0, the Go backend sends requests to the selected model provider and streams responses back to the editor through Wails events.

## Configure a provider

Choose a model in the editor and add a provider key in Settings if your chosen provider requires one. comπle can discover models for configured providers, and it supports custom OpenAI-compatible endpoints. Available models and usage depend on the provider and your account.

## Choose context and review edits

- Ask about the active file or add relevant project files to the conversation. Use **Context Inspector** to see the context prepared from a file.
- Use chat for questions and proposed changes, or request an inline edit while working in Monaco.
- Check the diff before applying an edit. Test and review generated code as you would any other change.

## Run a workspace task

Use **AI Agent → Workspace task** to search and read across a Git repository and propose edits for review. The task runner uses local Docker with Linux containers to verify the proposed snapshot before you apply edits.

In v2.0.7 on Windows, Git and Docker run in the background during workspace tests. Their results appear in the agent without opening separate console windows. [v2.0.7 release notes](https://github.com/iamkartik0704/compile/releases/tag/v2.0.7).

## Data and API keys

Prompts, workspace context, and attachments included in an AI request can be sent to the selected provider. Verify which files and context are included before sending sensitive material. Saved provider keys are encrypted at rest in comπle 2.0, with the encryption key held in the operating system’s keyring.

[Read how the provider streaming and key storage moved to Go](https://iamkartik0704.substack.com/p/why-i-rewrote-my-ides-backend-in).
