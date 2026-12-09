# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

Quilltap image provider plugin that wraps the WaveSpeed AI API for text-to-image generation. Implements the contract-1 `ProviderPlugin` interface from `@quilltap/plugin-sdk` (image part only) and acts as an adapter between Quilltap's image generation interface and WaveSpeed's API.

## Build Commands

- **Build:** `npm run build` — runs `build.mjs`: bundles TypeScript via esbuild into `dist/index.js` (CommonJS, Node.js platform) with the host-lent modules (`@quilltap/plugin-sdk`, its `/runtime`, `zod`) external, then stamps `manifest.json` and `package.json` with `contract` / `sdkVersion`. Quilltap refuses a plugin without the stamp, so both files change when the SDK version does.
- **Clean:** `npm run clean` — removes `dist/`
- **No test infrastructure** — no test runner or test files exist yet

## Architecture

Two source files, each with a clear role:

- **`index.ts`** — Plugin entry point. Exports the `plugin` object (`ProviderPlugin`) with metadata, config, icon, `validateApiKey`, and an `image` part (`createProvider`, `getModels`, `getConstraints`) carrying supported models/sizes/aspect ratios and prompting guidance. There is no `text` part: the manifest declares only `IMAGE_PROVIDER`.
- **`image-provider.ts`** — `WaveSpeedImageProvider` class implementing the SDK's `ImageProvider`. Handles API communication via the `wavespeed` SDK Client, parameter normalization, polling for results (180s timeout, 1s interval), response parsing (base64/data URL/remote URL — remote URLs are fetched with the SDK runtime's `downloadImage`, i.e. the host's guarded fetch), and model caching (5-min TTL). Auth failures are thrown with `pluginError(PLUGIN_ERROR_CODES.AUTH, …)`.

## Key Details

- `@quilltap/plugin-sdk` (^1.0.0) defines the plugin contract and runtime helpers. It and its peer `zod` (^4) are devDependencies only: Quilltap lends its own copies at load, so they must stay external to the bundle and are never shipped.
- `test-wavespeed.ts` is a manual script (`WAVESPEED_API_KEY=... npx tsx test-wavespeed.ts`); it uses `createTestHost` from `@quilltap/plugin-sdk/testing` to stand in for the host.
- The `wavespeed` npm package (^0.3.5) is the only runtime dependency.
- Published as `@quilltap/qtap-plugin-wavespeed` — only `dist/` and `manifest.json` are included in the package.
- `manifest.json` declares plugin capabilities and network permissions (`api.wavespeed.ai`). It must pass the SDK's strict `PluginManifestSchema` — unknown top-level keys are rejected.
- No tsconfig.json — TypeScript compilation is handled entirely by the esbuild options in `build.mjs`.
