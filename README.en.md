# Susume

[繁體中文](README.md) | English

![Susume cover: Erwin shouting “My soldiers, rage!”](docs/cover.jpg)

Susume is a Work Status extension for OpenChamber. After an agent finishes a turn, Susume uses Jev to check whether the final reply explicitly leaves work unfinished. If the agent can continue without user input, Susume prompts the same agent to resume.

Susume bases its decision solely on the reply. It does not read or update TODOs, or verify files, commands, or other external results.

## Getting started

1. Install the extension and grant permissions for the local service, read-only OpenCode access, and session control.
2. Open **Susume** from the right-hand extension rail (on mobile, use the Susume workspace tab). Choose a provider, fill in its fields, and select **儲存設定** (Save settings). Leave the key field blank to keep that provider’s saved key.
3. In the main conversation, open **Work Status → Susume**, confirm where replies will be sent, and enable automatic review. Susume checks the most recently completed turn when enabled, then checks each turn that finishes normally. Do not use it alongside the built-in Goal feature or any other auto-continuation feature.

### Review providers

- **OpenRouter** (default) and **TypeSafe** use `jev-latest`; each has its own key field.
- **OpenCode Zen** uses the paid `jev-1.13` model through the Console’s System One API. Signing in to OpenCode is not the same as providing an API key.
- **Custom System One**: Enter the full URL (for example, `http://127.0.0.1:8011/v1/systemone`) and model ID. HTTPS and local HTTP are supported. Susume does not append a path or follow redirects. Choose Bearer authentication if the endpoint requires a key, and enter a new key when changing hosts. Otherwise, choose no authentication.

After changing the review destination, re-enable automatic review in Work Status.

### Replay a review without continuing

To see how Jev evaluates a turn without automatically continuing it, select **只重播判定** (Replay review only) under **Work Status → Susume**. This still sends the last turn’s final reply to the provider shown in the panel. It displays all four judgments and any scores Jev returns, and distinguishes between a request that was not sent, a failed request, and a missing judgment. Replay does not change review state, enable auto-continuation, or send a continuation prompt.

## Jev decision table

Jev answers four yes-or-no questions about the same final reply: Is the work complete (`finished`)? Does it need the user to proceed (`needs_user`)? Does it recommend an approach (`has_recommendation`)? Does it explain the root cause with evidence (`explains_root_cause`)? Confidence scores are informational only.

The first matching row wins, from top to bottom. `—` means the field does not affect the outcome. `explains_root_cause` is only applied when the user explicitly asked for a root-cause investigation; otherwise, it is treated as skipped.

| `finished` | `needs_user` | `has_recommendation` | `explains_root_cause` | Outcome |
| --- | --- | --- | --- | --- |
| `yes` | — | — | `yes` / skipped | End the turn without continuing |
| — | `yes` | — | — | Pause and wait for the user |
| — | `no` | — | `no` | Continue investigating the root cause |
| `no` | `no` | `yes` | `yes` / skipped | Continue with the recommended approach |
| `no` | `no` | `no` | `yes` / skipped | Continue the work |

Ending without continuing means the reply does not explicitly leave work unfinished. It does not mean external results were verified, and Susume stays enabled. If a required judgment is missing, Susume does not continue. Even if the table calls for continuing, the prompt is sent only after the local checks below pass.

## Continuing and stopping

- **When Susume does not continue:** The built-in Goal is active; the user explicitly asked it to stop or wait for approval; OpenChamber is waiting for an answer or permission; the conversation has already moved to a new turn; the reply is a duplicate; the continuation limit has been reached; or Susume cannot verify the turn data (for example, the history is incomplete, the text is too long, or there is no written request from the user). System-delivered messages do not block review and do not count as user instructions. If there is a written request, images and other attachments do not affect the decision. Susume does not analyze attachments or send them to the provider.
- **How to stop:** Turn off automatic review in Work Status, or disable the entire extension in OpenChamber settings. Neither cancels a turn that has already been sent. To interrupt a running agent, use OpenChamber’s stop button.
- **Permissions and state:** A continuation prompt does not grant new permissions. Susume rechecks the conversation state before sending, but checking and sending are separate operations.

### Setting the continuation limit

In the **Susume extension panel**, set the maximum continuations per request and save. Enter 1–20; the default is 3.

- The setting applies to all conversations and takes effect at the next continuation check. It does not reset the count already used or rerun reviewed turns.
- A user message that starts a new turn starts a new count, regardless of punctuation. Susume’s continuation prompts do not reset the count.
- This caps the number of continuations, not the number of Jev calls or their cost.

## Data and costs

- **What Susume reads:** Only the main conversation where Susume is enabled or where a manual replay was requested. It starts with the latest page and reads older pages only as needed, stopping once it finds the current user request and the previous turn boundary.
- **What goes to the selected provider:** Only the agent’s final visible reply, with credentials redacted. The original user request, TODOs, tool logs, reasoning, automatic prompts, and attachments are not sent. Redaction may not cover all private data. Use Susume only in conversations whose replies you are allowed to send to that provider.
- **What stays local:** The user request is used locally for checks such as turn boundaries, stop requests, and approval. `.openchamber-extensions/susume/reviews-v1.json` stores review state, deduplication IDs, destination identifiers, and reply hashes. It does not store keys or transcripts.
- **Settings storage:** Settings and keys are stored in `.openchamber-extensions/susume/settings-v1.json` under the service account’s home directory. Saved keys are not returned to the panel.
- **Costs:** Automatic reviews and manual replays may both incur charges from the selected provider.

## Development checks

```sh
bun install
bunx openchamber-guest-bundle panel/main.ts panel/main.js
bunx openchamber-guest-bundle panel/settings.ts panel/settings.js
bunx openchamber-guest-bundle --node service/main.ts service/main.js
bunx openchamber-guest-check
bunx tsc --noEmit
bun test
```

**Offline verification:** The smoke test starts the bundled Node service. Using synthetic conversations, a local OpenRouter stand-in, and a custom endpoint, it verifies that an eligible continuation is sent only once, that finished turns or turns waiting for permission are not continued, and that changing destinations prevents replies from being sent under the old configuration.

**Live verification:** Use **只重播判定** (Replay review only) to test your configured Jev connection. To avoid reading a real conversation, use a secret management tool to inject `OPENROUTER_API_KEY` for a single run of `node scripts/smoke-jev.mjs`. The script sends only four synthetic replies, reads no conversations, and sends no continuation prompts. It does not connect if no key is provided.
