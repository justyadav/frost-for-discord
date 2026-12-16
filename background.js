const DEFAULTS = {
  themeEnabled: true,
  accentColor: "#e9a4e7",
  wallpaperDataUrl: "ext:wallpapers/neon-grid.jpg",
  glassOpacity: 0.65,
  glassBlur: 8,
};

function hexToRgb(hex) {
  const clean = hex.replace("#", "");
  const num = parseInt(clean, 16);
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

function injectDynamicStyles(hex, rgb, wallpaperDataUrl, opacity, blurPx) {
  let styleEl = document.getElementById("custom-discord-dynamic");
  if (!styleEl) {
    styleEl = document.createElement("style");
    styleEl.id = "custom-discord-dynamic";
    document.head.appendChild(styleEl);
  }

  const val = typeof wallpaperDataUrl === "string" ? wallpaperDataUrl : "";
  const isVideo = val.startsWith("data:video/");
  let bgValue = "none";

  if (val && !isVideo) {
    if (val.startsWith("linear-gradient(") || val.startsWith("radial-gradient(")) {
      bgValue = val;
    } else if (val.startsWith("ext:")) {
      bgValue = `url("${chrome.runtime.getURL(val.slice(4))}")`;
    } else {
      bgValue = `url("${val}")`;
    }
  }

  styleEl.textContent = `
    html.visual-refresh, html[class*="theme-"], :root[class*="theme-"] {
      --custom-accent: ${hex} !important;
      --custom-accent-rgb: ${rgb} !important;
      --custom-wallpaper: ${bgValue} !important;
      --glass-opacity: ${opacity} !important;
      --glass-blur: ${blurPx}px !important;
    }
  `;

  // 1. Handle local MP4 / WebM video element
  let videoEl = document.getElementById("custom-discord-video-bg");
  if (isVideo) {
    if (!videoEl) {
      videoEl = document.createElement("video");
      videoEl.id = "custom-discord-video-bg";
      videoEl.autoplay = true;
      videoEl.loop = true;
      videoEl.muted = true;
      videoEl.playsInline = true;
      document.body.prepend(videoEl);
    }

    if (videoEl.dataset.sourceDataUrl !== val) {
      videoEl.dataset.sourceDataUrl = val;
      fetch(val)
        .then((res) => res.blob())
        .then((blob) => {
          if (videoEl.dataset.blobUrl) URL.revokeObjectURL(videoEl.dataset.blobUrl);
          const blobUrl = URL.createObjectURL(blob);
          videoEl.dataset.blobUrl = blobUrl;
          videoEl.src = blobUrl;
          videoEl.play().catch(() => {});
        })
        .catch(() => {});
    }
  } else if (videoEl) {
    if (videoEl.dataset.blobUrl) URL.revokeObjectURL(videoEl.dataset.blobUrl);
    videoEl.remove();
  }

  // 2. Pause active MP4 background when tab is hidden
  if (!window.__discordMediaVisHook) {
    window.__discordMediaVisHook = true;
    document.addEventListener("visibilitychange", () => {
      const v = document.getElementById("custom-discord-video-bg");
      if (v) {
        if (document.hidden) v.pause();
        else v.play().catch(() => {});
      }
    });
  }
}

chrome.runtime.onInstalled.addListener(() => {
  chrome.storage.local.get(DEFAULTS, (data) => chrome.storage.local.set(data));
});

chrome.tabs.onUpdated.addListener(async (tabId, changeInfo, tab) => {
  if (changeInfo.status !== "loading" || !tab.url) return;
  if (!tab.url.includes("discord.com")) return;

  const settings = await chrome.storage.local.get(DEFAULTS);
  if (!settings.themeEnabled) return;

  try {
    await chrome.scripting.removeCSS({ target: { tabId }, files: ["theme.css"] });
    await chrome.scripting.insertCSS({ target: { tabId }, files: ["theme.css"] });
    await chrome.scripting.executeScript({
      target: { tabId },
      func: injectDynamicStyles,
      args: [
        settings.accentColor,
        hexToRgb(settings.accentColor),
        settings.wallpaperDataUrl,
        settings.glassOpacity,
        settings.glassBlur,
      ],
    });
  } catch (err) {
    // Ignore restricted/internal frames
  }
});