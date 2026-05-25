const fs = require("fs");
const FormData = require("form-data");
const axios = require("axios");
require("dotenv").config();

const API_KEY = process.env.MODULATE_API_KEY;
const API_URL = "https://modulate-developer-apis.com/api/velma-2-stt-batch";

async function transcribe(audioFile) {
  const form = new FormData();
  form.append("upload_file", fs.createReadStream(audioFile));
  form.append("speaker_diarization", "true");
  form.append("emotion_signal", "false");
  form.append("accent_signal", "false");
  form.append("deepfake_signal", "false");
  form.append("pii_phi_tagging", "false");

  console.log(`\n🚀 Sending to Modulate Velma-2...`);

  const response = await axios.post(API_URL, form, {
    headers: {
      ...form.getHeaders(),
      "X-API-Key": API_KEY,
    },
    maxBodyLength: Infinity,
  });

  return response.data;
}

module.exports = { transcribe };
