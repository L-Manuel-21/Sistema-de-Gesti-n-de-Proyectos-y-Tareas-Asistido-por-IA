import OpenAI from "openai";
import dotenv from "dotenv";
dotenv.config();

export const IA = new OpenAI({
  baseURL: "https://openrouter.ai/api/v1",
  apiKey: process.env.OPENAI_API_KEY, // <-- ahora sí lo encuentra
});
