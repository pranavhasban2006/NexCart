require("dotenv").config();
const { getEmbedding } = require("./services/embeddingService.js");

async function test() {
  const embedding = await getEmbedding(
    "Nike Air Max. White running shoes. Price ₹2499."
  );

  console.log("Embedding length:", embedding.length);
  console.log(embedding.slice(0, 10));
}

test();
