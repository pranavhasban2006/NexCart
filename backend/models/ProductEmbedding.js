const mongoose = require("mongoose");

const productEmbeddingSchema = new mongoose.Schema({
    productId: {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Product",
        required: true,
        unique: true
    },
    embedding: {
        type: [Number],
        required: true
    }
}, {
    timestamps: true
});

const ProductEmbedding = mongoose.model("ProductEmbedding", productEmbeddingSchema);
module.exports = ProductEmbedding;
