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

## Background workspace tasks pilot

Approved pilot accounts can use a dedicated Compile build to run Node.js workspace tasks in the background. Select **Compile AI (credits) → Workspace task → Run in background**. After the task is queued, you can close Compile. Open **Cloud tasks** after signing back in to review the proposed diff and test results. Proposed edits require your approval.

The pilot uploads eligible saved workspace files to run tests in an isolated cloud sandbox. Model calls use Compile AI credits. Review results are retained for up to 24 hours. [Background workspace task details](https://github.com/iamkartik0704/compile/blob/main/docs/cloud-workspace.md).

## Data and API keys

Prompts, workspace context, and attachments included in an AI request can be sent to the selected provider. Verify which files and context are included before sending sensitive material. Saved provider keys are encrypted at rest in comπle 2.0, with the encryption key held in the operating system’s keyring.

[Read how the provider streaming and key storage moved to Go](https://iamkartik0704.substack.com/p/why-i-rewrote-my-ides-backend-in).


## Personal API keys in the private pilot

Approved accounts can use a dedicated pilot build with a configured Gemini project key. In **Workspace task**, select **Run in background · Personal API key**, choose Gemini, and wait for the queued confirmation before closing Compile. Reopen **Cloud tasks** to review the diff and test results before applying changes.

A cloud day pass costs 20,000 Compile credits and covers four task starts within 24 hours. The provider bills model usage separately. A task that starts uses one pass start, even if it later fails or is canceled. Availability is limited to approved pilot accounts and the public download does not include this pilot.

DeepSeek and OpenAI integrations are included in the pilot code, but live verification with their own provider keys is still pending. [Pilot details](https://github.com/iamkartik0704/compile/blob/main/docs/cloud-workspace.md).
