const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');
const Product = require('../models/Product');

// The product vectors already in Mongo are 3072-float arrays from
// gemini-embedding-2. The query has to be embedded by the same model, to the
// same width, or the cosine comparison is meaningless: gemini-embedding-001
// also returns 3072 values but in a different space (a product's own name
// scores 0.008 against its stored vector with -001, and 0.72-0.83 with -002).
// gemini-embedding-2 ignores taskType, so no task type is sent.
const EMBEDDING_MODEL = 'gemini-embedding-2';
const EMBEDDING_DIMENSIONS = 3072;
const RETRIEVAL_TOP_K = 5;
const FALLBACK_CATALOG_SIZE = 20;

function cosineSimilarity(a, b) {
    if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length || a.length === 0) {
        return null;
    }
    let dot = 0;
    let normA = 0;
    let normB = 0;
    for (let i = 0; i < a.length; i++) {
        dot += a[i] * b[i];
        normA += a[i] * a[i];
        normB += b[i] * b[i];
    }
    if (normA === 0 || normB === 0) {
        return null;
    }
    return dot / (Math.sqrt(normA) * Math.sqrt(normB));
}

function formatCatalog(products) {
    return products.map(p => `- ${p.name} (${p.category}): $${p.price}`).join('\n');
}

// Rank every published product against the user's message by cosine similarity.
//
// Brute force over the whole catalogue is deliberate at this size: 40 products
// is about 120k float multiply-adds per request, which is well under a
// millisecond in Node, with no index to maintain and nothing extra to pay for.
// It stops being sensible somewhere around 5,000-10,000 products: that is where
// scoring every request costs tens of milliseconds, and where holding all the
// vectors in memory gets awkward (3072 floats is ~12 KB per product, so 10,000
// products is ~120 MB). Past that point the same query should go to a vector
// index (Atlas Vector Search, pgvector) and only the candidates get scored.
async function retrieveTopProducts(ai, queryText) {
    const embeddingResponse = await ai.models.embedContent({
        model: EMBEDDING_MODEL,
        contents: queryText,
        config: {
            outputDimensionality: EMBEDDING_DIMENSIONS
        }
    });

    const queryEmbedding = embeddingResponse.embeddings && embeddingResponse.embeddings[0];
    const queryVector = queryEmbedding ? queryEmbedding.values : null;
    if (!queryVector || queryVector.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(
            `Unexpected query embedding: got ${queryVector ? queryVector.length : 'none'} values, expected ${EMBEDDING_DIMENSIONS}`
        );
    }

    // embedding is select:false on the schema, so it has to be asked for by name.
    const products = await Product.find({ isPublished: true }).select('name price category embedding');

    const scored = [];
    const withoutEmbedding = [];
    for (const product of products) {
        const score = cosineSimilarity(queryVector, product.embedding);
        if (score === null) {
            withoutEmbedding.push(product);
        } else {
            scored.push({ product, score });
        }
    }

    if (scored.length === 0) {
        throw new Error('No published product has a usable embedding');
    }

    scored.sort((a, b) => b.score - a.score);
    const ranked = scored.slice(0, RETRIEVAL_TOP_K).map(entry => entry.product);

    // A product added without an embedding should still be reachable, so it
    // fills the remaining slots instead of silently disappearing.
    for (const product of withoutEmbedding) {
        if (ranked.length >= RETRIEVAL_TOP_K) break;
        ranked.push(product);
    }

    return ranked;
}

router.post('/', async (req, res) => {
    try {
        const { messages, cart } = req.body;

        if (!process.env.GEMINI_API_KEY) {
            return res.status(500).json({ message: "GEMINI_API_KEY not configured on server." });
        }

        const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

        const history = Array.isArray(messages) ? messages : [];
        const lastUserMessage = [...history]
            .reverse()
            .find(msg => msg && msg.role !== 'assistant' && typeof msg.content === 'string' && msg.content.trim());

        // Retrieve the products that actually match the message. If anything in
        // the embedding path fails (bad key, quota, model retired, no vectors),
        // fall back to the old unranked catalogue instead of breaking the chat.
        let latestProducts;
        try {
            if (!lastUserMessage) {
                throw new Error('No user message to embed');
            }
            latestProducts = await retrieveTopProducts(ai, lastUserMessage.content);
        } catch (retrievalError) {
            console.error('Chat retrieval failed, falling back to unranked catalogue:', retrievalError);
            latestProducts = await Product.find({ isPublished: true })
                .limit(FALLBACK_CATALOG_SIZE)
                .select('name price category');
        }

        const catalogContext = formatCatalog(latestProducts);

        // Format Cart context
        let cartContext = 'Cart is currently empty.';
        if (cart && cart.cartItems && cart.cartItems.length > 0) {
            cartContext = cart.cartItems.map(item => `- ${item.name} x${item.qty} ($${item.price})`).join('\n');
            cartContext += `\nTotal Price: $${cart.totalPrice}`;
        }

        const systemPrompt = `You are an AI assistant for the NexCart e-commerce application. 
You help users with their shopping experience, answer product questions, and provide recommendations based on available context.

Here is the context of the user's current session:
### User's Shopping Cart
${cartContext}

### Products most relevant to the user's message
${catalogContext ? catalogContext : 'No products loaded.'}

All prices are in US dollars. If the user gives a budget in another currency, say which currency you are comparing in.
Only recommend products from the list above. If none of them fit what the user asked for, say so instead of suggesting something unrelated.

Respond in a concise, friendly, and helpful tone. Format responses with markdown for readability.`;

        // Format history for Gemini API
        const formattedMessages = history.map(msg => ({
            role: msg.role === 'assistant' ? 'model' : 'user',
            parts: [{ text: msg.content }]
        }));

        const responseStream = await ai.models.generateContentStream({
            model: 'gemini-2.5-flash',
            contents: formattedMessages,
            config: {
                systemInstruction: systemPrompt
            }
        });

        // Use text stream
        res.setHeader('Content-Type', 'text/plain; charset=utf-8');
        res.setHeader('Transfer-Encoding', 'chunked');

        for await (const chunk of responseStream) {
            if (chunk.text) {
                res.write(chunk.text);
            }
        }
        res.end();

    } catch (error) {
        console.error("Chat API Error:", error);
        res.status(500).json({ message: "Failed to communicate with AI." });
    }
});

module.exports = router;
