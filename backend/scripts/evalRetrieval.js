#!/usr/bin/env node
/**
 * Retrieval eval for the NexCart chat search.
 *
 * The chat does semantic retrieval before it answers: the user's message is
 * embedded with gemini-embedding-2 and every published product is scored by
 * cosine similarity, best first. The answer text is generated from the top 5,
 * and those same 5 arrive as product cards. This script asks the live chat one
 * question at a time and reads the cards, so it measures the retrieval the
 * customer actually gets, end to end, not a copy of it.
 *
 * A query passes when any product it lists as acceptable is in the top K.
 * K is 3 by default, matching the number quoted in the README.
 *
 *   node scripts/evalRetrieval.js
 *   node scripts/evalRetrieval.js --api https://nexcart-backend-xkfr.onrender.com
 *   node scripts/evalRetrieval.js --api http://localhost:9000 --topk 1 --json
 *
 * No keys needed: it talks to a running server, which holds the Gemini key and
 * the database. Costs one embedding and one chat reply per query. Needs Node 18
 * or newer, for the built-in fetch.
 */

const path = require('path');
const fs = require('fs');

const RETRIEVAL_TOP_K = 5; // chatRoutes.js: how many products the chat retrieves and cards

function parseArgs(argv) {
    const args = { api: 'http://localhost:9000', topk: 3, delay: 600, json: false, file: null };
    for (let i = 0; i < argv.length; i++) {
        const arg = argv[i];
        if (arg === '--json') args.json = true;
        else if (arg === '--api') args.api = argv[++i];
        else if (arg.startsWith('--api=')) args.api = arg.slice(6);
        else if (arg === '--topk') args.topk = Number(argv[++i]);
        else if (arg.startsWith('--topk=')) args.topk = Number(arg.slice(7));
        else if (arg === '--delay') args.delay = Number(argv[++i]);
        else if (arg.startsWith('--delay=')) args.delay = Number(arg.slice(8));
        else if (arg === '--file') args.file = argv[++i];
        else if (arg.startsWith('--file=')) args.file = arg.slice(7);
        else if (arg === '--help' || arg === '-h') {
            console.log('Usage: node scripts/evalRetrieval.js [--api URL] [--topk N] [--delay MS] [--file PATH] [--json]');
            process.exit(0);
        } else {
            console.error(`Unknown argument: ${arg}`);
            process.exit(2);
        }
    }
    if (!Number.isInteger(args.topk) || args.topk < 1 || args.topk > RETRIEVAL_TOP_K) {
        console.error(`--topk must be a whole number from 1 to ${RETRIEVAL_TOP_K}`);
        process.exit(2);
    }
    return args;
}

const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));

// The chat replies as newline-delimited JSON. The products event is the
// retrieval result, in rank order, and it always comes after the text.
function readProductsEvent(ndjson) {
    const lines = ndjson.split('\n');
    for (let i = lines.length - 1; i >= 0; i--) {
        const line = lines[i].trim();
        if (!line.startsWith('{')) continue;
        let event;
        try {
            event = JSON.parse(line);
        } catch (error) {
            continue;
        }
        if (event.type === 'products' && Array.isArray(event.products)) return event.products;
    }
    return null;
}

