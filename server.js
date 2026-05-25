const express = require("express");
const multer = require("multer");
const cors = require("cors");
const fs = require("fs");
const path = require("path");
const { transcribe } = require("./stt");
require("dotenv").config();

const app = express();
const PORT = process.env.PORT || 8000;

app.use(cors());
app.use(express.json());

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const dir = "uploads/";
    if (!fs.existsSync(dir)) fs.mkdirSync(dir);
    cb(null, dir);
  },
  filename: (req, file, cb) => {
    cb(null, `audio_${Date.now()}${path.extname(file.originalname)}`);
  },
});

const upload = multer({ storage });

app.get("/", (req, res) => {
  res.json({
    status: "✅ Modulate Velma-2 African Languages Server Running",
    model: "velma-2-stt-batch",
    endpoints: {
      transcribe: "POST /transcribe",
      languages: "GET /languages",
    },
  });
});

app.post("/transcribe", upload.single("audio"), async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: "❌ No audio file uploaded" });
    }

    const language = req.body.language || "sw";
    console.log(`🎙️ Transcribing with Modulate Velma-2...`);
    console.log(`🌍 Language: ${language}`);
    console.log(`📁 File: ${req.file.path}`);

    const result = await transcribe(req.file.path);

    fs.unlinkSync(req.file.path);

    res.json({
      success: true,
      language,
      text: result.text,
      duration_ms: result.duration_ms,
      speakers: result.utterances?.map((u) => ({
        speaker: `Speaker ${u.speaker}`,
        start_ms: u.start_ms,
        language: u.language,
        text: u.text,
      })),
    });
  } catch (error) {
    console.error("❌ Error:", error.message);
    res.status(500).json({ error: error.message });
  }
});

app.get("/languages", (req, res) => {
  res.json({
    note: "Modulate Velma-2 is multilingual — supports 100+ languages automatically",
    tested_african_languages: [
      { language: "Swahili",   code: "sw" },
      { language: "Zulu",      code: "zu" },
      { language: "Afrikaans", code: "af" },
      { language: "Amharic",   code: "am" },
      { language: "Hausa",     code: "ha" },
      { language: "Yoruba",    code: "yo" },
      { language: "Somali",    code: "so" },
    ],
  });
});

app.listen(PORT, () => {
  console.log(`\n🚀 Server: http://localhost:${PORT}`);
  console.log(`📌 POST http://localhost:${PORT}/transcribe`);
  console.log(`📌 GET  http://localhost:${PORT}/languages\n`);
});
