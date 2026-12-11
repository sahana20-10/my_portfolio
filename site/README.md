# Sahana R — Hand-Drawn Doodle Portfolio (`site/`)

A self-hosted, zero-build, flat 2D hand-drawn doodle portfolio website built with plain HTML5, CSS3, and vanilla JavaScript.

## Features & Structure

- `index.html` — Semantic sections (Navbar, Hero, About, Skills, Tools, Experience & Work Timeline, Contact, Footer, and Lightbox Modal)
- `styles.css` — Strict `#141414` / `#F26A1F` / `#FFFFFF` / `#FFE9DC` flat 2D design system with self-hosted **Caveat Brush**, **Caveat** (bold), and **Patrick Hand** fonts
- `main.js` — Locally bundled **Lenis** smooth scrolling (`prefers-reduced-motion` aware), rAF-throttled scroll progress pencil, hero one-shot video timing, two-layer About entrance, SVG squiggle drawing, flying paper-plane dividers, polaroid lightbox, and desktop Gmail / mobile `mailto:` links
- `assets/` — Self-hosted `.woff2` fonts, `assets/vendor/lenis.min.js`, `assets/video/hero.mp4` + `hero-poster.jpg`, `assets/images/` (WebP project visuals, `og-image.jpg`, portrait, and hand-drawn SVGs), and `assets/resume/resume.pdf`

## Local Preview

- **Double-click:** Open `site/index.html` directly in any modern browser.
- **Local HTTP server (recommended for best video playback):**
  ```bash
  npx serve site
  # or
  python -m http.server 8080 --directory site
  ```

## Optional `ffmpeg` Video Optimization

If you install `ffmpeg` locally and want to strip audio, enable `faststart`, and generate a VP9 WebM version of `hero.mp4`:

```bash
ffmpeg -i assets/video/hero.mp4 -an -c:v libx264 -pix_fmt yuv420p -movflags +faststart assets/video/hero-opt.mp4
ffmpeg -i assets/video/hero.mp4 -an -c:v libvpx-vp9 -b:v 0 -crf 32 assets/video/hero.webm
```

## Deployment

### GitHub Pages
1. Push the contents of `site/` (or point GitHub Pages to the `site/` folder via branch or GitHub Actions).
2. Enable **Settings → Pages** and select your branch/folder.

### Netlify
1. Drag and drop the `site/` folder into Netlify Drop, or connect your repository with **Publish directory:** `site` and **Build command:** *(empty)*.

### Vercel
1. Run `vercel site` from the project root, or connect the repo in Vercel with **Output Directory:** `site` and **Framework Preset:** `Other` (no build command).