async function askChat(api, query) {
    const response = await fetch(`${api}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [{ role: 'user', content: query }] })
    });
    const body = await response.text();
    if (!response.ok) {
        throw new Error(`chat returned ${response.status}: ${body.slice(0, 200)}`);
    }
    const products = readProductsEvent(body);
    if (!products) throw new Error('no products event in the chat reply');
    // The chat falls back to an unranked catalogue if the embedding step fails,
    // and that fallback returns a different number of products. Scoring it would
    // quietly measure the fallback instead of retrieval.
    if (products.length !== RETRIEVAL_TOP_K) {
        throw new Error(
            `got ${products.length} products, expected ${RETRIEVAL_TOP_K} - retrieval likely fell back to the unranked catalogue`
        );
    }
    return products;
}

async function askChatWithRetry(api, query) {
    try {
        return await askChat(api, query);
    } catch (error) {
        await sleep(2500);
        return await askChat(api, query);
    }
}

async function fetchCatalogue(api) {
    const response = await fetch(`${api}/api/products`);
    if (!response.ok) throw new Error(`GET /api/products returned ${response.status}`);
    return response.json();
}

async function main() {
    const args = parseArgs(process.argv.slice(2));
    const file = args.file || path.join(__dirname, '..', 'eval', 'retrieval-queries.json');
    const spec = JSON.parse(fs.readFileSync(file, 'utf8'));
    const queries = spec.queries || [];
    if (queries.length === 0) {
        console.error(`No queries in ${file}`);
        process.exit(2);
    }

    const api = args.api.replace(/\/$/, '');

    // Check the expected answers against the live catalogue first. A renamed or
    // deleted product would otherwise score as a retrieval miss and quietly drag
    // the number down.
    const catalogue = await fetchCatalogue(api);
    const liveNames = new Set(catalogue.map(product => product.name));
    const missing = [];
    for (const entry of queries) {
        for (const name of entry.expected) {
            if (!liveNames.has(name)) missing.push(`${entry.id}: "${name}"`);
        }
    }
    if (missing.length > 0) {
        console.error('These expected products are not in the live catalogue, so their queries cannot pass:');
        for (const line of missing) console.error(`  ${line}`);
        console.error('Fix the names in the queries file before trusting the score.');
        process.exit(2);
    }

    const results = [];
    for (const entry of queries) {
        let products = null;
        let error = null;
        try {
            products = await askChatWithRetry(api, entry.query);
        } catch (requestError) {
            error = requestError.message;
        }

        const names = products ? products.map(product => product.name) : [];
        const rank = names.findIndex(name => entry.expected.includes(name));
        const hit = rank !== -1 && rank < args.topk;
        results.push({
            id: entry.id,
            kind: entry.kind,
            query: entry.query,
            expected: entry.expected,
            returned: names,
            rank: rank === -1 ? null : rank + 1,
            hit,
            error
        });

        if (!args.json) {
            const mark = error ? 'ERR' : hit ? 'hit' : 'MISS';
            const where = rank === -1 ? '-' : `#${rank + 1}`;
            console.log(`${mark.padEnd(4)} ${where.padEnd(3)} ${entry.id.padEnd(24)} ${entry.query}`);
            if (error) {
                console.log(`     error: ${error}`);
            } else if (!hit) {
                console.log(`     wanted: ${entry.expected.join(' | ')}`);
                console.log(`     got:    ${names.join(' | ')}`);
            }
        }

        await sleep(args.delay);
    }

    const answered = results.filter(result => !result.error);
    const errors = results.filter(result => result.error);
    const hits = answered.filter(result => result.hit);
    const top1 = answered.filter(result => result.rank === 1);
    const pct = (n, d) => (d === 0 ? '0.0' : ((n / d) * 100).toFixed(1));

    const byKind = {};
    for (const result of answered) {
        const bucket = byKind[result.kind] || (byKind[result.kind] = { total: 0, hits: 0 });
        bucket.total++;
        if (result.hit) bucket.hits++;
    }

    const summary = {
        api,
        topK: args.topk,
        queries: queries.length,
        answered: answered.length,
        errors: errors.length,
        hits: hits.length,
        accuracy: Number(pct(hits.length, answered.length)),
        top1Accuracy: Number(pct(top1.length, answered.length)),
        byKind: Object.fromEntries(
            Object.entries(byKind).map(([kind, bucket]) => [
                kind,
                { queries: bucket.total, hits: bucket.hits, accuracy: Number(pct(bucket.hits, bucket.total)) }
            ])
        ),
        failures: answered.filter(result => !result.hit).map(result => ({
            id: result.id,
            query: result.query,
            expected: result.expected,
            returned: result.returned
        }))
    };

    if (args.json) {
        console.log(JSON.stringify({ summary, results }, null, 2));
    } else {
        console.log('');
        console.log(`top-${args.topk} accuracy: ${hits.length}/${answered.length} = ${pct(hits.length, answered.length)}%`);
        console.log(`top-1 accuracy:    ${top1.length}/${answered.length} = ${pct(top1.length, answered.length)}%`);
        if (errors.length > 0) {
            console.log(`queries that could not be asked: ${errors.length} (not counted in the accuracy)`);
        }
        console.log('');
        console.log('by query type:');
        for (const [kind, bucket] of Object.entries(summary.byKind)) {
            console.log(`  ${kind.padEnd(10)} ${bucket.hits}/${bucket.queries}`);
        }
    }

    if (errors.length > 0) process.exit(1);
}

main().catch(error => {
    console.error(error.message);
    process.exit(1);
});
