// The constraints in a shopper's message that the embedding cannot see.
//
// Retrieval ranks by meaning, so "gym clothes for a woman under $30" scores a
// $40 pair of joggers highly: the words match, the price does not. A price, a
// colour and a gender are hard facts rather than meaning, so they are read out
// of the message with the rules below and applied as a filter over the ranked
// candidates in utils/retrieval.js.
//
// Everything here is a pure function of the message text and a product, so it
// is unit-tested in test/retrievalFilters.test.js without a database or a model
// call.

// Colours the catalogue actually uses, plus the spelling variants a shopper
// might type. Matching is on whole words, so "black" does not fire on
// "blackout" and "red" does not fire on "hundred".
const COLOUR_WORDS = [
    'black', 'white', 'navy', 'blue', 'red', 'green', 'yellow', 'pink', 'purple',
    'grey', 'gray', 'brown', 'beige', 'cream', 'olive', 'maroon', 'burgundy',
    'khaki', 'orange', 'teal', 'mint', 'lavender', 'gold', 'silver', 'charcoal'
];

const GENDER_WORDS = {
    women: ['woman', 'women', 'womens', 'female', 'girl', 'girls', 'ladies', 'lady'],
    men: ['man', 'men', 'mens', 'male', 'guy', 'guys', 'boy', 'boys']
};

// "under $30", "below 30", "less than 30", "up to $30", "max 30",
// "budget of 30", "$30 or less".
const MONEY = '(\\d+(?:,\\d{3})*(?:\\.\\d+)?)';
const MAX_PRICE_PATTERNS = [
    new RegExp(`(?:under|below|less than|cheaper than|up to|no more than|at most|within|max(?:imum)?|budget(?:\\s*(?:is|of|around|about))?)\\s*(?:usd|dollars?|\\$)?\\s*${MONEY}`, 'i'),
    new RegExp(`\\$\\s*${MONEY}\\s*(?:or less|and under|max(?:imum)?)`, 'i')
];

// "over $50", "above 50", "more than $50", "at least 50", "minimum 50".
const MIN_PRICE_PATTERNS = [
    new RegExp(`(?:over|above|more than|at least|minimum|min|starting at)\\s*(?:usd|dollars?|\\$)?\\s*${MONEY}`, 'i')
];

// "between $20 and $40".
const RANGE_PATTERN = new RegExp(`between\\s*(?:usd|dollars?|\\$)?\\s*${MONEY}\\s*(?:and|to|-|–)\\s*(?:usd|dollars?|\\$)?\\s*${MONEY}`, 'i');

// The store's prices are in US dollars. A budget in rupees, euros or anything
// else is left alone rather than converted at a rate nobody checked: a wrong
// conversion would filter out the right products silently.
const NON_USD_CURRENCY = /(₹|\brs\.?\b|\binr\b|rupee|€|\beur\b|\beuros?\b|£|\bgbp\b|\bpounds?\b|\byen\b|¥)/i;

function toNumber(raw) {
    const value = Number(String(raw).replace(/,/g, ''));
    return Number.isFinite(value) ? value : null;
}

function firstMatch(patterns, text) {
    for (const pattern of patterns) {
        const match = pattern.exec(text);
        if (match) return toNumber(match[1]);
    }
    return null;
}

function normaliseWords(text) {
    return ` ${String(text || '').toLowerCase().replace(/[^a-z0-9\s]/g, ' ').replace(/\s+/g, ' ').trim()} `;
}

function parsePrice(text) {
    if (NON_USD_CURRENCY.test(text)) {
        return { maxPrice: null, minPrice: null, ignoredCurrency: true };
    }
    const range = RANGE_PATTERN.exec(text);
    if (range) {
        const low = toNumber(range[1]);
        const high = toNumber(range[2]);
        if (low !== null && high !== null) {
            return { maxPrice: Math.max(low, high), minPrice: Math.min(low, high) };
        }
    }
    return {
        maxPrice: firstMatch(MAX_PRICE_PATTERNS, text),
        minPrice: firstMatch(MIN_PRICE_PATTERNS, text)
    };
}

function parseColours(text) {
    const words = normaliseWords(text);
    const found = COLOUR_WORDS.filter(colour => words.includes(` ${colour} `));
    // "grey" and "gray" are the same colour; keep one of them.
    return [...new Set(found.map(colour => (colour === 'grey' ? 'gray' : colour)))];
}

function parseGender(text) {
    const words = normaliseWords(text);
    for (const [gender, list] of Object.entries(GENDER_WORDS)) {
        if (list.some(word => words.includes(` ${word} `))) return gender;
    }
    return null;
}

// Read every constraint the message states. Missing constraints come back as
// null or an empty list, so hasConstraints() is the one place that decides
// whether any filtering is needed at all.
function parseQueryFilters(text) {
    const message = String(text || '');
    const price = parsePrice(message);
    return {
        maxPrice: price.maxPrice,
        minPrice: price.minPrice,
        colours: parseColours(message),
        gender: parseGender(message),
        ignoredCurrency: price.ignoredCurrency === true
    };
}

function hasConstraints(filters) {
    if (!filters) return false;
    return filters.maxPrice !== null || filters.minPrice !== null || filters.colours.length > 0 || filters.gender !== null;
}

function normaliseProductColour(colour) {
    return normaliseWords(String(colour || '').replace(/grey/g, 'gray')).trim();
}

// A product passes when it meets every constraint the shopper stated. Products
// missing a field are not filtered out on that field: a product without a
// gender is not proof that it is for the wrong one.
function matchesFilters(product, filters) {
    if (!product || !hasConstraints(filters)) return true;

    const price = Number(product.price);
    if (filters.maxPrice !== null && Number.isFinite(price) && price > filters.maxPrice) return false;
    if (filters.minPrice !== null && Number.isFinite(price) && price < filters.minPrice) return false;

    if (filters.colours.length > 0) {
        const productColours = (Array.isArray(product.colors) ? product.colors : []).map(normaliseProductColour);
        const wanted = filters.colours.map(colour => colour.replace(/grey/g, 'gray'));
        const matchesColour = wanted.some(colour =>
            productColours.some(productColour => productColour.split(' ').includes(colour) || productColour === colour)
        );
        if (!matchesColour) return false;
    }

    if (filters.gender && product.gender && product.gender !== filters.gender) return false;

    return true;
}

// A short phrase for the system prompt, so the model can say what it applied.
function describeFilters(filters) {
    if (!hasConstraints(filters)) return '';
    const parts = [];
    if (filters.maxPrice !== null && filters.minPrice !== null) {
        parts.push(`a price between $${filters.minPrice} and $${filters.maxPrice}`);
    } else if (filters.maxPrice !== null) {
        parts.push(`a price of at most $${filters.maxPrice}`);
    } else if (filters.minPrice !== null) {
        parts.push(`a price of at least $${filters.minPrice}`);
    }
    if (filters.colours.length > 0) parts.push(`the colour ${filters.colours.join(' or ')}`);
    if (filters.gender) parts.push(`the ${filters.gender}'s section`);
    return parts.join(', ');
}

module.exports = {
    COLOUR_WORDS,
    parseQueryFilters,
    hasConstraints,
    matchesFilters,
    describeFilters
};
