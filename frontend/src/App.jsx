
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import ProductInventory from './components/ProductInventory';
import Billing from './components/Billing';
import PastBills from './components/PastBills';

function App() {

    const [activePage, setActivePage] = useState('items');

    return (
        <div className="flex min-h-screen bg-gray-100">

            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
            />

            <main className="flex-1 p-8">
{activePage === 'items' ? (
    <ProductInventory />
) : activePage === 'bill' ? (
    <Billing />
) : activePage === 'pastBills' ? (
    <PastBills billType="SALE" />
) : activePage === 'purchases' ? (
    <PastBills billType="PURCHASE" />
) : (
    <div>
        <h2 className="text-3xl font-bold text-slate-800">
            Dashboard
        </h2>
        <p className="text-gray-500 mt-2">
            Dashboard will be implemented later.
        </p>
    </div>
)}
            </main>

        </div>
    );
}

export default App;
