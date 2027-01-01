const express = require('express');
const router = express.Router();
const { GoogleGenAI } = require('@google/genai');
const Product = require('../models/Product');
const { embedText } = require('../utils/embeddings');

// The query is embedded by utils/embeddings.js, the same model and width the
// product vectors were written with: gemini-embedding-001 also returns 3072
// values but in a different space (a product's own name scores 0.008 against
// its stored vector with -001, and 0.72 with -002), so the model choice lives
// there, in one place, for the query and the catalogue alike.
const RETRIEVAL_TOP_K = 5;
const FALLBACK_CATALOG_SIZE = 20;

// Everything the reply needs from a product, embedding included, so the
// ranking can happen in this process.
const RETRIEVAL_FIELDS = 'name price category images embedding';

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

// The subset of a product the chat draws a card from. Deliberately small: the
// browser gets an id to link with, a name, a price and one image, and nothing
// else from the document (no embedding, no description, no stock fields).
function toCardProduct(product) {
    const images = Array.isArray(product.images) ? product.images : [];
    const firstImage = images.length > 0 ? images[0] : null;
    return {
        _id: String(product._id),
        name: product.name,
        price: product.price,
        image: firstImage && firstImage.url ? firstImage.url : '',
        category: product.category || ''
    };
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
    // Same model, width and call as the one products are embedded with, from
    // utils/embeddings.js, so the query and the catalogue cannot drift apart.
    const queryVector = await embedText(queryText);

    // embedding is select:false on the schema, so it has to be asked for by name.
    const products = await Product.find({ isPublished: true }).select(RETRIEVAL_FIELDS);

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

// The reply is newline-delimited JSON, one event per line, over the same
// streamed response the plain text used to arrive on:
//   {"type":"text","text":"..."}      once per generated chunk
//   {"type":"products","products":[]} once, after the text
//   {"type":"error","message":"..."}  only if generation broke mid-answer
// The browser can parse it as it arrives, so the answer still types out, and a
// client that only knows the old plain-text reply still shows the words.
function sendEvent(res, event) {
    if (res.writableEnded) return;
    res.write(`${JSON.stringify(event)}\n`);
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
                .select('name price category images');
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
Only recommend products from the list above. If none of them fit what the user asked for, say so instead of suggesting unrelated items.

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

        res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
        res.setHeader('Cache-Control', 'no-cache, no-transform');
        // Render and any proxy in front of it must not buffer this, or the
        // answer arrives in one lump instead of typing out.
        res.setHeader('X-Accel-Buffering', 'no');
        if (typeof res.flushHeaders === 'function') {
            res.flushHeaders();
        }

        try {
            for await (const chunk of responseStream) {
                if (chunk.text) {
                    sendEvent(res, { type: 'text', text: chunk.text });
                }
            }
        } catch (streamError) {
            // Headers are already out, so a status code can no longer say this.
            // The browser keeps the text it already has and shows a short note.
            console.error('Chat stream failed mid-answer:', streamError);
            sendEvent(res, { type: 'error', message: 'The answer stopped early.' });
        }

        // The cards ride on the same stream, after the text, so the answer
        // types out first and the products land underneath it.
        sendEvent(res, { type: 'products', products: latestProducts.map(toCardProduct) });
        res.end();

    } catch (error) {
        console.error("Chat API Error:", error);
        if (res.headersSent) {
            // Nothing left but to close the stream we already started.
            sendEvent(res, { type: 'error', message: 'The answer stopped early.' });
            res.end();
            return;
        }
        res.status(500).json({ message: "Failed to communicate with AI." });
    }
});

module.exports = router;
