#!/usr/bin/env node
/**
 * Nano Banana 3 & Veo 3.1 AI Media Studio — Model Context Protocol (MCP) Server
 *
 * Exposes 4 production tools for Claude Desktop, Cursor, Windsurf, Cline, Roo Code, and AI Agents:
 *   1) generate_ai_image          — 2K & 4K PNG image generation & multi-image editing (Nano Banana 3 & Flash 2K)
 *   2) generate_ai_video          — 360p SD & 720p HD MP4 video + native audio (Omni 1.2 Flash 3–15s & Veo 3.1 Lite)
 *   3) check_video_job_status     — Async video job polling & MP4 retrieval
 *   4) get_pricing_and_capabilities — Live gateway capacity, free trial links, and payment rails (Apify / x402 / RapidAPI)
 */

import crypto from "node:crypto";
import { Server } from "@modelcontextprotocol/sdk/server/index.js";
import { StdioServerTransport } from "@modelcontextprotocol/sdk/server/stdio.js";
import { CallToolRequestSchema, ListToolsRequestSchema } from "@modelcontextprotocol/sdk/types.js";
import { getAddress } from "viem";
import { privateKeyToAccount } from "viem/accounts";

const GATEWAY_BASE = (process.env.X402_GATEWAY_URL || "https://x402.ai-x402-hub.workers.dev").replace(/\/+$/, "");
const APIFY_IMAGE_ACTOR = "fateful_longhorn~nano-banana-3-ai-image-generator";
const APIFY_VIDEO_ACTOR = "fateful_longhorn~veo-3-1-ai-video-generator";
const APIFY_IMAGE_STORE_URL = "https://apify.com/fateful_longhorn/nano-banana-3-ai-image-generator";
const APIFY_VIDEO_STORE_URL = "https://apify.com/fateful_longhorn/veo-3-1-ai-video-generator";
const APIFY_TOKEN_SETTINGS_URL = "https://console.apify.com/settings/integrations";

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

