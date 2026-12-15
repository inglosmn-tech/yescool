# MacTroll 2.0

A Windows controller and macOS display companion for owner-approved prank scenes on the same local network.

## What is implemented in this prototype

- Windows automatically opens the controller dashboard.
- macOS automatically opens the companion dashboard and listens on local Wi-Fi port 47821.
- First pairing uses the PIN displayed on the Mac; the Mac owner must approve the pairing prompt.
- A random trusted-device token is stored locally after approval.
- 32 scene presets can be launched remotely from Windows.
- Upload and send PNG, JPG, WEBP, GIF or audio media (maximum 18 MB file size).
- Remote stop command.
- Mac owner can close any scene with the visible Close prank button or Escape.
- Mac owner can revoke the trusted controller and change the pairing PIN.
- Windows controller does not open prank scenes locally; only the paired Mac companion renders remote scenes.

## Pairing

1. Install/open MacTroll on the Mac. Keep the companion open.
2. On the Mac companion screen, note its Wi-Fi IPv4 address and six-digit pairing PIN.
3. On Windows, open MacTroll, choose Mac connection, enter the Mac IPv4 address and PIN, then connect.
4. Approve the pairing request in the dialog on the Mac.
5. After pairing, the Windows controller remembers its token for later connections.

Both devices must be on the same trusted Wi-Fi/LAN. Allow MacTroll through the macOS firewall when prompted. Do not expose port 47821 to the public internet.

## Build

- Windows: `npm install` then `npm run dist:win`
- macOS: `npm install` then `npm run dist:mac`

GitHub Actions creates separate Windows and macOS artifacts on pushes to `main`.

## Important limitations

This is an early LAN prototype, not a finished production remote-control product. The WebSocket transport is currently unencrypted and should only be used on a trusted private network. Do not use it on public Wi-Fi or expose it to the internet. Remote keyboard/mouse control, shell execution, surveillance, credential access, permission bypasses and disabling the Mac owner's controls are intentionally not implemented. Pairing approval, visible close controls and local revocation remain available to the Mac owner.

macOS builds are unsigned unless an Apple Developer signing identity is configured, so macOS may display its standard first-run security warning.
