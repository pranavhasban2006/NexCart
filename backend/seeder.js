const path = require("path");
const mongoose=require("mongoose");
const Product=require("./models/Product");
const dotenv=require("dotenv");
const User=require("./models/User");
const Cart=require("./models/cart");
const products=require("./data/products");
const connectDB=require("./config/db");

dotenv.config({ path: path.join(__dirname, ".env") });

const seedData=async()=>{
    try{
        await connectDB();
        
        await Product.deleteMany();
        await User.deleteMany();
        await Cart.deleteMany();
        
        // Admin credentials come from the environment, never from source.
        const adminEmail = process.env.ADMIN_EMAIL;
        const adminPassword = process.env.ADMIN_PASSWORD;

        if (!adminEmail || !adminPassword) {
            console.error("Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running the seeder.");
            process.exit(1);
        }
        if (adminPassword.length < 8) {
            console.error("ADMIN_PASSWORD must be at least 8 characters.");
            process.exit(1);
        }

        // Use new User() and save() to trigger the password hashing middleware
        const adminUser = new User({
            name: "Admin",
            email: adminEmail,
            password: adminPassword,
            role: "admin"
        });
        await adminUser.save();
        const userID = adminUser._id;

        const sampleProducts=products.map(product=>{
            return {
                ...product,
                user: userID,
                gender: product.gender ? product.gender.toLowerCase() : "men",
                collectionName: product.collections || "Summer Collection",
                discount: product.discountPrice || 0,
                metaTitle: product.name,
                metaDescription: product.description ? product.description.substring(0, 100) : "A great product",
                metaKeywords: "clothing, fashion, nexcart",
                isPublished: true,
                dimensions: {
                    length: 10,
                    width: 5,
                    height: 2
                },
                weight: 0.5
            };
        });
        
        await Product.insertMany(sampleProducts);
        console.log("Data imported successfully");
        process.exit();
    }catch(error){
        console.error("Error importing data:");
        if (error.name === 'ValidationError') {
            for (let field in error.errors) {
                console.error(`- ${field}: ${error.errors[field].message}`);
            }
        } else {
            console.error(error.message);
        }
        process.exit(1);
    }
}
seedData();
