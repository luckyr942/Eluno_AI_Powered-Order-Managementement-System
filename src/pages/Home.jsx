// src/pages/Home.jsx
import { 
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  AreaChart, Area
} from 'recharts';
import { 
  ShoppingBag, 
  AlertTriangle, 
  CheckCircle2, 
  Clock, 
  ArrowRight,
  Activity,
  Layers,
  ShieldCheck
} from 'lucide-react';
import { calculateSLA, PRODUCTION_STAGES } from '../utils/tatEngine';

export default function Home({ orders, setActiveTab }) {
  // Dynamic SLA calculations
  const stats = orders.reduce((acc, order) => {
    acc.total += 1;
    if (order.status === "Delivered") {
      acc.delivered += 1;
    } else {
      const sla = calculateSLA(order);
      if (sla.breached) {
        acc.breached += 1;
      } else if (sla.status === "CRITICAL") {
        acc.critical += 1;
      } else if (sla.status === "WARNING") {
        acc.warning += 1;
      } else {
        acc.safe += 1;
      }
    }
    return acc;
  }, { total: 0, delivered: 0, breached: 0, critical: 0, warning: 0, safe: 0 });

  const activeOrders = orders.filter(o => o.status !== "Delivered");
  
  // Sort watchlist: Breached first, then Critical, then Warning
  const watchlistOrders = activeOrders
    .map(o => ({ ...o, sla: calculateSLA(o) }))
    .filter(o => o.sla.status !== "SAFE")
    .sort((a, b) => b.sla.riskScore - a.sla.riskScore)
    .slice(0, 5); // Limit to top 5 critical items

  // Department Breakdown Analyzer (Real Lenskart/Titan operations tracking)
  const departmentStats = PRODUCTION_STAGES.map(stage => {
    const stageOrders = orders.filter(o => o.status === stage);
    const criticalInStage = stageOrders.filter(o => {
      if (stage === "Delivered") return false;
      const sla = calculateSLA(o);
      return sla.status === "CRITICAL" || sla.breached;
    }).length;

    let avgTime = "2.4 hrs";
    let health = "Nominal";
    let healthColor = "var(--status-safe)";

    if (stage === "Lens Cutting") { avgTime = "4.8 hrs"; }
    else if (stage === "Frame Assembly") { avgTime = "3.2 hrs"; }
    else if (stage === "Quality Check") { avgTime = "1.5 hrs"; }
    else if (stage === "Inventory Check") { avgTime = "0.8 hrs"; }
    else if (stage === "Out for Delivery") { avgTime = "6.0 hrs"; }
    else if (stage === "Delivered") { avgTime = "N/A"; }

    if (criticalInStage > 1) {
      health = "Bottleneck Alert";
      healthColor = "var(--status-critical)";
    } else if (criticalInStage === 1) {
      health = "Cautionary";
      healthColor = "var(--status-warning)";
    }

    return {
      name: stage,
      count: stageOrders.length,
      critical: criticalInStage,
      avgTime,
      health,
      healthColor
    };
  });

  // Recharts Data: Order flow volume
  const stageData = departmentStats.map(dept => ({
    name: dept.name,
    "Active Orders": dept.count,
    "SLA Warnings": dept.critical
  }));

  // Recharts Data: Timeline (Simulated hourly throughput history)
  const throughputHistory = [
    { hour: '08:00', orders: 12, completed: 8 },
    { hour: '10:00', orders: 19, completed: 12 },
    { hour: '12:00', orders: 26, completed: 18 },
    { hour: '14:00', orders: 21, completed: 22 },
    { hour: '16:00', orders: 32, completed: 15 },
    { hour: '18:00', orders: 28, completed: 26 },
  ];

  return (
    <div className="page-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* Header Command Center Panel */}
      <div className="flex-between" style={{ borderBottom: '1px solid var(--border-color)', paddingBottom: '1rem' }}>
        <div>
          <div className="flex-align" style={{ gap: '0.45rem', color: 'var(--text-secondary)', fontWeight: '700', fontSize: '0.72rem', textTransform: 'uppercase', letterSpacing: '0.02em' }}>
            <Activity size={14} /> Operations Dashboard
          </div>
          <h1 style={{ marginTop: '0.2rem' }}>Order Fulfilment Control</h1>
          <p className="subtitle" style={{ margin: 0 }}>Active optical jobs, inventory readiness, SLA risk and delivery flow.</p>
        </div>
        <div style={{ display: 'flex', gap: '0.75rem', alignItems: 'center' }}>
          <div className="glass-panel flex-align" style={{ padding: '0.45rem 0.75rem', fontSize: '0.78rem', gap: '0.45rem', background: '#fff', border: '1px solid #cbd5e1' }}>
            <ShieldCheck size={16} style={{ color: 'var(--status-safe)' }} />
            <span>SLA Compliance Rate: <strong>94.2%</strong></span>
          </div>
          <button onClick={() => setActiveTab('ocr')} className="btn btn-primary">
            New Job Entry
          </button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid-4">
        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Active Queue</span>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '750', margin: '0.2rem 0 0' }}>{activeOrders.length}</h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Orders currently in workflow</span>
          </div>
          <div style={{ background: '#eef4ff', padding: '0.6rem', borderRadius: '5px', color: 'var(--primary)' }}>
            <ShoppingBag size={22} />
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Critical Alerts</span>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '750', margin: '0.2rem 0 0', color: stats.critical > 0 ? 'var(--status-critical)' : 'inherit' }}>{stats.critical}</h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>High SLA breach probability</span>
          </div>
          <div style={{ background: 'var(--status-warning-bg)', padding: '0.6rem', borderRadius: '5px', color: 'var(--status-warning)' }}>
            <Clock size={22} />
          </div>
        </div>

        <div className={`glass-panel ${stats.breached > 0 ? 'pulse-critical' : ''}`} style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.02em' }}>SLA Overdue</span>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '750', margin: '0.2rem 0 0', color: stats.breached > 0 ? 'var(--status-critical)' : 'inherit' }}>{stats.breached}</h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Delivery timeframe exceeded</span>
          </div>
          <div style={{ background: 'var(--status-critical-bg)', padding: '0.6rem', borderRadius: '5px', color: 'var(--status-critical)' }}>
            <AlertTriangle size={22} />
          </div>
        </div>

        <div className="glass-panel" style={{ padding: '1rem', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <div>
            <span style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.02em' }}>Completed Today</span>
            <h3 style={{ fontSize: '1.75rem', fontWeight: '750', margin: '0.2rem 0 0', color: 'var(--status-safe)' }}>{stats.delivered}</h3>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Dispatched & delivered successfully</span>
          </div>
          <div style={{ background: 'var(--status-safe-bg)', padding: '0.6rem', borderRadius: '5px', color: 'var(--status-safe)' }}>
            <CheckCircle2 size={22} />
          </div>
        </div>
      </div>

      {/* Analytics Charts Grid */}
      <div className="grid-2">
        {/* Chart 1: Workflow stage balance */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Laboratory Station Workload</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Active orders and bottlenecks per manufacturing cell</p>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Live updates</span>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stageData}>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.05)" />
                <XAxis dataKey="name" stroke="var(--text-secondary)" tick={{ fontSize: 10 }} />
                <YAxis stroke="var(--text-secondary)" allowDecimals={false} />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '0.8rem' }}
                />
                <Bar dataKey="Active Orders" fill="var(--primary)" radius={[4, 4, 0, 0]} barSize={24} />
                <Bar dataKey="SLA Warnings" fill="var(--status-critical)" radius={[4, 4, 0, 0]} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Hourly throughput */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1.5rem' }}>
            <div>
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Lab Yield Capacity</h3>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', margin: 0 }}>Hourly incoming orders vs. final assembly dispatch rate</p>
            </div>
            <span style={{ fontSize: '0.7rem', color: 'var(--text-muted)' }}>Shift duration: 12h</span>
          </div>
          <div style={{ width: '100%', height: '280px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={throughputHistory}>
                <defs>
                  <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--primary)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--primary)" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorCompleted" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="var(--secondary)" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="var(--secondary)" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="rgba(0, 0, 0, 0.05)" />
                <XAxis dataKey="hour" stroke="var(--text-secondary)" tick={{ fontSize: 11 }} />
                <YAxis stroke="var(--text-secondary)" />
                <Tooltip 
                  contentStyle={{ backgroundColor: 'var(--bg-secondary)', borderColor: 'var(--border-color)', borderRadius: '8px' }}
                  itemStyle={{ fontSize: '0.8rem' }}
                />
                <Area type="monotone" dataKey="orders" stroke="var(--primary)" fillOpacity={1} fill="url(#colorOrders)" strokeWidth={2} name="Incoming Orders" />
                <Area type="monotone" dataKey="completed" stroke="var(--secondary)" fillOpacity={1} fill="url(#colorCompleted)" strokeWidth={2} name="Completed Jobs" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Grid: Station Diagnostics vs Critical Watchlist */}
      <div className="grid-2">
        
        {/* Table 1: Station Status (Lenskart style workload dashboard) */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
            <div className="flex-align" style={{ gap: '0.5rem' }}>
              <Layers size={18} style={{ color: 'var(--primary)' }} />
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>Station Workload Diagnostics</h3>
            </div>
            <span style={{ fontSize: '0.75rem', color: 'var(--text-secondary)' }}>Status: <strong>Normal Operations</strong></span>
          </div>

          <div className="table-container" style={{ border: 'none' }}>
            <table className="custom-table" style={{ fontSize: '0.8rem' }}>
              <thead>
                <tr>
                  <th>Station Cell</th>
                  <th style={{ textAlign: 'center' }}>Queue Count</th>
                  <th style={{ textAlign: 'center' }}>Avg Station TAT</th>
                  <th>Health Status</th>
                </tr>
              </thead>
              <tbody>
                {departmentStats.filter(d => d.name !== "Delivered").map((dept, idx) => (
                  <tr key={idx}>
                    <td style={{ fontWeight: '600' }}>{dept.name}</td>
                    <td style={{ textAlign: 'center', fontWeight: '700' }}>{dept.count}</td>
                    <td style={{ textAlign: 'center', color: 'var(--text-secondary)' }}>{dept.avgTime}</td>
                    <td>
                      <span className="flex-align" style={{ gap: '0.35rem' }}>
                        <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: dept.healthColor }}></span>
                        <span style={{ fontSize: '0.75rem', color: dept.healthColor, fontWeight: '600' }}>{dept.health}</span>
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Watchlist: Detailed critical order monitor */}
        <div className="glass-panel" style={{ padding: '1.5rem' }}>
          <div className="flex-between" style={{ marginBottom: '1.25rem' }}>
            <div className="flex-align" style={{ gap: '0.5rem' }}>
              <AlertTriangle size={18} style={{ color: 'var(--status-critical)' }} />
              <h3 style={{ fontSize: '1.1rem', margin: 0 }}>SLA Breach Threat Matrix</h3>
            </div>
            <button onClick={() => setActiveTab('orders')} className="btn btn-secondary" style={{ fontSize: '0.7rem', padding: '0.3rem 0.6rem' }}>
              Resolve View <ArrowRight size={12} />
            </button>
          </div>

          {watchlistOrders.length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              {watchlistOrders.map((order) => {
                const isBreached = order.sla.status === 'BREACHED';
                
                return (
                  <div 
                    key={order.id} 
                    style={{ 
                      padding: '0.85rem 1rem', 
                      borderRadius: '10px', 
                      background: 'rgba(255,255,255,0.4)',
                      border: '1px solid var(--border-color)',
                      borderLeft: isBreached ? '4px solid var(--status-critical)' : '4px solid var(--status-warning)',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                        <strong style={{ fontSize: '0.85rem' }}>{order.id}</strong>
                        <span style={{ fontSize: '0.85rem', color: 'var(--text-primary)' }}>{order.patientName}</span>
                        <span className="badge badge-secondary" style={{ fontSize: '0.6rem', padding: '0.05rem 0.35rem' }}>{order.status}</span>
                      </div>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Sph Match: R {order.od.sph} | L {order.os.sph} &bull; Mat: {order.lensMaterial}
                      </div>
                    </div>

                    <div style={{ textAlign: 'right' }}>
                      <span className={`badge ${isBreached ? 'badge-critical' : 'badge-warning'}`} style={{ fontSize: '0.65rem' }}>
                        {isBreached ? 'Breached' : `${order.sla.hoursRemaining}h remaining`}
                      </span>
                      <div style={{ fontSize: '0.7rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>
                        Risk Index: <strong>{order.sla.riskScore}%</strong>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '220px', color: 'var(--text-muted)', textAlign: 'center' }}>
              <ShieldCheck size={32} style={{ color: 'var(--status-safe)', marginBottom: '0.5rem' }} />
              <strong style={{ fontSize: '0.9rem' }}>SLA Queue Clear</strong>
              <p style={{ fontSize: '0.75rem', color: 'var(--text-secondary)', marginTop: '0.25rem' }}>All active lab orders are running within normal parameters.</p>
            </div>
          )}
        </div>

      </div>

    </div>
  );
}
