// src/App.jsx
import { useState } from 'react';
import Navbar from './components/Navbar';
import Home from './pages/Home';
import OrdersPage from './pages/OrdersPage';
import InventoryPage from './pages/InventoryPage';
import AlertsPage from './pages/AlertsPage';
import PrescriptionScanner from './components/PrescriptionScanner';
import AIChatbot from './components/AIChatbot';
import { getOrders, saveOrders, getInventory, saveInventory, resetStorage } from './utils/storage';
import { calculateSLA } from './utils/tatEngine';
import './App.css';

export default function App() {
  const [orders, setOrders] = useState(() => getOrders());
  const [inventory, setInventory] = useState(() => getInventory());
  const [activeTab, setActiveTab] = useState('dashboard');

  const handleResetData = () => {
    if (window.confirm("Are you sure you want to reset all order progress and inventory levels to default values?")) {
      const reset = resetStorage();
      setOrders(reset.orders);
      setInventory(reset.inventory);
      setActiveTab('dashboard');
    }
  };

  // Sync state helper to update orders
  const updateOrdersState = (newOrders) => {
    setOrders(newOrders);
    saveOrders(newOrders);
  };

  // Sync state helper to update inventory
  const updateInventoryState = (newInventory) => {
    setInventory(newInventory);
    saveInventory(newInventory);
  };

  // Calculate global high risk alerts count (riskScore > 80% and not delivered)
  const criticalAlertCount = orders.filter(order => {
    if (order.status === 'Delivered') return false;
    const sla = calculateSLA(order);
    return sla.status === 'CRITICAL' || sla.breached;
  }).length;

  // Render subpage based on state tab
  const renderPage = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Home orders={orders} setActiveTab={setActiveTab} />;
      case 'orders':
        return (
          <OrdersPage 
            orders={orders} 
            setOrders={updateOrdersState} 
            inventory={inventory} 
            setActiveTab={setActiveTab} 
          />
        );
      case 'inventory':
        return (
          <InventoryPage 
            inventory={inventory} 
            setInventory={updateInventoryState} 
          />
        );
      case 'alerts':
        return (
          <AlertsPage 
            orders={orders} 
            setOrders={updateOrdersState} 
          />
        );
      case 'ocr':
        return (
          <PrescriptionScanner 
            orders={orders} 
            setOrders={updateOrdersState} 
            inventory={inventory} 
            setInventory={updateInventoryState} 
            setActiveTab={setActiveTab} 
          />
        );
      default:
        return <Home orders={orders} setActiveTab={setActiveTab} />;
    }
  };

  return (
    <div className="app-container">
      <Navbar 
        activeTab={activeTab} 
        setActiveTab={setActiveTab} 
        alertCount={criticalAlertCount} 
        onResetData={handleResetData}
        orders={orders}
        setOrders={updateOrdersState}
        inventory={inventory}
      />
      <main className="main-content">
        {renderPage()}
      </main>
      
      {/* Floating AI Chatbot Assistant */}
      <AIChatbot orders={orders} inventory={inventory} />
    </div>
  );
}
