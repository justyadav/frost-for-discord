const BUILTIN_PRESETS = [
  {
    id: "preset-neon-pink",
    name: "Neon Pink",
    accentColor: "#e9a4e7",
    wallpaperDataUrl: "ext:wallpapers/neon-grid.jpg",
    wallpaperName: "Neon Grid",
    glassOpacity: 0.65,
    glassBlur: 8,
  },
  {
    id: "preset-gta-vi",
    name: "GTA VI (Vice Sunset)",
    accentColor: "#ff5e9a",
    wallpaperDataUrl: "ext:wallpapers/vice-sunset.jpg",
    wallpaperName: "Vice Sunset",
    glassOpacity: 0.60,
    glassBlur: 10,
  },
  {
    id: "preset-cyber-blue",
    name: "Cyber Blue",
    accentColor: "#58a6ff",
    wallpaperDataUrl: "ext:wallpapers/cyber-waves.jpg",
    wallpaperName: "Cyber Waves",
    glassOpacity: 0.60,
    glassBlur: 10,
  },
  {
    id: "preset-sakura-night",
    name: "Sakura Night",
    accentColor: "#f472b6",
    wallpaperDataUrl: "ext:wallpapers/sakura-night.jpg",
    wallpaperName: "Sakura Night",
    glassOpacity: 0.62,
    glassBlur: 10,
  },
  {
    id: "preset-emerald-glass",
    name: "Emerald Glass",
    accentColor: "#3fb950",
    wallpaperDataUrl: "linear-gradient(135deg, #071a12 0%, #0f3d28 55%, #1b6b43 100%)",
    wallpaperName: "Emerald Gradient",
    glassOpacity: 0.60,
    glassBlur: 10,
  },
  {
    id: "preset-crimson-samurai",
    name: "Crimson Samurai",
    accentColor: "#f85149",
    wallpaperDataUrl: "linear-gradient(135deg, #16070a 0%, #3d0c14 55%, #7a1824 100%)",
    wallpaperName: "Crimson Gradient",
    glassOpacity: 0.64,
    glassBlur: 8,
  },
  {
    id: "preset-arctic-frost",
    name: "Arctic Frost",
    accentColor: "#79c0ff",
    wallpaperDataUrl: "linear-gradient(135deg, #091526 0%, #153254 55%, #2b5c8f 100%)",
    wallpaperName: "Arctic Gradient",
    glassOpacity: 0.58,
    glassBlur: 12,
  },
  {
    id: "preset-solar-gold",
    name: "Solar Gold",
    accentColor: "#e3b341",
    wallpaperDataUrl: "linear-gradient(135deg, #171105 0%, #3b2a0a 55%, #785312 100%)",
    wallpaperName: "Solar Gradient",
    glassOpacity: 0.64,
    glassBlur: 8,
  },
  {
    id: "preset-pure-minimal",
    name: "Pure Minimal",
    accentColor: "#a371f7",
    wallpaperDataUrl: "",
    wallpaperName: "",
    glassOpacity: 0.88,
    glassBlur: 0,
  },
];

const DEFAULTS = {
  themeEnabled: true,
  accentColor: "#e9a4e7",
  wallpaperDataUrl: "ext:wallpapers/neon-grid.jpg",
  wallpaperName: "Neon Grid",
  glassOpacity: 0.65,
  glassBlur: 8,
  presets: BUILTIN_PRESETS,
  activePresetId: "preset-neon-pink",
};

const MAX_VIDEO_BYTES = 25 * 1024 * 1024; // 25 MB limit for local MP4 files

const toggle = document.getElementById("themeToggle");
const statusText = document.getElementById("statusText");
const presetSelect = document.getElementById("presetSelect");
const deletePresetBtn = document.getElementById("deletePresetBtn");
const presetNameInput = document.getElementById("presetNameInput");
const savePresetBtn = document.getElementById("savePresetBtn");
const exportJsonBtn = document.getElementById("exportJsonBtn");
const importJsonBtn = document.getElementById("importJsonBtn");
const jsonFileInput = document.getElementById("jsonFileInput");
const presetFeedback = document.getElementById("presetFeedback");
const accentPicker = document.getElementById("accentPicker");
const hexLabel = document.getElementById("hexLabel");
const swatches = document.querySelectorAll(".swatch");
const resetBtn = document.getElementById("resetBtn");
const opacitySlider = document.getElementById("opacitySlider");
const opacityValue = document.getElementById("opacityValue");
const blurSlider = document.getElementById("blurSlider");
const blurValue = document.getElementById("blurValue");
const dropzone = document.getElementById("dropzone");
const browseBtn = document.getElementById("browseBtn");
const wallpaperInput = document.getElementById("wallpaperInput");
const clearWallpaperBtn = document.getElementById("clearWallpaperBtn");
const wallpaperStatus = document.getElementById("wallpaperStatus");

