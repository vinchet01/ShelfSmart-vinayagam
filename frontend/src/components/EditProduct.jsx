
import { useState } from 'react';
import API from '../api/axios';

function EditProduct({ product, onClose, onProductUpdated }) {

    const [formData, setFormData] = useState({
        product_name: product.product_name,
        cost_price: product.cost_price,
        selling_price: product.selling_price,
        product_category: product.product_category,
        stock_quantity: product.stock_quantity,
        low_stock_threshold: product.low_stock_threshold
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setFormData({
            ...formData,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError('');

            await API.put(`/products/${product.product_sku}`, {
                ...formData,
                cost_price: Number(formData.cost_price),
                selling_price: Number(formData.selling_price),
                stock_quantity: Number(formData.stock_quantity),
                low_stock_threshold: Number(formData.low_stock_threshold)
            });

            await onProductUpdated();
            onClose();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to update product.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex
            items-center justify-center z-50 p-4">

            <div className="bg-white w-full max-w-lg rounded-xl
                shadow-xl p-6 max-h-[90vh] overflow-y-auto">

                <div className="flex justify-between items-center mb-6">

                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            Edit Product
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            SKU: {product.product_sku}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-800 text-2xl"
                    >
                        &times;
                    </button>

                </div>

                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Product Name
                        </label>

                        <input
                            name="product_name"
                            value={formData.product_name}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-3 py-2.5
                            outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium mb-1">
                            Product Category
                        </label>

                        <input
                            name="product_category"
                            value={formData.product_category}
                            onChange={handleChange}
                            required
                            className="w-full border rounded-lg px-3 py-2.5
                            outline-none focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Cost Price (₹)
                            </label>

                            <input
                                type="number"
                                name="cost_price"
                                value={formData.cost_price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                className="w-full border rounded-lg px-3 py-2.5
                                outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Selling Price (₹)
                            </label>

                            <input
                                type="number"
                                name="selling_price"
                                value={formData.selling_price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                className="w-full border rounded-lg px-3 py-2.5
                                outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    <div className="grid grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Stock Quantity
                            </label>

                            <input
                                type="number"
                                name="stock_quantity"
                                value={formData.stock_quantity}
                                onChange={handleChange}
                                min="0"
                                required
                                className="w-full border rounded-lg px-3 py-2.5
                                outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm font-medium mb-1">
                                Low Stock Threshold
                            </label>

                            <input
                                type="number"
                                name="low_stock_threshold"
                                value={formData.low_stock_threshold}
                                onChange={handleChange}
                                min="0"
                                required
                                className="w-full border rounded-lg px-3 py-2.5
                                outline-none focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    {error && (
                        <p className="text-red-600 text-sm">{error}</p>
                    )}

                    <div className="flex justify-end gap-3 pt-4">

                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-lg border
                            border-gray-300 hover:bg-gray-100"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-5 py-2.5 rounded-lg bg-blue-600
                            text-white hover:bg-blue-700 disabled:opacity-60"
                        >
                            {loading ? 'Saving...' : 'Save Changes'}
                        </button>

                    </div>

                </form>

            </div>
        </div>
    );
}

export default EditProduct;
