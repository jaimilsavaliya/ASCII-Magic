# ASCII Magic Editor — Free Online Image & Video Shader Tool

A client-side real-time ASCII and visual shader engine for images and videos. Convert any photo or video into stylized ASCII art, dithered patterns, dot matrices, 3D voxels, Lego bricks, or CRT retro graphics right in your browser with zero external dependencies.

---

## Quick Start (How to Run)

Since browser security restrictions prevent Canvas pixel extraction (`getImageData`) over `file:///` URLs, the application must be served over a local HTTP server.

### Option 1: Via Node.js (Recommended)

Run the included zero-dependency server:

```bash
# Start server
node server.js

# Or using npm
npm start

# Automatically open in browser
npm run dev
```

Then navigate to: **`http://localhost:3000`**

### Option 2: Any Static Web Server

You can also use any HTTP server in this directory:
- **Python**: `python -m http.server 3000`
- **npx serve**: `npx serve . -p 3000`
- **VS Code Live Server**: Open folder and click "Go Live"

---

## Project Structure

```text
├── index.html            # Main clean, standalone application file
├── server.js             # Lightweight zero-dependency static server (with video range streaming)
├── build-app.js          # Build script that regenerates index.html from source
├── mp4-muxer.min.js      # MP4 multiplexer for in-browser video encoding (via WebCodecs)
├── gif.min.js            # GIF generator library
├── gif.worker.js         # Dedicated web worker for GIF encoding
├── css2                  # Google Fonts stylesheet (Instrument Serif)
├── demos/                # Bundled demo images and thumbnails (demo-1 to demo-31, bg-1 to bg-3)
├── backgrounds/          # 71 curated high-resolution backgrounds and thumbnails
└── package.json          # Node scripts definition
```

---

## Core Features & Architecture

### 1. Source Processing
- **Drag & Drop / File Picker / Clipboard Paste**: Supports PNG, JPG, WebP, GIF, and video formats (MP4, WebM, MOV).
- **Transform & Crop**: Interactive canvas cropping, rotation (0°, 90°, 180°, 270°), aspect ratio locking, and flips.
- **Masking System**: Brush-based canvas mask allowing selective application of ASCII/shader effects to specific image areas.

### 2. Rendering Engines & Styles (13+ Modes)
- **Characters (Classic ASCII)**: Density-mapped ASCII glyphs (`@#S08Xx+=-;:,.` or custom user character sets) with font size, edge emphasis, and dark threshold controls.
- **Dither Engine**:
  - *Ordered dithering*: Bayer 2x2, 4x4, 8x8, 16x16, Blue Noise, White Noise, Halftone.
  - *Error diffusion*: Floyd-Steinberg, Atkinson, Sierra Lite.
  - *Palettes*: CGA 0/1, Game Boy, Cyberpunk, Pico-8, Risograph, Sepia, Monochrome, or custom user-defined palette.
- **Dots**: Halftone dot-grid pattern with radius and spacing modulation.
- **Pixel Art**: Retro pixelation with customizable cell sizes.
- **Lego Bricks**: Simulated stud blocks with highlights and bevels.
- **Mosaic & Shapes**: Geometry grid replacement.
- **3D Voxel / Isometric**: Extruded height-mapped voxel landscape with lighting.
- **Braille**: Unicode braille patterns mapped to local luminance.
- **Disco**: Mirrored shiny tiles reflecting virtual light.
- **Mixed Mode**: Combines multiple character pools dynamically.

### 3. Post-Processing FX Pipeline
- **CRT & Retro**: Scanlines, CRT screen curvature, phosphor glow.
- **Optical**: Bloom, Character Bloom, Vignette, Chromatic Aberration, RGB Split.
- **Film & Texture**: Film grain, film dust, analog imperfections.
- **Lighting Engine**: Interactive point lights with custom coordinates, radius, colors, and attenuation.
- **Color Overlays**: Soft-light, screen, overlay, saturation blends with custom tinting and opacity.

### 4. Animation Engine
- Real-time video processing loop at 60 FPS using `requestAnimationFrame`.
- Procedural animations for static images (Wave, Pulse, Matrix Rain flow, Flicker, Shift).

### 5. Export Capabilities
- **Images**: High-res PNG, JPG, WebP (1x, 2x, 4x resolution scaling).
- **Video**: MP4 (H.264 hardware encoding via `VideoEncoder` WebCodecs + `mp4-muxer`).
- **Animated GIF**: Multi-frame GIF export with progress reporting via `gif.js`.
- **Text & Vector**: Copy raw ASCII characters directly to clipboard; export SVG vector graphic.
- **Recipes**: Share and import full parameter configurations via JSON.
