# Gajendra Varadhan A. — Video Editor Portfolio

A single-page, edit-suite themed portfolio website for freelance and part-time video editor **Gajendra Varadhan A.**, built with semantic HTML5, modern CSS, and vanilla JavaScript.

## Project Structure

```text
.
├── index.html                  # Single-page semantic HTML5 entry
├── css/
│   └── styles.css              # Design tokens, NLE layout, responsive grid, lightbox
├── js/
│   └── main.js                 # Scroll playhead, filter chips, lazy previews, accessible lightbox
├── scripts/
│   └── process-videos.mjs      # FFmpeg build script for web MP4s, previews, posters, hero reel
├── assets/
│   ├── raw/                    # Unmodified copies of original source videos
│   ├── video/                  # Web-optimised H.264 MP4s (+faststart, AAC audio)
│   ├── previews/               # 5s muted preview loops + hero montage reel
│   ├── posters/                # Poster frames (.webp and .jpg)
│   └── docs/                   # Resume PDF (Gajendra_Varadhan_Resume.pdf)
└── package.json                # Dev dependencies (ffmpeg-static, ffprobe-static)
```

## Running Locally

Any static file server works (opening `index.html` directly over `file://` may restrict some browser media/fetch behavior, so serving over HTTP is recommended):

```bash
# Option 1: Using Node (npx serve)
npm run serve

# Option 2: Using Python
python -m http.server 4173
```

Then open `http://localhost:4173` in your browser.

## Rebuilding Videos & Posters

If you replace or add raw source videos in `assets/raw/`:

```bash
npm install
npm run process-videos
```

The script automatically:
- Encodes web-optimised H.264 MP4s (`-movflags +faststart`, AAC audio) in `assets/video/`
- Fixes sideways orientation on `short-film-action-sequence` (`transpose=2`)
- Crops letterbox black bars on `campus-showcase-video` (`crop=384:216:0:316`)
- Generates 5-second muted preview loops in `assets/previews/`
- Generates `.webp` and `.jpg` poster frames in `assets/posters/`
- Builds the stitched 16:9 `assets/previews/hero-reel.mp4`

## Resume PDF

The **Download Resume** button in the Contact section links to `assets/docs/Gajendra_Varadhan_Resume.pdf`. Replace that file if you update your resume.

## Deploying (Free Tier)

This site is 100% static (`index.html`, `css/`, `js/`, `assets/video/`, `assets/previews/`, `assets/posters/`, `assets/docs/`). You do **not** need to upload `node_modules/` or `assets/raw/`.

### Option A: GitHub Pages
1. Push the project files (`index.html`, `css/`, `js/`, and `assets/` excluding `assets/raw/` if large) to a GitHub repository.
2. Go to **Settings -> Pages -> Build and deployment**.
3. Set Source to **Deploy from a branch**, select `main` and `/ (root)`, and save.

### Option B: Netlify
1. Log in to Netlify and choose **Add new site -> Deploy manually** (or connect your Git repo).
2. Drag and drop the project folder (without `node_modules/` or `assets/raw/`).
3. No build command is needed; publish directory is `.`.
