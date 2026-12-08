# n8n-nodes-minimax-h4 (by BeatAPI)

[![Powered by BeatAPI](https://img.shields.io/badge/Powered%20by-BeatAPI-1258ff?style=flat-square)](https://beatapi.io/minimax-h3-api)
[![n8n Community Node](https://img.shields.io/badge/n8n-Community%20Node-ff6d5a?style=flat-square)](https://github.com/BeatAPI/n8n-nodes-minimax-h4)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg?style=flat-square)](LICENSE)

> **Watchlist Notice:** MiniMax has not announced a public Hailuo / MiniMax H4 video API yet. This repository ships ready-to-run BeatAPI integrations targeting live **MiniMax H3** (`minimax-h3`), **MiniMax H3 Normal** (`minimax-h3-normal`), **MiniMax H3 Fast** (`minimax-h3-fast`), and **MiniMax H3 Max** (`minimax-h3-max`), with `BEATAPI_MODEL` overridable on Day 0.

Automate **MiniMax H4** (`minimax-h3`) generation pipelines directly inside **n8n** with built-in `Idempotency-Key` protection, automatic polling, and a single BeatAPI Bearer credential.

## Build & Install in n8n

```bash
git clone https://github.com/BeatAPI/n8n-nodes-minimax-h4.git
cd n8n-nodes-minimax-h4
npm install && npm run build
```

Create your BeatAPI key at [beatapi.io/dashboard/api-keys](https://beatapi.io/dashboard/api-keys) and add a **BeatAPI API** credential in n8n.

## Verified Live BeatAPI Pricing

| Tier | BeatAPI Rate | Notes |
| --- | --- | --- |
| `480p (minimax-h3)` | **$0.02** / second | $0.16 per 8s clip |
| `768p (minimax-h3)` | **$0.03** / second | $0.24 per 8s clip |
| `1080p (minimax-h3)` | **$0.047** / second | $0.376 per 8s clip |
| `2K (minimax-h3)` | **$0.05** / second | $0.40 per 8s clip (up to 15s) |

## Related BeatAPI Projects

- **Live BeatAPI Model Page:** [beatapi.io/minimax-h3-api](https://beatapi.io/minimax-h3-api)
- **MiniMax H3 Max API:** [beatapi.io/minimax-h3-max-api](https://beatapi.io/minimax-h3-max-api)
- **BeatAPI Model Directory:** [beatapi.io/models](https://beatapi.io/models)
- **MCP Server (Claude / Cursor / Glama):** [BeatAPI/minimax-h4-mcp](https://github.com/BeatAPI/minimax-h4-mcp)
- **ComfyUI Custom Nodes:** [BeatAPI/minimax-h4-comfyui](https://github.com/BeatAPI/minimax-h4-comfyui)
- **Python / Node / cURL Starter Kit:** [BeatAPI/minimax-h4-api](https://github.com/BeatAPI/minimax-h4-api)
- **BeatAPI CLI & SDK:** [BeatAPI/beatapi-cli](https://github.com/BeatAPI/beatapi-cli) · [BeatAPI/beatapi-skill](https://github.com/BeatAPI/beatapi-skill)

## License

MIT — see [LICENSE](LICENSE).