let state = { ...DEFAULTS };
let feedbackTimer = null;

function showFeedback(message, isError = false) {
  presetFeedback.style.color = isError ? "#f85149" : "var(--popup-accent)";
  presetFeedback.textContent = message;
  clearTimeout(feedbackTimer);
  feedbackTimer = setTimeout(() => {
    presetFeedback.textContent = "";
  }, 3000);
}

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

  // 1. Handle local MP4 / WebM video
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

function removeDynamicStyles() {
  const styleEl = document.getElementById("custom-discord-dynamic");
  if (styleEl) styleEl.remove();

  const videoEl = document.getElementById("custom-discord-video-bg");
  if (videoEl) {
    if (videoEl.dataset.blobUrl) URL.revokeObjectURL(videoEl.dataset.blobUrl);
    videoEl.remove();
  }
}

function compressImageToDataUrl(file, maxWidth = 1440, quality = 0.80) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const scale = Math.min(1, maxWidth / img.width);
        const canvas = document.createElement("canvas");
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);

        const ctx = canvas.getContext("2d");
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL("image/jpeg", quality));
      };
      img.onerror = reject;
      img.src = event.target.result;
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

function readVideoToDataUrl(file) {
  return new Promise((resolve, reject) => {
    if (file.size > MAX_VIDEO_BYTES) {
      reject(new Error("Video exceeds 25 MB limit"));
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

async function persistState(partial = {}) {
  Object.assign(state, partial);
  try {
    await chrome.storage.local.set({
      themeEnabled: state.themeEnabled,
      accentColor: state.accentColor,
      wallpaperDataUrl: state.wallpaperDataUrl,
      wallpaperName: state.wallpaperName,
      glassOpacity: state.glassOpacity,
      glassBlur: state.glassBlur,
      presets: state.presets,
      activePresetId: state.activePresetId,
    });
    return true;
  } catch (err) {
    showFeedback("Storage full! Delete an old preset first.", true);
    return false;
  }
}

function renderPresetsDropdown() {
  presetSelect.innerHTML = "";

  if (!state.activePresetId) {
    const customOpt = document.createElement("option");
    customOpt.value = "";
    customOpt.textContent = "Custom (Unsaved)";
    customOpt.selected = true;
    presetSelect.appendChild(customOpt);
  }

  for (const preset of state.presets) {
    const opt = document.createElement("option");
    opt.value = preset.id;
    const val = preset.wallpaperDataUrl || "";
    const isMotion = val.startsWith("data:video/");
    const badge = isMotion ? " 🎬" : preset.wallpaperName ? " 🖼️" : "";
    opt.textContent = `${preset.name}${badge}`;
    if (preset.id === state.activePresetId) {
      opt.selected = true;
    }
    presetSelect.appendChild(opt);
  }

  deletePresetBtn.disabled = !state.activePresetId;
}

function renderPopupUI() {
  toggle.checked = state.themeEnabled;
  statusText.textContent = state.themeEnabled ? "Theme is active on Discord" : "Theme is turned off";
  statusText.classList.toggle("active", state.themeEnabled);

  renderPresetsDropdown();

  accentPicker.value = state.accentColor;
  hexLabel.textContent = state.accentColor.toUpperCase();
  document.documentElement.style.setProperty("--popup-accent", state.accentColor);

  swatches.forEach((btn) => {
    btn.classList.toggle("selected", btn.dataset.color.toLowerCase() === state.accentColor.toLowerCase());
  });

  const opacityPct = Math.round(state.glassOpacity * 100);
  opacitySlider.value = opacityPct;
  opacityValue.textContent = `${opacityPct}%`;

  blurSlider.value = state.glassBlur;
  blurValue.textContent = `${state.glassBlur}px`;

  wallpaperStatus.textContent = state.wallpaperName
    ? `Active: ${state.wallpaperName}`
    : "No wallpaper selected";
}

async function syncStylesToDiscordTabs() {
  if (!state.themeEnabled) return;
  const rgb = hexToRgb(state.accentColor);
  const tabs = await chrome.tabs.query({ url: "*://*.discord.com/*" });

  for (const tab of tabs) {
    try {
      await chrome.scripting.executeScript({
        target: { tabId: tab.id },
        func: injectDynamicStyles,
        args: [
          state.accentColor,
          rgb,
          state.wallpaperDataUrl,
          state.glassOpacity,
          state.glassBlur,
        ],
      });
    } catch (err) {
      // Ignore restricted/loading frames
    }
  }
}

function isValidWallpaperString(val) {
  if (typeof val !== "string" || !val) return false;
  return (
    val.startsWith("data:image/") ||
    val.startsWith("data:video/") ||
    /^ext:wallpapers\/[a-zA-Z0-9_.-]+$/.test(val) ||
    /^linear-gradient\([#a-zA-Z0-9(),.% -]+\)$/.test(val) ||
    /^radial-gradient\([#a-zA-Z0-9(),.% -]+\)$/.test(val)
  );
}

function sanitizePreset(raw, fallbackName = "Imported Theme") {
  const validHex = /^#[0-9a-fA-F]{6}$/.test(raw.accentColor) ? raw.accentColor : DEFAULTS.accentColor;

  const opacityNum = Number(raw.glassOpacity);
  const validOpacity = Number.isFinite(opacityNum)
    ? Math.min(0.95, Math.max(0.15, opacityNum))
    : DEFAULTS.glassOpacity;

  const blurNum = Number(raw.glassBlur);
  const validBlur = Number.isFinite(blurNum)
    ? Math.min(30, Math.max(0, Math.round(blurNum)))
    : DEFAULTS.glassBlur;

  const validWallpaper = isValidWallpaperString(raw.wallpaperDataUrl) ? raw.wallpaperDataUrl : "";

  const cleanName =
    typeof raw.name === "string" && raw.name.trim()
      ? raw.name.trim().slice(0, 32)
      : fallbackName;

  return {
    id: `preset-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
    name: cleanName,
    accentColor: validHex,
    wallpaperDataUrl: validWallpaper,
    wallpaperName: validWallpaper && typeof raw.wallpaperName === "string" ? raw.wallpaperName : "",
    glassOpacity: validOpacity,
    glassBlur: validBlur,
  };
}

// 1. Initialize from storage and merge built-in presets
chrome.storage.local.get(DEFAULTS, async (saved) => {
  const existingPresets =
    Array.isArray(saved.presets) && saved.presets.length > 0
      ? saved.presets.filter((p) => p.id !== "preset-default-pink")
      : [];

  const existingIds = new Set(existingPresets.map((p) => p.id));
  const missingBuiltins = BUILTIN_PRESETS.filter((b) => !existingIds.has(b.id));
  const mergedPresets = [...existingPresets, ...missingBuiltins];

  const resolvedActiveId =
    saved.activePresetId === "preset-default-pink"
      ? "preset-neon-pink"
      : saved.activePresetId ?? DEFAULTS.activePresetId;

  state = {
    ...DEFAULTS,
    ...saved,
    presets: mergedPresets,
    activePresetId: resolvedActiveId,
  };

  if (missingBuiltins.length > 0 || saved.activePresetId === "preset-default-pink") {
    await persistState({ presets: mergedPresets, activePresetId: resolvedActiveId });
  }

  renderPopupUI();
});

// 2. Preset Switching, Saving & Deleting
presetSelect?.addEventListener("change", async () => {
  const selectedId = presetSelect.value;
  const chosen = state.presets.find((p) => p.id === selectedId);
  if (!chosen) return;

  await persistState({
    activePresetId: chosen.id,
    accentColor: chosen.accentColor,
    wallpaperDataUrl: chosen.wallpaperDataUrl,
    wallpaperName: chosen.wallpaperName,
    glassOpacity: chosen.glassOpacity,
    glassBlur: chosen.glassBlur,
  });

  renderPopupUI();
  await syncStylesToDiscordTabs();
  showFeedback(`Loaded "${chosen.name}"`);
});

async function handleSavePreset() {
  const rawName = presetNameInput.value.trim();
  if (!rawName) {
    showFeedback("Enter a preset name first", true);
    presetNameInput.focus();
    return;
  }

  const existingIndex = state.presets.findIndex(
    (p) => p.name.toLowerCase() === rawName.toLowerCase()
  );

  const presetPayload = {
    id: existingIndex >= 0 ? state.presets[existingIndex].id : `preset-${Date.now()}`,
    name: rawName,
    accentColor: state.accentColor,
    wallpaperDataUrl: state.wallpaperDataUrl,
    wallpaperName: state.wallpaperName,
    glassOpacity: state.glassOpacity,
    glassBlur: state.glassBlur,
  };

  const updatedPresets = [...state.presets];
  if (existingIndex >= 0) {
    updatedPresets[existingIndex] = presetPayload;
  } else {
    updatedPresets.push(presetPayload);
  }

  const saved = await persistState({
    presets: updatedPresets,
    activePresetId: presetPayload.id,
  });

  if (saved) {
    presetNameInput.value = "";
    renderPopupUI();
    showFeedback(existingIndex >= 0 ? `Updated "${rawName}"` : `Saved "${rawName}"`);
  }
}

savePresetBtn?.addEventListener("click", handleSavePreset);
presetNameInput?.addEventListener("keydown", (e) => {
  if (e.key === "Enter") handleSavePreset();
});

deletePresetBtn?.addEventListener("click", async () => {
  if (!state.activePresetId) return;
  const target = state.presets.find((p) => p.id === state.activePresetId);
  const filtered = state.presets.filter((p) => p.id !== state.activePresetId);

  await persistState({
    presets: filtered,
    activePresetId: "",
  });

  renderPopupUI();
  if (target) showFeedback(`Deleted "${target.name}"`);
});

// 3. Export & Import JSON Presets
exportJsonBtn?.addEventListener("click", () => {
  const activePreset = state.presets.find((p) => p.id === state.activePresetId);
  const themeName =
    presetNameInput.value.trim() ||
    (activePreset ? activePreset.name : "Custom Discord Theme");

  const exportPayload = {
    format: "custom-discord-theme-v1",
    exportedAt: new Date().toISOString(),
    preset: {
      name: themeName,
      accentColor: state.accentColor,
      glassOpacity: state.glassOpacity,
      glassBlur: state.glassBlur,
      wallpaperDataUrl: state.wallpaperDataUrl,
      wallpaperName: state.wallpaperName,
    },
  };

  const slug =
    themeName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-|-$/g, "") || "theme";

  const blob = new Blob([JSON.stringify(exportPayload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.download = `discord-theme-${slug}.json`;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);

  showFeedback(`Exported "discord-theme-${slug}.json"`);
});

importJsonBtn?.addEventListener("click", () => {
  jsonFileInput.click();
});

async function processJsonFile(file) {
  if (!file) return;
  try {
    const text = await file.text();
    const parsed = JSON.parse(text);

    const rawPreset = parsed.preset && typeof parsed.preset === "object" ? parsed.preset : parsed;
    if (!rawPreset || (!rawPreset.accentColor && rawPreset.glassOpacity === undefined)) {
      showFeedback("Invalid Discord theme JSON file", true);
      return;
    }

    const baseName = file.name.replace(/\.json$/i, "").replace(/^discord-theme-/i, "");
    const cleanPreset = sanitizePreset(rawPreset, baseName || "Imported Theme");

    const existingIdx = state.presets.findIndex(
      (p) => p.name.toLowerCase() === cleanPreset.name.toLowerCase()
    );
    const updatedPresets = [...state.presets];
    if (existingIdx >= 0) {
      cleanPreset.id = updatedPresets[existingIdx].id;
      updatedPresets[existingIdx] = cleanPreset;
    } else {
      updatedPresets.push(cleanPreset);
    }

    const saved = await persistState({
      presets: updatedPresets,
      activePresetId: cleanPreset.id,
      accentColor: cleanPreset.accentColor,
      wallpaperDataUrl: cleanPreset.wallpaperDataUrl,
      wallpaperName: cleanPreset.wallpaperName,
      glassOpacity: cleanPreset.glassOpacity,
      glassBlur: cleanPreset.glassBlur,
    });

    if (saved) {
      renderPopupUI();
      await syncStylesToDiscordTabs();
      showFeedback(`Imported & applied "${cleanPreset.name}"`);
    }
  } catch (err) {
    showFeedback("Could not read JSON file", true);
  } finally {
    jsonFileInput.value = "";
  }
}

jsonFileInput?.addEventListener("change", (e) => {
  processJsonFile(e.target.files[0]);
});

// 4. Master Toggle
toggle?.addEventListener("change", async () => {
  state.themeEnabled = toggle.checked;
  renderPopupUI();
  await persistState({ themeEnabled: state.themeEnabled });

  const tabs = await chrome.tabs.query({ url: "*://*.discord.com/*" });
  for (const tab of tabs) {
    try {
      if (state.themeEnabled) {
        await chrome.scripting.removeCSS({ target: { tabId: tab.id }, files: ["theme.css"] });
        await chrome.scripting.insertCSS({ target: { tabId: tab.id }, files: ["theme.css"] });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: injectDynamicStyles,
          args: [
            state.accentColor,
            hexToRgb(state.accentColor),
            state.wallpaperDataUrl,
            state.glassOpacity,
            state.glassBlur,
          ],
        });
      } else {
        await chrome.scripting.removeCSS({ target: { tabId: tab.id }, files: ["theme.css"] });
        await chrome.scripting.executeScript({
          target: { tabId: tab.id },
          func: removeDynamicStyles,
        });
      }
    } catch (err) {
      // Ignore restricted frames
    }
  }
});

// 5. Accent Picker & Swatches
accentPicker?.addEventListener("input", async (e) => {
  state.accentColor = e.target.value;
  state.activePresetId = "";
  renderPopupUI();
  await syncStylesToDiscordTabs();
});

accentPicker?.addEventListener("change", async () => {
  await persistState({ accentColor: state.accentColor, activePresetId: "" });
});

swatches.forEach((btn) => {
  btn?.addEventListener("click", async () => {
    state.accentColor = btn.dataset.color;
    state.activePresetId = "";
    renderPopupUI();
    await persistState({ accentColor: state.accentColor, activePresetId: "" });
    await syncStylesToDiscordTabs();
  });
});

// 6. Opacity & Blur Sliders
opacitySlider?.addEventListener("input", async (e) => {
  state.glassOpacity = Number(e.target.value) / 100;
  state.activePresetId = "";
  renderPopupUI();
  await syncStylesToDiscordTabs();
});

opacitySlider?.addEventListener("change", async () => {
  await persistState({ glassOpacity: state.glassOpacity, activePresetId: "" });
});

blurSlider?.addEventListener("input", async (e) => {
  state.glassBlur = Number(e.target.value);
  state.activePresetId = "";
  renderPopupUI();
  await syncStylesToDiscordTabs();
});

blurSlider?.addEventListener("change", async () => {
  await persistState({ glassBlur: state.glassBlur, activePresetId: "" });
});

// 7. Reset Button
resetBtn?.addEventListener("click", async () => {
  await persistState({
    accentColor: DEFAULTS.accentColor,
    glassOpacity: DEFAULTS.glassOpacity,
    glassBlur: DEFAULTS.glassBlur,
    activePresetId: "",
  });
  renderPopupUI();
  await syncStylesToDiscordTabs();
});

// 8. Wallpaper / MP4 Browse, Drag & Drop, and Clipboard Paste
async function processMediaFile(file) {
  if (!file) return;

  const isImage = file.type.startsWith("image/");
  const isVideo = file.type === "video/mp4" || file.type === "video/webm";

  if (!isImage && !isVideo) {
    wallpaperStatus.textContent = "Choose an image, .mp4, or .webm file";
    return;
  }

  wallpaperStatus.textContent = isVideo ? "Loading MP4 video..." : "Processing image...";
  try {
    const dataUrl = isVideo
      ? await readVideoToDataUrl(file)
      : await compressImageToDataUrl(file);

    const saved = await persistState({
      wallpaperDataUrl: dataUrl,
      wallpaperName: file.name || (isVideo ? "Custom video.mp4" : "Pasted image"),
      activePresetId: "",
    });
    if (saved) {
      renderPopupUI();
      await syncStylesToDiscordTabs();
    }
  } catch (err) {
    wallpaperStatus.textContent = err.message || "Failed to load media";
  } finally {
    wallpaperInput.value = "";
  }
}

browseBtn?.addEventListener("click", () => {
  wallpaperInput.click();
});

wallpaperInput?.addEventListener("change", (e) => {
  processMediaFile(e.target.files[0]);
});

dropzone?.addEventListener("dragover", (e) => {
  e.preventDefault();
  dropzone.classList.add("dragover");
});

dropzone?.addEventListener("dragleave", () => {
  dropzone.classList.remove("dragover");
});

dropzone?.addEventListener("drop", (e) => {
  e.preventDefault();
  dropzone.classList.remove("dragover");
  const file = e.dataTransfer.files[0];
  if (!file) return;

  if (file.name.toLowerCase().endsWith(".json") || file.type === "application/json") {
    processJsonFile(file);
  } else {
    processMediaFile(file);
  }
});

window?.addEventListener("paste", (e) => {
  if (document.activeElement === presetNameInput) {
    return;
  }
  const item = Array.from(e.clipboardData?.items || []).find((i) => i.type.startsWith("image/"));
  if (item) {
    processMediaFile(item.getAsFile());
  }
});

clearWallpaperBtn?.addEventListener("click", async () => {
  wallpaperInput.value = "";
  await persistState({
    wallpaperDataUrl: "",
    wallpaperName: "",
    activePresetId: "",
  });
  renderPopupUI();
  await syncStylesToDiscordTabs();
});