import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import net from "node:net";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const VIDEOS_DIR = path.dirname(__filename);
const ROOT_DIR = path.resolve(VIDEOS_DIR, "..");
const AUDIO_PATH = path.join(VIDEOS_DIR, "audio-01-sfx.wav");
const OUTPUT_MP4 = path.join(VIDEOS_DIR, "youjie-video-01-showcase.mp4");
const PREVIEW_DIR = path.join(VIDEOS_DIR, "preview-frames");
const CHROME_PROFILE = path.join(VIDEOS_DIR, ".chrome-profile");

const CHROME_EXE = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FFMPEG_EXE = "D:\\软件\\万兴恢复专家\\Wondershare\\Wondershare Recoverit\\ffmpeg.exe";

const DURATION = 12.8;
const FPS = 60;
const TOTAL_FRAMES = Math.round(DURATION * FPS);

const MIME_TYPES = {
  ".html": "text/html; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".svg": "image/svg+xml",
  ".json": "application/json; charset=utf-8",
};

function startStaticServer() {
  return new Promise((resolve, reject) => {
    const server = http.createServer((req, res) => {
      try {
        const reqPath = decodeURIComponent((req.url || "/").split("?")[0]);
        const safeRel = path.normalize(reqPath).replace(/^(\.\.[/\\])+/, "");
        let filePath = path.join(ROOT_DIR, safeRel === "\\" || safeRel === "/" ? "index.html" : safeRel);
        if (!filePath.startsWith(ROOT_DIR)) {
          res.writeHead(403);
          res.end("Forbidden");
          return;
        }
        if (fs.existsSync(filePath) && fs.statSync(filePath).isDirectory()) {
          filePath = path.join(filePath, "index.html");
        }
        if (!fs.existsSync(filePath)) {
          res.writeHead(404);
          res.end("Not found");
          return;
        }
        const ext = path.extname(filePath).toLowerCase();
        res.writeHead(200, { "Content-Type": MIME_TYPES[ext] || "application/octet-stream" });
        fs.createReadStream(filePath).pipe(res);
      } catch (err) {
        res.writeHead(500);
        res.end(String(err));
      }
    });
    server.on("error", reject);
    server.listen(0, "127.0.0.1", () => {
      const addr = server.address();
      resolve({ server, port: addr.port });
    });
  });
}

function findFreePort() {
  return new Promise((resolve, reject) => {
    const srv = net.createServer();
    srv.unref();
    srv.on("error", reject);
    srv.listen(0, "127.0.0.1", () => {
      const port = srv.address().port;
      srv.close(() => resolve(port));
    });
  });
}

/* =====================================================================
   Pure JS Stereo Tactile UI SFX Synthesizer (48kHz, 16-bit PCM WAV)
   ===================================================================== */
function addStereoEvent(bufL, bufR, sr, startS, sigL, sigR = sigL) {
  const idx0 = Math.round(startS * sr);
  if (idx0 >= bufL.length || Number.isNaN(idx0)) return;
  const n = Math.min(sigL.length, bufL.length - idx0);
  for (let i = 0; i < n; i++) {
    bufL[idx0 + i] += sigL[i];
    bufR[idx0 + i] += sigR[i];
  }
}

function makeTactilePop(sr, freqStart = 320, freqEnd = 135, dur = 0.14, gain = 0.45) {
  const n = Math.floor(sr * dur);
  const out = new Float64Array(n);
  let phase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const freq = freqEnd + (freqStart - freqEnd) * Math.exp(-t * 36);
    phase += (2 * Math.PI * freq) / sr;
    const env = Math.sin(Math.PI * Math.min(1, t / 0.01)) * Math.exp(-t * 28);
    const body = Math.sin(phase) * env * gain;
    const click = Math.sin(2 * Math.PI * 1100 * t) * Math.exp(-t * 95) * (gain * 0.25);
    out[i] = body + click;
  }
  return out;
}

