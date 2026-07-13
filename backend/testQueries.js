require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("./config/db");
const { searchProducts } = require("./services/vectorSearch");
require("./models/product"); // require product so mongoose knows about it for population

async function runTests() {
    await connectDB();
    
    const queries = [
        "comfortable clothes for gym",
        "formal shirt for office",
        "winter jacket",
        "casual outfit for college",
        "black cotton t-shirt"
    ];
    
    for (const q of queries) {
        console.log(`\n=================================================`);
        console.log(`Query: "${q}"`);
        console.log(`=================================================`);
        try {
            const results = await searchProducts(q, 3); // top 3 for brevity
            if (results.length === 0) {
                console.log("No results found.");
            } else {
                results.forEach((r, i) => {
                    const score = (r.similarity * 100).toFixed(2);
                    console.log(`${i+1}. [${score}%] ${r.product.name} (Category: ${r.product.category})`);
                    console.log(`   Reason: ${r.reason}`);
                });
            }
        } catch (e) {
            console.error(`Error querying: ${q}`, e);
        }
    }
    
    process.exit(0);
}

runTests();
