import express from 'express';
import dotenv from 'dotenv';
import './cron/updatePrices.js'; // Start cron job
import pool, { query } from './config/db.js';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());

// Test DB Connection
app.get('/api/health', async (req, res) => {
    try {
        await query('SELECT NOW()');
        res.json({ status: 'ok', database: 'connected' });
    } catch (error) {
        res.status(500).json({ status: 'error', database: error.message });
    }
});

// Add a User
app.post('/api/users', async (req, res) => {
    const { telegram_chat_id } = req.body;
    try {
        const result = await query(
            'INSERT INTO users (telegram_chat_id) VALUES ($1) RETURNING *',
            [telegram_chat_id]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Add a Watched Product
app.post('/api/products', async (req, res) => {
    const { user_id, url, target_price } = req.body;
    let provider = 'unknown';

    if (url.includes('amazon.in')) provider = 'amazon';
    if (url.includes('flipkart.com')) provider = 'flipkart';

    try {
        const result = await query(
            'INSERT INTO watched_products (user_id, url, provider, target_price) VALUES ($1, $2, $3, $4) RETURNING *',
            [user_id, url, provider, target_price]
        );
        res.status(201).json(result.rows[0]);
    } catch (error) {
        res.status(400).json({ error: error.message });
    }
});

// Get Products for a User
app.get('/api/users/:id/products', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await query('SELECT * FROM watched_products WHERE user_id = $1', [id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
