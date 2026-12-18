const fs = require('fs');
const path = require('path');

const srcFile = path.join(__dirname, 'ASCII Magic Editor — Free Online Image & Video Shader Tool.html');
console.log('Reading source HTML file...');
let html = fs.readFileSync(srcFile, 'utf8');

console.log('Original size:', html.length, 'bytes');

function replaceExact(str, search, replacement, label) {
  if (!str.includes(search)) {
    throw new Error(`Build patch failed (${label}): exact target not found`);
  }
  return str.replace(search, replacement);
}

function replaceRegex(str, regex, replacement, label) {
  if (!regex.test(str)) {
    throw new Error(`Build patch failed (${label}): regex did not match`);
  }
  return str.replace(regex, replacement);
}

// 1. Remove plasmo extension elements
html = html.replace(/<plasmo-csui[\s\S]*?<\/plasmo-csui>/gi, '');

// 2. Remove PostHog array.js script tag at start
html = html.replace(/<script[^>]*?src=["'][^"']*?array\.js\.download["'][^>]*?>\s*<\/script>/gi, '');

// 3. Remove PostHog official snippet in head
html = html.replace(/<!--\s*PostHog Analytics[\s\S]*?<\/script>/gi, '');

// 4. Remove PostHog & Vercel trailing head scripts and body scripts
html = html.replace(/<script[^>]*?src=["'][^"']*?(?:web-vitals|posthog-recorder|dead-clicks-autocapture|config|surveys|script|script\(1\))\.js\.download["'][^>]*?>\s*<\/script>/gi, '');

// 5. Replace relative directory prefix for assets
// Handle both normal and HTML entity encoded &
html = html.replaceAll('./ASCII Magic Editor — Free Online Image &amp; Video Shader Tool_files/', './');
html = html.replaceAll('./ASCII Magic Editor — Free Online Image & Video Shader Tool_files/', './');

// 6. Fix library names and local favicon
html = html.replaceAll('mp4-muxer.min.js.download', 'mp4-muxer.min.js');
html = html.replaceAll('gif.min.js.download', 'gif.min.js');
if (fs.existsSync(path.join(__dirname, 'favicon.svg'))) {
  html = replaceExact(
    html,
    '<link rel="icon" type="image/svg+xml" href="https://www.ascii-magic.com/favicon.svg">',
    '<link rel="icon" type="image/svg+xml" href="./favicon.svg">',
    'local favicon'
  );
}

// 7. Fix R2 background image base URLs to use local folder
html = html.replaceAll(
  "const base = 'https://pub-76499eb758d942ca8ea20206de006180.r2.dev/backgrounds/';",
  "const base = './backgrounds/';"
);
html = replaceExact(
  html,
  "const R2BG = 'https://pub-76499eb758d942ca8ea20206de006180.r2.dev/backgrounds/';",
  "const R2BG = './backgrounds/';",
  'R2BG local backgrounds'
);

// 8. Fix gif.worker.js URL to try local first
html = html.replace(
  "const resp = await fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js');",
  "const resp = await fetch('./gif.worker.js').catch(() => fetch('https://cdn.jsdelivr.net/npm/gif.js@0.2.0/dist/gif.worker.js'));"
);

// 9. Remove stale missing demo video source from HTML and clean Chrome Save-Page-As baked-in DOM state
html = html.replace('src="demos/demo-v3.mp4"', '');

