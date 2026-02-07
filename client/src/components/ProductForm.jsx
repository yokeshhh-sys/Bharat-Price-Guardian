import { useState } from 'react';
import { addProduct } from '../services/api';
import { Plus, Loader } from 'lucide-react';

const ProductForm = ({ userId, onProductAdded }) => {
    const [url, setUrl] = useState('');
    const [targetPrice, setTargetPrice] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);

        try {
            await addProduct({ user_id: userId, url, target_price: Number(targetPrice) });
            setUrl('');
            setTargetPrice('');
            if (onProductAdded) onProductAdded();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add product');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-lg shadow-md mb-6">
            <h2 className="text-xl font-semibold mb-4 text-gray-800">Track New Product</h2>
            {error && <div className="text-red-500 mb-2 text-sm">{error}</div>}
            <form onSubmit={handleSubmit} className="flex gap-4 items-end">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Product URL</label>
                    <input
                        type="url"
                        required
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="https://amazon.in/..."
                    />
                </div>
                <div className="w-32">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Target Price (₹)</label>
                    <input
                        type="number"
                        required
                        value={targetPrice}
                        onChange={(e) => setTargetPrice(e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="1000"
                    />
                </div>
                <button
                    type="submit"
                    disabled={loading}
                    className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700 transition-colors flex items-center gap-2 disabled:opacity-50"
                >
                    {loading ? <Loader className="animate-spin w-4 h-4" /> : <Plus className="w-4 h-4" />}
                    Track
                </button>
            </form>
        </div>
    );
};

export default ProductForm;
