
import { GoogleGenAI } from "@google/genai";

let genAI = null;

const getGemini = () => {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error("Gemini API key is missing");
    }

    if (!genAI) {
        genAI = new GoogleGenAI({
            apiKey: process.env.GEMINI_API_KEY
        });
    }

    return genAI;
};

export default getGemini;
