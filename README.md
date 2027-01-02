# 🛒 NexCart E-Commerce Platform

NexCart is a high-performance, full-stack e-commerce engine built for the modern web. It enables businesses to manage their storefront, inventory, and analytics with uncompromising efficiency and design.

![NexCart Poster](file:///C:/Users/Lenovo/.gemini/antigravity/brain/6fb3bb59-c92e-4d0c-be7d-2dfdf1744b67/media__1775407462719.png)

---

## 🏗️ Architecture

NexCart is built on a distributed MERN stack, offering a scalable and robust infrastructure:

| Component | Responsibility | Technology |
| :--- | :--- | :--- |
| **Frontend** | Highly-performant, responsive UI | React, Vite, Redux Toolkit, Vanilla CSS |
| **Backend** | Scalable RESTful API | Node.js, Express, JWT, Mongoose |
| **Database** | Secure and flexible data storage | MongoDB |
| **Payments** | Real-time secure transactions | PayPal API |
| **Assets** | Cloud-based secure image storage | Cloudinary |

---

## 🚀 Getting Started

### 1. Prerequisites
- [Node.js](https://nodejs.org/) (v16+)
- [MongoDB](https://www.mongodb.com/) (Local or Atlas)
- PayPal Client ID (optional, defaults to test mode)

### 2. Installation & Setup
Clone the repository and install dependencies for both the frontend and backend:

```bash
# Clone the repository
git clone https://github.com/pranavhasban2006/NexCart.git
cd NexCart

# Install Backend dependencies
cd backend && npm install

# Install Frontend dependencies
cd ../frontend && npm install
```

### 3. Environment Configuration
Create a `.env` file in the `backend` and `frontend` directories using the provided examples.

### 4. Seed the Database
```bash
cd backend
npm run seed                 # apply data/products.js: creates what is missing, updates what changed
npm run seed -- --dry-run    # print what would change, write nothing
npm run seed:reset           # wipe products, users, carts, checkouts and orders, then seed again
```

Seeding is safe to run against a database that already has data in it:
- Products are matched by `sku` and updated in place. Nothing is deleted.
- A product that already exists keeps its photos, so a seed can never put placeholder images back over the real ones.
- The admin account is only created when there is none, so seeding cannot reset the password of an admin that is in use.
- Deleting is a separate, explicit `npm run seed:reset`, which prints the counts and asks for confirmation first.

### 5. Launch the Platform
Start both the backend and frontend development servers:
- **Backend**: `npm run dev` (Runs on http://localhost:9000)
- **Frontend**: `npm run dev` (Runs on http://localhost:5173)

---

## 🛡️ Admin Access
The admin account is created by the seeder from environment variables, not from source:
- Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `backend/.env` before running `npm run seed`.
- The seeder exits with an error if either is missing, so no default credentials are ever published in this repo.

---

## ✨ Key Features
-   **Intelligent Cart**: Supports both guest and user sessions with automatic state merging.
-   **Professional Dashboard**: Full administrative control over products, orders, and users.
-   **Secured APIs**: Protected by JWT authentication and custom permission-based middleware.
-   **Rich UI/UX**: Designed for mobile-first responsiveness with smooth and intuitive navigation.
-   **Image Uploads**: Integrated Cloudinary support for high-quality production image hosting.

---

## 🔍 Retrieval Eval

The chat finds products by embedding the shopper's message with `gemini-embedding-2` and ranking every published product by cosine similarity (`backend/routes/chatRoutes.js`). Whether that ranking actually finds the right product is measured here instead of claimed.

**Measured 2 Jan 2027 against the live backend, 40 products in the catalogue: top-3 retrieval accuracy 100% (39/39 queries), top-1 accuracy 100% (39/39).**

- 39 hand-written queries in `backend/eval/`, phrased the way a shopper types them rather than like product names. Each query lists every product a person would accept as an answer, and passes when any of them lands in the top 3. The expected answers were fixed before the first run; nothing was added or removed afterwards to move the number.
- `retrieval-queries.json` holds the 30 core queries: 30/30 in the top 3, 30/30 at rank 1. `retrieval-queries-hard.json` holds 9 harder ones, written after the core set was measured and kept separate from it, where the query words barely overlap the product text or the query carries a constraint the embedding cannot see: 9/9 in the top 3, 9/9 at rank 1.
- Read the 100% with the size in mind. A random top 3 out of 40 clearly different garments lands on an acceptable answer for roughly one query in six, so the ranking is doing real work, but a small catalogue is the easy case. This is a regression test, not a benchmark on a real store's catalogue.
- The embedding still sees only name, category and description (`backend/utils/embeddings.js`), so price, colour, size and stock are invisible to the ranking. They are read out of the message instead and applied as a filter over the ranked candidates (`backend/utils/retrievalFilters.js`, `backend/utils/retrieval.js`): products that meet a stated budget, colour or gender are placed first, and the answer is told how many of them actually fit so it does not recommend the rest as if they did. That change is what took top-1 from 94.9% to 100%: "gym clothes for a woman under $30" now answers with the $25 Stretch Leggings instead of the $40 joggers.
- A stated exclusion is handled the same way: "a plain t-shirt, not a graphic one", "office wear, no jeans" and "warm layers without a jacket" read the words after the cue and drop products whose name, category, tags or colours match them. A budget phrase is stripped first, so "no more than $30" is read as a budget and not as an exclusion of "more".
- Still open: an exclusion that is phrased without one of the cues (not, no, without, except, excluding, avoid, non), or one that names something only the description mentions, is left to the embedding.

Rerun it after changing the embedding model, the embedded fields or the catalogue:

```bash
cd backend
node scripts/evalRetrieval.js --api https://nexcart-backend-xkfr.onrender.com
node scripts/evalRetrieval.js --api https://nexcart-backend-xkfr.onrender.com --file eval/retrieval-queries-hard.json
```

It asks the live chat one query at a time and reads the product cards it returns, so it measures the retrieval the customer actually gets. It prints one line per query, the accuracy, a breakdown by query type, and exits non-zero if a query could not be asked: it refuses to score the chat's unranked fallback catalogue as if it were a retrieval result. No keys needed, only a running server.

---

## ⚖️ License
This project is licensed under the MIT License.

## ✅ Tests

```bash
cd backend
npm test
```

`node --test`, no extra dependencies. 28 tests over the parts that are easy to break and cheap to check without a database or a model call:

- `test/retrievalFilters.test.js`: reading a budget, a colour, a gender and an exclusion out of a shopper's sentence, including the spellings people actually use, a budget in a currency the store does not price in, the words that must not be read as a colour, and that "no more than $30" is a budget rather than an exclusion.
- `test/retrieval.test.js`: cosine ranking, top-K selection, that a stated budget or colour puts the products that meet it first, that a stated exclusion drops the product it names even when it ranks first, and that a message with no constraint ranks purely by similarity.
- `test/seedPlan.test.js`: what a seed would create, update or leave alone, and that a photo already in the database is never part of a seed's changes.

---

## 💳 Test Payment Credentials
This app uses PayPal Sandbox (no real money). Use these to test checkout:

- **Email**: sb-fhjt550289551@personal.example.com
- **Password**: 8DI$#kqL
