
import { GoogleGenAI, Type } from "@google/genai";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY || '' });

export const getFitnessAdvice = async (userRole: string, prompt: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `You are an expert fitness AI assistant for a gym called Vanguard Fitness. 
      The user is a ${userRole}. Answer their question or provide advice based on their needs.
      Question: ${prompt}`,
      config: {
        systemInstruction: "Keep advice concise, professional, and highly motivational. Use bullet points where appropriate.",
      }
    });
    return response.text;
  } catch (error) {
    console.error("Gemini Error:", error);
    return "I'm currently recalibrating my circuits. Try again in a moment!";
  }
};

export const generateWorkoutPlan = async (goals: string) => {
  try {
    const response = await ai.models.generateContent({
      model: 'gemini-3-flash-preview',
      contents: `Generate a high-intensity workout plan for the following goal: ${goals}`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            exercises: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  name: { type: Type.STRING },
                  sets: { type: Type.NUMBER },
                  reps: { type: Type.STRING },
                  rest: { type: Type.STRING }
                },
                required: ["name", "sets", "reps", "rest"]
              }
            }
          },
          required: ["title", "exercises"]
        }
      }
    });
    return JSON.parse(response.text || '{}');
  } catch (error) {
    console.error("Gemini Error:", error);
    return null;
  }
};
