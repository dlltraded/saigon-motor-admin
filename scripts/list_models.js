import { GoogleGenerativeAI } from '@google/generative-ai';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../.env') });

const apiKey = process.env.VITE_GEMINI_API_KEY;

async function listModels() {
  const url = "https://generativelanguage.googleapis.com/v1beta/models?key=" + apiKey;
  
  try {
    const response = await fetch(url);
    const data = await response.json();
    console.log("Danh sách Models hỗ trợ:");
    if (data.models) {
      data.models.forEach(m => console.log(m.name, "-", m.supportedGenerationMethods));
    } else {
      console.log(data);
    }
  } catch (err) {
    console.error("Lỗi:", err);
  }
}

listModels();
