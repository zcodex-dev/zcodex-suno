import { GoogleGenAI } from '@google/genai';

// Helper to retrieve the API key dynamically from client storage
const getApiKey = (): string | null => {
  return localStorage.getItem('gemini_api_key') || null;
};

export const enhanceIdea = async (idea: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) return idea; // Return original if no key to prevent crash

  const ai = new GoogleGenAI({ apiKey });

  try {
    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: `Make this song concept poetic and artistic (max 12 words): "${idea}"`,
      config: {
        systemInstruction: "You are a creative assistant. Output only the enhanced text directly, no preamble."
      }
    });
    return response.text?.trim() || idea;
  } catch (e) {
    console.error("Enhance Idea Error:", e);
    return idea;
  }
};

export const generatePrompt = async (genres: string, title: string, bpm: string, key: string, len: string, lang: string, voice: string): Promise<any> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API Key is missing. Please enter your Google Gemini API Key.");
  }

  const ai = new GoogleGenAI({ apiKey });

  const prompt = `
    Create a Suno prompt suite for: ${title} (${genres}).
    Required JSON keys:
    1. style: Detailed Suno v3.5 style string (180-200 chars). Combine precise genres, specific instruments (e.g., 'Yamaha DX7', 'Distorted 808s', 'Violin Swells'), vocal descriptors (e.g., 'Smoky Alto', 'Whispered Flow', 'Operatic Soprano'), tempo/rhythm (e.g., 'Syncopated', 'Driving 140 BPM'), and atmospheric adjectives (e.g., 'Ethereal', 'Cyber-Noir', 'Hazy'). Prioritize richness and specific sonic textures over generic terms.
    2. advancedMeta: Technical music details.
    3. structure: Full lyrics with [Verse], [Chorus].
    4. yt: A JSON object containing:
       - title: Catchy YouTube video title.
       - description: Detailed video description with hashtags.
       - tags: An array of 15 comma-separated string tags.
    Output JSON only.
  `;

  try {
    console.log("Using API Key (first 10 chars):", apiKey.substring(0, 10) + "...");

    const response = await ai.models.generateContent({
      model: 'gemini-2.5-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json'
      }
    });

    console.log("API Response received:", response);

    let text = response.text || "{}";

    // Robust JSON extraction: Find first '{' and last '}'
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');

    if (firstBrace !== -1 && lastBrace !== -1) {
      text = text.substring(firstBrace, lastBrace + 1);
    }

    // Clean potential markdown code blocks just in case
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();

    const parsed = JSON.parse(text);
    console.log("Parsed JSON:", parsed);
    return parsed;
  } catch (e: any) {
    console.error("Prompt Generation Error Details:", {
      message: e.message,
      stack: e.stack,
      error: e
    });
    throw new Error(`Failed to generate: ${e.message || 'Check your API Key'}`);
  }
};