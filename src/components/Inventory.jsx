// src/components/Inventory.jsx
import { useState } from 'react';
import { AlertCircle, CheckCircle, Grid, List } from 'lucide-react';
import { saveInventory } from '../utils/storage';

export default function Inventory({ inventory, setInventory }) {
  const [selectedMaterial, setSelectedMaterial] = useState('CR-39');
  const [selectedType, setSelectedType] = useState('Single Vision');
  const [viewMode, setViewMode] = useState('grid'); // 'grid' (Matrix) or 'list' (Classic Table)
  const [editingItem, setEditingItem] = useState(null);
  const [restockAmount, setRestockAmount] = useState(10);

  // Compute metrics
  const totalItemsCount = inventory.reduce((sum, item) => sum + item.quantity, 0);
  const lowStockItems = inventory.filter(item => item.quantity > 0 && item.quantity <= item.reorderLevel);
  const outOfStockItems = inventory.filter(item => item.quantity === 0);

  // Distinct parameters in inventory
  const materials = [...new Set(inventory.map(i => i.material))];
  const types = [...new Set(inventory.map(i => i.type))];

  // Grid definition
  const sphereValues = [+2.00, +1.50, +1.00, 0.00, -1.50, -2.00, -3.00, -4.00, -6.00];
  const cylinderValues = [0.00, -0.50, -1.00, -1.50, -2.00];

  // Save restocking changes
  const handleRestockSave = (e) => {
    e.preventDefault();
    if (!editingItem) return;

    const updated = inventory.map(item => {
      if (item.id !== editingItem.id) return item;
      return {
        ...item,
        quantity: item.quantity + parseInt(restockAmount, 10)
      };
    });

    setInventory(updated);
    saveInventory(updated);
    setEditingItem(null);
  };

  // Helper to find inventory item for SPH/CYL pair in current filter
  const getMatrixItem = (sph, cyl) => {
    return inventory.find(item => 
      item.sph === sph && 
      item.cyl === cyl && 
      item.material === selectedMaterial &&
      item.type === selectedType
    ) || null;
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '2rem' }}>
      
      {/* Dynamic Inventory KPI Summary */}
      <div className="grid-3">
        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(79, 70, 229, 0.08)', padding: '0.75rem', borderRadius: '12px', color: 'var(--primary)' }}>
            <CheckCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Active Stock In Lab</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0 }}>{totalItemsCount} blanks</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(217, 119, 6, 0.08)', padding: '0.75rem', borderRadius: '12px', color: 'var(--status-warning)' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Low Stock Warn Flags</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--status-warning)' }}>{lowStockItems.length} powers</h4>
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', alignItems: 'center', gap: '1.25rem' }}>
          <div style={{ background: 'rgba(225, 29, 72, 0.08)', padding: '0.75rem', borderRadius: '12px', color: 'var(--status-critical)' }}>
            <AlertCircle size={24} />
          </div>
          <div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Out of Stock Blanks</span>
            <h4 style={{ fontSize: '1.5rem', fontWeight: '800', margin: 0, color: 'var(--status-critical)' }}>{outOfStockItems.length} powers</h4>
          </div>
        </div>
      </div>

      {/* Catalog Search & Layout Toggle Panel */}
      <div className="glass-panel" style={{ padding: '1.25rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
        <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <div className="flex-align">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Catalog Type</span>
            <select 
              value={selectedType} 
              onChange={(e) => setSelectedType(e.target.value)}
              className="form-select"
              style={{ width: '160px', padding: '0.4rem' }}
            >
              {types.map(t => <option key={t} value={t}>{t}</option>)}
            </select>
          </div>

          <div className="flex-align">
            <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', fontWeight: '600' }}>Material Grade</span>
            <select 
              value={selectedMaterial} 
              onChange={(e) => setSelectedMaterial(e.target.value)}
              className="form-select"
              style={{ width: '180px', padding: '0.4rem' }}
            >
              {materials.map(m => <option key={m} value={m}>{m}</option>)}
            </select>
          </div>
        </div>

        {/* View Mode Toggle Buttons */}
        <div className="glass-panel flex-align" style={{ padding: '0.2rem', gap: '0.2rem', borderRadius: '8px', background: '#fff', border: '1px solid #cbd5e1' }}>
          <button 
            onClick={() => setViewMode('grid')}
            className="btn"
            style={{
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
              background: viewMode === 'grid' ? '#f1f5f9' : 'transparent',
              borderColor: viewMode === 'grid' ? '#e2e8f0' : 'transparent',
              color: 'var(--text-primary)'
            }}
          >
            <Grid size={14} /> Matrix Grid
          </button>
          <button 
            onClick={() => setViewMode('list')}
            className="btn"
            style={{
              padding: '0.35rem 0.75rem',
              fontSize: '0.75rem',
              background: viewMode === 'list' ? '#f1f5f9' : 'transparent',
              borderColor: viewMode === 'list' ? '#e2e8f0' : 'transparent',
              color: 'var(--text-primary)'
            }}
          >
            <List size={14} /> Power Registry
          </button>
        </div>
      </div>

      {/* 2D Matrix Grid Display */}
      {viewMode === 'grid' ? (
        <div className="glass-panel" style={{ padding: '2rem', display: 'flex', flexDirection: 'column', gap: '1rem', overflowX: 'auto' }}>
          <div>
            <h3 style={{ fontSize: '1.1rem', margin: 0 }}>2D Lens Blanks Matrix</h3>
            <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: '0.1rem 0 1rem' }}>
              Horizontal Axis: Cylinder (CYL) | Vertical Axis: Sphere (SPH)
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: `80px repeat(${cylinderValues.length}, 1fr)`, gap: '0.5rem', minWidth: '800px' }}>
            
            {/* Corner header element */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f8fafc', borderRadius: '6px', fontSize: '0.75rem', fontWeight: '700', border: '1px solid var(--border-color)', color: 'var(--text-secondary)' }}>
              SPH \ CYL
            </div>

            {/* CYL columns labels */}
            {cylinderValues.map(cyl => (
              <div 
                key={cyl} 
                style={{ 
                  padding: '0.5rem', background: '#f8fafc', borderRadius: '6px', 
                  fontSize: '0.75rem', fontWeight: '700', textAlign: 'center', 
                  border: '1px solid var(--border-color)', color: 'var(--text-secondary)' 
                }}
              >
                {cyl === 0 ? '0.00' : cyl.toFixed(2)}
              </div>
            ))}

            {/* SPH Row loops */}
            {sphereValues.map(sph => {
              const rowElements = [
                // SPH Label on Left
                <div 
                  key={`sph-${sph}`} 
                  style={{ 
                    padding: '0.75rem 0.5rem', background: '#f8fafc', borderRadius: '6px', 
                    fontSize: '0.75rem', fontWeight: '700', textAlign: 'center', 
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    border: '1px solid var(--border-color)', color: 'var(--text-secondary)' 
                  }}
                >
                  {sph > 0 ? `+${sph.toFixed(2)}` : sph.toFixed(2)}
                </div>
              ];

              // Cells loops
              cylinderValues.forEach(cyl => {
                const item = getMatrixItem(sph, cyl);
                const hasItem = item !== null;
                const isOutOfStock = hasItem && item.quantity === 0;
                const isLowStock = hasItem && item.quantity > 0 && item.quantity <= item.reorderLevel;

                let cellBg = 'rgba(0, 0, 0, 0.02)';
                let cellColor = 'var(--text-muted)';
                let label = '—';

                if (hasItem) {
                  label = item.quantity;
                  if (isOutOfStock) {
                    cellBg = 'var(--status-critical-bg)';
                    cellColor = 'var(--status-critical)';
                  } else if (isLowStock) {
                    cellBg = 'var(--status-warning-bg)';
                    cellColor = 'var(--status-warning)';
                  } else {
                    cellBg = 'var(--status-safe-bg)';
                    cellColor = 'var(--status-safe)';
                  }
                }
                const cellBorder = hasItem
                  ? isOutOfStock
                    ? '1px solid rgba(225, 29, 72, 0.2)'
                    : isLowStock
                      ? '1px solid rgba(217, 119, 6, 0.2)'
                      : '1px solid rgba(5, 150, 105, 0.2)'
                  : '1px dashed #cbd5e1';

                rowElements.push(
                  <div 
                    key={`${sph}-${cyl}`}
                    onClick={() => hasItem && setEditingItem(item)}
                    style={{ 
                      background: cellBg, 
                      border: cellBorder,
                      borderRadius: '8px',
                      display: 'flex',
                      flexDirection: 'column',
                      alignItems: 'center',
                      justifyContent: 'center',
                      padding: '0.5rem',
                      cursor: hasItem ? 'pointer' : 'default',
                      transition: 'all 0.2s ease',
                      minHeight: '60px'
                    }}
                    className={hasItem ? 'glass-panel-hover' : ''}
                    title={hasItem ? `Click to Restock SPH: ${sph} CYL: ${cyl}` : 'Power blank unmapped'}
                  >
                    <span style={{ fontSize: '0.95rem', fontWeight: '800', color: cellColor }}>
                      {label}
                    </span>
                    {hasItem && (
                      <span style={{ fontSize: '0.6rem', color: 'var(--text-secondary)', marginTop: '0.1rem' }}>
                        {isOutOfStock ? 'OUT' : isLowStock ? 'LOW' : 'OK'}
                      </span>
                    )}
                  </div>
                );
              });

              return rowElements;
            })}

          </div>
        </div>
      ) : (
        /* Classic List Registry Display */
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>Active Registry Listing</h3>
          <div className="table-container">
            <table className="custom-table">
              <thead>
                <tr>
                  <th>SKU Code</th>
                  <th>Sphere (SPH)</th>
                  <th>Cylinder (CYL)</th>
                  <th>Lens Type</th>
                  <th>Material Grade</th>
                  <th>Quantity</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {inventory.filter(i => i.material === selectedMaterial && i.type === selectedType).map(item => {
                  const isOutOfStock = item.quantity === 0;
                  const isLowStock = item.quantity > 0 && item.quantity <= item.reorderLevel;

                  return (
                    <tr key={item.id}>
                      <td style={{ fontFamily: 'var(--mono-font)', fontWeight: '600' }}>{item.id}</td>
                      <td>{item.sph > 0 ? `+${item.sph.toFixed(2)}` : item.sph.toFixed(2)}</td>
                      <td>{item.cyl > 0 ? `+${item.cyl.toFixed(2)}` : item.cyl.toFixed(2)}</td>
                      <td>{item.type}</td>
                      <td>{item.material}</td>
                      <td>
                        <span className={`badge ${
                          isOutOfStock ? 'badge-critical' :
                          isLowStock ? 'badge-warning' : 'badge-safe'
                        }`} style={{ fontSize: '0.75rem', minWidth: '60px', justifyContent: 'center' }}>
                          {item.quantity} units
                        </span>
                      </td>
                      <td>
                        <button 
                          onClick={() => setEditingItem(item)}
                          className="btn btn-secondary flex-align"
                          style={{ padding: '0.3rem 0.6rem', fontSize: '0.75rem' }}
                        >
                          Restock
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Restock Modal popup */}
      {editingItem && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <form onSubmit={handleRestockSave} className="glass-panel" style={{ padding: '2rem', maxWidth: '400px', width: '90%', background: 'var(--bg-secondary)' }}>
            <h2>Restock Lens Blank</h2>
            <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)' }} className="mb-2">
              SKU: {editingItem.id} ({editingItem.material} {editingItem.type})
            </p>
            <div style={{ fontSize: '0.9rem', marginBottom: '1.5rem', background: '#f8fafc', padding: '0.75rem', borderRadius: '8px', border: '1px solid var(--border-color)' }}>
              Sphere (SPH): <strong>{editingItem.sph > 0 ? `+${editingItem.sph.toFixed(2)}` : editingItem.sph.toFixed(2)}</strong><br/>
              Cylinder (CYL): <strong>{editingItem.cyl.toFixed(2)}</strong><br/>
              Current Quantity: <strong>{editingItem.quantity}</strong> units.
            </div>

            <div className="form-group">
              <label className="form-label">Quantity to add:</label>
              <input 
                type="number" 
                min="1" 
                required 
                value={restockAmount} 
                onChange={(e) => setRestockAmount(e.target.value)} 
                className="form-input" 
              />
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '2rem' }}>
              <button type="button" onClick={() => setEditingItem(null)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary">Add Units</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
