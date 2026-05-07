# Product Review Dashboard

A full-stack application for analyzing product ratings, customer feedback trends, category-wise rating distributions, and review engagements.

## Tech Stack
- **Frontend**: React, Vite, Material-UI (MUI), Redux Toolkit, Recharts
- **Backend**: Node.js, Express, PostgreSQL, multer, xlsx

## Features
- **Data Import**: Upload CSV/Excel datasets containing product and review data.
- **Data Visualization**: View metrics through interactive charts (Products per Category, Top 10 Reviewed Products, Category-wise Average Rating, Discount Distribution).
- **Interactive Table**: Browse the data with server-side pagination, search by product name, and filter by category or minimum rating.

## Prerequisites
- Node.js (v16 or higher recommended)
- PostgreSQL

## Setup Instructions

### 1. Database Setup
1. Create a PostgreSQL database.
2. In the `backend` folder, create a `.env` file with your database credentials:
   ```env
   PORT=5000
   DB_USER=postgres
   DB_HOST=localhost
   DB_NAME=product_reviews
   DB_PASSWORD=your_password
   DB_PORT=5432
   ```

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Run migrations to initialize the database tables:
   ```bash
   npm run migrate
   ```
4. Start the backend server:
   ```bash
   npm run dev
   ```

### 3. Frontend Setup
1. Open a new terminal and navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create a `.env` file in the frontend folder if needed for API URLs:
   ```env
   VITE_API_BASE_URL=http://localhost:5000/api
   ```
4. Start the development server:
   ```bash
   npm run dev
   ```

## Usage
1. Open the application in your browser (typically `http://localhost:5173`).
2. Use the **Upload Data** section to upload the reference Excel/CSV file.
3. Once processed, the dashboard will populate with interactive charts and a data table.
