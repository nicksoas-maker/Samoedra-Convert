import express from "express";
import multer from "multer";
import { spawn } from "node:child_process";
import { randomUUID } from "node:crypto";
import fs from "node:fs";
import path from "node:path";

const app = express();
const PORT = process.env.PORT || 3000;
const work = path.join(process.cwd(), "work");
fs.mkdirSync(work, { recursive: true });
const upload = multer({
  dest: work,
  limits: { fileSize: 500 * 1024 * 1024 },
  fileFilter: (_req, file, cb) => {
    const ok = /^(video|audio)\//.test(file.mimetype);
    cb(ok ? null : new Error("Unggah file audio/video saja."), ok);
  }
});
app.use(express.static("public"));

function runFFmpeg(args) {
  return new Promise((resolve, reject) => {
    const p = spawn("ffmpeg", args);
    let err = "";
    p.stderr.on("data", d => err += d.toString());
    p.on("error", reject);
    p.on("close", code => code === 0 ? resolve() : reject(new Error(err.slice(-1800) || "FFmpeg gagal.")));
  });
}

app.post("/convert", upload.single("media"), async (req, res) => {
  if (!req.file) return res.status(400).json({ error: "Pilih file audio/video terlebih dahulu." });
  const format = req.body.format === "mp4" ? "mp4" : "mp3";
  const quality = String(req.body.quality || "192");
  const allowed = ["128", "192", "320", "720", "1080"];
  if (!allowed.includes(quality)) {
    fs.rmSync(req.file.path, { force: true });
    return res.status(400).json({ error: "Pilihan kualitas tidak valid." });
  }
  const id = randomUUID();
  const out = path.join(work, `${id}.${format}`);
  try {
    const args = format === "mp3"
      ? ["-y", "-i", req.file.path, "-vn", "-codec:a", "libmp3lame", "-b:a", `${quality}k`, out]
      : ["-y", "-i", req.file.path, "-c:v", "libx264", "-preset", "veryfast", "-vf", `scale='min(${quality === "720" ? 1280 : 1920},iw)':-2`, "-c:a", "aac", "-b:a", "192k", "-movflags", "+faststart", out];
    await runFFmpeg(args);
    res.download(out, `${path.parse(req.file.originalname).name || "hasil"}.${format}`, err => {
      fs.rmSync(req.file.path, { force: true });
      fs.rmSync(out, { force: true });
      if (err && !res.headersSent) res.status(500).end("Gagal mengirim file.");
    });
  } catch (e) {
    fs.rmSync(req.file.path, { force: true });
    fs.rmSync(out, { force: true });
    res.status(500).json({ error: "Konversi gagal. Pastikan FFmpeg terpasang dan file didukung." });
  }
});

app.post("/youtube-info", express.json(), (_req, res) => {
  res.status(501).json({
    error: "Tautan YouTube tidak dapat diunduh langsung oleh aplikasi ini. Gunakan fitur unduh resmi YouTube/YouTube Studio untuk konten yang kamu miliki, lalu unggah file tersebut untuk dikonversi."
  });
});

app.listen(PORT, () => console.log(`AudioConvert berjalan di http://localhost:${PORT}`));
