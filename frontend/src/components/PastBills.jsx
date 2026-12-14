
import { useEffect, useState, Fragment } from 'react';

function PastBills({ billType }) {
        const [bills, setBills] = useState([]);
    const [loading, setLoading] = useState(true);
    const [expandedBill, setExpandedBill] = useState(null);
    const [billItems, setBillItems] = useState({});
    const [loadingBill, setLoadingBill] = useState(null);

    // Fetch all past bills
    useEffect(() => {
        const fetchBills = async () => {
            try {
                const response = await fetch(
`http://localhost:5000/api/billing/past?type=${billType}`

);

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(data.message || 'Failed to fetch bills');
                }

                setBills(data.bills || []);
            } catch (error) {
                console.error('Fetch bills error:', error);
                alert(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchBills();
}, [billType]);

    // Expand or collapse a bill
    const toggleBill = async (billNumber) => {
        if (expandedBill === billNumber) {
            setExpandedBill(null);
            return;
        }

        setExpandedBill(billNumber);

        // Don't fetch again if products are already loaded
        if (billItems[billNumber]) return;

        try {
            setLoadingBill(billNumber);

            const response = await fetch(
                `http://localhost:5000/api/billing/${billNumber}/items`
            );

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || 'Failed to fetch bill items');
            }

            setBillItems(prev => ({
                ...prev,
                [billNumber]: data.items || []
            }));

        } catch (error) {
            console.error('Fetch bill items error:', error);
            alert(error.message);
            setExpandedBill(null);
        } finally {
            setLoadingBill(null);
        }
    };

    const formatPrice = (price) => Number(price).toFixed(2);

    return (
        <div className="space-y-6">

            <div>
                <h1 className="text-3xl font-bold text-slate-800">
    {billType === 'SALE' ? 'Past Bills' : 'Purchases'}
</h1>
                <p className="text-gray-500 mt-1">
    {billType === 'SALE'
        ? 'View your previously saved sales bills'
        : 'View your previously saved purchase bills'}
</p>
            </div>

            <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                {loading ? (
                    <p className="p-6 text-gray-500">Loading bills...</p>
                ) : bills.length === 0 ? (
                    <p className="p-10 text-center text-gray-400">
                        No past bills found
                    </p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left">

                            <thead className="bg-gray-50 text-gray-600 text-sm">
                                <tr>
                                    <th className="px-6 py-4">Bill No.</th>
                                    <th className="px-6 py-4">Date</th>
                                    <th className="px-6 py-4">Type</th>
                                    <th className="px-6 py-4">Payment</th>
                                    <th className="px-6 py-4">Total</th>
                                    <th className="px-6 py-4"></th>
                                </tr>
                            </thead>

                            <tbody className="divide-y">
                                {bills.map(bill => (
                                    <Fragment key={bill.bill_number}>

                                        <tr
                                            onClick={() => toggleBill(bill.bill_number)}
                                            className="cursor-pointer hover:bg-blue-50"
                                        >
                                            <td className="px-6 py-4 font-medium">
                                                #{bill.bill_number}
                                            </td>

                                            <td className="px-6 py-4">
                                                {new Date(bill.bill_date).toLocaleString()}
                                            </td>

                                            <td className="px-6 py-4">
                                                {bill.bill_type}
                                            </td>

                                            <td className="px-6 py-4">
                                                {bill.payment_type}
                                            </td>

                                            <td className="px-6 py-4 font-semibold">
                                                ₹{formatPrice(bill.total_amount)}
                                            </td>

                                            <td className="px-6 py-4">
    <button
        onClick={(e) => {
            e.stopPropagation();
            toggleBill(bill.bill_number);
        }}
        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
    >
        {expandedBill === bill.bill_number
            ? 'Hide Details'
            : 'View Details'}
    </button>
</td>
                                        </tr>

                                        {expandedBill === bill.bill_number && (
                                            <tr>
                                                <td colSpan="6" className="bg-gray-50 px-8 py-5">

                                                    {loadingBill === bill.bill_number ? (
                                                        <p className="text-gray-500">
                                                            Loading products...
                                                        </p>
                                                    ) : (
                                                        <table className="w-full text-left">

                                                            <thead>
                                                                <tr className="text-gray-500 text-sm">
                                                                    <th className="py-2">Product</th>
                                                                    <th className="py-2">Quantity</th>
                                                                    <th className="py-2">Unit Price</th>
                                                                    <th className="py-2">Amount</th>
                                                                </tr>
                                                            </thead>

                                                            <tbody>
                                                                {(billItems[bill.bill_number] || []).map(item => (
                                                                    <tr
                                                                        key={item.product_sku}
                                                                        className="border-t"
                                                                    >
                                                                        <td className="py-3">
                                                                            {item.product_name}
                                                                        </td>

                                                                        <td className="py-3">
                                                                            {item.quantity}
                                                                        </td>

                                                                        <td className="py-3">
                                                                            ₹{formatPrice(item.unit_price)}
                                                                        </td>

                                                                        <td className="py-3 font-medium">
                                                                            ₹{formatPrice(item.item_total)}
                                                                        </td>
                                                                    </tr>
                                                                ))}
                                                            </tbody>

                                                        </table>
                                                    )}

                                                </td>
                                            </tr>
                                        )}

                                    </Fragment>
                                ))}
                            </tbody>

                        </table>
                    </div>
                )}

            </div>
        </div>
    );
}

export default PastBills;
