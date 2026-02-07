-- Users Table
CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    telegram_chat_id VARCHAR(255) UNIQUE NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Watched Products Table
CREATE TABLE IF NOT EXISTS watched_products (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE CASCADE,
    url TEXT NOT NULL,
    provider VARCHAR(50) NOT NULL, -- 'amazon', 'flipkart'
    target_price DECIMAL(10, 2) NOT NULL,
    current_price DECIMAL(10, 2),
    title TEXT,
    image_url TEXT,
    last_checked TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Price Logs Table (Time-Series Data)
CREATE TABLE IF NOT EXISTS price_logs (
    id SERIAL PRIMARY KEY,
    product_id INTEGER REFERENCES watched_products(id) ON DELETE CASCADE,
    price DECIMAL(10, 2) NOT NULL,
    recorded_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Indexes for performance
CREATE INDEX IF NOT EXISTS idx_watched_products_user_id ON watched_products(user_id);
CREATE INDEX IF NOT EXISTS idx_price_logs_product_id ON price_logs(product_id);
CREATE INDEX IF NOT EXISTS idx_price_logs_recorded_at ON price_logs(recorded_at);
