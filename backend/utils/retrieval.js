// Ranking and constraint filtering for the chat's product search.
//
// Kept separate from routes/chatRoutes.js so the part that decides which
// products a shopper sees is a pure function of (products, query vector, query
// text) and can be tested without Express, Gemini or Mongo. The route owns the
// HTTP and the model call; this file owns the ranking.

const { parseQueryFilters, hasConstraints, matchesFilters, describeFilters } = require('./retrievalFilters');

// Cosine similarity, or null when either vector is missing or the widths differ.
// A null score means "cannot rank this product", which the caller treats as
// "keep it as a fallback" rather than as a score of zero.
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

// Every product against the query vector, best first. Products whose vector is
// missing or the wrong width come back separately so they can still be offered
// instead of disappearing from the shop.
function scoreProducts(queryVector, products) {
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
    scored.sort((a, b) => b.score - a.score);
    return { scored, withoutEmbedding };
}

// The products the chat shows for one message.
//
// Retrieval first, constraints second: the ranking is by meaning, then the
// stated price, colour and gender are applied as a filter over that ranking.
// Products that meet every constraint always come before products that do not,
// so a shopper who says "under $30" does not get a $40 pair of joggers as the
// top card. The list is still filled to topK with the closest alternatives,
// because a card list of two looks broken and because the answer text is told
// which ones actually fit.
function selectTopProducts({ products, queryVector, queryText, topK }) {
    const { scored, withoutEmbedding } = scoreProducts(queryVector, products);
    const filters = parseQueryFilters(queryText);
    const ranked = scored.map(entry => entry.product);

    let ordered = ranked;
    let matchingCount = ranked.length;
    if (hasConstraints(filters)) {
        const matching = ranked.filter(product => matchesFilters(product, filters));
        const rest = ranked.filter(product => !matchesFilters(product, filters));
        ordered = [...matching, ...rest];
        matchingCount = matching.length;
    }

    const selected = ordered.slice(0, topK);
    for (const product of withoutEmbedding) {
        if (selected.length >= topK) break;
        selected.push(product);
    }

    return {
        products: selected,
        filters,
        matchingCount,
        filterDescription: describeFilters(filters),
        constrained: hasConstraints(filters)
    };
}

// One line for the system prompt describing what was filtered, so the answer
// can say which products fit the budget and which are merely close.
function filterNote({ constrained, filterDescription, matchingCount, products }) {
    if (!constrained) return '';
    if (matchingCount === 0) {
        return `The shopper asked for ${filterDescription}. No product in the catalogue meets that, so everything below is a close alternative: say so instead of pretending one of them fits.`;
    }
    if (matchingCount < products.length) {
        return `The shopper asked for ${filterDescription}. ${matchingCount} of the products below meet that; the rest are close alternatives that do not. Recommend only the ones that fit, and say plainly which ones are outside it.`;
    }
    return `The shopper asked for ${filterDescription}. Every product below meets it.`;
}

module.exports = {
    cosineSimilarity,
    scoreProducts,
    selectTopProducts,
    filterNote
};
