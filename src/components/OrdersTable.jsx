// src/components/OrdersTable.jsx
import { useState } from 'react';
import { calculateSLA, PRODUCTION_STAGES } from '../utils/tatEngine';
import { ArrowRight, Eye, CheckCircle, AlertTriangle } from 'lucide-react';

export default function OrdersTable({ orders, allOrders = orders, setOrders }) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [updatingOrder, setUpdatingOrder] = useState(null);
  
  // Update Stage form state
  const [targetStage, setTargetStage] = useState('');
  const [delayReason, setDelayReason] = useState('');

  const handleOpenUpdateModal = (order) => {
    setUpdatingOrder(order);
    const currentIdx = PRODUCTION_STAGES.indexOf(order.status);
    if (currentIdx !== -1 && currentIdx < PRODUCTION_STAGES.length - 1) {
      setTargetStage(PRODUCTION_STAGES[currentIdx + 1]); // Default to next logical stage
    } else {
      setTargetStage(order.status);
    }
    setDelayReason('');
  };

  const handleSaveUpdate = (e) => {
    e.preventDefault();
    if (!updatingOrder) return;

    const updated = allOrders.map(order => {
      if (order.id !== updatingOrder.id) return order;

      const newHistory = [
        ...order.history,
        { 
          stage: targetStage, 
          timestamp: new Date().toISOString(),
          reason: delayReason || "" 
        }
      ];

      return {
        ...order,
        status: targetStage,
        history: newHistory
      };
    });

    setOrders(updated);
    setUpdatingOrder(null);
  };

  return (
    <div className="glass-panel" style={{ padding: '1.5rem' }}>
      <div className="table-container">
        <table className="custom-table">
          <thead>
            <tr>
              <th>Order ID</th>
              <th>Patient & Store</th>
              <th>Prescription (OD/OS)</th>
              <th>Lens Details</th>
              <th>Current Stage</th>
              <th>SLA Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((order) => {
              const sla = calculateSLA(order);
              const currentIdx = PRODUCTION_STAGES.indexOf(order.status);
              const isLastStage = currentIdx === PRODUCTION_STAGES.length - 1;

              return (
                <tr key={order.id}>
                  <td style={{ fontWeight: '600' }}>{order.id}</td>
                  <td>
                    <div><strong>{order.patientName}</strong></div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)' }}>{order.storeLocation}</div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      <strong>OD:</strong> S:{order.od.sph.toFixed(2)} C:{order.od.cyl.toFixed(2)} A:{order.od.axis}°
                    </div>
                    <div style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>
                      <strong>OS:</strong> S:{order.os.sph.toFixed(2)} C:{order.os.cyl.toFixed(2)} A:{order.os.axis}°
                    </div>
                  </td>
                  <td>
                    <div style={{ fontSize: '0.75rem' }}>{order.lensType}</div>
                    <div style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>{order.lensMaterial}</div>
                  </td>
                  <td>
                    <span className="badge badge-secondary" style={{ background: 'rgba(255,255,255,0.05)', fontSize: '0.75rem' }}>
                      {order.status}
                    </span>
                  </td>
                  <td>
                    <span className={`badge ${
                      sla.status === 'SAFE' ? 'badge-safe' :
                      sla.status === 'WARNING' ? 'badge-warning' :
                      sla.status === 'CRITICAL' ? 'badge-critical' : 'badge-breached'
                    }`} style={{ fontSize: '0.7rem' }}>
                      {sla.status} {order.status !== 'Delivered' && `(${sla.hoursRemaining}h)`}
                    </span>
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button 
                        onClick={() => setSelectedOrder(order)}
                        className="btn btn-secondary" 
                        style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                        title="View Details"
                      >
                        <Eye size={14} />
                      </button>
                      
                      {!isLastStage ? (
                        <button 
                          onClick={() => handleOpenUpdateModal(order)}
                          className="btn btn-primary"
                          style={{ padding: '0.35rem 0.65rem', fontSize: '0.75rem' }}
                        >
                          Update Status <ArrowRight size={14} />
                        </button>
                      ) : (
                        <span style={{ color: 'var(--status-safe)', display: 'flex', alignItems: 'center', gap: '0.25rem', fontSize: '0.75rem', padding: '0.35rem' }}>
                          <CheckCircle size={14} /> Complete
                        </span>
                      )}
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>

      {/* Detail Modal overlay */}
      {selectedOrder && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '500px', width: '90%', background: 'var(--bg-secondary)' }}>
            <h2>Order Details: {selectedOrder.id}</h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem', textAlign: 'left' }}>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Patient & Store</label>
                <div style={{ fontSize: '1rem', fontWeight: '600' }}>{selectedOrder.patientName} &bull; {selectedOrder.storeLocation}</div>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Right Eye (OD)</label>
                  <div style={{ fontSize: '0.85rem' }}>Sph: {selectedOrder.od.sph} | Cyl: {selectedOrder.od.cyl} | Axis: {selectedOrder.od.axis}</div>
                </div>
                <div>
                  <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Left Eye (OS)</label>
                  <div style={{ fontSize: '0.85rem' }}>Sph: {selectedOrder.os.sph} | Cyl: {selectedOrder.os.cyl} | Axis: {selectedOrder.os.axis}</div>
                </div>
              </div>
              <div>
                <label style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Production History & Delay Audit Log</label>
                <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', marginTop: '0.5rem', maxHeight: '180px', overflowY: 'auto', paddingRight: '0.5rem' }}>
                  {selectedOrder.history.map((h, i) => (
                    <div key={i} style={{ borderBottom: '1px solid #f1f5f9', paddingBottom: '0.4rem', fontSize: '0.8rem' }}>
                      <div className="flex-between">
                        <strong>{h.stage}</strong>
                        <span style={{ color: 'var(--text-muted)' }}>{new Date(h.timestamp).toLocaleString()}</span>
                      </div>
                      {h.reason && (
                        <div style={{ color: 'var(--status-critical)', fontStyle: 'italic', fontSize: '0.75rem', marginTop: '0.1rem' }}>
                          ⚠️ Delay Remark: "{h.reason}"
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div style={{ marginTop: '2rem', display: 'flex', justifyContent: 'flex-end' }}>
              <button onClick={() => setSelectedOrder(null)} className="btn btn-secondary">Close</button>
            </div>
          </div>
        </div>
      )}

      {/* Change Status & Log Delay Modal */}
      {updatingOrder && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <form onSubmit={handleSaveUpdate} className="glass-panel" style={{ padding: '2rem', maxWidth: '450px', width: '90%', background: 'var(--bg-secondary)' }}>
            <h2>Update Lab Stage: {updatingOrder.id}</h2>
            <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }} className="mb-2">
              Patient: <strong>{updatingOrder.patientName}</strong> &bull; Current: <strong>{updatingOrder.status}</strong>
            </p>

            <div className="form-group">
              <label className="form-label">Next Stage</label>
              <select value={targetStage} onChange={(e) => setTargetStage(e.target.value)} className="form-select">
                {PRODUCTION_STAGES.map(s => <option key={s} value={s}>{s}</option>)}
              </select>
            </div>

            {/* Force Delay reasons if SLA status is warning/critical/breached */}
            {(calculateSLA(updatingOrder).status !== 'SAFE') && (
              <div className="form-group" style={{ background: 'var(--status-critical-bg)', padding: '0.75rem', borderRadius: '8px', border: '1px solid rgba(225, 29, 72, 0.2)' }}>
                <div style={{ fontSize: '0.8rem', fontWeight: 'bold', color: 'var(--status-critical)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                  <AlertTriangle size={14} /> Delay Logging Required
                </div>
                <p style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.2rem' }}>
                  This job has breached or is at warning SLA. Under Lenskart/Titan guidelines, you must document the bottleneck:
                </p>
                <select 
                  value={delayReason} 
                  onChange={(e) => setDelayReason(e.target.value)}
                  className="form-select mt-1"
                  style={{ fontSize: '0.8rem' }}
                  required
                >
                  <option value="">-- Choose Delay Reason --</option>
                  <option value="Machine calibration / cutting queue backlog">Machine calibration / cutting queue backlog</option>
                  <option value="Lens blank cracked - re-ordering replacement power">Lens blank cracked - re-ordering replacement power</option>
                  <option value="Frame model out of stock in store warehouse">Frame model out of stock in store warehouse</option>
                  <option value="Lab technicians shortage / shifts turnover delay">Lab technicians shortage / shifts turnover delay</option>
                  <option value="Custom coating line taking longer than expected">Custom coating line taking longer than expected</option>
                </select>
              </div>
            )}

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem', marginTop: '2rem' }}>
              <button type="button" onClick={() => setUpdatingOrder(null)} className="btn btn-secondary">Cancel</button>
              <button type="submit" className="btn btn-primary">Save Progress</button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
