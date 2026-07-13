require("dotenv").config();
const mongoose = require("mongoose");
const connectDB = require("../config/db");
const Product = require("../models/product");
const ProductEmbedding = require("../models/ProductEmbedding");
const { getEmbedding } = require("../services/embeddingService");

function createProductText(product) {
    return `
Product Name: ${product.name}
Category: ${product.category}
Brand: ${product.brand}
Description: ${product.description}
Material: ${product.material}
Gender: ${product.gender}
Collection: ${product.collectionName}
Available Sizes: ${product.sizes ? product.sizes.join(", ") : ""}
Available Colors: ${product.colors ? product.colors.join(", ") : ""}
Price: ₹${product.price}
`;
}

async function run() {
    await connectDB();
    
    console.log("Fetching products...");
    const products = await Product.find();
    console.log(`Found ${products.length} products. Generating embeddings...`);

    let count = 0;
    for (const product of products) {
        try {
            const text = createProductText(product);
            const embedding = await getEmbedding(text);
            
            await ProductEmbedding.findOneAndUpdate(
                { productId: product._id },
                { embedding },
                { upsert: true, new: true }
            );

            count++;
            console.log(`Processed ${count}/${products.length}: ${product.name}`);
        } catch (err) {
            console.error(`Error processing product ${product.name}:`, err);
        }
    }

    console.log("Done generating all embeddings!");
    process.exit(0);
}

run();
