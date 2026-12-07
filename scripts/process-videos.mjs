import fs from "fs";
import path from "path";
import { execFileSync } from "child_process";
import { createRequire } from "module";

const require = createRequire(import.meta.url);
const ffmpeg = require("ffmpeg-static");
const ffprobe = require("ffprobe-static").path;

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname.replace(/^\/([A-Za-z]:)/, "$1")), "..");
const RAW_DIR = path.join(ROOT, "assets", "raw");
const VIDEO_DIR = path.join(ROOT, "assets", "video");
const PREVIEW_DIR = path.join(ROOT, "assets", "previews");
const POSTER_DIR = path.join(ROOT, "assets", "posters");

[VIDEO_DIR, PREVIEW_DIR, POSTER_DIR].forEach((dir) => fs.mkdirSync(dir, { recursive: true }));

function findRawFile(predicate) {
  const files = fs.readdirSync(RAW_DIR);
  const match = files.find(predicate);
  if (!match) throw new Error("Raw video file not found in assets/raw");
  return path.join(RAW_DIR, match);
}

const JOBS = [
  {
    slug: "short-form-talking-head",
    input: findRawFile((f) => f === "demo vid.mp4"),
    vfFull: "scale=trunc(iw/2)*2:trunc(ih/2)*2",
    vfPreview: "scale=540:-2",
    crfFull: "25",
    previewStart: "11.5",
    previewDuration: "5",
    posterTime: "13.3",
    reelStart: "12.5",
    isVertical: true
  },
  {
    slug: "retail-store-anniversary-promo",
    input: findRawFile((f) => f.startsWith("One Day")),
    vfFull: "scale=trunc(iw/2)*2:trunc(ih/2)*2",
    vfPreview: "scale=540:-2",
    crfFull: "26",
    previewStart: "9.0",
    previewDuration: "5",
    posterTime: "10.7",
    reelStart: "9.5",
    isVertical: true
  },
  {
    slug: "cinematic-fan-edit",
    input: findRawFile((f) => f.includes("8.04.59")),
    vfFull: "scale=trunc(iw/2)*2:trunc(ih/2)*2",
    vfPreview: "scale=496:-2",
    crfFull: "23",
    previewStart: "17.5",
    previewDuration: "5",
    posterTime: "19.4",
    reelStart: "18.5",
    isVertical: false
  },
  {
    slug: "short-film-action-sequence",
    input: findRawFile((f) => f.includes("8.07.59")),
    // Source is encoded sideways (478x850) with landscape footage; rotate 90 deg CCW to upright 850x478.
    vfFull: "transpose=2,scale=trunc(iw/2)*2:trunc(ih/2)*2",
    vfPreview: "transpose=2,scale=640:-2",
    crfFull: "27",
    previewStart: "94.0",
    previewDuration: "5",
    posterTime: "96.6",
    reelStart: "95.0",
    isVertical: false
  },
  {
    slug: "campus-showcase-video",
    input: findRawFile((f) => f.includes("8.08.34")),
    // Source is 16:9 landscape footage letterboxed inside a 384x848 vertical container.
    vfFull: "crop=384:216:0:316",
    vfPreview: "crop=384:216:0:316",
    crfFull: "22",
    previewStart: "21.0",
    previewDuration: "5",
    posterTime: "23.0",
    reelStart: "21.5",
    isVertical: false
  }
];

function runFfmpeg(args, label) {
  console.log(`[ffmpeg] ${label}...`);
  execFileSync(ffmpeg, ["-y", "-hide_banner", "-loglevel", "error", ...args], { stdio: "inherit" });
}

function probeVideo(filePath) {
  const out = execFileSync(ffprobe, [
    "-v", "quiet",
    "-print_format", "json",
    "-show_format",
    "-show_streams",
    filePath
  ], { encoding: "utf8" });
  const parsed = JSON.parse(out);
  const vs = parsed.streams.find((s) => s.codec_type === "video");
  return {
    width: vs.width,
    height: vs.height,
    duration: Number(parsed.format.duration).toFixed(2),
    bytes: Number(parsed.format.size)
  };
}

const reelSegments = [];

