const { searchProducts } = require("../services/vectorSearch");

const semanticSearch = async (req, res) => {
    try {
        const { query } = req.body;
        
        if (!query) {
            return res.status(400).json({ message: "Query is required" });
        }

        const products = await searchProducts(query);
        res.json(products);
    } catch (error) {
        console.error("Error in semantic search:", error);
        res.status(500).json({ message: "Server error during search" });
    }
};

module.exports = {
    semanticSearch
};
