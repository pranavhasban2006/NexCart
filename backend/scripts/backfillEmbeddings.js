// Fills in product vectors that are missing or the wrong width.
//
// Products saved through the app get their vector from the pre-save hook in
// models/Product.js. Anything written straight to Mongo skips that hook: a bulk
// import, the seeder, or a save that happened while Gemini was down. Run this to
// repair them:
//
//     npm run backfill-embeddings
//
// Needs MONGODB_URI and GEMINI_API_KEY, which the server already has.
const path = require('path');
const mongoose = require('mongoose');
require('dotenv').config({ path: path.join(__dirname, '..', '.env') });

const connectDB = require('../config/db');
const Product = require('../models/Product');
const { buildEmbeddingText, embedText, EMBEDDING_DIMENSIONS } = require('../utils/embeddings');

const hasUsableVector = (product) =>
    Array.isArray(product.embedding) &&
    product.embedding.length === EMBEDDING_DIMENSIONS &&
    product.embedding.some(value => typeof value === 'number' && value !== 0);

async function backfillEmbeddings() {
    await connectDB();

    // embedding is select:false, so it has to be asked for by name.
    const products = await Product.find({}).select('+embedding');
    const missing = products.filter(product => !hasUsableVector(product));

    console.log(`${products.length} products found, ${missing.length} without a usable ${EMBEDDING_DIMENSIONS}-value vector.`);

    let fixed = 0;
    const failures = [];

    for (const product of missing) {
        try {
            const vector = await embedText(buildEmbeddingText(product));
            // updateOne on purpose: it writes the vector without running the
            // save hook, which would embed the same text a second time.
            await Product.updateOne({ _id: product._id }, { $set: { embedding: vector } });
            fixed += 1;
            console.log(`  fixed  ${product.sku}  ${product.name}  (${vector.length} values)`);
        } catch (error) {
            failures.push({ sku: product.sku, name: product.name, error });
            console.error(`  failed ${product.sku}  ${product.name}:`, error.message || error);
        }
    }

    console.log(`\nDone. ${fixed} fixed, ${failures.length} failed, ${missing.length - fixed - failures.length} skipped.`);
    if (failures.length > 0) {
        console.log('Run it again to retry the failures.');
    }

    await mongoose.disconnect();
    process.exit(failures.length > 0 ? 1 : 0);
}

backfillEmbeddings().catch(async error => {
    console.error('Backfill failed:', error);
    await mongoose.disconnect();
    process.exit(1);
});
