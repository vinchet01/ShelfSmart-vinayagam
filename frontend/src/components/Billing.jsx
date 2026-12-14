
import { useState, useEffect } from 'react';

function Billing() {

    const [search, setSearch] = useState('');
    const [searchResults, setSearchResults] = useState([]);
    const [billItems, setBillItems] = useState([]);
    const [loading, setLoading] = useState(false);
const [saving, setSaving] = useState(false);
const [billType, setBillType] = useState('SALE');
const [paymentType, setPaymentType] = useState('CASH');

// Search products from backend
    useEffect(() => {

        if (!search.trim()) {
            setSearchResults([]);
            setLoading(false);
            return;
        }

        let isActive = true;

        const timer = setTimeout(async () => {

            try {
                setLoading(true);

                const response = await fetch(
                    `http://localhost:5000/api/products/search?q=${encodeURIComponent(search)}`
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Search failed');
                }

                if (isActive) {
                    setSearchResults(data.products || []);
                }

            } catch (error) {
                console.error('Search error:', error);
                if (isActive) {
                    setSearchResults([]);
                }

            } finally {
                if (isActive) {
                    setLoading(false);
                }
            }

        }, 300);

        return () => {
            isActive = false;
            clearTimeout(timer);
        };

    }, [search]);


    // Add product to bill
    const addToBill = (product) => {

        if (Number(product.stock_quantity) <= 0) {
            alert('This product is out of stock');
            return;
        }

        setBillItems(prevItems => {

            const existingItem = prevItems.find(
                item => item.product_sku === product.product_sku
            );

            if (existingItem) {

                if (existingItem.quantity >= Number(product.stock_quantity)) {
                    alert('Maximum available stock reached');
                    return prevItems;
                }

                return prevItems.map(item =>
                    item.product_sku === product.product_sku
                        ? { ...item, quantity: item.quantity + 1 }
                        : item
                );
            }

            return [
                ...prevItems,
                {
                    ...product,
                    quantity: 1
                }
            ];
        });

        setSearch('');
        setSearchResults([]);
    };


    // Increase quantity
    const increaseQuantity = (sku) => {

        setBillItems(prevItems =>
            prevItems.map(item => {

                if (item.product_sku === sku) {

                    if (item.quantity >= Number(item.stock_quantity)) {
                        alert('Maximum available stock reached');
                        return item;
                    }

                    return {
                        ...item,
                        quantity: item.quantity + 1
                    };
                }

                return item;
            })
        );
    };


    // Decrease quantity
    const decreaseQuantity = (sku) => {

        setBillItems(prevItems =>
            prevItems.map(item =>
                item.product_sku === sku
                    ? {
                        ...item,
                        quantity: Math.max(1, item.quantity - 1)
                    }
                    : item
            )
        );
    };


    // Remove product from bill
    const removeItem = (sku) => {

        setBillItems(prevItems =>
            prevItems.filter(
                item => item.product_sku !== sku
            )
        );
    };

    const getItemPrice = (item) => {
    return Number(
        billType === 'SALE'
            ? item.selling_price
            : item.cost_price
    );
};

    // Calculate total
    const total = billItems.reduce(
    (sum, item) => sum + getItemPrice(item) * item.quantity,
    0
);


    const formatPrice = (price) => {
        return Number(price).toFixed(2);
    };

    


const saveBill = async () => {
    if (billItems.length === 0) {
        alert('Please add products before saving the bill');
        return;
    }

    const confirmed = window.confirm('Do you want to save this bill?');

    if (!confirmed) return;

    try {
        setSaving(true);

        const response = await fetch(
            'http://localhost:5000/api/billing/save',
            {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json'
                },
                body: JSON.stringify({
    bill_type: billType,
    payment_type: paymentType,
    items: billItems.map(item => ({
        product_sku: item.product_sku,
        quantity: item.quantity
    }))
})
            }
        );

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.message || 'Failed to save bill');
        }

        alert(`Bill #${data.bill.bill_number} saved successfully!`);

        setBillItems([]);
        setSearch('');
        setSearchResults([]);
        setBillType('SALE');
