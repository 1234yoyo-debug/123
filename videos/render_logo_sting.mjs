import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import net from "node:net";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";

const __filename = fileURLToPath(import.meta.url);
const VIDEOS_DIR = path.dirname(__filename);
const ROOT_DIR = path.resolve(VIDEOS_DIR, "..");
const AUDIO_PATH = path.join(VIDEOS_DIR, "audio-logo-sting.wav");
const OUT_16X9 = path.join(VIDEOS_DIR, "youjie-logo-motion-16x9.mp4");
const OUT_9X16 = path.join(VIDEOS_DIR, "youjie-logo-motion-9x16.mp4");
const OUT_GIF = path.join(VIDEOS_DIR, "youjie-logo-motion-16x9.gif");
const PALETTE_PNG = path.join(VIDEOS_DIR, ".tmp-logo-palette.png");
const PREVIEW_DIR = path.join(VIDEOS_DIR, "preview-frames");
const CHROME_PROFILE = path.join(VIDEOS_DIR, ".chrome-profile-logo");

const CHROME_EXE = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const FFMPEG_EXE = "D:\\软件\\万兴恢复专家\\Wondershare\\Wondershare Recoverit\\ffmpeg.exe";

const DURATION = 4.8;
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
      resolve({ server, port: server.address().port });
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
   Pure JS Stereo Acoustic Logo Sting Synthesizer (48kHz, 16-bit PCM WAV)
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

function makeAirCurtainSweep(sr, dur = 0.56, gain = 0.22, seed = 77) {
  const n = Math.floor(sr * dur);
  const raw = new Float64Array(n);
  let s = seed >>> 0;
  function rand() {
    s = (1664525 * s + 1013904223) >>> 0;
    return s / 4294967296 - 0.5;
  }
  for (let i = 0; i < n; i++) {
    raw[i] = (rand() + rand() + rand() + rand()) * 0.85;
  }
  function smooth(arr, radius) {
    const out = new Float64Array(arr.length);
    let acc = 0;
    let count = 0;
    for (let i = 0; i < Math.min(radius, arr.length); i++) {
      acc += arr[i];
      count++;
    }
    for (let i = 0; i < arr.length; i++) {
      if (i + radius < arr.length) { acc += arr[i + radius]; count++; }
      if (i - radius - 1 >= 0) { acc -= arr[i - radius - 1]; count--; }
      out[i] = acc / count;
    }
    return out;
  }
  const low1 = smooth(raw, 12);
  const low2 = smooth(low1, 75);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const p = t / dur;
    const env = Math.pow(Math.sin(Math.PI * p), 1.4);
    const air = (low1[i] - low2[i]) * 2.3;
    const glide = Math.sin(2 * Math.PI * (220 + 260 * p) * t) * 0.08;
    out[i] = (air + glide) * env * gain;
  }
  return out;
}

function makeLogoImpactShimmer(sr, dur = 0.85, gain = 0.42) {
  const n = Math.floor(sr * dur);
  const sigL = new Float64Array(n);
  const sigR = new Float64Array(n);
  let subPhase = 0;
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const subF = 72 + 125 * Math.exp(-t * 24);
    subPhase += (2 * Math.PI * subF) / sr;
    const subEnv = Math.min(1, t / 0.008) * Math.exp(-t * 9.5);
    const sub = Math.sin(subPhase) * subEnv * 0.55;
    const chEnv = Math.min(1, t / 0.035) * Math.exp(-t * 3.6);
    const h1 = Math.sin(2 * Math.PI * 523.25 * t) * 0.24;
    const h2 = Math.sin(2 * Math.PI * 783.99 * t) * 0.18;
    const h3 = Math.sin(2 * Math.PI * 1174.66 * t) * 0.10;
    sigL[i] = (sub + (h1 + h2 * 1.15 + h3 * 0.7) * chEnv) * gain;
    sigR[i] = (sub + (h1 + h2 * 0.85 + h3 * 1.2) * chEnv) * gain;
  }
  return [sigL, sigR];
}

function makeGlassTick(sr, freq = 880, dur = 0.11, gain = 0.18) {
  const n = Math.floor(sr * dur);
  const out = new Float64Array(n);
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const env = Math.min(1, t / 0.004) * Math.exp(-t * 34);
    out[i] = (Math.sin(2 * Math.PI * freq * t) * 0.7 + Math.sin(2 * Math.PI * freq * 1.5 * t) * 0.3) * env * gain;
  }
  return out;
}