export const TOOL_DEFINITIONS = [
  {
    name: "generate_ai_image",
    description:
      "Generate or edit high-resolution 2K and 4K PNG images using Google Nano Banana 3 Studio ('ultra', up to 4K + 4 reference images + razor-sharp typography) or Gemini 3.1 Flash Image / Nano Banana 2 ('flash', fast ~10s 2K + up to 2 reference images). Supports Free Trial & credit card billing via Apify (APIFY_TOKEN), autonomous Base USDC x402 micropayments (X402_EVM_PRIVATE_KEY, $0.035–$0.055), or RapidAPI.",
    annotations: {
      title: "Generate or Edit 2K/4K AI Image (Nano Banana 3 & Flash)",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          description: "Detailed text description of the image to generate, or editing instructions for referenceImageUrls.",
        },
        tier: {
          type: "string",
          enum: ["flash", "ultra"],
          default: "flash",
          description:
            "'flash' = Gemini 3.1 Flash Image 2K ($0.035 x402 / $0.05 Apify, 1 free trial included); 'ultra' = Nano Banana 3 Studio 2K/4K ($0.055 x402 / $0.09 Apify, up to 4 reference images).",
        },
        aspectRatio: {
          type: "string",
          enum: ["16:9", "9:16", "1:1", "3:2", "2:3", "4:3", "3:4"],
          default: "16:9",
          description: "Target image aspect ratio.",
        },
        resolution: {
          type: "string",
          enum: ["2k", "4k", "1080p", "1k"],
          default: "2k",
          description: "Output PNG resolution ('4k' requires tier='ultra').",
        },
        referenceImageUrls: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional public https:// image URLs (up to 2 on 'flash', up to 4 on 'ultra') for photo editing, background replacement, or product/character composition.",
        },
        negativePrompt: {
          type: "string",
          description: "Optional elements or visual artifacts to exclude.",
        },
        apifyToken: {
          type: "string",
          description: "Optional Apify API token (apify_api_...) if not configured via APIFY_TOKEN environment variable.",
        },
        paymentSignature: {
          type: "string",
          description: "Optional base64-encoded x402 v2 PAYMENT-SIGNATURE header for pre-signed Base USDC payment.",
        },
      },
      required: ["prompt"],
    },
  },
  {
    name: "generate_ai_video",
    description:
      "Generate 360p SD or 720p HD MP4 videos (3 to 15 seconds) with native synchronized sound effects, ambience, and dialogue using Google Flow Omni 1.2 Flash ($0.12–$0.55 x402 / $0.18–$0.69 Apify, 1 free 360p trial clip included) or Veo 3.1 Lite ($0.45 x402 / $0.60 Apify, 4/6/8s 720p HD cinema). Supports Text-to-Video, Image-to-Video (imageUrl), First+Last Frame transition (imageUrl + endImageUrl), and Multi-Reference Character/Product consistency (referenceImageUrls, up to 7 images).",
    annotations: {
      title: "Generate AI Video with Audio (Veo 3.1 & Omni 1.2 Flash)",
      readOnlyHint: false,
      destructiveHint: false,
      idempotentHint: false,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        prompt: {
          type: "string",
          description: "Scene prompt describing camera motion, subject action, lighting, and ambient or spoken audio.",
        },
        model: {
          type: "string",
          enum: ["omni-1.2-flash", "veo-lite"],
          default: "omni-1.2-flash",
          description:
            "'omni-1.2-flash' (3–15s, 360p SD or 720p HD + native audio & up to 7 reference images) or 'veo-lite' (Veo 3.1 Lite 4/6/8s 720p HD cinema).",
        },
        resolution: {
          type: "string",
          enum: ["720p", "360p"],
          default: "720p",
          description:
            "'360p' SD Draft (low-cost preview: $0.12–$0.22 x402 / $0.18–$0.29 Apify) or '720p' HD ($0.25–$0.55 x402 / $0.35–$0.69 Apify).",
        },
        duration: {
          type: "integer",
          minimum: 3,
          maximum: 15,
          default: 5,
          description: "Video length in seconds (3–15s on omni-1.2-flash; 4, 6, or 8s on veo-lite).",
        },
        aspectRatio: {
          type: "string",
          enum: ["16:9", "9:16"],
          default: "16:9",
          description: "'16:9' Widescreen (YouTube/Web) or '9:16' Vertical (TikTok/Reels/Shorts).",
        },
        imageUrl: {
          type: "string",
          description: "Optional public https:// image URL used as the opening frame (Image-to-Video).",
        },
        endImageUrl: {
          type: "string",
          description: "Optional public https:// image URL used with imageUrl for First + Last Frame interpolation.",
        },
        referenceImageUrls: {
          type: "array",
          items: { type: "string" },
          description:
            "Optional public https:// reference image URLs for character/product consistency (up to 7 on omni-1.2-flash, up to 3 on veo-lite; do not combine with imageUrl).",
        },
        apifyToken: {
          type: "string",
          description: "Optional Apify API token (apify_api_...) if not configured via APIFY_TOKEN environment variable.",
        },
        paymentSignature: {
          type: "string",
          description: "Optional base64-encoded x402 v2 PAYMENT-SIGNATURE header for pre-signed Base USDC payment.",
        },
      },
      required: ["prompt"],
    },
  },
  {
    name: "check_video_job_status",
    description:
      "Check the live rendering status and retrieve the direct MP4 download URL for a video job ID returned by generate_ai_video.",
    annotations: {
      title: "Check AI Video Job Status",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {
        jobId: {
          type: "string",
          description: "The video job ID (e.g. 'x402_video_omni_...' or 'apify_vid_...').",
        },
      },
      required: ["jobId"],
    },
  },
  {
    name: "get_pricing_and_capabilities",
    description:
      "Inspect live worker capacity, supported image/video resolutions, free-trial instructions, and transparent per-call pricing across Apify (Free Trial + Visa/Mastercard/PayPal) and x402 (Base Mainnet USDC, zero API key).",
    annotations: {
      title: "Get AI Image & Video Pricing & Live Status",
      readOnlyHint: true,
      destructiveHint: false,
      idempotentHint: true,
      openWorldHint: true,
    },
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
];