// Empty containers that JS populates on load (prevents dead duplicate elements without click handlers)
html = replaceRegex(
  html,
  /<div id="bg-gallery" class="bg-gallery-grid">[\s\S]*<\/div>(\s*<button id="bg-viewall")/,
  '<div id="bg-gallery" class="bg-gallery-grid"></div>$1',
  'clear baked bg-gallery'
);
html = replaceRegex(
  html,
  /<div id="presets-grid" class="presets-grid">[\s\S]*<\/div>(\s*<button id="presets-viewmore")/,
  '<div id="presets-grid" class="presets-grid"></div>$1',
  'clear baked presets-grid'
);
html = replaceRegex(
  html,
  /<div id="presets-tray-grid" class="presets-tray-grid">[\s\S]*<\/div>(\s*<\/div>\s*<\/div>\s*\n\s*<!-- Backgrounds tray)/,
  '<div id="presets-tray-grid" class="presets-tray-grid"></div>$1',
  'clear baked presets-tray-grid'
);
html = replaceRegex(
  html,
  /<div class="shapes-ctrl shapes-mods" id="shapes-mods" style="display:none">[\s\S]*<\/div>(\s*<div class="control-row" id="fontSize-row">)/,
  '<div class="shapes-ctrl shapes-mods" id="shapes-mods" style="display:none"></div>$1',
  'clear baked shapes-mods'
);
html = replaceRegex(
  html,
  /<div class="dither-swatches" id="dither-swatches" aria-hidden="true">[\s\S]*<\/div>(\s*<!-- Custom palette editor)/,
  '<div class="dither-swatches" id="dither-swatches" aria-hidden="true"></div>$1',
  'clear baked dither-swatches'
);
html = replaceRegex(
  html,
  /<div class="dither-custom-swatches" id="dither-custom-swatches">[\s\S]*<\/div>(\s*<button type="button" class="dither-custom-add")/,
  '<div class="dither-custom-swatches" id="dither-custom-swatches"></div>$1',
  'clear baked dither-custom-swatches'
);
html = replaceRegex(
  html,
  /<div class="color-filters" id="color-filters">[\s\S]*?<\/div>(\s*<div class="control-row">\s*<label>Tint<\/label>)/,
  '<div class="color-filters" id="color-filters"></div>$1',
  'clear baked color-filters'
);
html = replaceRegex(
  html,
  /<div class="cp-swatches" id="cp-swatches">[\s\S]*<\/div>(\s*<\/div>\s*\n\s*<!-- Presets tray)/,
  '<div class="cp-swatches" id="cp-swatches"></div>$1',
  'clear baked cp-swatches'
);

// Reset mid-session DOM attributes saved from live Chrome session
html = replaceExact(html, '<div class="panel-section" id="playback-section" style="">', '<div class="panel-section" id="playback-section" style="display:none">', 'hide playback-section initially');
html = replaceExact(html, '<option value="mp4-video" class="video-export-opt" style="">MP4 (Video)</option>', '<option value="mp4-video" class="video-export-opt" style="display:none">MP4 (Video)</option>', 'hide mp4-video option initially');
html = replaceExact(html, '<span class="value" id="bgBlur-val">0px</span>', '<span class="value" id="bgBlur-val">8px</span>', 'sync bgBlur-val default');
html = replaceExact(html, '<span class="value" id="fontSize-val">8</span>', '<span class="value" id="fontSize-val">11</span>', 'sync fontSize-val default');
html = replaceExact(html, '<span class="value" id="fps-display">58 fps</span>', '<span class="value" id="fps-display">0 fps</span>', 'reset fps-display');
html = replaceExact(html, '<input type="range" id="videoSeek" min="0" max="5.208333" value="0" step="0.1">', '<input type="range" id="videoSeek" min="0" max="0" value="0" step="0.1">', 'reset videoSeek max');
html = replaceExact(html, '<button class="btn btn-secondary" id="btn-play" style="flex:1; margin-bottom:0">Pause</button>', '<button class="btn btn-secondary" id="btn-play" style="flex:1; margin-bottom:0">Play</button>', 'reset btn-play text');

// 10. Fix missing about-hero and whatsnew media assets
if (!fs.existsSync(path.join(__dirname, 'about-hero.mp4'))) {
  html = replaceExact(
    html,
    '<video class="about-hero-media" id="about-hero-video" data-src="/about-hero.mp4" loop="" muted="" playsinline="" preload="none" poster="/about-hero.jpg" aria-hidden="true"></video>',
    '<video class="about-hero-media" id="about-hero-video" loop="" muted="" playsinline="" preload="none" poster="./demos/bg-3.jpg" aria-hidden="true"></video>',
    'fix about-hero poster'
  );
  html = replaceExact(
    html,
    "  if (aboutVideo && !aboutVideo.src) {\n    aboutVideo.src = aboutVideo.dataset.src;          // triggers fetch\n    aboutVideo.load();\n    // Fade in once the first frame is decoded\n    const onReady = () => { aboutVideo.classList.add('ready'); };\n    aboutVideo.addEventListener('loadeddata', onReady, { once: true });\n    // Best-effort autoplay (muted + playsinline → allowed everywhere)\n    aboutVideo.play().catch(() => {});\n  } else if (aboutVideo) {\n    aboutVideo.play().catch(() => {});\n  }",
    "  if (aboutVideo && aboutVideo.dataset.src && !aboutVideo.src) {\n    aboutVideo.src = aboutVideo.dataset.src;\n    aboutVideo.load();\n    const onReady = () => { aboutVideo.classList.add('ready'); };\n    aboutVideo.addEventListener('loadeddata', onReady, { once: true });\n    aboutVideo.play().catch(() => {});\n  } else if (aboutVideo) {\n    aboutVideo.classList.add('ready');\n    if (aboutVideo.src) aboutVideo.play().catch(() => {});\n  }",
    'fix openAbout without video src'
  );
}
if (!fs.existsSync(path.join(__dirname, 'landing-assets', 'whatsnew-v1.jpg'))) {
  html = replaceExact(html, "media: '/landing-assets/whatsnew-v1.jpg',", "media: './demos/demo-1.jpg',", 'fix whatsnew v1 media');
  html = replaceExact(html, "media: '/landing-assets/yellow-cube.png',", "media: './demos/demo-20.jpg',", 'fix whatsnew v0.1.0 media');
}

