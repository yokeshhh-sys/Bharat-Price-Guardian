 # The Bharat Price Guardian

High-performance price tracking system for Indian E-commerce (Amazon.in, Flipkart).

## Prerequisites

- Node.js (v18+)
- PostgreSQL

## Setup

1.  **Install Dependencies**
    ```bash
    npm install
    ```

2.  **Database Setup**
    - Create a PostgreSQL database (e.g., `price_guardian`).
    - Run the schema script in `database/schema.sql` to create tables.

3.  **Environment Variables**
    Create a `.env` file in the root directory:
    ```env
    PORT=3000
    DB_USER=your_db_user
    DB_HOST=localhost
    DB_NAME=price_guardian
    DB_PASSWORD=your_db_password
    DB_PORT=5432
    TELEGRAM_BOT_TOKEN=your_telegram_bot_token
    ```

## Running the Application

1.  **Start Backend**
    ```bash
    npm start
    ```
    Runs on `http://localhost:3000`.

2.  **Start Frontend**
    ```bash
    cd client
    npm run dev
    ```
    Runs on `http://localhost:5173`.

## API Endpoints

- `POST /api/users`: Register a user (Telegram Chat ID).
- `POST /api/products`: Add a product to watch.
- `GET /api/users/:id/products`: List watched products.

## Features

- **Scraper**: Uses Puppeteer with Stealth Plugin to scrape Amazon.in and Flipkart.
- **Cron Job**: Runs every 6 hours to check prices and update the database.
- **Notifications**: Sends Telegram alerts if price drops below target.
