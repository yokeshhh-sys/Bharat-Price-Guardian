import axios from 'axios';
import dotenv from 'dotenv';

dotenv.config();

const TELEGRAM_BOT_TOKEN = process.env.TELEGRAM_BOT_TOKEN;
const TELEGRAM_API_URL = `https://api.telegram.org/bot${TELEGRAM_BOT_TOKEN}`;

export async function sendNotification(chatId, message) {
    if (!TELEGRAM_BOT_TOKEN || !chatId) {
        console.warn('Telegram token or Chat ID missing. Notification skipped.');
        return;
    }

    try {
        await axios.post(`${TELEGRAM_API_URL}/sendMessage`, {
            chat_id: chatId,
            text: message,
            parse_mode: 'Markdown'
        });
        console.log(`Notification sent to ${chatId}`);
    } catch (error) {
        console.error('Error sending Telegram notification:', error.message);
    }
}
