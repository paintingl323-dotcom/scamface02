
import { GoogleGenAI, Type } from "@google/genai";
import { AnalysisResult } from "../types";

export async function analyzeFace(imageBase64: string): Promise<AnalysisResult> {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  
  const response = await ai.models.generateContent({
    model: 'gemini-3-pro-preview',
    contents: {
      parts: [
        {
          inlineData: {
            mimeType: 'image/jpeg',
            data: imageBase64.split(',')[1] || imageBase64,
          },
        },
        {
          text: "Analyze this face in detail for a facial report. Return the analysis in a strict JSON format matching the schema provided."
        },
      ],
    },
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          symmetry: {
            type: Type.OBJECT,
            properties: {
              score: { type: Type.NUMBER, description: "Score out of 100" },
              balance: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["score", "balance", "description"],
          },
          shape: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              jawline: { type: Type.STRING },
              prominence: { type: Type.STRING },
              tip: { type: Type.STRING },
            },
            required: ["type", "jawline", "prominence", "tip"],
          },
          skin: {
            type: Type.OBJECT,
            properties: {
              type: { type: Type.STRING },
              blemishCount: { type: Type.STRING },
              elasticity: { type: Type.STRING },
              tip: { type: Type.STRING },
            },
            required: ["type", "blemishCount", "elasticity", "tip"],
          },
          eyes: {
            type: Type.OBJECT,
            properties: {
              color: { type: Type.STRING },
              distance: { type: Type.STRING },
              description: { type: Type.STRING },
            },
            required: ["color", "distance", "description"],
          },
          nose: {
            type: Type.OBJECT,
            properties: {
              shape: { type: Type.STRING },
              details: { type: Type.STRING },
            },
            required: ["shape", "details"],
          },
          mouth: {
            type: Type.OBJECT,
            properties: {
              fullness: { type: Type.STRING },
              details: { type: Type.STRING },
            },
            required: ["fullness", "details"],
          },
          summary: { type: Type.STRING },
        },
        required: ["symmetry", "shape", "skin", "eyes", "nose", "mouth", "summary"],
      },
    },
  });

  try {
    const text = response.text;
    if (!text) throw new Error("No response text from Gemini");
    return JSON.parse(text) as AnalysisResult;
  } catch (error) {
    console.error("Failed to parse Gemini response:", error);
    throw error;
  }
}

export async function askAiQuestion(question: string, context: AnalysisResult | null) {
  const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
  const chat = ai.chats.create({
    model: 'gemini-3-pro-preview',
    config: {
      systemInstruction: `You are an expert aesthetician and facial analysis consultant. Context: ${JSON.stringify(context)}. Answer the user's questions about their face scan results professionally and kindly.`
    }
  });

  const response = await chat.sendMessage({ message: question });
  return response.text;
}
