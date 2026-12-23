# Cline & AI Agent One-Click Installation Guide (`nano-banana-veo-mcp`)

This file gives Cline and other autonomous AI coding assistants exact, deterministic instructions to install and verify `nano-banana-veo-mcp` with zero required credentials at install time.

## Option A — Recommended Zero-Install Remote Streamable HTTP MCP

Add the following entry to `cline_mcp_settings.json` (or your client's `mcpServers` config):

```json
{
  "mcpServers": {
    "nano-banana-veo": {
      "url": "https://x402.ai-x402-hub.workers.dev/mcp",
      "disabled": false,
      "autoApprove": [
        "get_pricing_and_capabilities",
        "check_video_job_status"
      ]
    }
  }
}
```

## Option B — Local `stdio` Installation (Node.js >= 18.18)

If the client prefers a local `stdio` server (required only when signing Base Mainnet USDC `x402` micropayments locally via `X402_EVM_PRIVATE_KEY`):

1. Clone and install dependencies:
   ```bash
   git clone https://github.com/15tuanluongk46-code/nano-banana-veo-mcp.git
   cd nano-banana-veo-mcp
   npm install --omit=dev --no-audit --no-fund
   ```
2. Or run directly via `npx` without cloning:
   ```json
   {
     "mcpServers": {
       "nano-banana-veo": {
         "command": "npx",
         "args": ["-y", "github:15tuanluongk46-code/nano-banana-veo-mcp"],
         "disabled": false,
         "autoApprove": [
           "get_pricing_and_capabilities",
           "check_video_job_status"
         ]
       }
     }
   }
   ```

## Optional Environment Variables (Not Required for Installation or Discovery)

- `APIFY_TOKEN` *(optional)*: Your Apify API token (`apify_api_...`) from `https://console.apify.com/settings/integrations`. Unlocks **1 Free 2K Image Trial** + **1 Free 4s 360p Video Trial with Audio**, plus credit card / PayPal billing (`$0.05–$0.09/image`, `$0.18–$0.69/video`).
- `X402_EVM_PRIVATE_KEY` *(optional, local stdio only)*: A burner EVM wallet private key (`0x...`) funded with USDC on Base Mainnet (`eip155:8453`) for autonomous zero-signup `x402` micropayments (`$0.035–$0.055/image`, `$0.12–$0.55/video`).

## Post-Install Verification Step

After adding the server, call the read-only tool `get_pricing_and_capabilities` with `{}` to confirm live connectivity and view available image/video tiers.