// 11. Convert missing video demos to working image demos using their existing thumbnails
const demoVideoReplacements = [
  [
    'demos/demo-v1.mp4',
    "{ type: 'video', src: 'demos/demo-v1.mp4', thumb: 'demos/demo-v1-thumb.jpg', inspire: { renderMode: 'dots', fontSize: 7, bgBlur: 0 } },",
    "{ type: 'image', src: 'demos/demo-v1-thumb.jpg', inspire: { renderMode: 'dots', fontSize: 7, bgBlur: 0 } },"
  ],
  [
    'demos/demo-v2.mp4',
    "{ type: 'video', src: 'demos/demo-v2.mp4', thumb: 'demos/demo-v2-thumb.jpg', settings: { renderMode: 'dots', fontSize: 6 }, inspire: { renderMode: 'dots', fontSize: 6, bgBlur: 0 } },",
    "{ type: 'image', src: 'demos/demo-v2-thumb.jpg', settings: { renderMode: 'dots', fontSize: 6 }, inspire: { renderMode: 'dots', fontSize: 6, bgBlur: 0 } },"
  ],
  [
    'demos/demo-v3.mp4',
    "{ type: 'video', src: 'demos/demo-v3.mp4', thumb: 'demos/demo-v3-thumb.jpg', settings: { bgBlur: 3, fontSize: 12 }, inspire: { renderMode: 'dots', fontSize: 8, bgBlur: 0 } },",
    "{ type: 'image', src: 'demos/demo-v3-thumb.jpg', settings: { bgBlur: 3, fontSize: 12 }, inspire: { renderMode: 'dots', fontSize: 8, bgBlur: 0 } },"
  ]
];
for (const [relVideo, search, repl] of demoVideoReplacements) {
  if (!fs.existsSync(path.join(__dirname, relVideo))) {
    html = replaceExact(html, search, repl, `fallback missing ${relVideo}`);
  }
}

// 12. Fix missing STYLE_PRESETS sources and recipe thumbnails
if (!fs.existsSync(path.join(__dirname, 'demos', 'demo-v2.mp4'))) {
  html = replaceExact(html, "source:'/demos/demo-v2.mp4',", "source:'./demos/demo-v2-thumb.jpg',", 'fix Mosaic preset source');
}
if (!fs.existsSync(path.join(__dirname, 'demos', 'demo-35.jpg'))) {
  html = replaceExact(html, "source:'/demos/demo-35.jpg',", "source:'./demos/demo-22.jpg',", 'fix Acid preset source');
}
if (!fs.existsSync(path.join(__dirname, 'demos', 'demo-37.jpg'))) {
  html = replaceExact(html, "source:'/demos/demo-37.jpg',", "source:'./demos/demo-27.jpg',", 'fix Dream preset source');
}
if (!fs.existsSync(path.join(__dirname, 'demos', 'recipe-lantern.jpg'))) {
  html = replaceExact(html, "source:'/demos/recipe-lantern.jpg',", "source:'./backgrounds/image-65.jpg',", 'fix Blue Hour preset source');
}
if (!fs.existsSync(path.join(__dirname, 'demos', 'recipe-static.jpg'))) {
  html = replaceExact(html, "source:'/demos/recipe-static.jpg',", "source:'./demos/demo-25.jpg',", 'fix Lost Signal preset source');
}
html = html.replaceAll("source:'/demos/", "source:'./demos/");
if (!fs.existsSync(path.join(__dirname, 'demos', 'recipes'))) {
  html = html.replace(/thumb:'\/demos\/recipes\/[^']*',\s*/g, '');
}

