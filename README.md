# MiniMax H4 API preview · n8n workflows

[MiniMax H4 API status](https://beatapi.io/minimax-h4-api) · [H3 prompt gallery](https://beatapi.io/minimax-h3-prompts) · [H3 API docs](https://beatapi.io/docs/api-reference/video-api/minimax-h3) · [H4 watchlist](https://beatapi.io/blog/what-is-minimax-h4)

![MiniMax H4 preview with H3 examples](assets/banner.svg)

Import the native HTTP workflow into n8n to submit an H3 video task and poll its status. Save the input and completed clip together for comparison.

**H4 is a working name.** These examples use `minimax-h3`. All limits and estimates apply to H3 only. For base estimates, omit video references. Limit 2K clips to 15 seconds. H4 availability, model ID and pricing remain unconfirmed.

[Get an API key](https://beatapi.io/dashboard/apikeys) to submit a paid task. Keep credentials out of shared files.

## Architecture

```mermaid
flowchart LR
  A["n8n Trigger & Workflow Items"] --> B["BeatAPI MiniMax H3 n8n Node"]
  B -->|"Optional local media"| C["POST /v1/files"]
  C -->|"Public HTTPS URL"| B
  B -->|"Idempotency-Key + model=minimax-h3"| D["POST /v1/videos/tasks"]
  D -->|"task_id"| E["Poll GET /v1/tasks/{id} or Webhook"]
  E -->|"succeeded"| F["MP4 Video URL + Usage Receipt"]
  E -->|"failed / moderated"| G["100% Automatic Refund"]
```

## Supported Operations

| Operation | BeatAPI Endpoint | Description |
| --- | --- | --- |
| **Generate Video** (`generate`) | `POST /v1/videos/tasks` | Create a 4–30s clip (480p/768p/1080p/2K) from text or optional reference video URL. |
| **Get Task Result** (`getTask`) | `GET /v1/tasks/{task_id}` | Fetch status, output MP4 URL, and usage billing for an existing task ID. |

## Build & Install in Self-Hosted n8n

```bash
git clone https://github.com/BeatAPI/n8n-nodes-minimax-h4.git
cd n8n-nodes-minimax-h4
npm install
npm run build
node tests/verify-package.mjs
```

Link or install into your n8n custom nodes folder (`~/.n8n/custom`), then restart n8n:

```bash
mkdir -p ~/.n8n/custom && cd ~/.n8n/custom
npm install /path/to/n8n-nodes-minimax-h4
```

## Credentials Setup

1. Create a BeatAPI API key at [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys).
2. In n8n, go to **Credentials → New Credential → BeatAPI API**.
3. Paste your Bearer API key (Gateway Base URL defaults to `https://api.beatapi.io`).
4. Click **Test** — n8n verifies the credential live against `GET /v1/usage`.

## Ready-to-Import n8n Workflows

- **Zero-Install Native HTTP Workflow (n8n Cloud & Self-Hosted):** Import [`workflows/minimax-h4-native-http-workflow.json`](workflows/minimax-h4-native-http-workflow.json) with standard **HTTP Bearer Auth** credentials and built-in retry/polling.
- **Community Node Template:**

Import [`workflows/quickstart-workflow.json`](workflows/quickstart-workflow.json) directly inside n8n (**Workflows → Import from File**), select your **BeatAPI API** credential, and click **Execute Workflow**.

## A repeatable H3 camera test

Keep the subject and light fixed. Run the shot once as written, then replace the camera movement with a locked shot. Compare the reflection and the edges of the cup.

```text
A white ceramic cup sits on a wet slate table by a window. A stripe of morning light crosses the handle. The camera slowly moves left as one drop slides down the cup. Keep the rim round and the handle still.
```

## Estimate H3 costs

Check the current [H3 rate](https://beatapi.io/minimax-h3-api) for your model and resolution. Multiply that rate by the requested seconds. Local estimators use a snapshot and can drift from the live price.

## Live Gateway Contract & Practical Notes

- **Gateway Base URL:** `https://api.beatapi.io`
- **Create Task Endpoint:** `POST /v1/videos/tasks`
- **Task Status Endpoint:** `GET /v1/tasks/{task_id}`
- **Media Upload Endpoint:** `POST /v1/files` (raw binary body + exact `Content-Type` + explicit `Content-Length`)
- **Default Live Model:** `minimax-h3` (selectable live models: `minimax-h3`, `minimax-h3-normal`, `minimax-h3-fast`, `minimax-h3-max`)
- 480p, 768p, and 1080p support up to 30 seconds; 2K outputs support up to 15 seconds.
- Multimodal reference ceiling: up to 9 images + 3 videos + 3 audio files (`@image1`, `@video1`, `@audio1`).
- Audio references must be paired with at least one visual reference.
- Switch between `minimax-h3`, `minimax-h3-fast`, and `minimax-h3-max` via a single `model` parameter.

## Troubleshooting & HTTP Status Codes

| HTTP Status | Meaning | How to Fix |
| --- | --- | --- |
| `401 Unauthorized` | Missing or invalid `BEATAPI_API_KEY` | Generate or rotate your Bearer key at [beatapi.io/dashboard/apikeys](https://beatapi.io/dashboard/apikeys). |
| `402 Payment Required` | Insufficient USD balance for selected tier | Top up your BeatAPI balance; failed jobs are refunded automatically. |
| `413 / 415` | Upload file exceeds size limit or unsupported MIME | Keep images/audio ≤ 50 MB and videos ≤ 100 MB; send raw bytes with exact `Content-Type` & `Content-Length`. |
| `422 Unprocessable Entity` | Parameter outside live model contract | Verify resolution, aspect ratio, duration, and reference counts against the live model spec. |
| `429 Too Many Requests` | Short-term burst rate limit hit | Respect `Retry-After` and reuse the same `Idempotency-Key` when retrying safely. |
| `status: "failed"` | Upstream render or safety check failed | Inspect `task.error.message`; BeatAPI automatically refunds failed tasks. |

## Frequently Asked Questions (FAQ)

### 1. Can I submit an H4 task here?
The current examples submit H3 jobs. Check [H4 availability](https://beatapi.io/minimax-h4-api) before changing the model.

### 2. What does H4 cost?
There is no H4 quote in this integration. H3 estimates cover the baseline only.

### 3. How should I migrate?
Check the published model ID, supported inputs, pricing and polling contract first. Test one shot before changing a batch.

### 4. Does this support reference images, videos, audio, and watermark-free output?
Yes. Live `minimax-h3` accepts up to **9 reference images**, **3 reference videos**, and **3 audio files** (@image1, @video1, @audio1) with resolutions up to **2K** and clean watermark-free MP4 output.

### 5. Do I get charged if a generation fails or hits content moderation?
No. BeatAPI automatically refunds 100% of the task charge when a job ends in `failed` or `canceled` status, and every `POST` request includes an `Idempotency-Key` to prevent duplicate billing on network retries.

### 6. Does the n8n node handle asynchronous polling automatically?
Yes. Leave **Wait Until Completed** enabled to poll `GET /v1/tasks/{task_id}` respecting `poll_after_seconds` until the final media URL is ready, or disable it to return immediately with `task_id` for webhook/split-batch flows.

## Related BeatAPI Projects

- [H4 prompt watchlist and H3 comparison shots](https://github.com/BeatAPI/awesome-minimax-h4-prompts) · [BeatAPI documentation](https://beatapi.io/docs)
- **MiniMax H3 API Pricing & Provider Comparison:** [beatapi.io/blog/minimax-h3-api-pricing](https://beatapi.io/blog/minimax-h3-api-pricing)
- **MiniMax H3 Multimodal Reference Tutorial:** [beatapi.io/blog/minimax-h3-multimodal-reference-tutorial](https://beatapi.io/blog/minimax-h3-multimodal-reference-tutorial)
- **MiniMax H3 Prompt Guide:** [beatapi.io/blog/minimax-h3-prompt-guide](https://beatapi.io/blog/minimax-h3-prompt-guide)
- **Live BeatAPI Model Page & Playground:** [beatapi.io/minimax-h3-api](https://beatapi.io/minimax-h3-api)
- **MiniMax H3 Max API:** [beatapi.io/minimax-h3-max-api](https://beatapi.io/minimax-h3-max-api)
- **BeatAPI Model Directory:** [beatapi.io/model](https://beatapi.io/model)
- **MCP Server (Claude / Cursor / Glama):** [BeatAPI/minimax-h4-mcp](https://github.com/BeatAPI/minimax-h4-mcp)
- **ComfyUI Custom Nodes:** [BeatAPI/minimax-h4-comfyui](https://github.com/BeatAPI/minimax-h4-comfyui)
- **Python / Node.js / cURL Starter Kit:** [BeatAPI/minimax-h4-api](https://github.com/BeatAPI/minimax-h4-api)
- **BeatAPI CLI & Agent Skill:** [BeatAPI/beatapi-cli](https://github.com/BeatAPI/beatapi-cli) · [BeatAPI/beatapi-skill](https://github.com/BeatAPI/beatapi-skill)

## License

MIT — see [LICENSE](LICENSE).
