// src/components/Simulator.jsx
import { UserPlus, HelpCircle } from 'lucide-react';
import { checkInventoryMatch } from '../utils/inventoryEngine';

export default function Simulator({ orders, setOrders, inventory }) {
  
  // Fast forward time by shifting the promisedDeliveryDate closer to now
  const handleTimeTravel = (hours) => {
    const updated = orders.map(order => {
      if (order.status === "Delivered") return order;
      
      const promised = new Date(order.promisedDeliveryDate);
      promised.setTime(promised.getTime() - hours * 60 * 60 * 1000); // Shift deadline closer
      
      return {
        ...order,
        promisedDeliveryDate: promised.toISOString()
      };
    });
    setOrders(updated);
    alert(`Time advanced by ${hours} hours! Active SLA deadlines have been shifted closer.`);
  };

  // Generate a random order
  const handleSimulateOrder = () => {
    const patients = ["Lucky Raj", "Priya Sharma", "Rahul Verma", "Amit Patel", "Aarav Mehta", "Vikram Malhotra", "Kavita Rao"];
    const frames = ["Gotham Matte Noir", "Metropolis Gold Rim", "Atlantis Ocean Blue", "Central Flash Red", "Emerald Lantern Green", "Star City Forest Green", "Cat-Eye Sleek Violet"];
    const lensTypes = ["Single Vision", "Progressive"];
    const materials = ["CR-39", "Polycarbonate", "High Index 1.67"];
    const stores = ["Mumbai - Bandra", "Delhi - Connaught Place", "Bangalore - Indiranagar", "Online Store"];

    const randomPatient = patients[Math.floor(Math.random() * patients.length)];
    const randomFrame = frames[Math.floor(Math.random() * frames.length)];
    const randomType = lensTypes[Math.floor(Math.random() * lensTypes.length)];
    const randomMaterial = materials[Math.floor(Math.random() * materials.length)];
    const randomStore = stores[Math.floor(Math.random() * stores.length)];

    // Random optical prescription values
    const randomSph = (Math.floor(Math.random() * 20) - 12) * 0.25; // -3.00 to +2.00
    const randomCyl = -Math.floor(Math.random() * 5) * 0.5; // -2.00 to 0.00
    const randomAxis = Math.floor(Math.random() * 18) * 10; // 0 to 180
    const randomAdd = randomType === "Progressive" ? (Math.floor(Math.random() * 4) + 4) * 0.25 : 0.00; // 1.00 to 2.00

    const od = { sph: randomSph, cyl: randomCyl, axis: randomAxis, add: randomAdd };
    const os = { sph: randomSph, cyl: randomCyl, axis: randomAxis, add: randomAdd };

    const newOrderId = `EL-${1000 + orders.length + 1}`;
    
    // SLA target: Single vision 24h, Progressives 48h
    const slaHours = randomType === 'Progressive' ? 48 : 24;
    const promisedDate = new Date(Date.now() + slaHours * 60 * 60 * 1000).toISOString();

    const matchCheck = checkInventoryMatch(od, os, randomType, randomMaterial, inventory);

    const newOrder = {
      id: newOrderId,
      patientName: randomPatient,
      od,
      os,
      lensType: randomType,
      lensMaterial: randomMaterial,
      frameModel: randomFrame,
      status: "Placed",
      storeLocation: randomStore,
      createdAt: new Date().toISOString(),
      promisedDeliveryDate: promisedDate,
      history: [
        { stage: "Placed", timestamp: new Date().toISOString(), reason: "" }
      ],
      inventoryStatus: matchCheck.status
    };

    setOrders([newOrder, ...orders]);
    alert(`Simulated order ${newOrderId} created for ${randomPatient}!`);
  };

  return (
    <div className="glass-panel" style={{ padding: '0.9rem', marginTop: '1rem', background: '#f8fafc' }}>
      <h4 style={{ fontSize: '0.82rem', display: 'flex', alignItems: 'center', gap: '0.45rem', marginBottom: '0.55rem', color: 'var(--text-primary)' }}>
        <HelpCircle size={15} /> Simulation
      </h4>
      <p style={{ fontSize: '0.72rem', color: 'var(--text-secondary)', marginBottom: '0.8rem' }}>
        Adjust SLA deadlines or create a sample job for demo testing.
      </p>
      
      <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        <div style={{ display: 'flex', gap: '0.5rem' }}>
          <button 
            onClick={() => handleTimeTravel(6)} 
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: '0.72rem', padding: '0.36rem 0.45rem' }}
          >
            +6h
          </button>
          <button 
            onClick={() => handleTimeTravel(12)} 
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: '0.72rem', padding: '0.36rem 0.45rem' }}
          >
            +12h
          </button>
          <button 
            onClick={() => handleTimeTravel(24)} 
            className="btn btn-secondary"
            style={{ flex: 1, fontSize: '0.72rem', padding: '0.36rem 0.45rem' }}
          >
            +24h
          </button>
        </div>
        
        <button 
          onClick={handleSimulateOrder}
          className="btn btn-secondary flex-align"
          style={{ width: '100%', fontSize: '0.74rem', padding: '0.45rem', justifyContent: 'center' }}
        >
          <UserPlus size={14} />
          Add Demo Order
        </button>
      </div>
    </div>
  );
}
