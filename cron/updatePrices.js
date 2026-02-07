import cron from 'node-cron';
import { query } from '../config/db.js';
import { getPrice } from '../services/scraper.js';
import { sendNotification } from '../services/telegram.js';

// Run every 6 hours
cron.schedule('0 */6 * * *', async () => {
    console.log('Running price update job...');
    try {
        const result = await query('SELECT * FROM watched_products');
        const products = result.rows;

        for (const product of products) {
            try {
                const { price, title, imageUrl } = await getPrice(product.url);

                // Update product details
                await query(
                    'UPDATE watched_products SET current_price = $1, title = $2, image_url = $3, last_checked = NOW() WHERE id = $4',
                    [price, title, imageUrl, product.id]
                );

                // Log price
                await query(
                    'INSERT INTO price_logs (product_id, price) VALUES ($1, $2)',
                    [product.id, price]
                );

                // Smart Check: Notify if price drops
                if (price <= product.target_price) {
                    // Fetch user telegram ID
                    const userRes = await query('SELECT telegram_chat_id FROM users WHERE id = $1', [product.user_id]);
                    if (userRes.rows.length > 0) {
                        const chatId = userRes.rows[0].telegram_chat_id;
                        const message = `🔥 Price Drop Alert! \n\n${title} is now ₹${price} (Target: ₹${product.target_price}). \n\n[Buy Now](${product.url})`;
                        await sendNotification(chatId, message);
                    }
                }

                console.log(`Updated product ${product.id}: ₹${price}`);

            } catch (err) {
                console.error(`Failed to update product ${product.id}:`, err.message);
            }
        }
    } catch (error) {
        console.error('Error in cron job:', error);
    }
});

console.log('Price update cron job scheduled (every 6 hours).');
