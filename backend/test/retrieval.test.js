// Ranking and selection for the chat's product search.
//
// The behaviour that matters: a stated budget or colour puts the products that
// meet it first, and a query with no constraint ranks purely by similarity.
// Pure functions with hand-made vectors, so no model call and no database.

const test = require('node:test');
const assert = require('node:assert');

const { cosineSimilarity, scoreProducts, selectTopProducts, filterNote } = require('../utils/retrieval');

const vector = (...values) => values;

const catalogue = [
    { name: 'Stretch Leggings', price: 25, colors: ['Black', 'Gray', 'Navy'], gender: 'women', embedding: vector(1, 0, 0) },
    { name: 'Slim Fit Joggers', price: 40, colors: ['Black', 'Gray', 'Navy'], gender: 'men', embedding: vector(0.95, 0.05, 0) },
    { name: 'High-Rise Joggers', price: 40, colors: ['Black', 'Gray', 'Pink'], gender: 'women', embedding: vector(0.9, 0.1, 0) },
    { name: 'Classic Pleated Trousers', price: 70, colors: ['Navy', 'Black', 'Gray'], gender: 'women', embedding: vector(0.8, 0.2, 0) },
    { name: 'Boho Floral Blouse', price: 50, colors: ['White', 'Pink'], gender: 'women', embedding: vector(0.1, 0.9, 0) },
    { name: 'Mystery Tee', price: 20, colors: ['White'], gender: 'women' } // no embedding
];

test('cosine similarity is 1 for the same direction and null when unusable', () => {
    assert.strictEqual(cosineSimilarity([1, 0], [1, 0]), 1);
    assert.strictEqual(cosineSimilarity([1, 0], [0, 1]), 0);
    assert.strictEqual(cosineSimilarity([1, 0], [1, 0, 0]), null);
    assert.strictEqual(cosineSimilarity(null, [1, 0]), null);
    assert.strictEqual(cosineSimilarity([0, 0], [1, 0]), null);
});

test('scores best first and keeps products with no vector aside', () => {
    const { scored, withoutEmbedding } = scoreProducts(vector(1, 0, 0), catalogue);
    assert.deepStrictEqual(scored.map(entry => entry.product.name), [
        'Stretch Leggings',
        'Slim Fit Joggers',
        'High-Rise Joggers',
        'Classic Pleated Trousers',
        'Boho Floral Blouse'
    ]);
    assert.deepStrictEqual(withoutEmbedding.map(product => product.name), ['Mystery Tee']);
});

test('a budget puts in-budget products first, even when they rank lower by meaning', () => {
    const selection = selectTopProducts({
        products: catalogue,
        queryVector: vector(1, 0, 0),
        queryText: 'gym clothes for a woman under $30',
        topK: 3
    });
    assert.strictEqual(selection.products[0].name, 'Stretch Leggings');
    assert.strictEqual(selection.constrained, true);
    assert.strictEqual(selection.filters.maxPrice, 30);
    // The list is still filled to topK, with the closest alternatives after it.
    assert.strictEqual(selection.products.length, 3);
    assert.match(filterNote(selection), /1 of the products below meet that/);
});

test('a colour constrains the results', () => {
    const selection = selectTopProducts({
        products: catalogue,
        queryVector: vector(0.1, 0.9, 0),
        queryText: 'a black top',
        topK: 2
    });
    // Both slots are black, ordered by how well they match the question; the
    // white blouse that scores highest by meaning is not offered first.
    assert.deepStrictEqual(selection.products.slice(0, 2).map(product => product.name), [
        'Classic Pleated Trousers',
        'High-Rise Joggers'
    ]);
    for (const product of selection.products.slice(0, 2)) {
        assert.ok(product.colors.map(colour => colour.toLowerCase()).includes('black'), product.name);
    }
});

test('a stated exclusion drops the product it names, even when it ranks first', () => {
    const withTees = [
        { name: 'Graphic Print Tee', price: 30, colors: ['White'], gender: 'women', embedding: vector(1, 0, 0) },
        { name: 'Oversized Graphic T-Shirt', price: 19.99, colors: ['Black'], gender: 'men', embedding: vector(0.99, 0.01, 0) },
        { name: 'V-Neck Classic T-Shirt', price: 14.99, colors: ['White'], gender: 'men', embedding: vector(0.8, 0.2, 0) },
        { name: 'Casual T-Shirt', price: 25, colors: ['Black'], gender: 'women', embedding: vector(0.7, 0.3, 0) }
    ];
    const selection = selectTopProducts({
        products: withTees,
        queryVector: vector(1, 0, 0),
        queryText: 'a plain t-shirt, not a graphic one',
        topK: 3
    });
    assert.strictEqual(selection.constrained, true);
    assert.deepStrictEqual(selection.filters.exclude, ['graphic']);
    assert.deepStrictEqual(selection.products.slice(0, 2).map(product => product.name), [
        'V-Neck Classic T-Shirt',
        'Casual T-Shirt'
    ]);
    assert.match(filterNote(selection), /nothing with graphic/);
});

test('a message with no constraint ranks purely by similarity', () => {
    const selection = selectTopProducts({
        products: catalogue,
        queryVector: vector(1, 0, 0),
        queryText: 'something for the gym',
        topK: 2
    });
    assert.strictEqual(selection.constrained, false);
    assert.strictEqual(filterNote(selection), '');
    assert.deepStrictEqual(selection.products.map(product => product.name), ['Stretch Leggings', 'Slim Fit Joggers']);
});

test('nothing matching the constraint is said out loud instead of hidden', () => {
    const selection = selectTopProducts({
        products: catalogue,
        queryVector: vector(1, 0, 0),
        queryText: 'a silk gown under $5',
        topK: 3
    });
    assert.strictEqual(selection.matchingCount, 0);
    assert.match(filterNote(selection), /No product in the catalogue meets that/);
    assert.strictEqual(selection.products.length, 3);
});

test('a product without a vector still fills the last slot', () => {
    const selection = selectTopProducts({
        products: catalogue,
        queryVector: vector(1, 0, 0),
        queryText: 'something for the gym',
        topK: 6
    });
    assert.strictEqual(selection.products.length, 6);
    assert.strictEqual(selection.products[5].name, 'Mystery Tee');
});