// 13. Defense-in-depth clearing inside JS builders so re-running never duplicates items
html = replaceExact(
  html,
  "function buildBackgroundGallery() {\n  const grid = document.getElementById('bg-gallery');\n  if (!grid) return;",
  "function buildBackgroundGallery() {\n  const grid = document.getElementById('bg-gallery');\n  if (!grid) return;\n  grid.innerHTML = '';",
  'clear bg-gallery in JS'
);
html = replaceExact(
  html,
  "(function buildPresets(){\n  const grid = document.getElementById('presets-grid');\n  if (!grid || typeof applyRecipeObject !== 'function') return;\n  const PANEL_COUNT = 6;\n  STYLE_PRESETS.slice(0, PANEL_COUNT).forEach(p => grid.appendChild(_makePresetCard(p, _applyPreset)));\n  const tray = document.getElementById('presets-tray');\n  const trayGrid = document.getElementById('presets-tray-grid');\n  const countEl = document.getElementById('presets-tray-count');\n  if (trayGrid) {",
  "(function buildPresets(){\n  const grid = document.getElementById('presets-grid');\n  if (!grid || typeof applyRecipeObject !== 'function') return;\n  grid.innerHTML = '';\n  const PANEL_COUNT = 6;\n  STYLE_PRESETS.slice(0, PANEL_COUNT).forEach(p => grid.appendChild(_makePresetCard(p, _applyPreset)));\n  const tray = document.getElementById('presets-tray');\n  const trayGrid = document.getElementById('presets-tray-grid');\n  const countEl = document.getElementById('presets-tray-count');\n  if (trayGrid) {\n    trayGrid.innerHTML = '';",
  'clear presets grids in JS'
);
html = replaceExact(
  html,
  "  ['#ffffff','#000000','#ff3b30'",
  "  swatchesWrap.innerHTML = '';\n  ['#ffffff','#000000','#ff3b30'",
  'clear cp-swatches in JS'
);
html = replaceExact(
  html,
  "  COLOR_FILTERS.forEach(f=>{",
  "  filtersWrap.innerHTML = '';\n  COLOR_FILTERS.forEach(f=>{",
  'clear color-filters in JS'
);
html = replaceExact(
  html,
  "  const modsWrap = document.getElementById('shapes-mods');\n  if (modsWrap) {",
  "  const modsWrap = document.getElementById('shapes-mods');\n  if (modsWrap) {\n    modsWrap.innerHTML = '';",
  'clear shapes-mods in JS'
);

// Hide Videos filter pill in background tray when no video demos are present
html = replaceExact(
  html,
  "  const pills = document.getElementById('bg-tray-pills');\n  if (!tray || !grid || typeof demos === 'undefined') return;",
  "  const pills = document.getElementById('bg-tray-pills');\n  if (!tray || !grid || typeof demos === 'undefined') return;\n  if (pills && !demos.some(d => d.type === 'video')) {\n    const vp = pills.querySelector('[data-filter=\"video\"]');\n    if (vp) vp.style.display = 'none';\n  }",
  'hide empty video filter pill'
);

// 14. Fix JS runtime bugs
// 14a. Typo state.maskInverted -> state.maskInvert in Dither mode
html = replaceExact(
  html,
  "ctx.globalCompositeOperation = state.maskInverted ? 'destination-out' : 'destination-in';",
  "ctx.globalCompositeOperation = state.maskInvert ? 'destination-out' : 'destination-in';",
  'fix maskInvert typo in dither mode'
);

// 14b. Fix UTF-8 support in recipe share/apply (avoids InvalidCharacterError in btoa for Unicode charSets)
html = replaceExact(
  html,
  "const b64 = btoa(json).replace(/=+$/, '');",
  "const b64 = btoa(unescape(encodeURIComponent(json))).replace(/=+$/, '');",
  'UTF-8 safe btoa in serializeRecipe'
);
html = replaceExact(
  html,
  "try { json = atob(s); }",
  "try { const raw = atob(s); try { json = decodeURIComponent(escape(raw)); } catch (_) { json = raw; } }",
  'UTF-8 safe atob in parseRecipeCode'
);

