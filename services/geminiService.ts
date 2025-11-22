
import { GoogleGenAI, Type } from "@google/genai";
import { PresentationOutline, SlideContent } from "../types";

const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });

/**
 * Generates the initial outline: Intro, 3 Points, Conclusion.
 */
export const generateOutline = async (topic: string): Promise<PresentationOutline> => {
  const modelId = "gemini-2.5-flash";
  
  const prompt = `
    Mavzu: "${topic}".
    Prezentatsiya uchun struktura tuzing.
    Talablar:
    1. Kirish qismini yozing.
    2. Faqat 3 ta asosiy reja (point) tuzing.
    3. Xulosa qismini yozing.
    Til: O'zbek tili.
    Uslub: Mantiqli, ilmiy, silliq va professional.
  `;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.OBJECT,
        properties: {
          topic: { type: Type.STRING },
          introduction: { type: Type.STRING },
          points: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: "Exactly 3 main points",
          },
          conclusion: { type: Type.STRING },
        },
        required: ["topic", "introduction", "points", "conclusion"],
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as PresentationOutline;
  }
  throw new Error("Failed to generate outline");
};

/**
 * Generates the full slide deck content based on the outline and requested count.
 */
export const generateSlides = async (
  topic: string,
  count: 10 | 20 | 30,
  outline: PresentationOutline
): Promise<SlideContent[]> => {
  const modelId = "gemini-2.5-flash";

  const prompt = `
    Mavzu: "${topic}".
    Men "${count}" ta slayddan iborat professional, ilmiy va batafsil prezentatsiya yaratmoqchiman.
    
    Asosiy tuzilish (Outline):
    Rejalar: ${outline.points.join(', ')}
    Kirish: ${outline.introduction}
    Xulosa: ${outline.conclusion}

    VAZIFA:
    Ushbu outline asosida ${count} ta slayd yarating.
    
    QAT'IY STRUKTURA TARTIBI:
    1. **1-Slayd (Mavzu va Reja)**: 
       - Slayd nomi: "${topic}" (Mavzu nomi).
       - MATN (CONTENT): Faqat va faqat 3 ta reja nomini yozing.
       - FORMAT: 
         1. [Qisqa Reja nomi 1]
         2. [Qisqa Reja nomi 2]
         3. [Qisqa Reja nomi 3]
       - TAQIQLANADI: Hech qanday kirish so'zi (Masalan: "Mana reja", "Prezentatsiya rejasi") yozmang. Faqat 3 qator reja bo'lsin.
       
    2. **2-Slayd**: Kirish qismi (Introduction). Slayd nomi "Kirish" bo'lsin.
    
    3. **Asosiy Qism**: 3 ta rejani juda batafsil yoritib bering. Har bir rejaga bir nechta slayd ajrating.
    
    4. **Oxirgi slayd (Conclusion)**: 
       - Slayd nomi: "Xulosa" (Qat'iy "Xulosa" so'zi bo'lsin).
       - Matn: Faqat xulosa matnini yozing. Mavzu nomini qaytarmang. "Xulosa:" deb boshlamang.

    MUHIM TALABLAR:
    1. **Ko'p va batafsil ma'lumot**: 1-slayddan tashqari, qolgan barcha slaydlarning matni ("content") taxminan 150-200 so'zdan iborat bo'lsin. 
    2. **Format**: Qisqa bullitlar EMAS, balki o'qishli, ilmiy va ravon paragraflar yozing. Mavzuni chuqur yoriting.
    3. **Vizual**: AI rasm chizishi uchun ingliz tilida aniq prompt yozing.

    Har bir slayd uchun json qaytaring:
    - Slayd nomi
    - Matn (200 so'z atrofida, paragraflar. 1-slayd uchun faqat 3 qator reja)
    - Vizual tavsiya (English prompt)
    - Layout ('default', 'split', 'image-focus')
  `;

  const response = await ai.models.generateContent({
    model: modelId,
    contents: prompt,
    config: {
      responseMimeType: "application/json",
      responseSchema: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            id: { type: Type.NUMBER },
            title: { type: Type.STRING },
            content: { type: Type.STRING, description: "Detailed paragraph text, approx 200 words. For Slide 1: Only 3 lines." },
            visualRecommendation: { type: Type.STRING, description: "Image prompt in English" },
            layout: { type: Type.STRING, enum: ['default', 'split', 'image-focus'] } 
          },
          required: ["id", "title", "content", "visualRecommendation", "layout"],
        },
      },
    },
  });

  if (response.text) {
    return JSON.parse(response.text) as SlideContent[];
  }
  throw new Error("Failed to generate slides");
};

/**
 * Generates an image for a specific slide using Gemini Image model.
 */
export const generateSlideImage = async (visualPrompt: string): Promise<string> => {
  const modelId = "gemini-2.5-flash-image";
  
  try {
    // Optimize prompt for better aspect ratio or style if needed
    const enhancedPrompt = `${visualPrompt}, high quality, professional presentation style, cinematic lighting, 4k, detailed, abstract business or educational concept`;

    const response = await ai.models.generateContent({
      model: modelId,
      contents: {
        parts: [{ text: enhancedPrompt }],
      },
    });

    // Extract image
    for (const part of response.candidates?.[0]?.content?.parts || []) {
      if (part.inlineData) {
        return `data:${part.inlineData.mimeType};base64,${part.inlineData.data}`;
      }
    }
  } catch (e) {
    console.error("Image generation failed", e);
  }
  
  // Fallback if generation fails or quota exceeded
  return `https://picsum.photos/seed/${Math.random().toString(36)}/800/600`;
};
