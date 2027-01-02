// What the seeder would change. This is the guard on the two things that went
// wrong before: a seed wiping real accounts, and a seed putting the placeholder
// images back over the real photos.

const test = require('node:test');
const assert = require('node:assert');

const { planSeed, buildSeedDoc } = require('../utils/seedPlan');

const fileProducts = [
    {
        name: 'V-Neck Classic T-Shirt',
        description: 'A classic V-neck t-shirt for everyday wear.',
        price: 14.99,
        discountPrice: 11.99,
        countInStock: 60,
        sku: 'VNECK-CLS-010',
        category: 'Top Wear',
        brand: 'Everyday Comfort',
        sizes: ['S', 'M'],
        colors: ['White', 'Black'],
        collections: 'Basics',
        material: 'Cotton',
        gender: 'Men',
        images: [{ url: 'https://images.pexels.com/photos/1.jpeg', altText: 'tee' }],
        rating: 4.7,
        numReviews: 28
    }
];

test('a fresh database gets every product created', () => {
    const plan = planSeed([], fileProducts);
    assert.strictEqual(plan.create.length, 1);
    assert.strictEqual(plan.update.length, 0);
    assert.strictEqual(plan.create[0].sku, 'VNECK-CLS-010');
    assert.strictEqual(plan.create[0].gender, 'men');
    assert.strictEqual(plan.create[0].collectionName, 'Basics');
    assert.strictEqual(plan.create[0].discount, 11.99);
});

test('a database that already matches the file is left completely alone', () => {
    const existing = [{ ...buildSeedDoc(fileProducts[0]), images: [{ url: 'https://real/photo.jpg' }], user: 'abc' }];
    const plan = planSeed(existing, fileProducts);
    assert.strictEqual(plan.create.length, 0);
    assert.strictEqual(plan.update.length, 0);
    assert.deepStrictEqual(plan.unchanged, ['VNECK-CLS-010']);
});

test('a changed field is updated and the photo is not', () => {
    const existing = [{ ...buildSeedDoc(fileProducts[0]), price: 99, images: [{ url: 'https://real/photo.jpg' }] }];
    const plan = planSeed(existing, fileProducts);
    assert.strictEqual(plan.update.length, 1);
    assert.deepStrictEqual(plan.update[0].changes, { price: 14.99 });
    assert.strictEqual('images' in plan.update[0].changes, false);
});

test('a photo that only exists in the database is never reverted to the file', () => {
    // The database has a real photo, the file has the placeholder. Even when
    // other fields change, images must not appear in the change set.
    const existing = [{
        ...buildSeedDoc(fileProducts[0]),
        price: 99,
        images: [{ url: 'https://real/photo.jpg' }]
    }];
    const plan = planSeed(existing, fileProducts);
    for (const item of plan.update) {
        assert.strictEqual('images' in item.changes, false);
    }
});

test('an empty file plans nothing, and never plans a delete', () => {
    const plan = planSeed([{ sku: 'OLD-001', name: 'Old', images: [] }], []);
    assert.strictEqual(plan.create.length, 0);
    assert.strictEqual(plan.update.length, 0);
    assert.strictEqual('remove' in plan, false);
});
