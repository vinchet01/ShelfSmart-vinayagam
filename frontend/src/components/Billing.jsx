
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
            {/* Page Header */}
            <div>
                <div className="flex items-center gap-2">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-100 text-blue-700">
                        <span className="text-xl">▤</span>
                    </div>
                    <div>
                        <h1 className="text-2xl font-bold tracking-tight text-slate-800">
                            Billing
                        </h1>
                        <p className="mt-0.5 text-sm text-slate-500">
                            Search products and create a bill
                        </p>
                    </div>
                </div>
            </div>

            {/* Main billing workspace and checkout panel */}
            <div className="grid grid-cols-1 items-start gap-5 xl:grid-cols-[minmax(0,1fr)_320px]">
                {/* Center column: product search and bill items */}
                <div className="min-w-0 space-y-5">
                    {/* Product Search */}
                    <section className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div className="mb-3 flex items-center justify-between gap-3">
                            <div>
                                <h2 className="text-base font-semibold text-slate-800">Add products</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Search by product name to add it to the bill</p>
                            </div>
                            <span className="rounded-full bg-blue-50 px-3 py-1 text-xs font-medium text-blue-700">
                                Product search
                            </span>
                        </div>

                        <div className="relative">
                            <span className="pointer-events-none absolute inset-y-0 left-3 flex items-center text-slate-400">⌕</span>
                            <input
                                type="text"
                                placeholder="Search product by name..."
                                value={search}
                                onChange={(e) => setSearch(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-slate-50 py-3 pl-10 pr-4 text-sm text-slate-800 outline-none transition placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:ring-4 focus:ring-blue-100"
                            />
                        </div>

                        {/* Search Results */}
                        {search.trim() && (
                            <div className="mt-3 max-h-72 overflow-y-auto rounded-lg border border-slate-200 bg-white">
                                {loading ? (
                                    <p className="p-4 text-sm text-slate-500">Searching products...</p>
                                ) : searchResults.length > 0 ? (
                                    searchResults.map(product => (
                                        <button
                                            key={product.product_sku}
                                            onClick={() => addToBill(product)}
                                            disabled={Number(product.stock_quantity) <= 0}
                                            className="flex w-full items-center justify-between gap-4 border-b border-slate-100 p-4 text-left last:border-b-0 hover:bg-blue-50/70 disabled:cursor-not-allowed disabled:opacity-50"
                                        >
                                            <div className="min-w-0">
                                                <p className="truncate text-sm font-semibold text-slate-800">{product.product_name}</p>
                                                <p className="mt-1 text-xs text-slate-500">SKU: {product.product_sku} <span className="mx-1">•</span> Stock: {product.stock_quantity}</p>
                                            </div>
                                            <div className="shrink-0 text-right">
                                                <p className="text-sm font-bold text-blue-700">
                                                    ₹{formatPrice(billType === 'SALE' ? product.selling_price : product.cost_price)}
                                                </p>
                                                <p className="mt-1 text-xs text-slate-400">Click to add</p>
                                            </div>
                                        </button>
                                    ))
                                ) : (
                                    <p className="p-4 text-sm text-slate-500">No products found</p>
                                )}
                            </div>
                        )}
                    </section>

                    {/* Current Bill */}
                    <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
                        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 px-5 py-4">
                            <div>
                                <h2 className="text-base font-semibold text-slate-800">Current bill</h2>
                                <p className="mt-0.5 text-xs text-slate-500">Review products and adjust quantities</p>
                            </div>
                            <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-slate-600">
                                {billItems.length} {billItems.length === 1 ? 'item' : 'items'}
                            </span>
                        </div>

                        {billItems.length === 0 ? (
                            <div className="flex min-h-64 flex-col items-center justify-center px-5 py-12 text-center">
                                <div className="mb-3 flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-2xl text-slate-400">＋</div>
                                <p className="font-medium text-slate-700">No products added yet</p>
                                <p className="mt-1 max-w-xs text-sm text-slate-400">Search for a product above and select it to start creating your bill.</p>
                            </div>
                        ) : (
                            <>
                                {/* Desktop table */}
                                <div className="hidden overflow-x-auto md:block">
                                    <table className="w-full text-left">
                                        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-500">
                                            <tr>
                                                <th className="px-4 py-3">#</th>
                                                <th className="px-4 py-3">Product</th>
                                                <th className="px-4 py-3">Price</th>
                                                <th className="px-4 py-3">Quantity</th>
                                                <th className="px-4 py-3 text-right">Amount</th>
                                                <th className="px-4 py-3 text-right"> </th>
                                            </tr>
                                        </thead>
                                        <tbody className="divide-y divide-slate-100">
                                            {billItems.map((item, index) => (
                                                <tr key={item.product_sku} className="transition hover:bg-slate-50/70">
                                                    <td className="px-4 py-4 text-sm text-slate-400">{index + 1}</td>
                                                    <td className="max-w-52 px-4 py-4">
                                                        <p className="truncate text-sm font-semibold text-slate-800">{item.product_name}</p>
                                                        <p className="mt-1 text-xs text-slate-400">SKU: {item.product_sku}</p>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-4 text-sm text-slate-600">₹{formatPrice(getItemPrice(item))}</td>
                                                    <td className="px-4 py-4">
                                                        <div className="inline-flex items-center rounded-lg border border-slate-200 bg-white">
                                                            <button onClick={() => decreaseQuantity(item.product_sku)} className="h-8 w-8 rounded-l-lg text-slate-600 hover:bg-slate-100" aria-label="Decrease quantity">−</button>
                                                            <span className="w-8 text-center text-sm font-semibold text-slate-800">{item.quantity}</span>
                                                            <button onClick={() => increaseQuantity(item.product_sku)} disabled={item.quantity >= Number(item.stock_quantity)} className="h-8 w-8 rounded-r-lg text-slate-600 hover:bg-slate-100 disabled:cursor-not-allowed disabled:opacity-40" aria-label="Increase quantity">＋</button>
                                                        </div>
                                                    </td>
                                                    <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-bold text-slate-800">₹{formatPrice(getItemPrice(item) * item.quantity)}</td>
                                                    <td className="px-4 py-4 text-right">
                                                        <button onClick={() => removeItem(item.product_sku)} className="rounded-md px-2 py-1 text-xs font-medium text-red-500 hover:bg-red-50 hover:text-red-700">Remove</button>
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>

                                {/* Compact cards on small screens */}
                                <div className="divide-y divide-slate-100 md:hidden">
                                    {billItems.map((item, index) => (
                                        <div key={item.product_sku} className="space-y-3 p-4">
                                            <div className="flex items-start justify-between gap-3">
                                                <div className="min-w-0">
                                                    <p className="text-xs text-slate-400">#{index + 1}</p>
                                                    <p className="mt-0.5 break-words text-sm font-semibold text-slate-800">{item.product_name}</p>
                                                    <p className="mt-1 text-xs text-slate-500">₹{formatPrice(getItemPrice(item))} each</p>
                                                </div>
                                                <p className="shrink-0 text-sm font-bold text-slate-800">₹{formatPrice(getItemPrice(item) * item.quantity)}</p>
                                            </div>
                                            <div className="flex items-center justify-between">
                                                <div className="inline-flex items-center rounded-lg border border-slate-200">
                                                    <button onClick={() => decreaseQuantity(item.product_sku)} className="h-8 w-8 rounded-l-lg hover:bg-slate-100" aria-label="Decrease quantity">−</button>
                                                    <span className="w-8 text-center text-sm font-semibold">{item.quantity}</span>
                                                    <button onClick={() => increaseQuantity(item.product_sku)} disabled={item.quantity >= Number(item.stock_quantity)} className="h-8 w-8 rounded-r-lg hover:bg-slate-100 disabled:opacity-40" aria-label="Increase quantity">＋</button>
                                                </div>
                                                <button onClick={() => removeItem(item.product_sku)} className="text-xs font-medium text-red-500 hover:text-red-700">Remove</button>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </>
                        )}
                    </section>
                </div>

                {/* Right column: totals and checkout */}
                <aside className="space-y-4 xl:sticky xl:top-5">
                    <section className="overflow-hidden rounded-xl bg-slate-900 text-white shadow-lg shadow-slate-900/10">
                        <div className="p-5">
                            <div className="flex items-center justify-between">
                                <p className="text-sm font-medium text-slate-300">Grand total</p>
                                <span className="rounded-full bg-white/10 px-2.5 py-1 text-xs text-slate-300">INR</span>
                            </div>
                            <p className="mt-2 text-3xl font-bold tracking-tight">₹{formatPrice(total)}</p>
                            <div className="mt-5 space-y-3 border-t border-white/10 pt-4 text-sm">
                                <div className="flex justify-between text-slate-300">
                                    <span>Total items</span>
                                    <span className="font-medium text-white">{billItems.length}</span>
                                </div>
                                <div className="flex justify-between text-slate-300">
                                    <span>Total quantity</span>
                                    <span className="font-medium text-white">{billItems.reduce((sum, item) => sum + item.quantity, 0)}</span>
                                </div>
                            </div>
                        </div>
                    </section>

                    <section className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                        <div>
                            <h2 className="text-sm font-semibold text-slate-800">Checkout details</h2>
                            <p className="mt-1 text-xs text-slate-500">Choose the bill and payment type</p>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">Billing type</label>
                            <select
                                value={billType}
                                onChange={(e) => setBillType(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                            >
                                <option value="SALE">Sale</option>
                                <option value="PURCHASE">Purchase</option>
                            </select>
                        </div>

                        <div>
                            <label className="mb-2 block text-sm font-medium text-slate-700">Payment type</label>
                            <select
                                value={paymentType}
                                onChange={(e) => setPaymentType(e.target.value)}
                                className="w-full rounded-lg border border-slate-300 bg-white px-3 py-3 text-sm text-slate-700 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
                            >
                                <option value="CASH">Cash</option>
                                <option value="UPI">UPI</option>
                                <option value="CARD">Card</option>
                            </select>
                        </div>

                        <div className="border-t border-slate-100 pt-4">
                            <div className="mb-4 flex items-center justify-between">
                                <span className="text-sm text-slate-500">Amount to pay</span>
                                <span className="text-lg font-bold text-slate-900">₹{formatPrice(total)}</span>
                            </div>
                            <button
                                onClick={saveBill}
                                disabled={billItems.length === 0 || saving}
                                className="flex w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-5 py-3 font-semibold text-white shadow-sm transition hover:bg-blue-700 focus:outline-none focus:ring-4 focus:ring-blue-200 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                                {saving ? 'Saving bill...' : 'Save Bill'}
                                {!saving && <span aria-hidden="true">→</span>}
                            </button>
                            <p className="mt-3 text-center text-xs text-slate-400">Review the bill before saving</p>
                        </div>
                    </section>
                </aside>
            </div>
        </div>
    );
}

export default Billing;
