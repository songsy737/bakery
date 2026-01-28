
import { GoogleGenAI } from "@google/genai";

export const getBreadAdvice = async (prompt: string) => {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const response = await ai.models.generateContent({
    model: 'gemini-3-flash-preview',
    contents: prompt,
    config: {
      systemInstruction: "You are a French trained master baker and bread sommelier. Provide short, poetic, and professional advice about bread pairings and tasting notes. Answer in Chinese.",
    }
  });
  return response.text;
};
