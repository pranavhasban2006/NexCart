// The constraints the chat reads out of a shopper's message.
//
// These are the cases that broke retrieval in the eval: a budget that the
// embedding ignored, a colour, and a gender. Pure functions, no database.

const test = require('node:test');
const assert = require('node:assert');

const {
    parseQueryFilters,
    hasConstraints,
    matchesFilters,
    describeFilters
} = require('../utils/retrievalFilters');

const leggings = { name: 'Stretch Leggings', price: 25, colors: ['Black', 'Gray', 'Navy'], gender: 'women' };
const joggers = { name: 'Slim Fit Joggers', price: 40, colors: ['Black', 'Gray', 'Navy'], gender: 'men' };
const trousers = { name: 'Classic Pleated Trousers', price: 70, colors: ['Navy', 'Black', 'Gray'], gender: 'women' };
const blouse = { name: 'Boho Floral Blouse', price: 50, colors: ['White', 'Pink'], gender: 'women' };

test('reads a budget written the way shoppers write it', () => {
    const cases = [
        ['gym clothes for a woman under $30', 30],
        ['something below 30', 30],
        ['less than $25 please', 25],
        ['up to 40 dollars', 40],
        ['max $45', 45],
        ['my budget is 35', 35],
        ['budget of 50', 50],
        ['$20 or less', 20],
        ['under $1,200', 1200]
    ];
    for (const [query, expected] of cases) {
        assert.strictEqual(parseQueryFilters(query).maxPrice, expected, query);
    }
});

test('reads a minimum price and a range', () => {
    assert.strictEqual(parseQueryFilters('over $50').minPrice, 50);
    assert.strictEqual(parseQueryFilters('at least 20').minPrice, 20);
    const range = parseQueryFilters('between $20 and $40');
    assert.strictEqual(range.minPrice, 20);
    assert.strictEqual(range.maxPrice, 40);
    const reversed = parseQueryFilters('between $40 and $20');
    assert.strictEqual(reversed.minPrice, 20);
    assert.strictEqual(reversed.maxPrice, 40);
});

test('does not convert a budget in another currency', () => {
    const filters = parseQueryFilters('under 2000 rupees');
    assert.strictEqual(filters.maxPrice, null);
    assert.strictEqual(filters.ignoredCurrency, true);
    assert.strictEqual(parseQueryFilters('under ₹1500').maxPrice, null);
    assert.strictEqual(parseQueryFilters('under 40 euros').maxPrice, null);
});

test('reads colours, including spelling variants', () => {
    assert.deepStrictEqual(parseQueryFilters('a black pair of trousers').colours, ['black']);
    assert.deepStrictEqual(parseQueryFilters('grey sweatpants').colours, ['gray']);
    assert.deepStrictEqual(parseQueryFilters('navy or black please').colours, ['black', 'navy']);
    assert.deepStrictEqual(parseQueryFilters('a plain t-shirt').colours, []);
});

test('does not read a colour out of a longer word', () => {
    assert.deepStrictEqual(parseQueryFilters('something for a blackout').colours, []);
    assert.deepStrictEqual(parseQueryFilters('a redone look').colours, []);
    assert.deepStrictEqual(parseQueryFilters('under a hundred').colours, []);
});

test('reads the gender the shopper names', () => {
    assert.strictEqual(parseQueryFilters('gym clothes for a woman').gender, 'women');
    assert.strictEqual(parseQueryFilters('a wedding, I am a guy').gender, 'men');
    assert.strictEqual(parseQueryFilters("men's trousers").gender, 'men');
    assert.strictEqual(parseQueryFilters('a plain t-shirt').gender, null);
});

