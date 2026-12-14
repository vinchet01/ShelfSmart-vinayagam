
import { useState } from 'react';
import Sidebar from './components/Sidebar';
import ProductInventory from './components/ProductInventory';
import Billing from './components/Billing';
import PastBills from './components/PastBills';
import Dashboard from './components/Dashboard';

function App() {

    const [activePage, setActivePage] = useState('items');

    return (
        <div className="flex min-h-screen bg-gray-100">

            <Sidebar
                activePage={activePage}
                setActivePage={setActivePage}
            />

            
<main className="flex-1 p-8">
    {activePage === 'dashboard' ? (
        <Dashboard />
    ) : activePage === 'items' ? (
        <ProductInventory />
    ) : activePage === 'bill' ? (
        <Billing />
    ) : activePage === 'pastBills' ? (
        <PastBills billType="SALE" />
    ) : activePage === 'purchases' ? (
        <PastBills billType="PURCHASE" />
    ) : null}

</main>

        </div>
    );
}

export default App;
