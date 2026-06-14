// src/components/Navbar.jsx
import { 
  LayoutDashboard, 
  ShoppingBag, 
  Boxes, 
  AlertTriangle, 
  ScanLine, 
  RefreshCw,
  TrendingUp
} from 'lucide-react';
import Simulator from './Simulator';

export default function Navbar({ 
  activeTab, 
  setActiveTab, 
  alertCount, 
  onResetData,
  orders,
  setOrders,
  inventory
}) {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { id: 'orders', label: 'Orders Flow', icon: ShoppingBag },
    { id: 'inventory', label: 'Lens Inventory', icon: Boxes },
    { id: 'alerts', label: 'Alert Center', icon: AlertTriangle, badge: alertCount },
    { id: 'ocr', label: 'Prescription Scanner', icon: ScanLine },
  ];

  return (
    <aside className="glass-panel" style={{ width: '260px', height: '100vh', display: 'flex', flexDirection: 'column', padding: '1rem', borderRadius: '0', borderLeft: 'none', borderTop: 'none', borderBottom: 'none' }}>
      <div className="flex-align" style={{ gap: '0.75rem', marginBottom: '1.75rem', padding: '0.35rem 0.25rem' }}>
        <div style={{ background: 'var(--primary)', width: '34px', height: '34px', borderRadius: '5px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <TrendingUp size={20} color="white" />
        </div>
        <div>
          <h2 style={{ fontSize: '1.05rem', margin: 0, fontWeight: '750', color: 'var(--text-primary)' }}>ELUNO OMS</h2>
          <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', display: 'block', marginTop: '-2px' }}>Lab Operations</span>
        </div>
      </div>

      <nav style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', flex: 1, overflowY: 'auto', paddingRight: '0.25rem', marginBottom: '1rem' }}>
        {menuItems.map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id)}
              className="btn"
              style={{
                justifyContent: 'flex-start',
                width: '100%',
                padding: '0.62rem 0.75rem',
                background: isActive ? '#eef4ff' : 'transparent',
                borderColor: isActive ? '#c8d9f6' : 'transparent',
                color: isActive ? 'var(--text-primary)' : 'var(--text-secondary)',
                borderRadius: '5px',
              }}
            >
              <Icon size={18} style={{ color: isActive ? 'var(--primary)' : 'inherit' }} />
              <span>{item.label}</span>
              {item.badge > 0 && (
                <span className="badge badge-critical" style={{ marginLeft: 'auto', padding: '0.1rem 0.5rem', fontSize: '0.7rem' }}>
                  {item.badge}
                </span>
              )}
            </button>
          );
        })}

        {/* Integrated Lab Simulation Widget */}
        <Simulator orders={orders} setOrders={setOrders} inventory={inventory} />
      </nav>

      <div style={{ borderTop: '1px solid var(--border-color)', paddingTop: '1.25rem', marginTop: 'auto' }}>
        <button 
          onClick={onResetData}
          className="btn btn-secondary" 
          style={{ width: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem', fontSize: '0.8rem', padding: '0.5rem' }}
        >
          <RefreshCw size={14} />
          Reset Demo Data
        </button>
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.68rem', color: 'var(--text-muted)', marginTop: '1rem', padding: '0 0.5rem' }}>
          <span>System v1.0.0</span>
          <span>Connected</span>
        </div>
      </div>
    </aside>
  );
}
