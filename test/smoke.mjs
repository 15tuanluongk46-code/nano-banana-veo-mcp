import assert from "node:assert/strict";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { Client } from "@modelcontextprotocol/sdk/client/index.js";
import { StdioClientTransport } from "@modelcontextprotocol/sdk/client/stdio.js";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const entry = path.join(__dirname, "..", "src", "index.mjs");

const transport = new StdioClientTransport({
  command: process.execPath,
  args: [entry],
  stderr: "pipe",
});

const client = new Client({ name: "smoke-tester", version: "1.0.0" });
await client.connect(transport);

const list = await client.listTools();
assert.equal(list.tools.length, 4, "Expected 4 MCP tools");
const names = list.tools.map((t) => t.name);
assert.deepEqual(names, [
  "generate_ai_image",
  "generate_ai_video",
  "check_video_job_status",
  "get_pricing_and_capabilities",
]);

const pricingRes = await client.callTool({ name: "get_pricing_and_capabilities", arguments: {} });
const pricingJson = JSON.parse(pricingRes.content[0].text);
assert.ok(pricingJson.pricing.images.length === 2);
assert.ok(pricingJson.pricing.videos.length === 6);

const funnelRes = await client.callTool({
  name: "generate_ai_image",
  arguments: { prompt: "A glowing crystal banana on obsidian glass" },
});
const funnelJson = JSON.parse(funnelRes.content[0].text);
assert.equal(funnelJson.paymentRequired, true);
assert.ok(funnelJson.option1_FreeTrialAndCard_Apify.actorStoreUrl.includes("apify.com"));

await client.close();
await transport.close();
console.log("SMOKE_TEST_PASSED:", names.join(", "));