function makeCorporateMajor9Tail(sr, dur = 2.30, gain = 0.30) {
  const n = Math.floor(sr * dur);
  const sigL = new Float64Array(n);
  const sigR = new Float64Array(n);
  const freqs = [261.63, 392.0, 493.88, 587.33, 659.25];
  const weights = [0.30, 0.24, 0.16, 0.16, 0.14];
  for (let i = 0; i < n; i++) {
    const t = i / sr;
    const attack = Math.min(1, t / 0.22);
    const decay = Math.exp(-Math.max(0, t - 0.22) * 1.35);
    const tailFade = t > dur - 0.25 ? Math.max(0, (dur - t) / 0.25) : 1;
    const env = attack * decay * tailFade;
    let l = 0;
    let r = 0;
    for (let j = 0; j < freqs.length; j++) {
      const s = Math.sin(2 * Math.PI * freqs[j] * t) * weights[j];
      const pan = j / (freqs.length - 1);
      l += s * (1.0 - pan * 0.38);
      r += s * (0.62 + pan * 0.38);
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

  const wL = makeAirCurtainSweep(sr, 0.56, 0.22, 101);
  const wR = makeAirCurtainSweep(sr, 0.56, 0.22, 307);
  addStereoEvent(bufL, bufR, sr, 0.04, wL, wR);

  const [impL, impR] = makeLogoImpactShimmer(sr, 0.90, 0.44);
  addStereoEvent(bufL, bufR, sr, 0.50, impL, impR);

  const tickTimes = [1.95, 2.01, 2.07, 2.13];
  const tickFreqs = [783.99, 880.0, 987.77, 1174.66];
  tickTimes.forEach((ts, idx) => {
    const tk = makeGlassTick(sr, tickFreqs[idx], 0.12, 0.19);
    const panL = idx % 2 === 0 ? 1.0 : 0.78;
    const panR = idx % 2 === 0 ? 0.78 : 1.0;
    const tkL = tk.map((v) => v * panL);
    const tkR = tk.map((v) => v * panR);
    addStereoEvent(bufL, bufR, sr, ts, tkL, tkR);
  });

  const [cL, cR] = makeCorporateMajor9Tail(sr, 2.30, 0.34);
  addStereoEvent(bufL, bufR, sr, 2.45, cL, cR);

  let peak = 0;
  for (let i = 0; i < nSamples; i++) {
    const a = Math.max(Math.abs(bufL[i]), Math.abs(bufR[i]));
    if (a > peak) peak = a;
  }
  const scale = peak > 1e-6 ? Math.pow(10, -10 / 20) / peak : 1;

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
  console.log(`[Audio] Synthesized ${outPath} (peak=${peak.toFixed(4)}, normalized -10 dBFS)`);
}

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
    } catch {}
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
        if (msg.error) rej(new Error(`CDP ${method}: ${msg.error.message}`));
        else res(msg.result);
      }
    });

    ws.addEventListener("error", (err) => reject(err));
  });
}

function runFfmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn(FFMPEG_EXE, args, { stdio: ["ignore", "pipe", "pipe"] });
    let errText = "";
    p.stderr.on("data", (d) => { errText += d.toString(); });
    p.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg failed (${code}):\n${errText}`));
    });
    p.on("error", reject);
  });
}

async function renderAspect(send, httpPort, aspect, width, height, outMp4) {
  const url = `http://127.0.0.1:${httpPort}/videos/video-00-logo-sting.html?render=1&aspect=${aspect}`;
  console.log(`[Pass ${aspect}] Navigating ${url} (${width}x${height})`);

  await send("Emulation.setDeviceMetricsOverride", {
    width,
    height,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await send("Page.navigate", { url });

  for (let i = 0; i < 100; i++) {
    const check = await send("Runtime.evaluate", {
      expression: `document.readyState === 'complete' && typeof window.setTime === 'function' && window.location.search.includes('${aspect}')`,
      returnByValue: true,
    });
    if (check?.result?.value === true) break;
    await new Promise((r) => setTimeout(r, 80));
  }

  await send("Runtime.evaluate", {
    expression: "window.ASSETS_READY",
    awaitPromise: true,
    returnByValue: true,
  });

  const ffArgs = [
    "-y",
    "-f", "image2pipe",
    "-vcodec", "mjpeg",
    "-r", String(FPS),
    "-i", "-",
    "-i", AUDIO_PATH,
    "-c:v", "libx264",
    "-preset", "medium",
    "-crf", "15",
    "-pix_fmt", "yuv420p",
    "-c:a", "aac",
    "-b:a", "192k",
    "-movflags", "+faststart",
    "-shortest",
    outMp4,
  ];

  const ffmpegProc = spawn(FFMPEG_EXE, ffArgs, { stdio: ["pipe", "pipe", "pipe"] });
  let ffErr = "";
  ffmpegProc.stderr.on("data", (d) => { ffErr += d.toString(); });

  const ffExit = new Promise((resolve, reject) => {
    ffmpegProc.on("close", (code) => {
      if (code === 0) resolve();
      else reject(new Error(`FFmpeg ${aspect} exited ${code}:\n${ffErr}`));
    });
    ffmpegProc.on("error", reject);
  });

  const t0 = Date.now();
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
      const elapsed = ((Date.now() - t0) / 1000).toFixed(1);
      console.log(`[Pass ${aspect}] Frame ${i + 1}/${TOTAL_FRAMES} (t=${t.toFixed(2)}s) - ${elapsed}s`);
    }
  }

  ffmpegProc.stdin.end();
  await ffExit;
  const mb = (fs.statSync(outMp4).size / (1024 * 1024)).toFixed(2);
  console.log(`[Done ${aspect}] ${outMp4} (${mb} MB)`);
}

