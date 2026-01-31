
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
  count: number,
  outline: PresentationOutline
): Promise<SlideContent[]> => {
  const modelId = "gemini-2.5-flash";

  // Calculate distribution
  const mainBodyCount = count - 3; // Minus Title, Intro, Conclusion

  const prompt = `
    Mavzu: "${topic}".
    Men "${count}" ta slayddan iborat professional prezentatsiya yaratmoqchiman.
    
    Asosiy tuzilish:
    Rejalar: ${outline.points.join(', ')}
    Kirish: ${outline.introduction}
    Xulosa: ${outline.conclusion}

    VAZIFA:
    ${count} ta slayd yarating.

    QAT'IY QOIDALAR (Strict Rules):
    1. **1-Slayd (Outline)**: 
       - Slayd nomi: "${topic}".
       - Matn: Faqat 3 ta reja. Har bir reja 10 so'zdan oshmasin.
       - Format: 
         1. [Reja 1]
         2. [Reja 2]
         3. [Reja 3]
       - Hech qanday ortiqcha so'z bo'lmasin.

    2. **Rasmlar (Visuals)**:
       - "visualRecommendation" maydoni uchun ingliz tilida ("Image prompt") yozing.
       - Rasm slayddagi matnga 100% mos bo'lishi kerak.
       - Agar slayd mavhum bo'lsa, "abstract geometric shapes, corporate style" deb yozing.
       - Odamlar yoki aniq ob'ektlar bo'lsa, ularni aniq tasvirlang.

    3. **Matn Hajmi (Text Limit)**:
       - Slayd matni ("content") SLAYD DIZAYNIGA SIG'ISHI SHART.
       - Har bir slayd uchun matn **maksimum 130 so'z** bo'lsin.
       - Uzundan-uzun matn yozmang, qisqa va londa, mazmunli paragraflar yozing.
       - Matnlar bir-birining ustiga chiqib ketmasligi uchun ixcham bo'lsin.

    4. **Tuzilish**:
       - 2-slayd: Kirish.
       - 3 dan ${count - 1} gacha: Asosiy qism (Har bir rejani teng taqsimlang).
       - ${count}-slayd: Xulosa.

    Har bir slayd uchun json qaytaring.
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
            content: { type: Type.STRING, description: "Max 130 words. Paragraph format. For Slide 1: Strict numbered list." },
            visualRecommendation: { type: Type.STRING, description: "Highly relevant English image prompt." },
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
    const enhancedPrompt = `${visualPrompt}, professional photography, cinematic lighting, 4k resolution, aesthetically pleasing, corporate presentation style, NO text in image`;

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
