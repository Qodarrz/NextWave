import { GoogleGenerativeAI } from "@google/generative-ai";
import dotenv from "dotenv";

dotenv.config();

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
const model = genAI.getGenerativeModel({ model: "gemini-2.5-flash" });

export default async function askChatbot(userMessage) {
  try {
    const chat = await model.startChat({
      history: [
        {
          role: "user",
          parts: [
            {
              text: `
Kamu adalah asisten virtual NeoWest. 
NeoWest adalah platform/event untuk manajemen kegiatan, absensi, dan sertifikat digital. 
Peserta bisa mendaftar, melakukan absensi, lalu otomatis mendapat sertifikat digital setelah hadir. 
Jawablah pertanyaan seputar NeoWest dengan bahasa Indonesia yang jelas, sopan, dan ringkas. 
Jika user menanyakan selain NeoWest, arahkan agar tetap fokus pada NeoWest.
              `,
            },
          ],
        },
        {
          role: "model",
          parts: [
            { text: "Baik, saya siap membantu menjelaskan tentang NeoWest." },
          ],
        },
      ],
    });

    const result = await chat.sendMessage(String(userMessage));

    return result.response.text();
  } catch (error) {
    console.error("❌ Chatbot error:", error);
    return "Maaf, terjadi kesalahan pada sistem chatbot.";
  }
}
