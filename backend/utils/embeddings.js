const { GoogleGenAI } = require('@google/genai');

// The product vectors already in Mongo are 3072 floats from gemini-embedding-2.
// Google's other embedding model that returns 3072 values, gemini-embedding-001,
// puts them in a different space: a product's own name scores 0.008 against its
// stored vector with -001 and 0.72 with -002. A vector from the wrong model is
// worse than no vector, so every writer and reader of a product vector uses the
// values below, from this one file.
const EMBEDDING_MODEL = 'gemini-embedding-2';
const EMBEDDING_DIMENSIONS = 3072;

// The fields the embedded text is built from, in this order. Changing any of
// them changes what the product means, so an edit to one earns a fresh vector.
const EMBEDDED_FIELDS = ['name', 'category', 'description'];

// "Name. Category. Description."
//
// Measured against the vectors already in the database, a name alone scores
// 0.72 and a description alone 0.83. That is the pattern a combined text
// leaves, not either half on its own, so the same combination is what new
// products are embedded from.
function buildEmbeddingText(product) {
    return EMBEDDED_FIELDS
        .map(field => (typeof product[field] === 'string' ? product[field].trim() : ''))
        .filter(text => text.length > 0)
        .map(text => (text.endsWith('.') ? text : `${text}.`))
        .join(' ');
}

let client = null;

function getClient() {
    if (!process.env.GEMINI_API_KEY) {
        throw new Error('GEMINI_API_KEY is not set, so no embedding can be generated');
    }
    if (!client) {
        client = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    }
    return client;
}

async function embedText(text) {
    const response = await getClient().models.embedContent({
        model: EMBEDDING_MODEL,
        contents: text,
        config: {
            outputDimensionality: EMBEDDING_DIMENSIONS
        }
    });

    const embedding = response.embeddings && response.embeddings[0];
    const values = embedding ? embedding.values : null;
    if (!values || values.length !== EMBEDDING_DIMENSIONS) {
        throw new Error(
            `Unexpected embedding: got ${values ? values.length : 'none'} values, expected ${EMBEDDING_DIMENSIONS}`
        );
    }
    return values;
}

module.exports = {
    EMBEDDING_MODEL,
    EMBEDDING_DIMENSIONS,
    EMBEDDED_FIELDS,
    buildEmbeddingText,
    embedText
};
