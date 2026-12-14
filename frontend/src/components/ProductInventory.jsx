
import { useEffect, useState } from 'react';
import API from '../api/axios';
import AddProduct from './AddProduct';
import EditProduct from './EditProduct';

function ProductInventory() {
    const [confirmEditProduct, setConfirmEditProduct] = useState(null);

const [showAddProduct, setShowAddProduct] = useState(false);
    const [products, setProducts] = useState([]);
    const [search, setSearch] = useState('');
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');
const [selectedProduct, setSelectedProduct] = useState(null);
const [deleteProduct, setDeleteProduct] = useState(null);
const [deleting, setDeleting] = useState(false);
const [deleteError, setDeleteError] = useState('');

// delete a product
const handleDelete = async () => {
    if (!deleteProduct || deleting) return;

    try {
        setDeleting(true);
        setDeleteError('');

        await API.delete(
            `/products/${deleteProduct.product_sku}`
        );

        setProducts((currentProducts) =>
            currentProducts.filter(
                (product) =>
                    product.product_sku !== deleteProduct.product_sku
            )
        );

        setDeleteProduct(null);

    } catch (err) {
        setDeleteError(
            err.response?.data?.message ||
            'Unable to delete product.'
        );
    } finally {
        setDeleting(false);
    }
};

    // Fetch all products
    const fetchProducts = async () => {
        try {
            setLoading(true);
            setError('');

            const response = await API.get('/products');

            setProducts(response.data.products);

        } catch (err) {
            console.error(err);
            setError('Unable to fetch products.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchProducts();
    }, []);

    // Filter products based on search
    const filteredProducts = products.filter((product) => {
        const searchTerm = search.trim().toLowerCase();

        return (
            product.product_name.toLowerCase().includes(searchTerm) ||
            product.product_category.toLowerCase().includes(searchTerm) ||
            String(product.product_sku).includes(searchTerm)
        );
    });

    // Low stock count
    const lowStockCount = products.filter(
        (product) =>
            Number(product.stock_quantity) <=
            Number(product.low_stock_threshold)
    ).length;

    return (
        <div>

            {/* Page Header */}
<div className="flex justify-between items-center mb-8">

    <div>
        <h2 className="text-3xl font-bold text-slate-800">
            Items & Stock
        </h2>

        <p className="text-gray-500 mt-1">
            Manage your products and inventory
        </p>
    </div>

    <div className="flex gap-3">

        <button
            onClick={fetchProducts}
            className="bg-white border border-gray-300
            text-gray-700 px-5 py-2.5 rounded-lg
            hover:bg-gray-50"
        >
            Refresh
        </button>

        <button
            onClick={() => setShowAddProduct(true)}
            className="bg-blue-600 text-white px-5 py-2.5
            rounded-lg hover:bg-blue-700 flex items-center gap-2"
        >
            <span className="text-xl">+</span>
            Add Product
        </button>

    </div>

</div>

            {/* Search and Low Stock */}
            <div className="grid grid-cols-3 gap-5 mb-8">

                <div className="col-span-2 bg-white p-6 rounded-xl
                    shadow-sm border border-gray-200">

                    <div className="relative">

                        <span className="absolute left-4 top-1/2
                            -translate-y-1/2 text-gray-400">
                            🔍
                        </span>

                        <input
                            type="text"
                            placeholder="Search by product name, SKU or category..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                            className="w-full border border-gray-300
                            rounded-lg pl-12 pr-4 py-4 outline-none
                            focus:ring-2 focus:ring-blue-500"
                        />

                    </div>
                </div>

                <div className="bg-white p-6 rounded-xl shadow-sm
                    border border-gray-200">

                    <p className="text-gray-500 text-sm">
                        Low Stock Products
                    </p>

                    <h3 className="text-3xl font-bold mt-2 text-red-600">
                        {lowStockCount}
                    </h3>

                </div>

            </div>

            {/* Product Table */}
            <div className="bg-white rounded-xl shadow-sm
                border border-gray-200">

                <div className="p-6">
                    <h3 className="text-xl font-semibold text-slate-800">
                        Product Inventory
                    </h3>
                </div>

                <div className="overflow-x-auto">

                    <table className="w-full text-left">

                        <thead className="bg-gray-50 text-gray-500 text-sm">
                            <tr>
                                <th className="px-6 py-4">SKU</th>
                                <th className="px-6 py-4">Product Name</th>
                                <th className="px-6 py-4">Category</th>
                                <th className="px-6 py-4">Cost Price</th>
                                <th className="px-6 py-4">Selling Price</th>
                                <th className="px-6 py-4">Stock</th>
                                <th className="px-6 py-4">Status</th>
                                <th className="px-6 py-4">Actions</th>
                            </tr>
                        </thead>

                        <tbody className="divide-y divide-gray-100">

                            {loading ? (

                                <tr>
                                    <td colSpan="7" className="text-center py-10">
                                        Loading products...
                                    </td>
                                </tr>

                            ) : error ? (

                                <tr>
                                    <td colSpan="7" className="text-center py-10 text-red-600">
                                        {error}
                                    </td>
                                </tr>

                            ) : filteredProducts.length === 0 ? (

                                <tr>
                                    <td colSpan="7" className="text-center py-10 text-gray-500">
                                        {search
                                            ? 'No matching products found.'
                                            : 'No products available.'}
                                    </td>
                                </tr>

                            ) : (

                                filteredProducts.map((product) => {

                                    const isLowStock =
                                        Number(product.stock_quantity) <=
                                        Number(product.low_stock_threshold);

                                    return (
                                        <tr
                                            key={product.product_sku}
                                            className="hover:bg-gray-50"
                                        >

                                            <td className="px-6 py-4 text-gray-500">
                                                {product.product_sku}
                                            </td>

                                            <td className="px-6 py-4 font-medium text-slate-800">
                                                {product.product_name}
                                            </td>

                                            <td className="px-6 py-4 text-gray-600">
                                                {product.product_category}
                                            </td>

                                            <td className="px-6 py-4">
                                                ₹{Number(product.cost_price).toFixed(2)}
                                            </td>

                                            <td className="px-6 py-4">
                                                ₹{Number(product.selling_price).toFixed(2)}
                                            </td>

                                            <td className="px-6 py-4 font-semibold">
                                                {product.stock_quantity}
                                            </td>
                                              {/*Status  */}
                                            <td className="px-6 py-4">

                                                <span className={`px-3 py-1 rounded-full
                                                    text-xs font-semibold
                                                    ${isLowStock
                                                        ? 'bg-red-100 text-red-700'
                                                        : 'bg-green-100 text-green-700'}`}
                                                >
                                                    {isLowStock ? 'Low Stock' : 'In Stock'}
                                                </span>

                                            </td>
                                            <td className="px-6 py-4">
    <div className="flex items-center gap-3">

        <button
            onClick={() => setConfirmEditProduct(product)}
            className="text-blue-600 hover:text-blue-800
            font-medium text-sm"
        >
            Edit
        </button>

        <button
            onClick={() => {
                setDeleteError('');
                setDeleteProduct(product);
            }}
            className="text-red-600 hover:text-red-800
            font-medium text-sm"
        >
            Delete
        </button>

    </div>
</td>

                                        </tr>
                                    );
                                })

                            )}

                        </tbody>

                    </table>

                </div>

                <div className="p-4 text-sm text-gray-500 border-t">
                    Showing {filteredProducts.length} of {products.length} products
                </div>

            </div>
{showAddProduct && (
    <AddProduct
        onClose={() => setShowAddProduct(false)}
        onProductAdded={fetchProducts}
    />
)}

{/* Edit Product Modal */}
{selectedProduct && (
    <EditProduct
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        onProductUpdated={fetchProducts}
    />
)}



{/* Delete Confirmation Dialog */}
{deleteProduct && (
    <div className="fixed inset-0 bg-black/50 flex
        items-center justify-center z-50 p-4">

        <div className="bg-white rounded-xl shadow-xl
            w-full max-w-md p-6">

            <div className="flex items-center gap-3 mb-4">

                <div className="bg-red-100 text-red-600
                    rounded-full w-11 h-11 flex items-center
                    justify-center text-xl">
                    !
                </div>

                <h2 className="text-xl font-bold text-slate-800">
                    Delete Product?
                </h2>

            </div>

            <p className="text-gray-600 mb-2">
                Are you sure you want to delete:
            </p>

            <p className="font-semibold text-slate-800 mb-4">
                {deleteProduct.product_name}
                {' '}(SKU: {deleteProduct.product_sku})
            </p>

            <p className="text-sm text-red-600 mb-5">
                This action cannot be undone.
            </p>

            {deleteError && (
                <p className="text-sm text-red-600 mb-4">
                    {deleteError}
                </p>
            )}

            <div className="flex justify-end gap-3">

                <button
                    onClick={() => {
                        if (!deleting) {
                            setDeleteProduct(null);
                        }
                    }}
                    disabled={deleting}
                    className="px-5 py-2.5 rounded-lg border
                    border-gray-300 hover:bg-gray-100
                    disabled:opacity-50"
                >
                    Cancel
                </button>

                <button
                    onClick={handleDelete}
                    disabled={deleting}
                    className="px-5 py-2.5 rounded-lg
                    bg-red-600 text-white hover:bg-red-700
                    disabled:opacity-50"
                >
                    {deleting ? 'Deleting...' : 'Confirm Delete'}
                </button>

            </div>

        </div>
    </div>
)}

{confirmEditProduct && (
    <div className="fixed inset-0 bg-black/50 flex
        items-center justify-center z-50 p-4">

        <div className="bg-white rounded-xl shadow-xl
            w-full max-w-sm p-6">

            <h2 className="text-xl font-bold text-slate-800 mb-3">
                Confirm Edit
            </h2>

            <p className="text-gray-600 mb-6">
                Do you want to edit
                <strong> {confirmEditProduct.product_name}</strong>?
            </p>

            <div className="flex justify-end gap-3">

                <button
                    onClick={() => setConfirmEditProduct(null)}
                    className="px-4 py-2 border rounded-lg
                    hover:bg-gray-100"
                >
                    Cancel
                </button>

                <button
                    onClick={() => {
                        setSelectedProduct(confirmEditProduct);
                        setConfirmEditProduct(null);
                    }}
                    className="px-4 py-2 bg-blue-600
                    text-white rounded-lg hover:bg-blue-700"
                >
                    Yes, Continue
                </button>

            </div>

        </div>
    </div>
)}
        </div>
    );
}

export default ProductInventory;