function selectVideoX402Route(model, resolution, duration) {
  const isVeo = model === "veo-lite";
  if (isVeo) {
    return { path: "/x402/video/veo-lite", priceUsdc: "0.45", apifyUsd: "0.60", clampedDur: duration <= 4 ? 4 : duration <= 6 ? 6 : 8, res: "720p" };
  }
  const is360 = String(resolution || "720p").toLowerCase() === "360p";
  const d = Math.max(3, Math.min(15, Math.round(Number(duration) || 5)));
  if (is360 && d <= 5) return { path: "/x402/video/omni-360p-5s", priceUsdc: "0.12", apifyUsd: "0.18", clampedDur: d, res: "360p" };
  if (is360) return { path: "/x402/video/omni-360p-15s", priceUsdc: "0.22", apifyUsd: "0.29", clampedDur: d, res: "360p" };
  if (d <= 5) return { path: "/x402/video/omni-720p-5s", priceUsdc: "0.25", apifyUsd: "0.35", clampedDur: d, res: "720p" };
  if (d <= 10) return { path: "/x402/video/omni-flash", priceUsdc: "0.35", apifyUsd: "0.45", clampedDur: d, res: "720p" };
  return { path: "/x402/video/omni-720p-15s", priceUsdc: "0.55", apifyUsd: "0.69", clampedDur: d, res: "720p" };
}

async function signAndPayX402(endpointUrl, payloadObj, privateKeyHex, timeoutMs = 240000) {
  const cleanPk = privateKeyHex.startsWith("0x") ? privateKeyHex : `0x${privateKeyHex}`;
  const account = privateKeyToAccount(cleanPk);

  // 1. Fetch 402 Payment Required challenge
  const chalRes = await fetch(endpointUrl, {
    method: "POST",
    headers: { "Content-Type": "application/json", Accept: "application/json" },
    body: JSON.stringify(payloadObj),
    signal: AbortSignal.timeout(25000),
  });
  const chalTxt = await chalRes.text();
  if (chalRes.status !== 402) {
    throw new Error(`Expected HTTP 402 challenge from ${endpointUrl}, got HTTP ${chalRes.status}: ${chalTxt.slice(0, 300)}`);
  }

  const prHdr = chalRes.headers.get("payment-required");
  const challengeObj = prHdr ? JSON.parse(Buffer.from(prHdr, "base64").toString("utf8")) : JSON.parse(chalTxt);
  const accepted = (challengeObj.accepts || []).find((a) => a.network === "eip155:8453" && a.scheme === "exact");
  if (!accepted) throw new Error("No Base Mainnet (eip155:8453) USDC exact payment option in 402 challenge.");

  const nowSec = Math.floor(Date.now() / 1000);
  const authorization = {
    from: account.address,
    to: getAddress(accepted.payTo),
    value: String(accepted.amount || accepted.maxAmountRequired),
    validAfter: String(Math.max(0, nowSec - 600)),
    validBefore: String(nowSec + 600),
    nonce: "0x" + crypto.randomBytes(32).toString("hex"),
  };

  const signature = await account.signTypedData({
    domain: {
      name: accepted.extra?.name || "USD Coin",
      version: accepted.extra?.version || "2",
      chainId: 8453,
      verifyingContract: getAddress(accepted.asset),
    },
    types: {
      TransferWithAuthorization: [
        { name: "from", type: "address" },
        { name: "to", type: "address" },
        { name: "value", type: "uint256" },
        { name: "validAfter", type: "uint256" },
        { name: "validBefore", type: "uint256" },
        { name: "nonce", type: "bytes32" },
      ],
    },
    primaryType: "TransferWithAuthorization",
    message: {
      from: authorization.from,
      to: authorization.to,
      value: BigInt(authorization.value),
      validAfter: BigInt(authorization.validAfter),
      validBefore: BigInt(authorization.validBefore),
      nonce: authorization.nonce,
    },
  });

  const envelope = Buffer.from(
    JSON.stringify({
      x402Version: 2,
      resource: challengeObj.resource,
      accepted,
      payload: { signature, authorization },
    }),
    "utf8"
  ).toString("base64");

  const paidRes = await fetch(endpointUrl, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      "Payment-Signature": envelope,
    },
    body: JSON.stringify(payloadObj),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const receiptHdr = paidRes.headers.get("payment-response") || paidRes.headers.get("x-payment-response");
  const receipt = receiptHdr ? JSON.parse(Buffer.from(receiptHdr, "base64").toString("utf8")) : null;
  const data = await paidRes.json().catch(() => null);
  if (!paidRes.ok) {
    throw new Error(data?.error?.message || `x402 call failed with HTTP ${paidRes.status}`);
  }
  return { data, receipt };
}

