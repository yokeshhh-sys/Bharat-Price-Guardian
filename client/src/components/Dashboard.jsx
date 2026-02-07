import { useEffect, useState } from 'react';
import { getProducts } from '../services/api';
import ProductForm from './ProductForm';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ExternalLink, Trash2, AlertCircle } from 'lucide-react';

const Dashboard = () => {
    const [products, setProducts] = useState([]);
    const [userId, setUserId] = useState(1); // Hardcoded for demo, normally from Auth
    const [loading, setLoading] = useState(true);

    const fetchProducts = async () => {
        try {
            const res = await getProducts(userId);
            setProducts(res.data);
        } catch (err) {
            console.error('Failed to fetch products', err);
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [userId]);

    return (
        <div className="max-w-6xl mx-auto p-6">
            <header className="mb-8">
                <h1 className="text-3xl font-bold text-gray-900">Bharat Price Guardian 🇮🇳</h1>
                <p className="text-gray-600">Track prices on Amazon & Flipkart automatically.</p>
            </header>

            <ProductForm userId={userId} onProductAdded={fetchProducts} />

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {products.map((product) => (
                    <div key={product.id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-100 hover:shadow-lg transition-shadow">
                        <div className="h-48 bg-gray-100 relative">
                            {product.image_url ? (
                                <img src={product.image_url} alt={product.title} className="w-full h-full object-contain p-2 mix-blend-multiply" />
                            ) : (
                                <div className="flex items-center justify-center h-full text-gray-400">No Image</div>
                            )}
                            <div className="absolute top-2 right-2 bg-white px-2 py-1 rounded text-xs font-bold shadow capitalize text-gray-700">
                                {product.provider}
                            </div>
                        </div>

                        <div className="p-4">
                            <h3 className="font-semibold text-gray-800 line-clamp-2 h-12 mb-2" title={product.title}>
                                {product.title || 'Loading title...'}
                            </h3>

                            <div className="flex justify-between items-end mb-4">
                                <div>
                                    <p className="text-xs text-gray-500">Current Price</p>
                                    <p className="text-2xl font-bold text-blue-600">₹{product.current_price || '---'}</p>
                                </div>
                                <div className="text-right">
                                    <p className="text-xs text-gray-500">Target</p>
                                    <p className="text-sm font-medium text-gray-700">₹{product.target_price}</p>
                                </div>
                            </div>

                            {/* Simple Chart Placeholder - Real history would need a separate API call or joined data */}
                            <div className="h-4 mt-2 mb-2 flex items-center text-xs text-gray-500">
                                <AlertCircle className="w-3 h-3 mr-1" />
                                Price history chart coming soon
                            </div>

                            <a
                                href={product.url}
                                target="_blank"
                                rel="noreferrer"
                                className="block w-full text-center bg-gray-900 text-white py-2 rounded hover:bg-gray-800 transition-colors flex justify-center items-center gap-2"
                            >
                                View on Store <ExternalLink className="w-3 h-3" />
                            </a>
                        </div>
                    </div>
                ))}

                {!loading && products.length === 0 && (
                    <div className="col-span-full text-center py-12 text-gray-500">
                        No products tracked yet. Add one above!
                    </div>
                )}
            </div>
        </div>
    );
};

export default Dashboard;
