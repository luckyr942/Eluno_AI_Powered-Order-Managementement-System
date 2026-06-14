// src/components/KanbanBoard.jsx
import { calculateSLA, PRODUCTION_STAGES } from '../utils/tatEngine';
import { ChevronRight } from 'lucide-react';

export default function KanbanBoard({ orders, allOrders = orders, setOrders }) {

    // Advance stage helper
    const handleAdvance = (orderId) => {
        const order = orders.find(o => o.id === orderId);
        if (!order) return;
        
        const sla = calculateSLA(order);
        let reason = "";
        if (sla.status !== "SAFE") {
            reason = window.prompt("⚠️ This order is at SLA Risk. Please log the reason for delay:", "Machine calibration backlog");
            if (reason === null) return; // Cancelled
        }

        const updated = allOrders.map(o => {
            if (o.id !== orderId) return o;
            const idx = PRODUCTION_STAGES.indexOf(o.status);
            if (idx === -1 || idx === PRODUCTION_STAGES.length - 1) return o;

            const nextStage = PRODUCTION_STAGES[idx + 1];
            return {
                ...o,
                status: nextStage,
                history: [...o.history, { stage: nextStage, timestamp: new Date().toISOString(), reason: reason || "" }]
            };
        });
        setOrders(updated);
    };

    return (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1rem', overflowX: 'auto', paddingBottom: '1.5rem', minWidth: '1300px' }}>
            {PRODUCTION_STAGES.map((stage) => {
                const stageOrders = orders.filter(o => o.status === stage);

                return (
                    <div key={stage} style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', background: 'rgba(99, 102, 241, 0.03)', borderRadius: '12px', padding: '0.75rem', minHeight: '600px', border: '1px solid var(--border-color)' }}>

                        {/* Column Header */}
                        <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '0.5rem' }}>
                            <span style={{ fontSize: '0.8rem', fontWeight: '700', color: 'var(--text-secondary)' }}>{stage}</span>
                            <span className="badge badge-secondary" style={{ background: 'rgba(255,255,255,0.05)', fontSize: '0.7rem' }}>
                                {stageOrders.length}
                            </span>
                        </div>

                        {/* Stage Cards */}
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem', flex: 1, overflowY: 'auto' }}>
                            {stageOrders.map((order) => {
                                const sla = calculateSLA(order);
                                const isCritical = sla.status === 'CRITICAL';
                                const isBreached = sla.status === 'BREACHED';

                                return (
                                    <div
                                        key={order.id}
                                        className="glass-panel"
                                        style={{
                                            padding: '0.75rem',
                                            borderRadius: '10px',
                                            fontSize: '0.8rem',
                                            borderLeft: isBreached ? '3px solid var(--status-critical)' :
                                                isCritical ? '3px solid var(--status-warning)' :
                                                    '1px solid var(--border-color)',
                                            boxShadow: isBreached ? '0 0 10px rgba(239, 68, 68, 0.15)' : 'none'
                                        }}
                                    >
                                        <div className="flex-between" style={{ marginBottom: '0.25rem' }}>
                                            <span style={{ fontWeight: '700' }}>{order.id}</span>
                                            <span className={`badge ${sla.status === 'SAFE' ? 'badge-safe' :
                                                    sla.status === 'WARNING' ? 'badge-warning' :
                                                        sla.status === 'CRITICAL' ? 'badge-critical' : 'badge-breached'
                                                }`} style={{ fontSize: '0.6rem', padding: '0.1rem 0.35rem' }}>
                                                {sla.status}
                                            </span>
                                        </div>

                                        <div style={{ fontWeight: '500', marginBottom: '0.5rem', color: 'var(--text-primary)' }}>
                                            {order.patientName}
                                        </div>

                                        <div style={{ color: 'var(--text-muted)', fontSize: '0.7rem', borderBottom: '1px solid rgba(255,255,255,0.03)', paddingBottom: '0.5rem', marginBottom: '0.5rem' }}>
                                            R: {order.od.sph.toFixed(2)} | L: {order.os.sph.toFixed(2)}
                                        </div>

                                        <div className="flex-between">
                                            <span style={{ fontSize: '0.7rem', color: isBreached ? 'var(--status-critical)' : 'var(--text-secondary)' }}>
                                                {stage !== 'Delivered' ? (isBreached ? 'Delayed' : `${sla.hoursRemaining}h left`) : 'Done'}
                                            </span>

                                            {stage !== 'Delivered' && (
                                                <button
                                                    onClick={() => handleAdvance(order.id)}
                                                    className="btn btn-primary"
                                                    style={{ padding: '0.2rem 0.4rem', borderRadius: '4px' }}
                                                    title="Advance Order"
                                                >
                                                    <ChevronRight size={14} />
                                                </button>
                                            )}
                                        </div>
                                    </div>
                                );
                            })}

                            {stageOrders.length === 0 && (
                                <div style={{ margin: 'auto', fontSize: '0.75rem', color: 'var(--text-muted)', textAlign: 'center', fontStyle: 'italic' }}>
                                    Empty
                                </div>
                            )}
                        </div>

                    </div>
                );
            })}
        </div>
    );
}
