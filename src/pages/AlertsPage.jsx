// src/pages/AlertsPage.jsx
import { useState } from 'react';
import { calculateSLA, PRODUCTION_STAGES } from '../utils/tatEngine';
import { AlertTriangle, Clock, PlayCircle, Phone, ArrowUpRight, MessageSquare, Mail, Send, X, CheckCircle2 } from 'lucide-react';

export default function AlertsPage({ orders, setOrders }) {
  // Modal states
  const [dispatchingOrder, setDispatchingOrder] = useState(null);
  const [alertChannel, setAlertChannel] = useState('whatsapp'); // 'whatsapp' or 'email'
  const [isSending, setIsSending] = useState(false);
  const [sentSuccess, setSentSuccess] = useState(false);

  // Find all warning/critical/breached orders
  const alertOrders = orders
    .map(order => ({
      ...order,
      sla: calculateSLA(order)
    }))
    .filter(order => order.status !== "Delivered" && (order.sla.status !== "SAFE"));

  // Sort: Breached first, then Critical, then Warning
  const sortedAlerts = [...alertOrders].sort((a, b) => {
    const statusPriority = { BREACHED: 3, CRITICAL: 2, WARNING: 1 };
    return statusPriority[b.sla.status] - statusPriority[a.sla.status];
  });

  const handleExpedite = (orderId) => {
    const updated = orders.map(order => {
      if (order.id !== orderId) return order;
      const idx = PRODUCTION_STAGES.indexOf(order.status);
      if (idx === -1 || idx === PRODUCTION_STAGES.length - 1) return order;
      
      const nextStage = PRODUCTION_STAGES[idx + 1];
      return {
        ...order,
        status: nextStage,
        history: [...order.history, { stage: nextStage, timestamp: new Date().toISOString() }]
      };
    });
    setOrders(updated);
    alert(`Order ${orderId} has been expedited to the next stage.`);
  };

  const handleSlaReset = (orderId) => {
    const updated = orders.map(order => {
      if (order.id !== orderId) return order;
      // Push promised date out by 24 hours
      const promised = new Date(order.promisedDeliveryDate);
      promised.setTime(promised.getTime() + 24 * 60 * 60 * 1000);
      return {
        ...order,
        promisedDeliveryDate: promised.toISOString()
      };
    });
    setOrders(updated);
    alert(`SLA for Order ${orderId} extended by 24 hours.`);
  };

  const getLatestDelayReason = (order) => {
    for (let i = order.history.length - 1; i >= 0; i--) {
      if (order.history[i].reason) {
        return order.history[i].reason;
      }
    }
    return '';
  };

  const handleSendAlert = (order) => {
    setIsSending(true);
    setTimeout(() => {
      setIsSending(false);
      setSentSuccess(true);
      
      // Log alert dispatch event in order history
      const updated = orders.map(o => {
        if (o.id !== order.id) return o;
        return {
          ...o,
          history: [
            ...o.history,
            {
              stage: o.status,
              timestamp: new Date().toISOString(),
              reason: `[SLA Alert] Automated threat notice sent to lab supervisors via ${alertChannel === 'whatsapp' ? 'WhatsApp' : 'Email'}.`
            }
          ]
        };
      });
      setOrders(updated);

      setTimeout(() => {
        setSentSuccess(false);
        setDispatchingOrder(null);
      }, 2000);
    }, 1200);
  };

  return (
    <div className="page-container">
      <div className="flex-between" style={{ marginBottom: '2rem' }}>
        <div>
          <h1>Lab Alert Center</h1>
          <p className="subtitle" style={{ margin: 0 }}>Active SLA bottlenecks, process warnings, and delays</p>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
        {sortedAlerts.length > 0 ? (
          sortedAlerts.map(order => {
            const isBreached = order.sla.status === "BREACHED";
            const isCritical = order.sla.status === "CRITICAL";

            return (
              <div 
                key={order.id} 
                className={`glass-panel ${isBreached ? 'pulse-critical' : ''}`}
                style={{
                  padding: '1.5rem',
                  borderLeft: isBreached ? '4px solid var(--status-critical)' :
                              isCritical ? '4px solid var(--status-critical)' : '4px solid var(--status-warning)',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '2rem',
                  flexWrap: 'wrap'
                }}
              >
                {/* Alert Icon & Text info */}
                <div style={{ display: 'flex', gap: '1.25rem', flex: 1, minWidth: '300px' }}>
                  <div style={{ 
                    color: isBreached || isCritical ? 'var(--status-critical)' : 'var(--status-warning)',
                    background: 'rgba(255, 255, 255, 0.03)',
                    width: '48px', height: '48px', borderRadius: '12px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center'
                  }}>
                    <AlertTriangle size={24} />
                  </div>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem', marginBottom: '0.25rem' }}>
                      <span style={{ fontSize: '1.1rem', fontWeight: '700' }}>{order.id} — {order.patientName}</span>
                      <span className={`badge ${
                        isBreached ? 'badge-critical' : isCritical ? 'badge-critical' : 'badge-warning'
                      }`} style={{ fontSize: '0.65rem' }}>
                        {order.sla.status}
                      </span>
                    </div>
                    <div style={{ fontSize: '0.875rem', color: 'var(--text-secondary)' }}>
                      Current department: <strong style={{ color: 'var(--text-primary)' }}>{order.status}</strong> 
                      &bull; Prescription: <strong>R: {order.od.sph} | L: {order.os.sph}</strong>
                    </div>
                    <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginTop: '0.25rem', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                      <Clock size={12} />
                      <span>
                        {isBreached ? `Breached promised deadline by ${Math.abs(order.sla.hoursRemaining)} hours` : 
                        `Time remaining before breach: ${order.sla.hoursRemaining} hours (Risk: ${order.sla.riskScore}%)`}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Quick actions panel */}
                <div style={{ display: 'flex', gap: '0.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button 
                    onClick={() => handleExpedite(order.id)}
                    className="btn btn-primary flex-align"
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                  >
                    <PlayCircle size={14} />
                    Expedite
                  </button>
                  <button 
                    onClick={() => handleSlaReset(order.id)}
                    className="btn btn-secondary flex-align"
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem' }}
                  >
                    <ArrowUpRight size={14} />
                    Extend SLA
                  </button>
                  <button 
                    onClick={() => {
                      setAlertChannel('whatsapp');
                      setDispatchingOrder(order);
                    }}
                    className="btn btn-secondary flex-align"
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', borderColor: 'var(--primary)', color: 'var(--primary)', background: 'var(--primary-glow)' }}
                  >
                    <Send size={14} />
                    Alert Team
                  </button>
                  <button 
                    onClick={() => alert(`Simulated Call: Dialing patient ${order.patientName} at +91 98765 43210...`)}
                    className="btn btn-secondary flex-align"
                    style={{ fontSize: '0.75rem', padding: '0.4rem 0.8rem', color: 'var(--text-secondary)' }}
                    title="Call Patient"
                  >
                    <Phone size={14} />
                  </button>
                </div>

              </div>
            );
          })
        ) : (
          <div className="glass-panel text-center" style={{ padding: '3rem', color: 'var(--text-muted)' }}>
            <div style={{ fontSize: '2.5rem', marginBottom: '1rem' }}>🎉</div>
            <h3>Operational Status: Nominal</h3>
            <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
              No orders are currently lagging or approaching SLA thresholds. Excellent job!
            </p>
          </div>
        )}
      </div>

      {/* Dispatch SLA Alert Modal */}
      {dispatchingOrder && (
        <div style={{
          position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
          background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 100
        }}>
          <div className="glass-panel" style={{ padding: '2rem', maxWidth: '500px', width: '90%', background: 'var(--bg-secondary)', position: 'relative' }}>
            <button 
              onClick={() => setDispatchingOrder(null)} 
              style={{ position: 'absolute', top: '1.25rem', right: '1.25rem', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)' }}
            >
              <X size={18} />
            </button>

            {sentSuccess ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '2rem 0', textAlign: 'center' }}>
                <div style={{ 
                  color: 'var(--status-safe)', 
                  background: 'var(--status-safe-bg)', 
                  width: '64px', height: '64px', borderRadius: '50%',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  marginBottom: '1rem',
                  animation: 'fadeIn 0.3s ease'
                }}>
                  <CheckCircle2 size={36} />
                </div>
                <h3>SLA Alert Dispatched!</h3>
                <p style={{ fontSize: '0.85rem', color: 'var(--text-secondary)', marginTop: '0.5rem' }}>
                  Threat notification successfully transmitted to the lab operations supervisor queue.
                </p>
              </div>
            ) : (
              <div>
                <h2>Simulate SLA Breach Alert</h2>
                <p style={{ fontSize: '0.8rem', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                  Select the communications channel to alert the laboratory team about <strong>{dispatchingOrder.id}</strong>.
                </p>

                {/* Channel Selector */}
                <div style={{ display: 'flex', gap: '0.75rem', marginBottom: '1.5rem' }}>
                  <button 
                    type="button"
                    onClick={() => setAlertChannel('whatsapp')}
                    style={{
                      flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid',
                      borderColor: alertChannel === 'whatsapp' ? '#0d9488' : '#cbd5e1',
                      background: alertChannel === 'whatsapp' ? 'rgba(13, 148, 136, 0.06)' : 'transparent',
                      color: alertChannel === 'whatsapp' ? '#0d9488' : 'var(--text-secondary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      fontWeight: 'bold', cursor: 'pointer'
                    }}
                  >
                    <MessageSquare size={16} /> WhatsApp
                  </button>
                  <button 
                    type="button"
                    onClick={() => setAlertChannel('email')}
                    style={{
                      flex: 1, padding: '0.75rem', borderRadius: '8px', border: '1px solid',
                      borderColor: alertChannel === 'email' ? 'var(--primary)' : '#cbd5e1',
                      background: alertChannel === 'email' ? 'var(--primary-glow)' : 'transparent',
                      color: alertChannel === 'email' ? 'var(--primary)' : 'var(--text-secondary)',
                      display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem',
                      fontWeight: 'bold', cursor: 'pointer'
                    }}
                  >
                    <Mail size={16} /> Email
                  </button>
                </div>

                {/* Message Preview */}
                <div style={{ marginBottom: '1.5rem' }}>
                  <label style={{ fontSize: '0.75rem', fontWeight: 'bold', color: 'var(--text-secondary)', display: 'block', marginBottom: '0.5rem' }}>
                    Message Preview
                  </label>
                  <div style={{ 
                    background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '8px', 
                    padding: '1rem', fontSize: '0.8rem', fontFamily: 'var(--sans-font)', 
                    color: 'var(--text-primary)', whiteSpace: 'pre-line', minHeight: '160px',
                    textAlign: 'left'
                  }}>
                    {alertChannel === 'whatsapp' ? (
                      `[WhatsApp Chat - Lab Group]\n\n⚠️ *LAB SLA WARNING* ⚠️\n*Order:* ${dispatchingOrder.id}\n*Patient:* ${dispatchingOrder.patientName}\n*Stage:* ${dispatchingOrder.status}\n*Risk Index:* ${dispatchingOrder.sla.riskScore}%\n*Hours Left:* ${dispatchingOrder.sla.hoursRemaining}h\n*Delay Remark:* "${getLatestDelayReason(dispatchingOrder) || 'Not documented yet.'}"\n\n_System Note: Please inspect this job immediately._`
                    ) : (
                      `Subject: [SLA ALERT] Job ${dispatchingOrder.id} for ${dispatchingOrder.patientName} Needs Attention\n\nDear Lab Supervisor,\n\nThis is an automated SLA alert. The following job is at risk of breaching its SLA timeline:\n\n- Order ID: ${dispatchingOrder.id}\n- Patient: ${dispatchingOrder.patientName}\n- Current Stage: ${dispatchingOrder.status}\n- Risk Score: ${dispatchingOrder.sla.riskScore}%\n- Time Remaining: ${dispatchingOrder.sla.hoursRemaining} hours\n- Promised Delivery: ${new Date(dispatchingOrder.promisedDeliveryDate).toLocaleString()}\n- Location: ${dispatchingOrder.storeLocation}\n- Latest Reason: "${getLatestDelayReason(dispatchingOrder) || 'N/A'}"\n\nRegards,\nOMS Bot`
                    )}
                  </div>
                </div>

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '0.5rem' }}>
                  <button type="button" onClick={() => setDispatchingOrder(null)} className="btn btn-secondary">Cancel</button>
                  <button 
                    type="button" 
                    onClick={() => handleSendAlert(dispatchingOrder)} 
                    className="btn btn-primary"
                    disabled={isSending}
                    style={{ minWidth: '120px' }}
                  >
                    {isSending ? (
                      <>
                        <div className="loader" style={{ width: '14px', height: '14px' }}></div>
                        <span>Sending...</span>
                      </>
                    ) : (
                      <>
                        <Send size={14} />
                        <span>Dispatch Alert</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