function makeSilkyWhoosh(sr, dur = 0.38, gain = 0.16, seed = 42) {
  const n = Math.floor(sr * dur);
  const raw = new Float64Array(n);
  // Deterministic LCG + Box-Muller-like sum
  let s = seed >>> 0;
  function rand() {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  }
  for (let i = 0; i < n; i++) {
    raw[i] = (rand() + rand() + rand() + rand()) * 0.85;
  }
  // Smooth moving averages for airy band-pass texture
  function smooth(arr, radius) {
    const out = new Float64Array(arr.length);
    let acc = 0;
    let count = 0;
    for (let i = 0; i < Math.min(radius, arr.length); i++) {
      acc += arr[i];
      count++;
    }
    for (let i = 0; i < arr.length; i++) {
      if (i + radius < arr.length) {
        acc += arr[i + radius];
        count++;
      }
      if (i - radius - 1 >= 0) {
        acc -= arr[i - radius - 1];
        count--;
      }
      out[i] = acc / count;
    }
    return out;
  }
  const low1 = smooth(raw, 14);
  const low2 = smooth(low1, 80);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = t / dur;
    const env = Math.pow(Math.sin(Math.PI * p), 1.6);
    const air = (low1[i] - low2[i]) * 2.4;
    const shimmer = Math.sin(2 * Math.PI * (280 + 220 * p) * t) * 0.08;
    out[i] = (air + shimmer) * env * gain;
  }
  return out;
}

function makeWipeShimmer(sr, dur = 0.92, gain = 0.12) {
  const n = Math.floor(sr * dur);
  const sigL = new Float64Array(n);
  const sigR = new Float64Array(n);
  let p1 = 0;
  let p2 = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const u = t / dur;
    const env = Math.pow(Math.sin(Math.PI * u), 1.4);
    p1 += (2 * Math.PI * (523.25 + 260 * u)) / sr;
    p2 += (2 * Math.PI * (783.99 + 390 * u)) / sr;
    const s1 = Math.sin(p1);
    const s2 = Math.sin(p2);
    sigL[i] = (0.65 * s1 + 0.35 * s2) * env * gain;
    sigR[i] = (0.35 * s1 + 0.65 * s2) * env * gain;
  }
  return [sigL, sigR];
}

function makeOutroChord(sr, dur = 1.32, gain = 0.28) {
  const n = Math.floor(sr * dur);
  const sigL = new Float64Array(n);
  const sigR = new Float64Array(n);
  const freqs = [261.63, 392.0, 587.33, 659.25];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const attack = Math.min(1, t / 0.14);
    const decay = Math.exp(-Math.max(0, t - 0.14) * 1.9);
    const env = attack * decay;
    let l = 0;
    let r = 0;
    for (let j = 0; j < freqs.length; j++) {
      const w = Math.sin(2 * Math.PI * freqs[j] * t) * (j < 2 ? 0.32 : 0.2);
      const pan = 0.35 + 0.3 * (j / (freqs.length - 1));
      l += w * (1 - pan * 0.4);
      r += w * (0.6 + pan * 0.4);
    }
    sigL[i] = l * env * gain;
    sigR[i] = r * env * gain;
  }
  return [sigL, sigR];
}

function synthesizeAudio(outPath) {
  const sr = 48000;
  const nSamples = Math.round(DURATION * sr);
  const bufL = new Float64Array(nSamples);
  const bufR = new Float64Array(nSamples);

  // Intro bloom
  const w0 = makeSilkyWhoosh(sr, 0.35, 0.14, 101);
  addStereoEvent(bufL, bufR, sr, 0.04, w0, w0);
  const p0 = makeTactilePop(sr, 340, 145, 0.14, 0.35);
  addStereoEvent(bufL, bufR, sr, 0.42, p0, p0);

  // 8 card transitions
  const transitions = [0.65, 2.30, 3.95, 5.20, 6.45, 7.70, 8.95, 10.20];
  transitions.forEach((ts, i) => {
    const wl = makeSilkyWhoosh(sr, 0.34, 0.15, 200 + i * 17);
    const wr = makeSilkyWhoosh(sr, 0.34, 0.15, 500 + i * 31);
    addStereoEvent(bufL, bufR, sr, Math.max(0, ts - 0.1), wl, wr);
    const shift = 1 + (i % 4) * 0.045;
    const pop = makeTactilePop(sr, 310 * shift, 130 * shift, 0.13, 0.42);
    addStereoEvent(bufL, bufR, sr, ts, pop, pop);
  });

  // Two before/after wipe shimmers
  [0.95, 2.60].forEach((ws) => {
    const [sl, srSig] = makeWipeShimmer(sr, 0.92, 0.12);
    addStereoEvent(bufL, bufR, sr, ws, sl, srSig);
  });

  // Outro dock whoosh + warm chord
  const wOut = makeSilkyWhoosh(sr, 0.45, 0.18, 999);
  addStereoEvent(bufL, bufR, sr, 11.4, wOut, wOut);
  const [cl, cr] = makeOutroChord(sr, 1.32, 0.28);
  addStereoEvent(bufL, bufR, sr, 11.45, cl, cr);

  // Peak normalize to -10 dBFS
  let peak = 0;
  for (let i = 0; i < nSamples; i++) {
    const a = Math.max(Math.abs(bufL[i]), Math.abs(bufR[i]));
    if (a > peak) peak = a;
  }
  const scale = peak > 1e-6 ? Math.pow(10, -10 / 20) / peak : 1;

  // Write 16-bit PCM stereo WAV
  const dataSize = nSamples * 4;
  const wav = Buffer.alloc(44 + dataSize);
  wav.write("RIFF", 0);
  wav.writeUInt32LE(36 + dataSize, 4);
  wav.write("WAVE", 8);
  wav.write("fmt ", 12);
  wav.writeUInt32LE(16, 16);
  wav.writeUInt16LE(1, 20);
  wav.writeUInt16LE(2, 22);
  wav.writeUInt32LE(sr, 24);
  wav.writeUInt32LE(sr * 4, 28);
  wav.writeUInt16LE(4, 32);
  wav.writeUInt16LE(16, 34);
  wav.write("data", 36);
  wav.writeUInt32LE(dataSize, 40);

  for (let i = 0; i < nSamples; i++) {
    const l = Math.max(-32768, Math.min(32767, Math.round(bufL[i] * scale * 32767)));
    const r = Math.max(-32768, Math.min(32767, Math.round(bufR[i] * scale * 32767)));
    wav.writeInt16LE(l, 44 + i * 4);
    wav.writeInt16LE(r, 44 + i * 4 + 2);
  }
  fs.writeFileSync(outPath, wav);
  console.log(`[Audio] Synthesized ${outPath} (${DURATION}s, 48kHz stereo)`);
}

