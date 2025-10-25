
import { GoogleGenAI } from "@google/genai";

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  console.warn("API_KEY is not set. AI features will not work.");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

export async function generateInvoiceNote(clientName: string): Promise<string> {
  const prompt = `Write a short, professional, and polite "thank you" note for the bottom of an invoice. The client's name is ${clientName}. Keep it concise, under 25 words.`;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text.trim();
  } catch (error) {
    console.error("Error generating invoice note:", error);
    throw new Error("Failed to communicate with Gemini API.");
  }
}

export async function generateItemDescription(itemHint: string): Promise<string> {
  const prompt = `Generate a professional, one-sentence description for the following service or product, suitable for a business invoice line item: "${itemHint}". Focus on clarity and professionalism. Do not add any preamble or explanation.`;
  try {
    const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash',
        contents: prompt,
    });
    return response.text.trim().replace(/^"|"$/g, ''); // Remove quotes if AI adds them
  } catch (error) {
    console.error("Error generating item description:", error);
    throw new Error("Failed to communicate with Gemini API.");
  }
}