test('reads an exclusion out of the sentence', () => {
    assert.deepStrictEqual(parseQueryFilters('a plain t-shirt, not a graphic one').exclude, ['graphic']);
    assert.deepStrictEqual(parseQueryFilters('office wear, no jeans').exclude, ['jeans']);
    assert.deepStrictEqual(parseQueryFilters('warm layers without a jacket').exclude, ['jacket']);
    assert.deepStrictEqual(parseQueryFilters('something non-graphic').exclude, ['graphic']);
    assert.deepStrictEqual(parseQueryFilters('a plain t-shirt').exclude, []);
});

test('a budget is not mistaken for an exclusion', () => {
    const filters = parseQueryFilters('no more than $30');
    assert.strictEqual(filters.maxPrice, 30);
    assert.strictEqual(filters.minPrice, null);
    assert.deepStrictEqual(filters.exclude, []);
});

test('a negated colour is an exclusion, not a preference', () => {
    const filters = parseQueryFilters('a top, not black');
    assert.deepStrictEqual(filters.colours, []);
    assert.deepStrictEqual(filters.exclude, ['black']);
});

test('an exclusion drops the product it names', () => {
    const graphicTee = { name: 'Graphic Print Tee', category: 'Top Wear', price: 30, colors: ['White'], gender: 'women' };
    const plainTee = { name: 'V-Neck Classic T-Shirt', category: 'Top Wear', price: 14.99, colors: ['White'], gender: 'men' };
    const denimJeans = { name: 'Denim Jeans', category: 'Bottom Wear', price: 60, colors: ['Dark Blue'], gender: 'men' };

    const noGraphic = parseQueryFilters('a plain t-shirt, not a graphic one');
    assert.strictEqual(matchesFilters(graphicTee, noGraphic), false);
    assert.strictEqual(matchesFilters(plainTee, noGraphic), true);

    assert.strictEqual(matchesFilters(denimJeans, parseQueryFilters('trousers, no jeans')), false);
    assert.strictEqual(matchesFilters(denimJeans, parseQueryFilters('trousers, no jeans, not black')), false);
});

test('an exclusion also matches a colour and a plural', () => {
    const shorts = { name: 'Paperbag Waist Shorts', category: 'Bottom Wear', price: 35, colors: ['Khaki'], gender: 'women' };
    assert.strictEqual(matchesFilters(shorts, parseQueryFilters('beach wear, not a short')), false);
    const blackTop = { name: 'Lace-Trimmed Cami Top', category: 'Top Wear', price: 35, colors: ['Black', 'White'], gender: 'women' };
    assert.strictEqual(matchesFilters(blackTop, parseQueryFilters('a top, not black')), false);
});

test('says when a message carries no constraint at all', () => {
    assert.strictEqual(hasConstraints(parseQueryFilters('warm layers for Ladakh')), false);
    assert.strictEqual(hasConstraints(parseQueryFilters('under $30')), true);
});

test('filters products on price, colour and gender together', () => {
    const filters = parseQueryFilters('gym clothes for a woman under $30');
    assert.strictEqual(matchesFilters(leggings, filters), true);
    assert.strictEqual(matchesFilters(joggers, filters), false, 'a $40 men’s jogger is neither under $30 nor for a woman');

    const black = parseQueryFilters('a black pair of trousers for women');
    assert.strictEqual(matchesFilters(trousers, black), true);
    assert.strictEqual(matchesFilters(blouse, black), false);
});

test('a product missing a field is not filtered out on it', () => {
    const noGender = { name: 'Mystery Tee', price: 20, colors: ['Black'] };
    assert.strictEqual(matchesFilters(noGender, parseQueryFilters('a black top for women')), true);
});

test('explains what it filtered, for the answer to repeat', () => {
    const text = describeFilters(parseQueryFilters('a black top for a woman under $30'));
    assert.match(text, /at most \$30/);
    assert.match(text, /black/);
    assert.match(text, /women/);
    assert.match(describeFilters(parseQueryFilters('a plain tee, not a graphic one')), /nothing with graphic/);
    assert.strictEqual(describeFilters(parseQueryFilters('warm layers')), '');
});