/* =====================================================================
   Minimal Chrome DevTools Protocol (CDP) Client using Node v24 WebSocket
   ===================================================================== */
async function waitForDebuggerUrl(cdpPort) {
  const listUrl = `http://127.0.0.1:${cdpPort}/json/list`;
  for (let i = 0; i < 60; i++) {
    try {
      const res = await fetch(listUrl);
      if (res.ok) {
        const targets = await res.json();
        const page = targets.find((t) => t.type === "page" && t.webSocketDebuggerUrl);
        if (page) return page.webSocketDebuggerUrl;
      }
    } catch {
      // retry
    }
    await new Promise((r) => setTimeout(r, 150));
  }
  throw new Error(`Timed out waiting for Chrome CDP on port ${cdpPort}`);
}

function connectCdp(wsUrl) {
  return new Promise((resolve, reject) => {
    const ws = new WebSocket(wsUrl);
    let nextId = 1;
    const pending = new Map();

    ws.addEventListener("open", () => {
      function send(method, params = {}) {
        const id = nextId++;
        return new Promise((res, rej) => {
          pending.set(id, { res, rej, method });
          ws.send(JSON.stringify({ id, method, params }));
        });
      }
      resolve({ ws, send });
    });

    ws.addEventListener("message", (evt) => {
      const msg = JSON.parse(typeof evt.data === "string" ? evt.data : evt.data.toString());
      if (msg.id && pending.has(msg.id)) {
        const { res, rej, method } = pending.get(msg.id);
        pending.delete(msg.id);
        if (msg.error) {
          rej(new Error(`CDP ${method}: ${msg.error.message}`));
        } else {
          res(msg.result);
        }
      }
    });

    ws.addEventListener("error", (err) => reject(err));
  });
}

