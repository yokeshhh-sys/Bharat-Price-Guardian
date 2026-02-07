import { useEffect, useState } from 'react';
import { getProducts, deleteProduct, getPriceHistory } from '../services/api';
import ProductForm from './ProductForm';
import { LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { ExternalLink, Trash2, TrendingDown, RefreshCw, ChevronDown, ChevronUp } from 'lucide-react';

const Dashboard = () => {
    const [products, setProducts] = useState([]);
    const [userId] = useState(1); // Hardcoded for demo, normally from Auth
    const [loading, setLoading] = useState(true);
    const [expandedProduct, setExpandedProduct] = useState(null);
    const [priceHistory, setPriceHistory] = useState({});
    const [deleting, setDeleting] = useState(null);

    const fetchProducts = async () => {
        setLoading(true);
        try {
            const res = await getProducts(userId);
            setProducts(res.data);
        } catch (err) {
            console.error('Failed to fetch products', err);
        } finally {
            setLoading(false);
        }
    };

    const fetchPriceHistory = async (productId) => {
        try {
            const res = await getPriceHistory(productId);
            setPriceHistory(prev => ({
                ...prev,
                [productId]: res.data.map(item => ({
                    date: new Date(item.recorded_at).toLocaleDateString('en-IN', { day: '2-digit', month: 'short' }),
                    price: parseFloat(item.price)
                }))
            }));
        } catch (err) {
            console.error('Failed to fetch price history', err);
        }
    };

    const handleExpand = async (productId) => {
        if (expandedProduct === productId) {
            setExpandedProduct(null);
        } else {
            setExpandedProduct(productId);
            if (!priceHistory[productId]) {
                await fetchPriceHistory(productId);
            }
        }
    };

    const handleDelete = async (productId) => {
        if (!window.confirm('Are you sure you want to stop tracking this product?')) return;

        setDeleting(productId);
        try {
            await deleteProduct(productId);
            setProducts(prev => prev.filter(p => p.id !== productId));
        } catch (err) {
            console.error('Failed to delete product', err);
            alert('Failed to delete product');
        } finally {
            setDeleting(null);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, [userId]);

    const formatPrice = (price) => {
        if (!price) return '---';
        return new Intl.NumberFormat('en-IN').format(price);
    };

    return (
        <div className="max-w-7xl mx-auto p-4 md:p-6">
            <header className="mb-8 text-center md:text-left">
                <div className="flex items-center justify-center md:justify-start gap-3 mb-2">
                    <div className="w-12 h-12 bg-gradient-to-br from-orange-500 via-white to-green-600 rounded-xl flex items-center justify-center shadow-lg">
                        <TrendingDown className="w-6 h-6 text-blue-700" />
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold bg-gradient-to-r from-orange-500 via-blue-600 to-green-600 bg-clip-text text-transparent">
                        Bharat Price Guardian
                    </h1>
                </div>
                <p className="text-gray-600 text-lg">Track prices on Amazon & Flipkart automatically. Get notified when prices drop! 🔔</p>
            </header>

            <ProductForm userId={userId} onProductAdded={fetchProducts} />

            {loading ? (
                <div className="flex items-center justify-center py-20">
                    <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                    <span className="ml-3 text-gray-600">Loading products...</span>
                </div>
            ) : products.length === 0 ? (
                <div className="text-center py-20 bg-white rounded-2xl shadow-sm border border-gray-100">
                    <div className="w-20 h-20 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-4">
                        <TrendingDown className="w-10 h-10 text-gray-400" />
                    </div>
                    <h3 className="text-xl font-semibold text-gray-700 mb-2">No products tracked yet</h3>
                    <p className="text-gray-500">Add a product URL above to start tracking prices!</p>
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {products.map((product) => (
                        <div
                            key={product.id}
                            className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden hover:shadow-xl transition-all duration-300"
                        >
                            {/* Product Image */}
                            <div className="h-48 bg-gradient-to-br from-gray-50 to-gray-100 relative">
                                {product.image_url ? (
                                    <img
                                        src={product.image_url}
                                        alt={product.title}
                                        className="w-full h-full object-contain p-4 mix-blend-multiply"
                                    />
                                ) : (
                                    <div className="flex items-center justify-center h-full text-gray-400">
                                        <span className="text-sm">No Image Available</span>
                                    </div>
                                )}
                                <div className={`absolute top-3 right-3 px-3 py-1 rounded-full text-xs font-bold shadow-md capitalize ${product.provider === 'amazon'
                                        ? 'bg-orange-100 text-orange-700'
                                        : product.provider === 'flipkart'
                                            ? 'bg-blue-100 text-blue-700'
                                            : 'bg-gray-100 text-gray-700'
                                    }`}>
                                    {product.provider}
                                </div>
                            </div>

                            {/* Product Details */}
                            <div className="p-5">
                                <h3
                                    className="font-semibold text-gray-800 line-clamp-2 h-12 mb-3 leading-tight"
                                    title={product.title}
                                >
                                    {product.title || 'Loading product details...'}
                                </h3>

                                <div className="flex justify-between items-end mb-4">
                                    <div>
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Current Price</p>
                                        <p className="text-2xl font-bold text-green-600">₹{formatPrice(product.current_price)}</p>
                                    </div>
                                    <div className="text-right">
                                        <p className="text-xs text-gray-500 uppercase tracking-wide">Target</p>
                                        <p className="text-lg font-medium text-gray-700">₹{formatPrice(product.target_price)}</p>
                                    </div>
                                </div>

                                {/* Price Status Badge */}
                                {product.current_price && product.target_price && (
                                    <div className={`mb-4 px-3 py-2 rounded-lg text-sm font-medium ${product.current_price <= product.target_price
                                            ? 'bg-green-100 text-green-700'
                                            : 'bg-yellow-100 text-yellow-700'
                                        }`}>
                                        {product.current_price <= product.target_price
                                            ? '🎉 Price is at or below your target!'
                                            : `₹${formatPrice(product.current_price - product.target_price)} above target`
                                        }
                                    </div>
                                )}

                                {/* Expand for Chart */}
                                <button
                                    onClick={() => handleExpand(product.id)}
                                    className="w-full flex items-center justify-between py-2 px-3 bg-gray-50 rounded-lg text-sm text-gray-600 hover:bg-gray-100 transition-colors mb-3"
                                >
                                    <span>Price History</span>
                                    {expandedProduct === product.id ? (
                                        <ChevronUp className="w-4 h-4" />
                                    ) : (
                                        <ChevronDown className="w-4 h-4" />
                                    )}
                                </button>

                                {/* Price History Chart */}
                                {expandedProduct === product.id && (
                                    <div className="mb-4 p-3 bg-gray-50 rounded-lg">
                                        {priceHistory[product.id]?.length > 0 ? (
                                            <ResponsiveContainer width="100%" height={150}>
                                                <LineChart data={priceHistory[product.id]}>
                                                    <XAxis
                                                        dataKey="date"
                                                        tick={{ fontSize: 10 }}
                                                        axisLine={false}
                                                        tickLine={false}
                                                    />
                                                    <YAxis
                                                        tick={{ fontSize: 10 }}
                                                        axisLine={false}
                                                        tickLine={false}
                                                        domain={['dataMin - 100', 'dataMax + 100']}
                                                    />
                                                    <Tooltip
                                                        formatter={(value) => [`₹${formatPrice(value)}`, 'Price']}
                                                        contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)' }}
                                                    />
                                                    <Line
                                                        type="monotone"
                                                        dataKey="price"
                                                        stroke="#2563eb"
                                                        strokeWidth={2}
                                                        dot={{ fill: '#2563eb', r: 3 }}
                                                    />
                                                </LineChart>
                                            </ResponsiveContainer>
                                        ) : (
                                            <p className="text-center text-gray-500 text-sm py-4">
                                                No price history yet. Data will appear after the first price check.
                                            </p>
                                        )}
                                    </div>
                                )}

                                {/* Actions */}
                                <div className="flex gap-2">
                                    <a
                                        href={product.url}
                                        target="_blank"
                                        rel="noreferrer"
                                        className="flex-1 flex items-center justify-center gap-2 bg-gray-900 text-white py-2.5 rounded-xl hover:bg-gray-800 transition-colors font-medium"
                                    >
                                        View on Store <ExternalLink className="w-4 h-4" />
                                    </a>
                                    <button
                                        onClick={() => handleDelete(product.id)}
                                        disabled={deleting === product.id}
                                        className="p-2.5 bg-red-50 text-red-600 rounded-xl hover:bg-red-100 transition-colors disabled:opacity-50"
                                        title="Stop tracking"
                                    >
                                        {deleting === product.id ? (
                                            <RefreshCw className="w-5 h-5 animate-spin" />
                                        ) : (
                                            <Trash2 className="w-5 h-5" />
                                        )}
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}

            {/* Footer */}
            <footer className="mt-12 text-center text-gray-500 text-sm">
                <p>Prices are checked every 6 hours. Notifications sent via Telegram.</p>
            </footer>
        </div>
    );
};

export default Dashboard;
