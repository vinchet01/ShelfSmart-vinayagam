
import { useEffect, useState } from 'react';

function Dashboard() {

    const [totalSales, setTotalSales] = useState(0);
    const [lowestStock, setLowestStock] = useState([]);
    const [loading, setLoading] = useState(true);
    const [totalProfit, setTotalProfit] = useState(0);


    useEffect(() => {

        const fetchDashboardData = async () => {
            try {
                const response = await fetch(
                    'http://localhost:5000/api/dashboard'
                );

                const data = await response.json();

                if (!response.ok) {
                    throw new Error(
                        data.message || 'Failed to fetch dashboard'
                    );
                }

                setTotalSales(Number(data.totalSales));
                setLowestStock(data.lowestStock || []);
setTotalProfit(Number(data.totalProfit));
            } catch (error) {
                console.error('Dashboard error:', error);
                alert(error.message);
            } finally {
                setLoading(false);
            }
        };

        fetchDashboardData();

    }, []);

    const formatPrice = (price) =>
        Number(price).toLocaleString('en-IN', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        });

    return (
        <div className="space-y-8">

            {/* Dashboard Heading */}
            <div>
                <h1 className="text-3xl font-bold text-slate-800">
                    Dashboard
                </h1>

                <p className="text-gray-500 mt-1">
                    Overview of your shop's performance
                </p>
            </div>

            {loading ? (
                <p className="text-gray-500">
                    Loading dashboard...
                </p>
            ) : (
                <>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

    {/* Today's Sales */}
    <div className="bg-white rounded-xl shadow-sm p-6">

        <p className="text-gray-500 text-sm font-medium">
            Today's Total Sales
        </p>

        <h2 className="text-3xl font-bold text-green-600 mt-3">
            ₹{formatPrice(totalSales)}
        </h2>

        <p className="text-gray-400 text-sm mt-2">
            Total sales for today
        </p>

    </div>

    {/* Today's Profit */}
    <div className="bg-white rounded-xl shadow-sm p-6">

        <p className="text-gray-500 text-sm font-medium">
            Today's Total Profit
        </p>

        <h2 className="text-3xl font-bold text-blue-600 mt-3">
            ₹{formatPrice(totalProfit)}
        </h2>

        <p className="text-gray-400 text-sm mt-2">
            Profit earned from today's sales
        </p>

    </div>

</div>
                    {/* Lowest Stock */}
                    <div className="bg-white rounded-xl shadow-sm overflow-hidden">

                        <div className="p-6 border-b">
                            <h2 className="text-xl font-semibold text-slate-800">
                                5 Lowest Stock Items
                            </h2>

                            <p className="text-gray-500 text-sm mt-1">
                                Products with the lowest available quantity
                            </p>
                        </div>

                        {lowestStock.length === 0 ? (
                            <p className="p-6 text-gray-400 text-center">
                                No products found
                            </p>
                        ) : (
                            <div className="overflow-x-auto">

                                <table className="w-full text-left">

                                    <thead className="bg-gray-50 text-gray-600 text-sm">
                                        <tr>
                                            <th className="px-6 py-4">Product</th>
                                            <th className="px-6 py-4">Available Stock</th>
                                            <th className="px-6 py-4">Low Stock Threshold</th>
                                            <th className="px-6 py-4">Status</th>
                                        </tr>
                                    </thead>

                                    <tbody className="divide-y">

                                        {lowestStock.map(product => {

                                            const isLow =
                                                product.stock_quantity <=
                                                product.low_stock_threshold;

                                            return (
                                                <tr
                                                    key={product.product_sku}
                                                    className="hover:bg-gray-50"
                                                >

                                                    <td className="px-6 py-4 font-medium text-slate-800">
                                                        {product.product_name}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {product.stock_quantity}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        {product.low_stock_threshold}
                                                    </td>

                                                    <td className="px-6 py-4">
                                                        <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                                                            isLow
                                                                ? 'bg-red-100 text-red-700'
                                                                : 'bg-green-100 text-green-700'
                                                        }`}>
                                                            {isLow ? 'Low Stock' : 'In Stock'}
                                                        </span>
                                                    </td>

                                                </tr>
                                            );
                                        })}

                                    </tbody>

                                </table>

                            </div>
                        )}

                    </div>

                </>
            )}

        </div>
    );
}

export default Dashboard;
