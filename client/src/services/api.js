import axios from 'axios';

const api = axios.create({
    baseURL: '/api' // Use relative path to leverage Vite proxy
});

export const getProducts = (userId) => api.get(`/users/${userId}/products`);
export const addProduct = (data) => api.post('/products', data);
export const registerUser = (chatId) => api.post('/users', { telegram_chat_id: chatId });

export default api;
