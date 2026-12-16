# Glassmorphism Theme for Discord

![Manifest V3](https://img.shields.io/badge/Manifest-V3-5865F2?style=flat-square)
![License: MIT](https://img.shields.io/badge/License-MIT-3fb950?style=flat-square)
![Browsers](https://img.shields.io/badge/Browsers-Chrome%20%7C%20Brave%20%7C%20Edge-e9a4e7?style=flat-square)
![Privacy](https://img.shields.io/badge/Tracking-Zero%20External%20Requests-a371f7?style=flat-square)

A lightweight, Manifest V3 browser extension that transforms **Discord Web** (`discord.com`) with frosted glassmorphism panels, live accent colors, custom image/MP4/WebM backgrounds, and shareable JSON theme presets.

---

## Features

- **GPU-Isolated Wallpaper & MP4/WebM Engine**: Renders static wallpapers, CSS gradients, and local `.mp4` / `.webm` looping video backgrounds on a dedicated `translateZ(0)` compositing layer (`contain: paint`) with automatic tab-visibility pause/resume to save CPU/GPU when Discord is in the background.
- **Live Accent Color Picker**: Instant color picker and quick-select swatches that dynamically update Discord links, brand buttons, mentions, and popout borders.
- **Panel Opacity & Blur Sliders**: Fine-tune glass transparency (`15%`–`95%`) and `backdrop-filter` blur (`0px`–`30px`) in real time.
- **9 Built-In Themes**: Includes **Neon Pink**, **GTA VI (Vice Sunset)**, **Cyber Blue**, **Sakura Night**, **Emerald Glass**, **Crimson Samurai**, **Arctic Frost**, **Solar Gold**, and **Pure Minimal** — with 4 bundled `1440x900` wallpapers and 4 CSS gradient themes.
- **JSON Preset Import & Export**: Save custom presets locally, export them as `.json` files, or drag-and-drop shared `.json` themes directly onto the popup.
- **Zero External Tracking**: Everything runs 100% locally using `chrome.storage.local`. No analytics, no remote servers, no external network calls.

---

## Installation (Load Unpacked)

1. **Download or clone** this repository:
   ```bash
   git clone https://github.com/YOUR_USERNAME/my-discord-theme.git
   ```
   *(Or download the ZIP from GitHub and extract it to a permanent folder.)*

2. Open your browser's Extensions page:
   - **Chrome**: `chrome://extensions`
   - **Brave**: `brave://extensions`
   - **Edge**: `edge://extensions`

3. Enable **Developer mode** (toggle in the top-right or top-left corner).

4. Click **Load unpacked** and select the root folder of this repository (the folder containing `manifest.json`).

5. Open or refresh [Discord Web](https://discord.com/app) and click the extension icon in your toolbar to customize your theme!

---

## Customizing & Sharing Presets

### Drag & Drop
Open the extension popup and drag-and-drop any of the following onto the dropzone:
- **Images** (`.png`, `.jpg`, `.webp`, etc. — automatically compressed to `1440px` max width for fast storage)
- **Videos** (`.mp4`, `.webm` — up to 25 MB)
- **Clipboard Paste** (`Ctrl+V` / `Cmd+V` with an image copied)
- **Theme Presets** (`.json` files)

### JSON Preset Format
You can export your current setup using **Export JSON** or create your own `.json` file following this schema:

```json
{
  "format": "custom-discord-theme-v1",
  "exportedAt": "2026-12-16T00:00:00.000Z",
  "preset": {
    "name": "My Custom Theme",
    "accentColor": "#e9a4e7",
    "glassOpacity": 0.65,
    "glassBlur": 8,
    "wallpaperDataUrl": "ext:wallpapers/neon-grid.jpg",
    "wallpaperName": "Neon Grid"
  }
}
```

Supported `wallpaperDataUrl` values:
- `""` — No wallpaper (solid/minimal glass)
- `"ext:wallpapers/<filename>"` — Bundled extension wallpaper
- `"linear-gradient(...)"` or `"radial-gradient(...)"` — CSS gradient
- `"data:image/..."` or `"data:video/..."` — Base64-encoded image or video

---

## Project Structure

```text
my-discord-theme/
├── .gitignore
├── LICENSE
├── README.md
├── manifest.json          # Manifest V3 extension configuration
├── background.js          # Service worker for tab injection & media lifecycle
├── theme.css              # Core glassmorphism styles & Discord CSS variable overrides
├── popup.html             # Extension popup UI
├── popup.js               # Preset manager, live controls, & JSON import/export
├── icons/                 # Extension toolbar & store icons (16, 32, 48, 128px)
│   ├── icon16.png
│   ├── icon32.png
│   ├── icon48.png
│   └── icon128.png
└── wallpapers/            # Bundled 1440x900 JPEG theme wallpapers
    ├── neon-grid.jpg
    ├── vice-sunset.jpg
    ├── cyber-waves.jpg
    └── sakura-night.jpg
```

---

## Disclaimer

This is an independent, open-source project and is **not** affiliated with, endorsed by, or connected to Discord Inc.
