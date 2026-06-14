// src/components/AlertCenter.jsx
import { calculateSLA } from '../utils/tatEngine';
import { Clock } from 'lucide-react';

export default function AlertCenter({ orders, onAlertClick }) {
  const activeAlerts = orders
    .map(order => ({ ...order, sla: calculateSLA(order) }))
    .filter(order => order.status !== "Delivered" && order.sla.status !== "SAFE");

  return (
    <div style={{ padding: '1rem', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
      <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem', marginBottom: '0.25rem' }}>
        <span style={{ fontWeight: '700', fontSize: '0.85rem' }}>System Alerts</span>
        <span className="badge badge-critical" style={{ fontSize: '0.65rem' }}>
          {activeAlerts.length} Active
        </span>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', maxHeight: '200px', overflowY: 'auto', paddingRight: '0.25rem' }}>
        {activeAlerts.length > 0 ? (
          activeAlerts.map(alert => (
            <div 
              key={alert.id} 
              onClick={() => onAlertClick()}
              style={{
                padding: '0.5rem 0.75rem',
                borderRadius: '6px',
                background: 'rgba(255, 255, 255, 0.02)',
                border: '1px solid var(--border-color)',
                fontSize: '0.75rem',
                cursor: 'pointer',
                borderLeft: alert.sla.status === 'BREACHED' || alert.sla.status === 'CRITICAL' ? 
                            '3px solid var(--status-critical)' : '3px solid var(--status-warning)'
              }}
            >
              <div className="flex-between" style={{ fontWeight: '600', marginBottom: '0.2rem' }}>
                <span>{alert.id} - {alert.patientName}</span>
                <span style={{ 
                  color: alert.sla.status === 'BREACHED' || alert.sla.status === 'CRITICAL' ? 'var(--status-critical)' : 'var(--status-warning)'
                }}>{alert.sla.status}</span>
              </div>
              <div style={{ color: 'var(--text-secondary)' }} className="flex-align">
                <Clock size={10} />
                <span>{alert.sla.breached ? 'Deadline Breached' : `${alert.sla.hoursRemaining} hours left`}</span>
              </div>
            </div>
          ))
        ) : (
          <div style={{ textAlign: 'center', padding: '1rem 0', color: 'var(--text-muted)', fontSize: '0.75rem', fontStyle: 'italic' }}>
            No warning flags active
          </div>
        )}
      </div>
    </div>
  );
}
