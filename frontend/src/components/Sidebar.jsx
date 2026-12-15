
function Sidebar({ activePage, setActivePage }) {

    return (
        <aside className="w-64 bg-[#123B3A] text-white
            min-h-screen p-5 shrink-0">

            <h1 className="text-2xl font-bold mb-10">
                ShelfSmart
            </h1>

            <p className="text-xs text-teal-200/70 mb-4">
                MAIN MENU
            </p>

            <nav className="space-y-2">

                <button
                    onClick={() => setActivePage('dashboard')}
                    className={`w-full text-left px-4 py-3 rounded-lg
                    ${activePage === 'dashboard'
                        ? 'bg-teal-600 shadow-sm'
                        : 'hover:bg-[#1D5552]'}`}
                >
                    ▦ &nbsp; Dashboard
                </button>


                <button
                    onClick={() => setActivePage('items')}
                    className={`w-full text-left px-4 py-3 rounded-lg
                    ${activePage === 'items'
                        ? 'bg-teal-600 shadow-sm'
                        : 'hover:bg-[#1D5552]'}`}
                >
                    ▣ &nbsp; Items & Stock
                </button>


                <button
    onClick={() => setActivePage('bill')}
    className={`w-full text-left px-4 py-3 rounded-lg
    ${activePage === 'bill'
        ? 'bg-teal-600 shadow-sm'
        : 'hover:bg-[#1D5552]'}`}
>
    🧾 &nbsp; Billing
</button>


<button
    onClick={() => setActivePage('pastBills')}
    className={`w-full text-left px-4 py-3 rounded-lg
    ${activePage === 'pastBills'
        ? 'bg-teal-600 shadow-sm'
        : 'hover:bg-[#1D5552]'}`}
>
    📜 &nbsp; Past Bills
</button>

<button
    onClick={() => setActivePage('purchases')}
    className={`w-full text-left px-4 py-3 rounded-lg
    ${activePage === 'purchases'
        ? 'bg-teal-600 shadow-sm'
        : 'hover:bg-[#1D5552]'}`}
>
    📦 &nbsp; Purchases
</button>

            </nav>
<div className="absolute bottom-20">
    Made by Vinayagam Chetiyar
</div>
            <div className="absolute bottom-5 text-xs text-teal-200/60">
                ShelfSmart v1.0
            </div>

        </aside>
    );
}

export default Sidebar;
