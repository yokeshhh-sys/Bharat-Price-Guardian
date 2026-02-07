import axios from 'axios';

const api = axios.create({
    baseURL: '/api' // Use relative path to leverage Vite proxy
});

export const getProducts = (userId) => api.get(`/users/${userId}/products`);
export const addProduct = (data) => api.post('/products', data);
export const deleteProduct = (productId) => api.delete(`/products/${productId}`);
export const getPriceHistory = (productId) => api.get(`/products/${productId}/price-history`);
export const registerUser = (chatId) => api.post('/users', { telegram_chat_id: chatId });
export const getUsers = () => api.get('/users');

export default api;
