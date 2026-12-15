# MacTroll

A consent-based prank scene composer and local preview app.

## Build
- Windows: `npm install` then `npm run dist:win`
- macOS: `npm install` then `npm run dist:mac`

GitHub Actions builds both artifacts on pushes to `main` and via Actions → Build MacTroll → Run workflow.

## Current prototype scope
- Host-specific Electron window starts automatically.
- Scene editor with live mock preview.
- Local full-screen preview with visible close control and Escape support.
- Locally stored stop-code setting.

## Not implemented yet
No remote networking, trusted-device pairing, remote file transfer, notifications, soundboard, or startup background companion is included yet. Those features need a reviewed, owner-approved network design before implementation. This repository does not attempt to conceal the app, bypass macOS permissions, or prevent the device owner from closing it.

## Requirements
Node.js 20+ for development/build only. The end-user builds are packaged Electron applications. macOS may show normal first-run security prompts because the app is not code-signed/notarized.
