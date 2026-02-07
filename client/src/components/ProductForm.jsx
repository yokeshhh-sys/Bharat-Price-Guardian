import { useState } from 'react';
import { addProduct } from '../services/api';
import { Plus, Loader, Link2, Target } from 'lucide-react';

const ProductForm = ({ userId, onProductAdded }) => {
    const [url, setUrl] = useState('');
    const [targetPrice, setTargetPrice] = useState('');
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        setSuccess(false);

        // Validate URL
        if (!url.includes('amazon.in') && !url.includes('flipkart.com')) {
            setError('Please enter a valid Amazon.in or Flipkart.com product URL');
            setLoading(false);
            return;
        }

        try {
            await addProduct({ user_id: userId, url, target_price: Number(targetPrice) });
            setUrl('');
            setTargetPrice('');
            setSuccess(true);
            setTimeout(() => setSuccess(false), 3000);
            if (onProductAdded) onProductAdded();
        } catch (err) {
            setError(err.response?.data?.error || 'Failed to add product. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 mb-8">
            <div className="flex items-center gap-3 mb-4">
                <div className="w-10 h-10 bg-blue-100 rounded-xl flex items-center justify-center">
                    <Plus className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                    <h2 className="text-xl font-semibold text-gray-800">Track New Product</h2>
                    <p className="text-sm text-gray-500">Paste a product URL from Amazon.in or Flipkart</p>
                </div>
            </div>

            {error && (
                <div className="bg-red-50 text-red-700 px-4 py-3 rounded-xl mb-4 text-sm border border-red-100">
                    {error}
                </div>
            )}

            {success && (
                <div className="bg-green-50 text-green-700 px-4 py-3 rounded-xl mb-4 text-sm border border-green-100">
                    ✅ Product added successfully! Prices will be fetched shortly.
                </div>
            )}

            <form onSubmit={handleSubmit} className="flex flex-col md:flex-row gap-4">
                <div className="flex-1">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        <span className="flex items-center gap-1">
                            <Link2 className="w-4 h-4" /> Product URL
                        </span>
                    </label>
                    <input
                        type="url"
                        required
                        value={url}
                        onChange={(e) => setUrl(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="https://amazon.in/dp/... or https://flipkart.com/..."
                    />
                </div>
                <div className="w-full md:w-40">
                    <label className="block text-sm font-medium text-gray-700 mb-2">
                        <span className="flex items-center gap-1">
                            <Target className="w-4 h-4" /> Target Price
                        </span>
                    </label>
                    <input
                        type="number"
                        required
                        min="1"
                        value={targetPrice}
                        onChange={(e) => setTargetPrice(e.target.value)}
                        className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all"
                        placeholder="₹ 1000"
                    />
                </div>
                <div className="flex items-end">
                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full md:w-auto bg-gradient-to-r from-blue-600 to-blue-700 text-white px-6 py-3 rounded-xl hover:from-blue-700 hover:to-blue-800 transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed font-medium shadow-lg shadow-blue-200"
                    >
                        {loading ? (
                            <>
                                <Loader className="animate-spin w-5 h-5" />
                                Adding...
                            </>
                        ) : (
                            <>
                                <Plus className="w-5 h-5" />
                                Track Price
                            </>
                        )}
                    </button>
                </div>
            </form>
        </div>
    );
};

export default ProductForm;
