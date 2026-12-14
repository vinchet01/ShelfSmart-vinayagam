
import { useState } from 'react';
import API from '../api/axios';

function AddProduct({ onClose, onProductAdded }) {

    const [product, setProduct] = useState({
        product_name: '',
        cost_price: '',
        selling_price: '',
        product_category: '',
        stock_quantity: 0,
        low_stock_threshold: 5
    });

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    const handleChange = (e) => {
        setProduct({
            ...product,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();

        try {
            setLoading(true);
            setError('');

            await API.post('/products/add', {
                ...product,
                cost_price: Number(product.cost_price),
                selling_price: Number(product.selling_price),
                stock_quantity: Number(product.stock_quantity),
                low_stock_threshold: Number(product.low_stock_threshold)
            });

            await onProductAdded();
            onClose();

        } catch (err) {
            setError(
                err.response?.data?.message ||
                'Unable to add product.'
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="fixed inset-0 bg-black/50 flex
            items-center justify-center z-50 p-4">

            <div className="bg-white w-full max-w-lg rounded-xl
                shadow-xl p-6">

                {/* Header */}
                <div className="flex justify-between
                    items-center mb-6">

                    <div>
                        <h2 className="text-2xl font-bold text-slate-800">
                            Add New Product
                        </h2>

                        <p className="text-sm text-gray-500 mt-1">
                            Enter the product details below
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        className="text-gray-500 hover:text-gray-800
                        text-2xl"
                    >
                        &times;
                    </button>

                </div>

                {/* Form */}
                <form onSubmit={handleSubmit} className="space-y-4">

                    <div>
                        <label className="block text-sm font-medium
                            text-gray-700 mb-1">
                            Product Name
                        </label>

                        <input
                            type="text"
                            name="product_name"
                            value={product.product_name}
                            onChange={handleChange}
                            placeholder="Enter product name"
                            required
                            className="w-full border border-gray-300
                            rounded-lg px-3 py-2.5 outline-none
                            focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div>
                        <label className="block text-sm font-medium
                            text-gray-700 mb-1">
                            Product Category
                        </label>

                        <input
                            type="text"
                            name="product_category"
                            value={product.product_category}
                            onChange={handleChange}
                            placeholder="e.g. Groceries, Electronics"
                            required
                            className="w-full border border-gray-300
                            rounded-lg px-3 py-2.5 outline-none
                            focus:ring-2 focus:ring-blue-500"
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm
                                font-medium text-gray-700 mb-1">
                                Cost Price (₹)
                            </label>

                            <input
                                type="number"
                                name="cost_price"
                                value={product.cost_price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                placeholder="0.00"
                                className="w-full border border-gray-300
                                rounded-lg px-3 py-2.5 outline-none
                                focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm
                                font-medium text-gray-700 mb-1">
                                Selling Price (₹)
                            </label>

                            <input
                                type="number"
                                name="selling_price"
                                value={product.selling_price}
                                onChange={handleChange}
                                min="0"
                                step="0.01"
                                required
                                placeholder="0.00"
                                className="w-full border border-gray-300
                                rounded-lg px-3 py-2.5 outline-none
                                focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    <div className="grid grid-cols-2 gap-4">

                        <div>
                            <label className="block text-sm
                                font-medium text-gray-700 mb-1">
                                Initial Stock
                            </label>

                            <input
                                type="number"
                                name="stock_quantity"
                                value={product.stock_quantity}
                                onChange={handleChange}
                                min="0"
                                required
                                className="w-full border border-gray-300
                                rounded-lg px-3 py-2.5 outline-none
                                focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                        <div>
                            <label className="block text-sm
                                font-medium text-gray-700 mb-1">
                                Low Stock Threshold
                            </label>

                            <input
                                type="number"
                                name="low_stock_threshold"
                                value={product.low_stock_threshold}
                                onChange={handleChange}
                                min="0"
                                required
                                className="w-full border border-gray-300
                                rounded-lg px-3 py-2.5 outline-none
                                focus:ring-2 focus:ring-blue-500"
                            />
                        </div>

                    </div>

                    {error && (
                        <p className="text-red-600 text-sm">
                            {error}
                        </p>
                    )}

                    {/* Buttons */}
                    <div className="flex justify-end gap-3 pt-4">

                        <button
                            type="button"
                            onClick={onClose}
                            className="px-5 py-2.5 rounded-lg
                            border border-gray-300 text-gray-700
                            hover:bg-gray-100"
                        >
                            Cancel
                        </button>

                        <button
                            type="submit"
                            disabled={loading}
                            className="px-5 py-2.5 rounded-lg
                            bg-blue-600 text-white
                            hover:bg-blue-700 disabled:opacity-60"
                        >
                            {loading ? 'Adding...' : 'Add Product'}
                        </button>

                    </div>

                </form>

            </div>

        </div>
    );
}

export default AddProduct;
