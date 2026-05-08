import { GoogleGenAI } from "@google/genai";

async function main() {
  console.log("Starting...");
  const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY || process.env.NEXT_PUBLIC_GEMINI_API_KEY });
  console.log("Generating with gemini-2.5-flash-image...");
  try {
    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash-image",
      contents: { parts: [{ text: "a cat" }] },
      config: {
        imageConfig: {
          aspectRatio: "1:1"
        }
      }
    });

    if (response.candidates?.[0]?.content?.parts) {
      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          console.log("Got inlineData length:", part.inlineData.data?.length);
          return;
        }
      }
    }
    console.log("No image found, response:", JSON.stringify(response, null, 2));
  } catch (err) {
    console.error("Error generating image:");
    console.error(err);
  }
}

main().catch(console.error);