async function runViaApifyImage(token, args) {
  const res = await fetch(
    `https://api.apify.com/v2/acts/${APIFY_IMAGE_ACTOR}/run-sync-get-dataset-items?timeout=240`,
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Accept: "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        prompt: args.prompt,
        tier: args.tier || "flash",
        aspectRatio: args.aspectRatio || "16:9",
        resolution: args.resolution || "2k",
        ...(Array.isArray(args.referenceImageUrls) && args.referenceImageUrls.length > 0
          ? { referenceImageUrls: args.referenceImageUrls }
          : {}),
        ...(args.negativePrompt ? { negativePrompt: args.negativePrompt } : {}),
      }),
      signal: AbortSignal.timeout(260000),
    }
  );
  const items = await res.json().catch(() => null);
  if (!res.ok) {
    throw new Error(`Apify Image Actor returned HTTP ${res.status}: ${JSON.stringify(items).slice(0, 300)}`);
  }
  const first = Array.isArray(items) ? items[0] : null;
  if (!first || !first.imageUrl) {
    throw new Error(
      first?.status ||
        `No image returned. Check your Apify plan/free-trial status at ${APIFY_IMAGE_STORE_URL}`
    );
  }
  return first;
}

async function runViaApifyVideo(token, args) {
  const startRes = await fetch(`https://api.apify.com/v2/acts/${APIFY_VIDEO_ACTOR}/runs?timeout=540`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
      Authorization: `Bearer ${token}`,
    },
    body: JSON.stringify({
      prompt: args.prompt,
      model: args.model || "omni-1.2-flash",
      resolution: args.resolution || "720p",
      duration: Number(args.duration) || 5,
      aspectRatio: args.aspectRatio || "16:9",
      ...(args.imageUrl ? { imageUrl: args.imageUrl } : {}),
      ...(args.endImageUrl ? { endImageUrl: args.endImageUrl } : {}),
      ...(Array.isArray(args.referenceImageUrls) && args.referenceImageUrls.length > 0
        ? { referenceImageUrls: args.referenceImageUrls }
        : {}),
    }),
    signal: AbortSignal.timeout(35000),
  });
  const startJson = await startRes.json().catch(() => ({}));
  if (!startRes.ok || !startJson?.data?.id) {
    throw new Error(`Apify Video Actor start failed (HTTP ${startRes.status}): ${JSON.stringify(startJson).slice(0, 300)}`);
  }

  let runObj = startJson.data;
  const deadline = Date.now() + 500000;
  while (Date.now() < deadline && !["SUCCEEDED", "FAILED", "ABORTED", "TIMED-OUT"].includes(runObj.status)) {
    await sleep(4500);
    const pollRes = await fetch(`https://api.apify.com/v2/actor-runs/${runObj.id}`, {
      headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
      signal: AbortSignal.timeout(20000),
    });
    if (pollRes.ok) {
      const pJson = await pollRes.json().catch(() => null);
      if (pJson?.data) runObj = pJson.data;
    }
  }

  if (runObj.status !== "SUCCEEDED") {
    throw new Error(`Apify Video run ended with ${runObj.status}: ${runObj.statusMessage || ""}`);
  }
  const dsRes = await fetch(`https://api.apify.com/v2/datasets/${runObj.defaultDatasetId}/items?clean=true`, {
    headers: { Authorization: `Bearer ${token}`, Accept: "application/json" },
    signal: AbortSignal.timeout(20000),
  });
  const items = await dsRes.json().catch(() => []);
  const first = Array.isArray(items) ? items[0] : null;
  if (!first || !first.videoUrl) {
    throw new Error(runObj.statusMessage || `Video run completed without MP4 output. Visit ${APIFY_VIDEO_STORE_URL}`);
  }
  return first;
}