// 14c. Clear video callbacks when loading user image
html = replaceExact(
  html,
  "  stopVideoLoop();\n  videoEl.src = '';",
  "  stopVideoLoop();\n  videoEl.onloadeddata = null;\n  videoEl.onerror = null;\n  videoEl.src = '';",
  'clear video callbacks in loadImage'
);

// 14d. Fix MP4 video cancel button and missing encoder reset in btn-export
html = replaceExact(
  html,
  "  if (isExporting) return; // prevent double-click race",
  "  if (document.getElementById('export-format').value === 'mp4-video' && state.recording) { state.recording = false; return; }\n  if (isExporting) return; // prevent double-click race",
  'allow mp4-video cancel click'
);
html = replaceExact(
  html,
  "  } else if (format === 'mp4-video') {\n    if (state.recording) { state.recording = false; return; }\n    if (typeof VideoEncoder === 'undefined') {\n      alert('Your browser does not support WebCodecs API. Please use Chrome 94+ or Edge 94+.');\n      return;\n    }\n    if (typeof Mp4Muxer === 'undefined') {\n      alert('MP4 library failed to load. Please refresh the page and check your internet connection.');\n      return;\n    }\n    exportVideoMP4(btn, requestedScale);",
  "  } else if (format === 'mp4-video') {\n    if (typeof VideoEncoder === 'undefined') {\n      alert('Your browser does not support WebCodecs API. Please use Chrome 94+ or Edge 94+.');\n      isExporting = false; btn.disabled = false;\n      return;\n    }\n    if (typeof Mp4Muxer === 'undefined') {\n      alert('MP4 library failed to load. Please refresh the page and check your internet connection.');\n      isExporting = false; btn.disabled = false;\n      return;\n    }\n    exportVideoMP4(btn, requestedScale);",
  'reset export button on missing WebCodecs/Mp4Muxer'
);
html = replaceExact(
  html,
  "  state.recording = true;\n  btn.textContent = 'Cancel';",
  "  state.recording = true;\n  btn.disabled = false;\n  btn.textContent = 'Cancel';",
  'keep Cancel button enabled during mp4-video export'
);

// 14e. Sync Dither visibility and animation state when applyDemoPreset / applyDemoSettings runs
html = replaceExact(
  html,
  "  if (settings.renderMode) {\n    state.renderMode = settings.renderMode;\n    const rmEl = document.getElementById('renderMode');\n    if (rmEl) rmEl.value = settings.renderMode;\n    if (typeof updateStyleUI === 'function') updateStyleUI();\n  }",
  "  if (settings.renderMode) {\n    state.renderMode = settings.renderMode;\n    const rmEl = document.getElementById('renderMode');\n    if (rmEl) rmEl.value = settings.renderMode;\n    if (typeof updateStyleUI === 'function') updateStyleUI();\n    if (typeof window.updateDitherVisibility === 'function') window.updateDitherVisibility();\n  }\n  if (settings.animated === undefined && state.animated) {\n    const animToggle = document.getElementById('animToggle');\n    if (animToggle) animToggle.click();\n  }",
  'sync dither & animation state in applyDemoPreset'
);
html = replaceExact(
  html,
  "    if (typeof updateStyleUI === 'function') updateStyleUI();\n  }\n\n  state.coverage = s.coverage;",
  "    if (typeof updateStyleUI === 'function') updateStyleUI();\n    if (typeof window.updateDitherVisibility === 'function') window.updateDitherVisibility();\n  }\n  if (typeof updateBgControls === 'function') updateBgControls();\n\n  state.coverage = s.coverage;",
  'sync dither & bg UI in applyDemoSettings'
);