function runFfmpegExtract(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG_EXE, args, { stdio: ["ignore", "pipe", "pipe"] });
    let errText = "";
    p.stderr.on("data", (d) => { errText += d.toString(); });
    p.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg extract failed (${code}): ${errText}`));
    });
  });
}

async function main() {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  fs.rmSync(CHROME_PROFILE, { recursive: true, force: true });
  fs.mkdirSync(CHROME_PROFILE, { recursive: true });

  synthesizeAudio(AUDIO_PATH);

  const { server, port: httpPort } = await startStaticServer();
  const cdpPort = await findFreePort();
  const targetUrl = `http://127.0.0.1:${httpPort}/videos/video-01-showcase.html?render=1`;
  console.log(`[Server] ${targetUrl}`);

  const chrome = spawn(
    CHROME_EXE,
    [
      "--headless=new",
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${CHROME_PROFILE}`,
      "--window-size=1080,1920",
      "--force-device-scale-factor=1",
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-background-timer-throttling",
      "--disable-renderer-backgrounding",
      "--no-sandbox",
      "about:blank",
    ],
    { stdio: ["ignore", "pipe", "pipe"] }
  );

  let ffmpegProc = null;
  let cdpClient = null;

  try {
    const wsUrl = await waitForDebuggerUrl(cdpPort);
    cdpClient = await connectCdp(wsUrl);
    const { send } = cdpClient;

    await send("Page.enable");
    await send("Runtime.enable");
    await send("Emulation.setDeviceMetricsOverride", {
      width: 1080,
      height: 1920,
      deviceScaleFactor: 1,
      mobile: false,
    });

    await send("Page.navigate", { url: targetUrl });

    // Wait for page script & DOM load
    for (let i = 0; i < 100; i++) {
      const check = await send("Runtime.evaluate", {
        expression: "document.readyState === 'complete' && typeof window.setTime === 'function'",
        returnByValue: true,
      });
      if (check?.result?.value === true) break;
      await new Promise((r) => setTimeout(r, 80));
    }

    // Wait for all images to decode
    await send("Runtime.evaluate", {
      expression: "window.ASSETS_READY",
      awaitPromise: true,
      returnByValue: true,
    });
    console.log("[Page] All image assets decoded and ready");

    // Start FFmpeg encoding pipeline
    const ffArgs = [
      "-y",
      "-f", "image2pipe",
      "-vcodec", "mjpeg",
      "-r", String(FPS),
      "-i", "-",
      "-i", AUDIO_PATH,
      "-c:v", "libx264",
      "-preset", "medium",
      "-crf", "16",
      "-pix_fmt", "yuv420p",
      "-c:a", "aac",
      "-b:a", "192k",
      "-movflags", "+faststart",
      "-shortest",
      OUTPUT_MP4,
    ];

    ffmpegProc = spawn(FFMPEG_EXE, ffArgs, { stdio: ["pipe", "pipe", "pipe"] });
    let ffErr = "";
    ffmpegProc.stderr.on("data", (d) => { ffErr += d.toString(); });

    const ffExitPromise = new Promise((resolve, reject) => {
      ffmpegProc.on("close", (code) => {
        if (code === 0) resolve();
        else reject(new Error(`FFmpeg exited ${code}:\n${ffErr}`));
      });
      ffmpegProc.on("error", reject);
    });

    const tStart = Date.now();
    for (let i = 0; i < TOTAL_FRAMES; i++) {
      const t = i / FPS;
      await send("Runtime.evaluate", {
        expression: `window.setTime(${t.toFixed(6)}); document.body.offsetHeight; true;`,
        returnByValue: true,
      });
      const shot = await send("Page.captureScreenshot", {
        format: "jpeg",
        quality: 96,
      });
      const buf = Buffer.from(shot.data, "base64");
      const ok = ffmpegProc.stdin.write(buf);
      if (!ok) {
        await new Promise((r) => ffmpegProc.stdin.once("drain", r));
      }
      if ((i + 1) % 60 === 0 || i === TOTAL_FRAMES - 1) {
        const elapsed = ((Date.now() - tStart) / 1000).toFixed(1);
        console.log(`[Render] Frame ${i + 1}/${TOTAL_FRAMES} (t=${t.toFixed(2)}s) - ${elapsed}s`);
      }
    }

    ffmpegProc.stdin.end();
    await ffExitPromise;

    const sizeMb = (fs.statSync(OUTPUT_MP4).size / (1024 * 1024)).toFixed(2);
    console.log(`[Done] Rendered ${OUTPUT_MP4} (${sizeMb} MB)`);

    // Extract 6 verification keyframes
    const keyTimes = [0.35, 1.45, 3.15, 4.65, 8.40, 12.25];
    for (let idx = 0; idx < keyTimes.length; idx++) {
      const ts = keyTimes[idx];
      const outPng = path.join(PREVIEW_DIR, `frame_0${idx + 1}.png`);
      await runFfmpegExtract([
        "-y",
        "-ss", ts.toFixed(2),
        "-i", OUTPUT_MP4,
        "-frames:v", "1",
        outPng,
      ]);
      console.log(`[Keyframe] ${outPng} @ ${ts.toFixed(2)}s`);
    }
  } finally {
    try { cdpClient?.ws?.close(); } catch {}
    try { chrome.kill(); } catch {}
    try { server.close(); } catch {}
    await new Promise((r) => setTimeout(r, 350));
    try { fs.rmSync(CHROME_PROFILE, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