async function main() {
  fs.mkdirSync(PREVIEW_DIR, { recursive: true });
  fs.rmSync(CHROME_PROFILE, { recursive: true, force: true });
  fs.mkdirSync(CHROME_PROFILE, { recursive: true });

  synthesizeAudio(AUDIO_PATH);

  const { server, port: httpPort } = await startStaticServer();
  const cdpPort = await findFreePort();

  const chrome = spawn(
    CHROME_EXE,
    [
      "--headless=new",
      `--remote-debugging-port=${cdpPort}`,
      `--user-data-dir=${CHROME_PROFILE}`,
      "--window-size=1920,1080",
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

  let cdpClient = null;

  try {
    const wsUrl = await waitForDebuggerUrl(cdpPort);
    cdpClient = await connectCdp(wsUrl);
    const { send } = cdpClient;

    await send("Page.enable");
    await send("Runtime.enable");

    await renderAspect(send, httpPort, "16x9", 1920, 1080, OUT_16X9);
    await renderAspect(send, httpPort, "9x16", 1080, 1920, OUT_9X16);

    console.log("[GIF] Generating palette...");
    await runFfmpeg([
      "-y",
      "-i", OUT_16X9,
      "-vf", "fps=24,scale=960:-1:flags=lanczos,palettegen=stats_mode=diff",
      PALETTE_PNG,
    ]);
    console.log("[GIF] Encoding looping GIF...");
    await runFfmpeg([
      "-y",
      "-i", OUT_16X9,
      "-i", PALETTE_PNG,
      "-lavfi", "fps=24,scale=960:-1:flags=lanczos [x]; [x][1:v] paletteuse=dither=bayer:bayer_scale=3",
      "-loop", "0",
      OUT_GIF,
    ]);
    const gifMb = (fs.statSync(OUT_GIF).size / (1024 * 1024)).toFixed(2);
    console.log(`[GIF] Created ${OUT_GIF} (${gifMb} MB)`);

    const extracts = [
      [OUT_16X9, "1.40", path.join(PREVIEW_DIR, "logo_16x9_mid.png")],
      [OUT_16X9, "3.80", path.join(PREVIEW_DIR, "logo_16x9_end.png")],
      [OUT_9X16, "1.40", path.join(PREVIEW_DIR, "logo_9x16_mid.png")],
      [OUT_9X16, "3.80", path.join(PREVIEW_DIR, "logo_9x16_end.png")],
    ];
    for (const [src, ts, dst] of extracts) {
      await runFfmpeg(["-y", "-ss", ts, "-i", src, "-frames:v", "1", dst]);
      console.log(`[Keyframe] ${dst} @ ${ts}s`);
    }
  } finally {
    try { cdpClient?.ws?.close(); } catch {}
    try { chrome.kill(); } catch {}
    try { server.close(); } catch {}
    try { fs.rmSync(PALETTE_PNG, { force: true }); } catch {}
    await new Promise((r) => setTimeout(r, 350));
    try { fs.rmSync(CHROME_PROFILE, { recursive: true, force: true }); } catch {}
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
