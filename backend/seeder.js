// Seed the catalogue and the admin account.
//
// What this does now (and did not before):
//   - it never deletes anything unless you pass --reset --yes
//   - it upserts products by sku, so running it twice changes nothing
//   - a product that already exists keeps its photos, so a seed cannot put the
//     placeholder images back over the real ones
//   - it only creates the admin account when there is none, so it cannot reset
//     the password of an admin that is already in use
//
//   npm run seed              apply data/products.js to the database
//   npm run seed -- --dry-run show what would change, write nothing
//   npm run seed:reset        wipe products, users, carts, checkouts and orders
//                             and start again (asks for --yes, see below)
//
// Every decision about what to change lives in utils/seedPlan.js and is tested
// there without a database.

const path = require("path");
const dotenv = require("dotenv");
const Product = require("./models/Product");
const User = require("./models/User");
const Cart = require("./models/cart");
const Checkout = require("./models/checkout");
const Order = require("./models/order");
const products = require("./data/products");
const connectDB = require("./config/db");
const { planSeed, describePlan } = require("./utils/seedPlan");

dotenv.config({ path: path.join(__dirname, ".env") });

const args = process.argv.slice(2);
const RESET = args.includes("--reset");
const CONFIRMED = args.includes("--yes");
const DRY_RUN = args.includes("--dry-run");

function fail(message) {
    console.error(message);
    process.exit(1);
}

// The admin account. Only created when no account with ADMIN_EMAIL exists: an
// existing admin keeps its password, because this script is not a password
// reset tool.
async function ensureAdmin() {
    const adminEmail = process.env.ADMIN_EMAIL;
    const adminPassword = process.env.ADMIN_PASSWORD;

    if (adminEmail) {
        const existing = await User.findOne({ email: adminEmail });
        if (existing) {
            console.log(`admin ${adminEmail} already exists, left untouched`);
            return existing._id;
        }
    }

    const anyAdmin = await User.findOne({ role: "admin" });
    if (anyAdmin && !adminEmail) {
        console.log(`admin ${anyAdmin.email} already exists, left untouched`);
        return anyAdmin._id;
    }

    if (!adminEmail || !adminPassword) {
        fail("No admin account found. Set ADMIN_EMAIL and ADMIN_PASSWORD in backend/.env before running the seeder.");
    }
    if (adminPassword.length < 8) {
        fail("ADMIN_PASSWORD must be at least 8 characters.");
    }

    // new User() + save() so the password hashing middleware runs.
    const adminUser = new User({
        name: "Admin",
        email: adminEmail,
        password: adminPassword,
        role: "admin"
    });
    await adminUser.save();
    console.log(`admin ${adminEmail} created`);
    return adminUser._id;
}

async function resetStore() {
    const counts = {
        products: await Product.countDocuments(),
        users: await User.countDocuments(),
        carts: await Cart.countDocuments(),
        checkouts: await Checkout.countDocuments(),
        orders: await Order.countDocuments()
    };

    if (!CONFIRMED) {
        console.error("--reset deletes everything below and cannot be undone:");
        for (const [name, count] of Object.entries(counts)) {
            console.error(`  ${name}: ${count}`);
        }
        console.error("Re-run with --reset --yes if that is what you want.");
        process.exit(1);
    }

    await Product.deleteMany();
    await Cart.deleteMany();
    await Checkout.deleteMany();
    await Order.deleteMany();
    await User.deleteMany();
    console.log(`reset: deleted ${JSON.stringify(counts)}`);
}

const seedData = async () => {
    try {
        await connectDB();

        if (RESET) {
            await resetStore();
        }

        const adminId = await ensureAdmin();

        const existing = await Product.find({}).select("-embedding");
        const plan = planSeed(existing, products);
        console.log(describePlan(plan));

        if (DRY_RUN) {
            console.log("dry run: nothing written");
            process.exit(0);
        }

        for (const doc of plan.create) {
            // save() rather than insertMany() so the pre-save hook builds the
            // embedding for a brand new product.
            await new Product({ ...doc, user: adminId }).save();
        }

        for (const item of plan.update) {
            const product = existing.find(doc => doc.sku === item.sku);
            if (!product) continue;
            product.set(item.changes);
            // Photos are never part of item.changes, so they stay as they are.
            await product.save();
        }

        console.log(`seeded: created ${plan.create.length}, updated ${plan.update.length}, unchanged ${plan.unchanged.length}`);
        process.exit(0);
    } catch (error) {
        console.error("Error importing data:");
        if (error.name === "ValidationError") {
            for (const field in error.errors) {
                console.error(`- ${field}: ${error.errors[field].message}`);
            }
        } else {
            console.error(error.message);
        }
        process.exit(1);
    }
};

seedData();
