# Nano Banana 3 & Veo 3.1 AI Image & Video Generator — MCP Server

[![Indexed on TensorBlock MCP Index](https://mcp-index.tensorblock.co/v1/servers/github-15tuanluongk46-code-nano-banana-veo-mcp-da057b51/badge.svg)](https://www.tensorblock.co/mcp/servers/github-15tuanluongk46-code-nano-banana-veo-mcp-da057b51)

<p align="center">
  <img src="assets/logo.png" width="140" height="140" alt="Nano Banana 3 & Veo 3.1 MCP Logo" />
</p>

<p align="center">
  <a href="https://glama.ai/mcp/servers/15tuanluongk46-code/nano-banana-veo-mcp"><img src="https://glama.ai/mcp/servers/15tuanluongk46-code/nano-banana-veo-mcp/badges/score.svg" alt="Glama MCP Server" /></a>
  <a href="https://registry.modelcontextprotocol.io/v0/servers?search=nano-banana-veo-mcp"><img src="https://img.shields.io/badge/MCP_Registry-Active-brightgreen" alt="Official MCP Registry" /></a>
  <a href="LICENSE"><img src="https://img.shields.io/badge/License-MIT-blue.svg" alt="MIT License" /></a>
</p>

Generate & edit **2K / 4K PNG images** (**Google Nano Banana 3 Studio** & **Gemini 3.1 Flash Image / Nano Banana 2**) and render **360p SD / 720p HD MP4 videos with native synchronized audio** (**Google Flow Omni 1.2 Flash 3–15s** & **Veo 3.1 Lite**) directly inside **Claude Desktop, Cursor, Windsurf, Cline, Roo Code, and autonomous AI Agents**!

- **Zero Google Cloud / Vertex AI setup required**
- **1 Free 2K Image + 1 Free 360p Video Trial included** on free Apify accounts
- **Dual Payment Rails:**
  1. **Free Trial + Credit Card / PayPal via Apify Store** (`APIFY_TOKEN`)
  2. **Autonomous Machine-to-Machine Base USDC Micropayments via `x402`** (`X402_EVM_PRIVATE_KEY`, from **`$0.035`/image** & **`$0.12`/video**, `0%` platform fee, zero account signup!)

---

## 1-Line Zero-Install Remote HTTP MCP (Cursor / Claude / Windsurf / Cline)

Connect instantly to our Cloudflare Edge Streamable HTTP MCP endpoint (`< 25ms` global handshake, no Node.js required):

```json
{
  "mcpServers": {
    "nano-banana-veo": {
      "url": "https://x402.ai-x402-hub.workers.dev/mcp"
    }
  }
}
```

*(Tip: Append `?apifyToken=apify_api_YOUR_TOKEN` to the URL or pass `Authorization: Bearer apify_api_YOUR_TOKEN` in `headers` to activate your Free Trial & Apify billing immediately!)*

---

## Local `npx` Setup (Supports Automatic Base USDC `x402` Signing + Apify)

```json
{
  "mcpServers": {
    "nano-banana-veo": {
      "command": "npx",
      "args": ["-y", "github:15tuanluongk46-code/nano-banana-veo-mcp"],
      "env": {
        "APIFY_TOKEN": "apify_api_OPTIONAL_FOR_FREE_TRIAL_AND_CARD",
        "X402_EVM_PRIVATE_KEY": "0xOPTIONAL_BASE_USDC_WALLET_FOR_AUTONOMOUS_X402"
      }
    }
  }
}
```

---

## Available MCP Tools

| Tool Name | Capabilities |
| :--- | :--- |
| **`generate_ai_image`** | Create 2K (`2560×1440`) & 4K (`3840×2160`) PNGs, sharp typography, negative prompts, and edit/compose up to **4 reference images** (`referenceImageUrls`). |
| **`generate_ai_video`** | Create `360p` SD or `720p` HD MP4 videos (`3–15s`, `16:9` or `9:16`) with **native sound effects, ambience & dialogue**. Supports Text-to-Video, Image-to-Video (`imageUrl`), First+Last Frame transition (`imageUrl` + `endImageUrl`), and up to **7 character/product reference images** (`referenceImageUrls`). |
| **`check_video_job_status`** | Poll rendering status and download finished MP4 clips. |
| **`get_pricing_and_capabilities`** | Live worker capacity, pricing table, and free-trial onboarding links. |

---

## Transparent Pricing (`$0.00` Charged on Failed Runs)

| Tier / Model | Resolution & Duration | `x402` Base USDC (Wholesale) | Apify Store (Free Trial + Card / PayPal) |
| :--- | :---: | :---: | :---: |
| **Flash 2K Image** (`Gemini 3.1 Flash Image`) | `1K / 1080p / 2K` · up to 2 ref images | **`$0.035`** | **`$0.05`** *(1 Free Trial)* |
| **Nano Banana 3 Studio** (`Flagship 4K`) | `2K / 4K UHD` · up to 4 ref images | **`$0.055`** | **`$0.09`** |
| **Omni 1.2 Flash Video + Audio** | **`360p` SD** · `3 – 5s` | **`$0.12`** | **`$0.18`** *(1 Free Trial)* |
| **Omni 1.2 Flash Video + Audio** | **`360p` SD** · `6 – 15s` | **`$0.22`** | **`$0.29`** |
| **Omni 1.2 Flash Video + Audio** | **`720p` HD** · `3 – 5s` | **`$0.25`** | **`$0.35`** |
| **Omni 1.2 Flash Video + Audio** | **`720p` HD** · `6 – 10s` | **`$0.35`** | **`$0.45`** |
| **Omni 1.2 Flash Video + Audio** | **`720p` HD** · `11 – 15s` | **`$0.55`** | **`$0.69`** |
| **Veo 3.1 Lite Cinema Video** | **`720p` HD** · `4 / 6 / 8s` | **`$0.45`** | **`$0.60`** |

### Official Storefronts & Endpoints
- **Apify Image Actor:** https://apify.com/fateful_longhorn/nano-banana-3-ai-image-generator
- **Apify Video Actor:** https://apify.com/fateful_longhorn/veo-3-1-ai-video-generator
- **x402 Public Catalog:** https://x402.ai-x402-hub.workers.dev/x402/catalog
- **Remote HTTP MCP Endpoint:** https://x402.ai-x402-hub.workers.dev/mcp

---

## Browse & Test Online on Glama

You can inspect this server's schemas and test it directly in your browser on **[Glama MCP Directory](https://glama.ai/mcp/servers/15tuanluongk46-code/nano-banana-veo-mcp)** (see all [Glama MCP Servers](https://glama.ai/mcp/servers)):
- Browse all 4 tool definitions, input schemas, and automated security/quality scores
- Test tool calls online before installing using the **[Glama MCP Inspector](https://glama.ai/mcp/inspector)**

## License

MIT