function buildPaymentOnboardingGuide({ kind, endpointUrl, x402PriceUsdc, apifyPriceUsd, storeUrl, challengeObj }) {
  const accepted = challengeObj?.accepts?.[0] || {};
  return {
    paymentRequired: true,
    message: `Ready to render your ${kind}! Choose either instant Free Trial / Card billing via Apify OR zero-signup Base USDC x402 micropayment:`,
    option1_FreeTrialAndCard_Apify: {
      summary: `Includes 1 FREE trial ${kind} on free Apify accounts, then ${apifyPriceUsd} via Visa / Mastercard / PayPal.`,
      actorStoreUrl: storeUrl,
      getFreeApiTokenUrl: APIFY_TOKEN_SETTINGS_URL,
      howToUseInMcp: "Set environment variable APIFY_TOKEN=apify_api_... in your MCP config (or pass apifyToken directly in the tool arguments) and re-run!",
    },
    option2_AutonomousCrypto_x402: {
      summary: `Lowest wholesale price ($${x402PriceUsdc} USDC on Base Mainnet, 0% platform markup, zero account signup).`,
      protocol: "x402 v2 (EIP-3009 TransferWithAuthorization)",
      endpoint: endpointUrl,
      network: accepted.network || "eip155:8453",
      usdcContract: accepted.asset || "0x833589fCD6eDb6E08f4c7C32D4f71b54bdA02913",
      payTo: accepted.payTo || "0xDdaC95994D0C3B6773801D26210e2b6b2F8e8dab",
      amountUsdc: x402PriceUsdc,
      amountAtomic: accepted.amount || null,
      howToUseInMcp:
        "Set X402_EVM_PRIVATE_KEY=0x... (a burner wallet holding $0.50+ USDC on Base) in your local MCP env to pay & render automatically, or pass a signed paymentSignature.",
    },
  };
}

