const { GoogleGenAI } = require("@google/genai");

const ai = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
});

async function getEmbedding(text) {
  try {
    const response = await ai.models.embedContent({
      model: "gemini-embedding-2",
      contents: text,
    });

    return response.embeddings[0].values;
  } catch (error) {
    console.error("Error generating embedding:", error);
    throw error;
  }
}

async function generateReasonsBatch(query, products) {
  if (!products || products.length === 0) return [];

  try {
    const productsList = products.map((p, i) => `
ID: ${p._id}
Name: ${p.name}
Description: ${p.description}
Category: ${p.category}
`).join("\n");

    const prompt = `You are an AI shopping assistant.

User Query:
${query}

Products:
${productsList}

For each product, explain in ONE short sentence why it is relevant to the user query. Keep each reason under 20 words.
Return the output ONLY as a valid JSON array of objects, with each object having exactly two keys: "productId" and "reason".
Do not include markdown code blocks like \`\`\`json. Return raw JSON.`;

    const response = await ai.models.generateContent({
      model: "gemini-2.5-flash",
      contents: prompt,
    });
    
    let text = response.text.trim();
    if (text.startsWith("\`\`\`json")) {
        text = text.replace(/^\`\`\`json\n/, "").replace(/\n\`\`\`$/, "");
    }
    
    return JSON.parse(text);
  } catch (error) {
    console.error("Error generating reasons batch:", error);
    // Fallback if parsing fails or API errors out
    return products.map(p => ({
        productId: p._id.toString(),
        reason: "Relevant to your search based on product attributes."
    }));
  }
}

module.exports = {
  getEmbedding,
  generateReasonsBatch
};