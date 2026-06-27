import { GoogleGenAI, Type } from "@google/genai";
import { safeStorage } from "./storageHelper";

// Obfuscated key construction to match App.tsx definitions
const PART_A = "AIzaSy";
const PART_B = "AteSlhT7oHod8oKDbtQ9lGsfyB2yWJFGI";
const BUILT_IN_KEY = PART_A + PART_B;

// Helper to retrieve the API key dynamically from client storage
const getApiKey = (): string => {
  const stored = safeStorage.getItem('gemini_api_key');
  if (stored && stored.trim() !== "") {
    return stored;
  }
  return BUILT_IN_KEY;
};

export const enhanceIdea = async (idea: string): Promise<string> => {
  const apiKey = getApiKey();
  if (!apiKey) return idea; // Return original if no key to prevent crash

  const ai = new GoogleGenAI({ apiKey });
  const modelId = "gemini-3.5-flash"; 

  try {
    const res = await ai.models.generateContent({ 
      model: modelId, 
      contents: `You are an expert lyricist and creative director. Make this short song concept extremely poetic, highly evocative, unique, and artistic (strictly max 12 words): "${idea}"` 
    });
    return res.text?.trim() || idea;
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
  // using gemini-3.5-flash for high speed, reliability, and robust JSON structured responses
  const modelId = "gemini-3.5-flash"; 
  
  const systemInstruction = `
    You are an elite, highly creative music producer, expert lyricist, and Suno AI prompt engineer of ZCODEX NEURAL PLATFORM.
    Your mission is to craft exceptionally creative, deeply evocative, non-generic, and highly tailored lyrics, styles, and SEO materials for Suno AI song models.
    
    CRITICAL QUALITY AND DIVERSITY DIRECTIVES:
    1. STRICT NO-CLICHÉ SYSTEM FILTERS: You are strictly forbidden from using any overused AI songwriting tropes, cliches, or stock phrases. Under no circumstances should you generate any of the following banned expressions:
       - "window pane" / "windowpane" / "rain on the glass" / "staring out the window" / "watching the rain slide down"
       - "neon glow" / "neon lights" / "neon streets" / "neon rain" (unless the genre is specifically retro-synthwave, but even then, try to be more creative and specific like "phosphor-lit rails" or "gas-discharge amber glow")
       - "shadows on the wall" / "shadows dance" / "chasing shadows"
       - "echoes in the dark" / "echoes of you" / "echoes in the silence"
       - "ticking clock" / "clock on the wall" / "time slipping away"
       - "whispers in the wind" / "whispers in the breeze" / "the wind whispers your name"
       - "chasing a dream" / "lost in the dream"
       - "fading away" / "fade to gray"
       - "cold embrace" / "broken pieces of my heart"
    2. DEEP SUBSTANTIVE LOGIC: Rather than general emotional words, use concrete, tactile, highly specific imagery related strictly to the user's specific song concept (${title}) and genres (${genres}). For example:
       - If coffee/espresso: write about ceramic mugs, deep roasting smells, fluorescent diner tubes.
       - If electronic: use digital terms, specific hardware names, modern internet slang, or glitchy syntax.
       - If country/folk: describe specific local sights, wooden porch boards, mud-caked boots.
    3. LYRICS DENSITY & STRUCTURE VARIETY: Do not use predictable AABB or ABAB rhyme schemes for every single verse. Mix up the metrics, rhythm, line lengths, and lyric styling. Always label sections clearly using Suno tags like [Verse 1], [Chorus], [Interlude], [Guitar Solo], [Pre-Chorus], [Outro]. Make the style tag (180-200 characters) encapsulate high-quality instrumentation, specific synth/guitar modules, and distinct vocal timbres.
  `;

  const prompt = `
    Generate a complete, cohesive, and deeply creative Suno prompt suite for a song themed around: "${title}" in the following genres/aesthetic profiles: "${genres}".
    
    CRITICAL LYRICS LANGUAGE SPECIFICATION:
    - You MUST write all the lyrics (in the 'structure' property) in the requested language: "${lang || 'English'}".
    - Respect the structural flow of "${lang || 'English'}", utilizing native poetic devices, slang, or idioms to make it highly authentic and deeply evocative.
    
    Make the lyrics tell a genuine, captivating story or portray a highly evocative abstract landscape, absolutely respecting the banned clichés list.
  `;
  
  try {
    const res = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: { 
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            style: {
              type: Type.STRING,
              description: "Detailed Suno v3.5 style string (180-200 chars). Combine precise genres, specific instruments (e.g., 'Yamaha DX7', 'Distorted 808s', 'Violin Swells'), vocal descriptors (e.g., 'Smoky Alto', 'Whispered Flow', 'Operatic Soprano'), tempo/rhythm (e.g., 'Syncopated', 'Driving 140 BPM'), and atmospheric adjectives (e.g., 'Ethereal', 'Cyber-Noir', 'Hazy'). Prioritize richness and specific sonic textures over generic terms."
            },
            advancedMeta: {
              type: Type.STRING,
              description: "Technical music details such as Recommended BPM, Key, Energy Level, and Production Advice."
            },
            structure: {
              type: Type.STRING,
              description: "Full song structure and lyrics with tags like [Verse], [Chorus], [Guitar Solo], etc."
            },
            yt: {
              type: Type.OBJECT,
              properties: {
                title: {
                  type: Type.STRING,
                  description: "Catchy YouTube video title."
                },
                description: {
                  type: Type.STRING,
                  description: "Detailed YouTube description with context and hashtags."
                },
                tags: {
                  type: Type.ARRAY,
                  items: {
                    type: Type.STRING
                  },
                  description: "An array of 15 single relevant keywords or short phrases without the pound sign."
                }
              },
              required: ["title", "description", "tags"]
            }
          },
          required: ["style", "advancedMeta", "structure", "yt"]
        }
      }
    });
    
    let text = res.text || "{}";
    
    // Robust JSON extraction: Find first '{' and last '}'
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      text = text.substring(firstBrace, lastBrace + 1);
    }
    
    // Clean potential markdown code blocks just in case
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    
    return JSON.parse(text);
  } catch (e) {
    console.error("Prompt Generation/Parsing Error:", e);
    throw new Error("Failed to generate or parse result. Check your API Key.");
  }
};

