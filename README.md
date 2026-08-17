# Wholesale Grocery Intelligence System

A high-performance, mobile-first web application designed specifically for wholesale grocery shop owners. This platform solves the critical problem of tracking fluctuating purchase prices by automatically extracting data from supplier invoices using Google Gemini AI, helping shop owners make smarter procurement decisions based on rich price history analytics.

## 🚀 Key Features

- **AI-Powered Invoice Scanning**: Snap a photo or upload a PDF of a bill. The system uses `gemini-3.6-flash` to automatically extract supplier details, products, quantities, prices, and totals.
- **Multi-Bill Support**: Upload an image containing multiple distinct physical bills—the AI accurately separates them into distinct database transactions.
- **Price Intelligence & Analytics**: Dynamically tracks the "Best Price" and "Last Price" of every product, indicating which supplier offered the best rate and showing chronological price trends.
- **Supplier & Product Management**: Maintain a central directory of all wholesale suppliers and the inventory items you source from them.
- **Mobile-First UX**: Built with responsive design principles, bottom-sheet modals, glassmorphism UI, and premium typography (Plus Jakarta Sans & Outfit) for an app-like experience on mobile browsers.
- **Global Search (Omnibar)**: Quickly search for products, suppliers, or specific invoice numbers.

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 18 with Vite
- **Routing**: React Router DOM
- **Styling**: Tailwind CSS (with custom utility classes and glassmorphism)
- **Icons & Toast**: Lucide React, React Hot Toast
- **Typography**: Google Fonts (Outfit, Plus Jakarta Sans)

### Backend
- **Runtime**: Node.js & Express
- **Database**: PostgreSQL
- **ORM**: Prisma Client
- **AI Integration**: Google Generative AI SDK (`@google/generative-ai`)
- **File Handling**: Multer (in-memory storage for secure, temporary AI extraction)

## 📦 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- PostgreSQL database
- Google Gemini API Key

### 1. Clone the repository
```bash
git clone https://github.com/tarangdws/wholesale-intelligence.git
cd wholesale-intelligence
```

### 2. Backend Setup
```bash
cd backend
npm install
```

Create a `.env` file in the `backend` directory:
```env
PORT=5000
DATABASE_URL="postgresql://YOUR_DB_USER:YOUR_DB_PASSWORD@localhost:5432/radhe_traders"
GEMINI_API_KEY="your_google_gemini_api_key_here"
GEMINI_MODEL="gemini-3.6-flash"
```

Initialize the database and run seeds:
```bash
npx prisma db push
npx prisma db seed
npm run dev
```

### 3. Frontend Setup
Open a new terminal window:
```bash
cd frontend
npm install
npm run dev
```
The frontend will start on `http://localhost:5173`.

## 🧠 How the AI Extraction Works
Unlike standard applications that store heavy images on disk, this system prioritizes speed and storage efficiency.
When a bill is scanned, the physical image file is held temporarily in RAM using `multer.memoryStorage()`, passed securely to the Gemini API for structured JSON extraction, and then the image is instantly discarded. Only the structured business intelligence (suppliers, items, unit prices) is permanently saved to the PostgreSQL database.

## 📄 License
This project is licensed under the MIT License.