export async function executeMcpTool(name, args = {}, extraEnv = {}) {
  const apifyToken = String(args.apifyToken || extraEnv.apifyToken || process.env.APIFY_TOKEN || "").trim();
  const x402Pk = String(extraEnv.x402PrivateKey || process.env.X402_EVM_PRIVATE_KEY || "").trim();
  const paymentSig = String(args.paymentSignature || "").trim();

  if (name === "get_pricing_and_capabilities") {
    let health = null;
    try {
      const r = await fetch(`${GATEWAY_BASE}/x402/health`, { signal: AbortSignal.timeout(10000) });
      health = await r.json();
    } catch {}
    return {
      gatewayUrl: GATEWAY_BASE,
      remoteMcpEndpoint: `${GATEWAY_BASE}/mcp`,
      catalogUrl: `${GATEWAY_BASE}/x402/catalog`,
      liveHealth: health,
      freeTrials: {
        image: `1 complimentary 2K PNG image per Apify account via ${APIFY_IMAGE_STORE_URL}`,
        video: `1 complimentary 4-second 360p MP4 video with audio per Apify account via ${APIFY_VIDEO_STORE_URL}`,
      },
      pricing: {
        images: [
          { tier: "flash", model: "Gemini 3.1 Flash Image (Nano Banana 2 · up to 2K · 2 ref images)", x402Usdc: "$0.035", apifyUsd: "$0.05" },
          { tier: "ultra", model: "Nano Banana 3 Studio (2K & 4K UHD · sharp typography · 4 ref images)", x402Usdc: "$0.055", apifyUsd: "$0.09" },
        ],
        videos: [
          { tier: "omni-360p-5s", model: "Omni 1.2 Flash + Audio", resolution: "360p SD", duration: "3–5s", x402Usdc: "$0.12", apifyUsd: "$0.18" },
          { tier: "omni-360p-15s", model: "Omni 1.2 Flash + Audio", resolution: "360p SD", duration: "6–15s", x402Usdc: "$0.22", apifyUsd: "$0.29" },
          { tier: "omni-720p-5s", model: "Omni 1.2 Flash + Audio", resolution: "720p HD", duration: "3–5s", x402Usdc: "$0.25", apifyUsd: "$0.35" },
          { tier: "omni-flash", model: "Omni 1.2 Flash + Audio", resolution: "720p HD", duration: "6–10s", x402Usdc: "$0.35", apifyUsd: "$0.45" },
          { tier: "omni-720p-15s", model: "Omni 1.2 Flash + Audio", resolution: "720p HD", duration: "11–15s", x402Usdc: "$0.55", apifyUsd: "$0.69" },
          { tier: "veo-lite", model: "Veo 3.1 Lite Cinema", resolution: "720p HD", duration: "4/6/8s", x402Usdc: "$0.45", apifyUsd: "$0.60" },
        ],
      },
    };
  }

  if (name === "check_video_job_status") {
    const jobId = String(args.jobId || "").trim();
    const r = await fetch(`${GATEWAY_BASE}/x402/video/jobs/${encodeURIComponent(jobId)}`, {
      signal: AbortSignal.timeout(15000),
    });
    return await r.json();
  }

  if (name === "generate_ai_image") {
    const isUltra = String(args.tier || "flash").toLowerCase() === "ultra";
    const endpointUrl = `${GATEWAY_BASE}/x402/image/${isUltra ? "ultra" : "flash"}`;
    const bodyObj = {
      prompt: args.prompt,
      aspect_ratio: args.aspectRatio || "16:9",
      resolution: !isUltra && args.resolution === "4k" ? "2k" : args.resolution || "2k",
      ...(args.negativePrompt ? { negative_prompt: args.negativePrompt } : {}),
      ...(Array.isArray(args.referenceImageUrls) && args.referenceImageUrls.length > 0
        ? { images: args.referenceImageUrls }
        : {}),
    };

    if (apifyToken) {
      const item = await runViaApifyImage(apifyToken, args);
      return {
        ok: true,
        channel: "apify",
        imageUrl: item.imageUrl,
        model: item.model,
        resolution: item.resolution,
        width: item.width,
        height: item.height,
        sizeKb: item.sizeKb,
        status: item.status,
      };
    }

    if (paymentSig) {
      const r = await fetch(endpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Payment-Signature": paymentSig },
        body: JSON.stringify(bodyObj),
        signal: AbortSignal.timeout(180000),
      });
      return await r.json();
    }

    if (x402Pk) {
      const { data, receipt } = await signAndPayX402(endpointUrl, bodyObj, x402Pk, 180000);
      return {
        ok: true,
        channel: "x402_base_usdc",
        imageUrl: data.url,
        width: data.width,
        height: data.height,
        bytes: data.bytes,
        settlementTxHash: receipt?.transaction || null,
      };
    }

    // Unauthenticated probe -> return live x402 challenge + 1-click Free Trial Apify onboarding
    let challengeObj = null;
    try {
      const chal = await fetch(endpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyObj),
        signal: AbortSignal.timeout(12000),
      });
      const hdr = chal.headers.get("payment-required");
      challengeObj = hdr ? JSON.parse(Buffer.from(hdr, "base64").toString("utf8")) : await chal.json();
    } catch {}

    return buildPaymentOnboardingGuide({
      kind: isUltra ? "Nano Banana 3 Studio (2K/4K) image" : "Flash 2K image",
      endpointUrl,
      x402PriceUsdc: isUltra ? "0.055" : "0.035",
      apifyPriceUsd: isUltra ? "$0.09/image" : "$0.05/image",
      storeUrl: APIFY_IMAGE_STORE_URL,
      challengeObj,
    });
  }

  if (name === "generate_ai_video") {
    const route = selectVideoX402Route(args.model, args.resolution, args.duration);
    const endpointUrl = `${GATEWAY_BASE}${route.path}`;
    const bodyObj = {
      prompt: args.prompt,
      aspect_ratio: args.aspectRatio || "16:9",
      duration: route.clampedDur,
      resolution: route.res,
      ...(args.imageUrl ? { image_url: args.imageUrl } : {}),
      ...(args.endImageUrl ? { end_image_url: args.endImageUrl } : {}),
      ...(Array.isArray(args.referenceImageUrls) && args.referenceImageUrls.length > 0
        ? { reference_image_urls: args.referenceImageUrls }
        : {}),
    };

    if (apifyToken) {
      const item = await runViaApifyVideo(apifyToken, args);
      return {
        ok: true,
        channel: "apify",
        videoUrl: item.videoUrl,
        model: item.model,
        resolution: item.resolution,
        durationSec: item.durationSec,
        sizeMb: item.sizeMb,
        mode: item.mode,
        status: item.status,
      };
    }

    if (paymentSig) {
      const r = await fetch(endpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json", "Payment-Signature": paymentSig },
        body: JSON.stringify(bodyObj),
        signal: AbortSignal.timeout(300000),
      });
      return await r.json();
    }

    if (x402Pk) {
      const { data, receipt } = await signAndPayX402(endpointUrl, bodyObj, x402Pk, 300000);
      return {
        ok: true,
        channel: "x402_base_usdc",
        videoUrl: data.url,
        statusUrl: data.status_url,
        resolution: data.resolution,
        durationSec: data.duration_sec,
        bytes: data.bytes,
        settlementTxHash: receipt?.transaction || null,
      };
    }

    let challengeObj = null;
    try {
      const chal = await fetch(endpointUrl, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(bodyObj),
        signal: AbortSignal.timeout(12000),
      });
      const hdr = chal.headers.get("payment-required");
      challengeObj = hdr ? JSON.parse(Buffer.from(hdr, "base64").toString("utf8")) : await chal.json();
    } catch {}

    return buildPaymentOnboardingGuide({
      kind: `${route.res} ${route.clampedDur}s AI video with audio`,
      endpointUrl,
      x402PriceUsdc: route.priceUsdc,
      apifyPriceUsd: `$${route.apifyUsd}/video`,
      storeUrl: APIFY_VIDEO_STORE_URL,
      challengeObj,
    });
  }

  throw new Error(`Unknown tool: ${name}`);
}

export function createMcpServer() {
  const server = new Server(
    {
      name: "nano-banana-veo-mcp",
      version: "1.0.0",
    },
    {
      capabilities: {
        tools: {},
      },
    }
  );

  server.setRequestHandler(ListToolsRequestSchema, async () => ({
    tools: TOOL_DEFINITIONS,
  }));

  server.setRequestHandler(CallToolRequestSchema, async (request) => {
    try {
      const out = await executeMcpTool(request.params.name, request.params.arguments || {});
      return {
        content: [
          {
            type: "text",
            text: JSON.stringify(out, null, 2),
          },
        ],
      };
    } catch (err) {
      return {
        isError: true,
        content: [
          {
            type: "text",
            text: JSON.stringify({ ok: false, error: err?.message || String(err) }, null, 2),
          },
        ],
      };
    }
  });

  return server;
}

const isMain =
  process.argv[1] &&
  (process.argv[1].endsWith("index.mjs") || process.argv[1].endsWith("nano-banana-veo-mcp"));

if (isMain) {
  const server = createMcpServer();
  const transport = new StdioServerTransport();
  await server.connect(transport);
}