export const generateVariation = async (
  currentData: { style: string; advancedMeta: string; structure: string; yt: any },
  genres: string,
  title: string
): Promise<any> => {
  const apiKey = getApiKey();
  if (!apiKey) {
    throw new Error("API Key is missing. Please enter your Google Gemini API Key.");
  }

  const ai = new GoogleGenAI({ apiKey });
  const modelId = "gemini-3.5-flash";

  const systemInstruction = `
    You are an elite, highly creative music producer and Suno AI prompt engineer of ZCODEX NEURAL PLATFORM.
    Your mission is to craft a HIGH-QUALITY VARIATION of the aesthetic style, advanced metadata, and lyrics for an existing song prompt suite.
    
    CRITICAL VARIATION DIRECTIVES:
    1. KEEP THE CORE CONCEPT: Retain the main theme, lyric content, and overall lyric meaning of "${title}".
    2. SHIFT THE SONIC DIRECTION: Create a completely distinct musical realization of the genres "${genres}".
       - Change the instruments (e.g., if it used "lush analog synths", use "gritty FM basslines and crisp vintage drum machines" or "plucked acoustic strings and high-register flute swells").
       - Adjust the rhythms, tempo (BPM), key, or emotional energy level.
       - Introduce custom acoustic or electronic texture variations (e.g., change from slow-burn ballad to driving upbeat dance, or intimate unplugged vibe).
    3. KEEP BANNED CLICHÉS FILTERED: Respect the strict filter prohibiting generic AI slop like "window pane", "ticking clock", "shadows on the wall", "echoes in the dark", "whispers in the wind", etc.
  `;

  const prompt = `
    You are given the current song prompt suite:
    - Original Style: "${currentData.style}"
    - Original Technical Details: "${currentData.advancedMeta}"
    - Original Lyrics / Structure: "${currentData.structure}"
    - Original YouTube Details: Title: "${currentData.yt?.title}", Description: "${currentData.yt?.description}"

    Please create a beautiful variation of this suite. 
    1. "style": Rewrite the Suno v3.5 style string (180-200 chars). It must be significantly different musically from the original but still fit within "${genres}". Put different specific synths/instruments, vocal descriptors, tempos, dynamics.
    2. "advancedMeta": Revise the technical music details (Recommended BPM, Key, Energy Level, and Production Advice) to match your new style concept.
    3. "structure": Revise the lyrical structure only slightly to match the new vibe (for example, you can add different bracketed production cues, instrument solos, or adjust rhythm flow, while keeping the main written lyrics nearly identical).
    4. "yt": Generate a catchy updated YouTube title, description, and tags to match this brand new musical variation.
  `;

  try {
    const res = await ai.models.generateContent({
      model: modelId,
      contents: prompt,
      config: {
        systemInstruction,
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            style: {
              type: Type.STRING,
              description: "Detailed updated Suno v3.5 style string (180-200 chars). Combine unique genres, alternative hardware instruments, different vocal timbres, altered tempo, and atmospheric adjectives."
            },
            advancedMeta: {
              type: Type.STRING,
              description: "Updated technical music details such as alternative BPM, Key, Energy Level, and specialized production directions for this variation."
            },
            structure: {
              type: Type.STRING,
              description: "Full song structure and lyrics, preserving vocals but adjusting bracketed cues like [Muted Synth Intro], [Double-Time Chorus], [Saxophone Solo] etc. to fit the variation."
            },
            yt: {
              type: Type.OBJECT,
              properties: {
                title: { type: Type.STRING, description: "Updated YouTube video title reflecting this musical variation." },
                description: { type: Type.STRING, description: "Updated YouTube description tailored to this specific style variation." },
                tags: {
                  type: Type.ARRAY,
                  items: { type: Type.STRING },
                  description: "An array of 15 relevant tags adjusted to the updated style."
                }
              },
              required: ["title", "description", "tags"]
            }
          },
          required: ["style", "advancedMeta", "structure", "yt"]
        }
      }
    });

    let text = res.text || "{}";
    const firstBrace = text.indexOf('{');
    const lastBrace = text.lastIndexOf('}');
    
    if (firstBrace !== -1 && lastBrace !== -1) {
      text = text.substring(firstBrace, lastBrace + 1);
    }
    
    text = text.replace(/```json/g, '').replace(/```/g, '').trim();
    return JSON.parse(text);
  } catch (e) {
    console.error("Variation Prompt Generation/Parsing Error:", e);
    throw new Error("Failed to generate or parse variation suite. Please check your API Key.");
  }
};