setPaymentType('CASH');

    } catch (error) {
        console.error('Save bill error:', error);
        alert(error.message || 'Something went wrong while saving the bill');
    } finally {
        setSaving(false);
    }
};


    return (

        <div className="space-y-6">

            {/* Header */}
            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Billing
                </h1>

                <p className="text-gray-500 mt-1">
                    Search products and create a bill
                </p>
            </div>

{/* Billing and Payment Options */}
<div className="bg-white p-6 rounded-xl shadow-sm">
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Billing Type
            </label>

            <select
                value={billType}
                onChange={(e) => setBillType(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
                <option value="SALE">Sale</option>
                <option value="PURCHASE">Purchase</option>
            </select>
        </div>

        <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
                Payment Type
            </label>

            <select
                value={paymentType}
                onChange={(e) => setPaymentType(e.target.value)}
                className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
            >
                <option value="CASH">Cash</option>
                <option value="UPI">UPI</option>
                <option value="CARD">Card</option>
            </select>
        </div>

    </div>
</div>

            {/* Product Search */}
            <div className="bg-white p-6 rounded-xl shadow-sm">

                <label className="block text-sm font-medium text-gray-700 mb-2">
                    Search Products
                </label>

                <input
                    type="text"
                    placeholder="Search product by name..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    className="w-full border border-gray-300 rounded-lg px-4 py-3 outline-none focus:ring-2 focus:ring-blue-500"
                />


                {/* Search Results */}
                {search.trim() && (

                    <div className="mt-3 border rounded-lg divide-y">

                        {loading ? (

                            <p className="p-4 text-gray-500">
                                Searching products...
                            </p>

                        ) : searchResults.length > 0 ? (

                            searchResults.map(product => (

                                <button
                                    key={product.product_sku}
                                    onClick={() => addToBill(product)}
                                    disabled={Number(product.stock_quantity) <= 0}
                                    className="w-full flex justify-between items-center p-4 text-left hover:bg-blue-50 disabled:opacity-50 disabled:cursor-not-allowed"
                                >

                                    <div>
                                        <p className="font-medium text-gray-800">
                                            {product.product_name}
                                        </p>

                                        <p className="text-sm text-gray-500">
                                            Stock: {product.stock_quantity}
                                        </p>
                                    </div>

                                    <div className="text-right">
                                        <p className="font-semibold text-blue-600">
₹{formatPrice(
    billType === 'SALE'
        ? product.selling_price
        : product.cost_price
)}                                        </p>

                                        <p className="text-xs text-gray-400">
                                            Click to add
                                        </p>
                                    </div>

                                </button>

                            ))

                        ) : (

                            <p className="p-4 text-gray-500">
                                No products found
                            </p>

                        )}

                    </div>

                )}

            </div>


            {/* Bill Items */}
            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                <div className="p-6 border-b">
                    <h2 className="text-xl font-semibold text-slate-800">
                        Current Bill ({billItems.length} items)
                    </h2>
                </div>


                {billItems.length === 0 ? (

                    <div className="py-16 text-center">

                        <p className="text-gray-400 text-lg">
                            No products added yet
                        </p>

                        <p className="text-gray-400 text-sm mt-2">
                            Search and select products to start billing
                        </p>

                    </div>

                ) : (

                    <div className="overflow-x-auto">

                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-600 text-sm">

                                <tr>
                                    <th className="px-6 py-4">#</th>
                                    <th className="px-6 py-4">Product</th>
                                    <th className="px-6 py-4">Price</th>
                                    <th className="px-6 py-4">Quantity</th>
                                    <th className="px-6 py-4">Amount</th>
                                    <th className="px-6 py-4">Action</th>
                                </tr>

                            </thead>


                            <tbody className="divide-y">

                                {billItems.map((item, index) => (

                                    <tr key={item.product_sku}>

                                        <td className="px-6 py-4 text-gray-500">
                                            {index + 1}
                                        </td>

                                        <td className="px-6 py-4 font-medium text-gray-800">
                                            {item.product_name}
                                        </td>

                                        <td className="px-6 py-4">
₹{formatPrice(getItemPrice(item))}
                                        </td>


                                        {/* Quantity Controls */}
                                        <td className="px-6 py-4">

                                            <div className="flex items-center gap-2">

                                                <button
                                                    onClick={() => decreaseQuantity(item.product_sku)}
                                                    className="w-8 h-8 border rounded-md hover:bg-gray-100"
                                                >
                                                    -
                                                </button>

                                                <span className="font-semibold w-6 text-center">
                                                    {item.quantity}
                                                </span>

                                                <button
                                                    onClick={() => increaseQuantity(item.product_sku)}
                                                    disabled={item.quantity >= Number(item.stock_quantity)}
                                                    className="w-8 h-8 border rounded-md hover:bg-gray-100 disabled:opacity-40"
                                                >
                                                    +
                                                </button>

                                            </div>

                                        </td>


                                        {/* Amount */}
                                        <td className="px-6 py-4 font-semibold">
                                            ₹{formatPrice(getItemPrice(item) * item.quantity)}

                                        </td>


                                        {/* Remove */}
                                        <td className="px-6 py-4">

                                            <button
                                                onClick={() => removeItem(item.product_sku)}
                                                className="text-red-500 hover:text-red-700 font-medium"
                                            >
                                                Remove
                                            </button>

                                        </td>

                                    </tr>

                                ))}

                            </tbody>

                        </table>

                    </div>

                )}


                {/* Bill Total */}
                <div className="border-t bg-gray-50 p-6">

                    <div className="flex justify-between items-center">
<div className="mt-6 flex justify-end">
    <button
        onClick={saveBill}
        disabled={billItems.length === 0 || saving}
        className="bg-blue-600 text-white px-6 py-3 rounded-lg
        font-medium hover:bg-blue-700
        disabled:opacity-50 disabled:cursor-not-allowed"
    >
        {saving ? 'Saving...' : 'Save Bill'}
    </button>
</div>
                        <div>
                            <p className="text-gray-500 text-sm">
                                Total Items: {billItems.length}
                            </p>

                            <p className="text-gray-500 text-sm">
                                Total Quantity: {
                                    billItems.reduce(
                                        (sum, item) => sum + item.quantity,
                                        0
                                    )
                                }
                            </p>
                        </div>

                        <div className="text-right">

                            <p className="text-gray-500 text-sm">
                                Grand Total
                            </p>

                            <p className="text-3xl font-bold text-green-600">
                                ₹{formatPrice(total)}
                            </p>

                        </div>

                    </div>

                </div>

            </div>

        </div>
    );
}

export default Billing;