for (const job of JOBS) {
  const fullOut = path.join(VIDEO_DIR, `${job.slug}.mp4`);
  const prevOut = path.join(PREVIEW_DIR, `${job.slug}-preview.mp4`);
  const posterJpg = path.join(POSTER_DIR, `${job.slug}.jpg`);
  const posterWebp = path.join(POSTER_DIR, `${job.slug}.webp`);

  // 1. Web-optimised full MP4 (H.264 + AAC + faststart)
  runFfmpeg([
    "-i", job.input,
    "-vf", job.vfFull,
    "-c:v", "libx264",
    "-profile:v", "high",
    "-level", "4.1",
    "-pix_fmt", "yuv420p",
    "-crf", job.crfFull,
    "-preset", "medium",
    "-c:a", "aac",
    "-b:a", "128k",
    "-movflags", "+faststart",
    fullOut
  ], `full ${job.slug}`);

  // 2. 5-second muted preview loop
  runFfmpeg([
    "-ss", job.previewStart,
    "-t", job.previewDuration,
    "-i", job.input,
    "-vf", job.vfPreview,
    "-an",
    "-c:v", "libx264",
    "-profile:v", "main",
    "-pix_fmt", "yuv420p",
    "-crf", "26",
    "-preset", "medium",
    "-movflags", "+faststart",
    prevOut
  ], `preview ${job.slug}`);

  // 3. Poster JPG & WebP
  runFfmpeg([
    "-ss", job.posterTime,
    "-i", job.input,
    "-vf", job.vfFull,
    "-frames:v", "1",
    "-q:v", "3",
    posterJpg
  ], `poster jpg ${job.slug}`);

  runFfmpeg([
    "-ss", job.posterTime,
    "-i", job.input,
    "-vf", job.vfFull,
    "-frames:v", "1",
    "-c:v", "libwebp",
    "-quality", "82",
    posterWebp
  ], `poster webp ${job.slug}`);

  // 4. Temp 1.8s 16:9 normalized segment for hero montage reel
  const segOut = path.join(PREVIEW_DIR, `_seg_${job.slug}.mp4`);
  const baseFilter = job.vfFull;
  const heroFilter = job.isVertical
    ? `${baseFilter},split[bg][fg];[bg]scale=960:540:force_original_aspect_ratio=increase,crop=960:540,boxblur=18:3,eq=brightness=-0.24[b];[fg]scale=-2:540[f];[b][f]overlay=(W-w)/2:(H-h)/2,fps=30,setsar=1`
    : `${baseFilter},scale=960:540:force_original_aspect_ratio=increase,crop=960:540,fps=30,setsar=1`;

  runFfmpeg([
    "-ss", job.reelStart,
    "-t", "1.8",
    "-i", job.input,
    "-vf", heroFilter,
    "-an",
    "-c:v", "libx264",
    "-pix_fmt", "yuv420p",
    "-crf", "24",
    "-preset", "fast",
    segOut
  ], `hero seg ${job.slug}`);
  reelSegments.push(segOut);

  const fullMeta = probeVideo(fullOut);
  const prevMeta = probeVideo(prevOut);
  console.log(`  -> ${job.slug}: full=${fullMeta.width}x${fullMeta.height} (${(fullMeta.bytes / 1048576).toFixed(2)} MB, ${fullMeta.duration}s) | preview=${prevMeta.width}x${prevMeta.height} (${(prevMeta.bytes / 1048576).toFixed(2)} MB)`);
}

// Concatenate hero montage reel
const concatListPath = path.join(PREVIEW_DIR, "_hero_concat.txt");
fs.writeFileSync(
  concatListPath,
  reelSegments.map((s) => `file '${s.replace(/\\/g, "/")}'`).join("\n"),
  "utf8"
);

const heroReelOut = path.join(PREVIEW_DIR, "hero-reel.mp4");
runFfmpeg([
  "-f", "concat",
  "-safe", "0",
  "-i", concatListPath,
  "-c:v", "libx264",
  "-pix_fmt", "yuv420p",
  "-crf", "24",
  "-preset", "medium",
  "-movflags", "+faststart",
  heroReelOut
], "hero montage reel");

const heroPosterOut = path.join(POSTER_DIR, "hero-reel.jpg");
runFfmpeg([
  "-ss", "0.5",
  "-i", heroReelOut,
  "-frames:v", "1",
  "-q:v", "3",
  heroPosterOut
], "hero poster");

// Clean up temp files
fs.unlinkSync(concatListPath);
reelSegments.forEach((s) => fs.unlinkSync(s));

const heroMeta = probeVideo(heroReelOut);
console.log(`  -> hero-reel.mp4: ${heroMeta.width}x${heroMeta.height} (${(heroMeta.bytes / 1048576).toFixed(2)} MB, ${heroMeta.duration}s)`);
console.log("All videos, previews, and posters built successfully.");