// 14f. Upscale low-res built-in demo thumbnails (<720px) for crisp rendering + prevent infinite error cascades
html = replaceExact(
  html,
  "let _assetLoadSeq = 0;",
  "let _assetLoadSeq = 0;\nlet _assetFailStreak = 0;",
  'track asset fail streak'
);
html = replaceExact(
  html,
  "  img.onerror = () => {\n    if (seq !== _assetLoadSeq) return; // superseded — don't hijack the cascade\n    console.warn('Failed to load demo:', url);\n    demoLoading = false;\n    hideLoading();\n    // Skip to next — but don't cascade rapidly\n    currentDemoIndex = (currentDemoIndex + 1) % demos.length;\n    setTimeout(() => loadDemoAsset(demos[currentDemoIndex]), 100);\n  };",
  "  img.onerror = () => {\n    if (seq !== _assetLoadSeq) return;\n    console.warn('Failed to load demo:', url);\n    demoLoading = false;\n    hideLoading();\n    if (++_assetFailStreak >= demos.length) {\n      dropZone.classList.remove('hidden');\n      return;\n    }\n    currentDemoIndex = (currentDemoIndex + 1) % demos.length;\n    setTimeout(() => loadDemoAsset(demos[currentDemoIndex]), 100);\n  };",
  'guard image error cascade'
);
html = replaceExact(
  html,
  "function applyDemoImage(img) {\n  state.mode = 'image';\n  state.source = img;\n  state.sourceW = img.width;\n  state.sourceH = img.height;\n  state.originalSourceW = img.width;\n  state.originalSourceH = img.height;",
  "function applyDemoImage(img) {\n  _assetFailStreak = 0;\n  let srcEl = img;\n  let w = img.width;\n  let h = img.height;\n  const maxDim = Math.max(w, h);\n  if (maxDim > 0 && maxDim < 720) {\n    const upScale = 960 / maxDim;\n    const upW = Math.round(w * upScale);\n    const upH = Math.round(h * upScale);\n    const upCanvas = document.createElement('canvas');\n    upCanvas.width = upW;\n    upCanvas.height = upH;\n    const uCtx = upCanvas.getContext('2d');\n    uCtx.imageSmoothingEnabled = true;\n    uCtx.imageSmoothingQuality = 'high';\n    uCtx.drawImage(img, 0, 0, upW, upH);\n    srcEl = upCanvas;\n    w = upW;\n    h = upH;\n  }\n  state.mode = 'image';\n  state.source = srcEl;\n  state.sourceW = w;\n  state.sourceH = h;\n  state.originalSourceW = w;\n  state.originalSourceH = h;",
  'upscale small demo thumbnails cleanly'
);
html = replaceExact(
  html,
  "  videoEl.onloadeddata = () => {\n    if (seq !== _assetLoadSeq) return; // superseded by a later click — drop it\n    state.mode = 'video';",
  "  videoEl.onloadeddata = () => {\n    if (seq !== _assetLoadSeq) return; // superseded by a later click — drop it\n    _assetFailStreak = 0;\n    state.mode = 'video';",
  'reset fail streak on video load'
);
html = replaceExact(
  html,
  "  videoEl.onerror = () => {\n    if (seq !== _assetLoadSeq) return; // superseded — don't hijack the cascade\n    console.warn('Failed to load demo video:', url);\n    demoLoading = false;\n    currentDemoIndex = (currentDemoIndex + 1) % demos.length;\n    setTimeout(() => loadDemoAsset(demos[currentDemoIndex]), 100);\n  };",
  "  videoEl.onerror = () => {\n    if (seq !== _assetLoadSeq) return;\n    console.warn('Failed to load demo video:', url);\n    demoLoading = false;\n    hideLoading();\n    if (++_assetFailStreak >= demos.length) {\n      dropZone.classList.remove('hidden');\n      return;\n    }\n    currentDemoIndex = (currentDemoIndex + 1) % demos.length;\n    setTimeout(() => loadDemoAsset(demos[currentDemoIndex]), 100);\n  };",
  'hideLoading and guard cascade on video error'
);

// 15. In initAll, auto-boot with a demo if state.source is empty and no URL recipe params exist
const initAllSearch = 'function initAll() { wireAll(); renderSwatches(); renderCustomEditor(); updateVisibility(); }';
const initAllReplace = `function initAll() {
    wireAll();
    renderSwatches();
    renderCustomEditor();
    updateVisibility();
    // Auto-load initial demo if nothing is loaded yet and no URL recipe is pending
    setTimeout(() => {
      const params = new URLSearchParams(location.search);
      const hasUrlRecipe = !!(params.get('r') || params.get('recipe') || params.get('demo'));
      if (!hasUrlRecipe && typeof loadNextDemo === 'function' && (!window.state || !state.source)) {
        loadNextDemo('hero');
      }
    }, 150);
  }`;
html = replaceExact(html, initAllSearch, initAllReplace, 'initAll auto-boot');

// Write to index.html
const outFile = path.join(__dirname, 'index.html');
fs.writeFileSync(outFile, html, 'utf8');
console.log('Successfully written index.html:', fs.statSync(outFile).size, 'bytes');
