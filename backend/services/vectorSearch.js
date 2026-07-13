const ProductEmbedding = require("../models/ProductEmbedding");
const { getEmbedding, generateReasonsBatch } = require("./embeddingService");

function cosineSimilarity(vecA, vecB) {
  let dotProduct = 0;
  let normA = 0;
  let normB = 0;
  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }
  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Searches for products matching the query using vector similarity.
 * @param {string} query - The search query string.
 * @param {number} topK - Number of results to return.
 * @returns {Promise<Array>} - Array of products sorted by relevance.
 */
async function searchProducts(query, topK = 5) {
  try {
    // 1. Get embedding for the search query
    const queryEmbedding = await getEmbedding(query);

    // 2. Fetch all product embeddings from the database
    // Populating productId brings in the full Product document
    const allEmbeddings = await ProductEmbedding.find().populate('productId');

    // 3. Calculate cosine similarity for each product
    const similarities = allEmbeddings.map(doc => {
      // If productId is null (e.g., product was deleted but embedding wasn't), skip it
      if (!doc.productId) return null;

      return {
        product: doc.productId,
        similarity: cosineSimilarity(queryEmbedding, doc.embedding)
      };
    }).filter(item => item !== null);

    // 4. Filter by confidence threshold (0.45) and sort by highest similarity
    const filteredSimilarities = similarities.filter(s => s.similarity >= 0.45);
    filteredSimilarities.sort((a, b) => b.similarity - a.similarity);

    // 5. Return the top K products with similarity scores and generated reasons
    const topResults = filteredSimilarities.slice(0, topK);
    
    // Single Gemini call to generate reasons for all top products
    const productsToExplain = topResults.map(s => s.product);
    const reasonsData = await generateReasonsBatch(query, productsToExplain);

    // Map the generated reasons back to the search results
    const enrichedResults = topResults.map((s) => {
      // Find the generated reason for this product ID
      const reasonObj = reasonsData.find(r => r.productId === s.product._id.toString());
      return {
          product: s.product,
          similarity: s.similarity,
          reason: reasonObj ? reasonObj.reason : "Relevant to your search based on product attributes."
      };
    });

    return enrichedResults;
  } catch (error) {
    console.error("Error in vector search:", error);
    throw error;
  }
}

module.exports = {
  searchProducts,
  cosineSimilarity
};
