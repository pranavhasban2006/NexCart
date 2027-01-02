// What a seed would change, worked out without touching a database.
//
// The seeder used to delete every product, user and cart and insert the file
// again. That is fine on a laptop and destructive on the live store: it wiped
// real accounts and orders, and it put the placeholder images from
// data/products.js back over the real photos. This file holds the decision
// instead: given the documents that already exist and the file, say what to
// create, what to update and what to leave alone. seeder.js only executes it.
//
// Two rules it enforces:
//   - a product that already exists keeps its photos (a seed is not an image
//     editor; a live photo must never be reverted by seeding)
//   - nothing is ever deleted here; deleting is a separate, explicit --reset

// The fields a seed owns on a product, mapped from the shape of the data file.
function buildSeedDoc(entry) {
    return {
        name: entry.name,
        description: entry.description,
        price: entry.price,
        discount: entry.discountPrice || 0,
        countInStock: entry.countInStock || 0,
        sku: entry.sku,
        category: entry.category,
        brand: entry.brand,
        sizes: entry.sizes || [],
        colors: entry.colors || [],
        collectionName: entry.collections || 'Summer Collection',
        material: entry.material || '',
        gender: entry.gender ? String(entry.gender).toLowerCase() : 'men',
        images: entry.images || [],
        rating: entry.rating || 0,
        numReviews: entry.numReviews || 0,
        metaTitle: entry.name,
        metaDescription: entry.description ? entry.description.substring(0, 100) : 'A great product',
        metaKeywords: 'clothing, fashion, nexcart',
        isPublished: true,
        dimensions: { length: 10, width: 5, height: 2 },
        weight: 0.5
    };
}

// Fields a seed must not rewrite on a product that already exists.
const KEEP_ON_EXISTING = ['images', 'user', 'embedding'];

function sameValue(a, b) {
    return JSON.stringify(a === undefined ? null : a) === JSON.stringify(b === undefined ? null : b);
}

// existingDocs: the product documents already in the database (plain objects or
// Mongoose documents). fileProducts: the array from data/products.js.
function planSeed(existingDocs, fileProducts) {
    const bySku = new Map();
    for (const doc of existingDocs) {
        if (doc && doc.sku) bySku.set(doc.sku, doc);
    }

    const create = [];
    const update = [];
    const unchanged = [];

    for (const entry of fileProducts) {
        const wanted = buildSeedDoc(entry);
        const existing = bySku.get(wanted.sku);

        if (!existing) {
            create.push(wanted);
            continue;
        }

        const changes = {};
        for (const [field, value] of Object.entries(wanted)) {
            if (KEEP_ON_EXISTING.includes(field)) continue;
            if (!sameValue(existing[field], value)) changes[field] = value;
        }

        if (Object.keys(changes).length === 0) unchanged.push(wanted.sku);
        else update.push({ sku: wanted.sku, changes });
    }

    return { create, update, unchanged };
}

function describePlan(plan) {
    const lines = [
        `products to create: ${plan.create.length}`,
        `products to update: ${plan.update.length}`,
        `products unchanged: ${plan.unchanged.length}`
    ];
    for (const item of plan.update) {
        lines.push(`  update ${item.sku}: ${Object.keys(item.changes).join(', ')}`);
    }
    return lines.join('\n');
}

module.exports = { buildSeedDoc, planSeed, describePlan, KEEP_ON_EXISTING };
