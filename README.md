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
Populate your database with the initial project data and admin user:
```bash
cd backend
node seeder.js
```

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

**Measured 1 Jan 2027 against the live backend, 40 products in the catalogue: top-3 retrieval accuracy 100% (39/39 queries), top-1 accuracy 94.9% (37/39).**

- 39 hand-written queries in `backend/eval/`, phrased the way a shopper types them rather than like product names. Each query lists every product a person would accept as an answer, and passes when any of them lands in the top 3. The expected answers were fixed before the first run; nothing was added or removed afterwards to move the number.
- `retrieval-queries.json` holds the 30 core queries: 30/30 in the top 3, 30/30 at rank 1. `retrieval-queries-hard.json` holds 9 harder ones, written after the core set was measured and kept separate from it, where the query words barely overlap the product text or the query carries a constraint the embedding cannot see: 9/9 in the top 3, 7/9 at rank 1.
- Read the 100% with the size in mind. A random top 3 out of 40 clearly different garments lands on an acceptable answer for roughly one query in six, so the ranking is doing real work, but a small catalogue is the easy case. This is a regression test, not a benchmark on a real store's catalogue.
- Known gap: the embedded text is name, category and description only (`backend/utils/embeddings.js`), so price, colour, size and stock are invisible to the ranking. "gym clothes for a woman under $30" put the $40 High-Rise Joggers first and only passed because the $25 Stretch Leggings came second. A budget has to be applied as a filter after retrieval, not hoped for from the embedding.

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

## 💳 Test Payment Credentials
This app uses PayPal Sandbox (no real money). Use these to test checkout:

- **Email**: sb-fhjt550289551@personal.example.com
- **Password**: 8DI$#kqL
