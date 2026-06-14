// src/pages/InventoryPage.jsx
import Inventory from '../components/Inventory';

export default function InventoryPage({ inventory, setInventory }) {
    return (
        <div className="page-container">
            <div className="flex-between" style={{ marginBottom: '2rem' }}>
                <div>
                    <h1>Lens Blanks Inventory</h1>
                    <p className="subtitle" style={{ margin: 0 }}>Monitor lens blank stock levels, search powers, and perform lab restocking</p>
                </div>
            </div>

            <Inventory inventory={inventory} setInventory={setInventory} />
        </div>
    );
}
