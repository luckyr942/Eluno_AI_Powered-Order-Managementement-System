// src/pages/OrdersPage.jsx
import { useState } from 'react';
import OrdersTable from '../components/OrdersTable';
import KanbanBoard from '../components/KanbanBoard';
import { List, Kanban, Plus, Filter } from 'lucide-react';
import { PRODUCTION_STAGES } from '../utils/tatEngine';

export default function OrdersPage({ orders, setOrders, inventory, setActiveTab }) {
  const [viewMode, setViewMode] = useState('list'); // 'list' or 'kanban'
  
  // Filter States (Lenskart / Titan requirements)
  const [statusFilter, setStatusFilter] = useState('All');
  const [typeFilter, setTypeFilter] = useState('All');
  const [storeFilter, setStoreFilter] = useState('All');

  const storeLocations = ["All", "Mumbai - Bandra", "Delhi - Connaught Place", "Bangalore - Indiranagar", "Online Store"];
  const lensTypes = ["All", "Single Vision", "Progressive"];

  // Filter logic
  const filteredOrders = orders.filter(order => {
    const matchStatus = statusFilter === 'All' || order.status === statusFilter;
    const matchType = typeFilter === 'All' || order.lensType === typeFilter;
    const matchStore = storeFilter === 'All' || order.storeLocation === storeFilter;
    return matchStatus && matchType && matchStore;
  });

  return (
    <div className="page-container">
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Order Logistics Flow</h1>
          <p className="subtitle" style={{ margin: 0 }}>Advance orders through lab departments or manage statuses visually</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem' }}>
          
          {/* View Mode Toggle Buttons */}
          <div className="glass-panel flex-align" style={{ padding: '0.25rem', gap: '0.25rem', borderRadius: '10px', background: '#fff', border: '1px solid #cbd5e1' }}>
            <button 
              onClick={() => setViewMode('list')}
              className="btn"
              style={{
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                background: viewMode === 'list' ? '#f1f5f9' : 'transparent',
                borderColor: viewMode === 'list' ? '#e2e8f0' : 'transparent',
                color: 'var(--text-primary)'
              }}
            >
              <List size={16} />
              Table List
            </button>
            <button 
              onClick={() => setViewMode('kanban')}
              className="btn"
              style={{
                padding: '0.4rem 0.8rem',
                fontSize: '0.8rem',
                background: viewMode === 'kanban' ? '#f1f5f9' : 'transparent',
                borderColor: viewMode === 'kanban' ? '#e2e8f0' : 'transparent',
                color: 'var(--text-primary)'
              }}
            >
              <Kanban size={16} />
              Kanban Board
            </button>
          </div>

          <button onClick={() => setActiveTab('ocr')} className="btn btn-primary">
            <Plus size={16} />
            Scan Prescription
          </button>
        </div>
      </div>

      {/* Filter Control Box */}
      <div className="glass-panel" style={{ padding: '1.25rem', marginBottom: '1.5rem', display: 'flex', gap: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
          <Filter size={18} style={{ color: 'var(--primary)' }} />
          <span style={{ fontSize: '0.9rem', fontWeight: '600' }}>Filter Queue:</span>
        </div>
        
        <div className="flex-align" style={{ gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Status:</span>
          <select 
            value={statusFilter} 
            onChange={(e) => setStatusFilter(e.target.value)} 
            className="form-select"
            style={{ width: '150px', padding: '0.4rem' }}
          >
            <option value="All">All Stages</option>
            {PRODUCTION_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
          </select>
        </div>

        <div className="flex-align" style={{ gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Lens Type:</span>
          <select 
            value={typeFilter} 
            onChange={(e) => setTypeFilter(e.target.value)} 
            className="form-select"
            style={{ width: '150px', padding: '0.4rem' }}
          >
            {lensTypes.map(t => <option key={t} value={t}>{t}</option>)}
          </select>
        </div>

        <div className="flex-align" style={{ gap: '0.5rem' }}>
          <span style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>Store Location:</span>
          <select 
            value={storeFilter} 
            onChange={(e) => setStoreFilter(e.target.value)} 
            className="form-select"
            style={{ width: '200px', padding: '0.4rem' }}
          >
            {storeLocations.map(l => <option key={l} value={l}>{l}</option>)}
          </select>
        </div>

        <div style={{ marginLeft: 'auto', fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
          Showing <strong>{filteredOrders.length}</strong> of <strong>{orders.length}</strong> jobs
        </div>
      </div>

      {viewMode === 'list' ? (
        <OrdersTable 
          orders={filteredOrders} 
          allOrders={orders}
          setOrders={setOrders} 
          inventory={inventory}
        />
      ) : (
        <KanbanBoard 
          orders={filteredOrders} 
          allOrders={orders}
          setOrders={setOrders}
        />
      )}
    </div>
  );
}
