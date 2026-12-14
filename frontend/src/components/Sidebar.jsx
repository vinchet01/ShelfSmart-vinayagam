
function Sidebar({ activePage, setActivePage }) {

    return (
        <aside className="w-64 bg-slate-900 text-white
            min-h-screen p-5 shrink-0">

            <h1 className="text-2xl font-bold mb-10">
                ShelfSmart
            </h1>

            <p className="text-xs text-slate-400 mb-4">
                MAIN MENU
            </p>

            <nav className="space-y-2">

                <button
                    onClick={() => setActivePage('dashboard')}
                    className={`w-full text-left px-4 py-3 rounded-lg
                    ${activePage === 'dashboard'
                        ? 'bg-blue-600'
                        : 'hover:bg-slate-800'}`}
                >
                    ▦ &nbsp; Dashboard
                </button>


                <button
                    onClick={() => setActivePage('items')}
                    className={`w-full text-left px-4 py-3 rounded-lg
                    ${activePage === 'items'
                        ? 'bg-blue-600'
                        : 'hover:bg-slate-800'}`}
                >
                    ▣ &nbsp; Items & Stock
                </button>


                <button
    onClick={() => setActivePage('bill')}
    className={`w-full text-left px-4 py-3 rounded-lg
    ${activePage === 'bill'
        ? 'bg-blue-600'
        : 'hover:bg-slate-800'}`}
>
    🧾 &nbsp; Billing
</button>


<button
    onClick={() => setActivePage('pastBills')}
    className={`w-full text-left px-4 py-3 rounded-lg
    ${activePage === 'pastBills'
        ? 'bg-blue-600'
        : 'hover:bg-slate-800'}`}
>
    📜 &nbsp; Past Bills
</button>

<button
    onClick={() => setActivePage('purchases')}
    className={`w-full text-left px-4 py-3 rounded-lg
    ${activePage === 'purchases'
        ? 'bg-blue-600'
        : 'hover:bg-slate-800'}`}
>
    📦 &nbsp; Purchases
</button>

            </nav>

            <div className="absolute bottom-5 text-xs text-slate-500">
                ShelfSmart v1.0
            </div>

        </aside>
    );
}

export default Sidebar;
