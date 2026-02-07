import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import './cron/updatePrices.js'; // Start cron job
import pool, { query } from './config/db.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Serve static files from client/dist in production
app.use(express.static(path.join(__dirname, 'client', 'dist')));

// ==================== API ROUTES ====================

// Health Check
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

// Get all users
app.get('/api/users', async (req, res) => {
    try {
        const result = await query('SELECT * FROM users ORDER BY id');
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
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
        const result = await query('SELECT * FROM watched_products WHERE user_id = $1 ORDER BY created_at DESC', [id]);
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Get Price History for a Product
app.get('/api/products/:id/price-history', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await query(
            'SELECT price, recorded_at FROM price_logs WHERE product_id = $1 ORDER BY recorded_at ASC LIMIT 100',
            [id]
        );
        res.json(result.rows);
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// Delete a Product
app.delete('/api/products/:id', async (req, res) => {
    const { id } = req.params;
    try {
        const result = await query('DELETE FROM watched_products WHERE id = $1 RETURNING *', [id]);
        if (result.rows.length === 0) {
            return res.status(404).json({ error: 'Product not found' });
        }
        res.json({ message: 'Product deleted successfully', product: result.rows[0] });
    } catch (error) {
        res.status(500).json({ error: error.message });
    }
});

// SPA fallback - serve index.html for all non-API routes
app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'client', 'dist', 'index.html'));
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on port ${PORT}`);
});
