import { initialOrders } from "../data/sampleOrders";
import { initialInventory } from "../data/sampleInventory";

const ORDERS_KEY = 'eluno_orders';
const INVENTORY_KEY  = 'eluno_inventory';
const ALERTS_KEY = 'eluno_alerts';


export const getOrders = () =>{
    const data = localStorage.getItem(ORDERS_KEY);
    if(!data) {
        localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
        return initialOrders;
    }
    return JSON.parse(data);
};

export const saveOrders = (orders) => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(orders));
};

export const getInventory = () =>{
    const data = localStorage.getItem(INVENTORY_KEY);
    if(!data){
        localStorage.setItem(INVENTORY_KEY, JSON.stringify(initialInventory));
        return initialInventory;
    }
    return JSON.parse(data);
};

export const saveInventory = (inventory) =>{
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(inventory));
};

export const getAlerts = () =>{
    const data = localStorage.getItem(ALERTS_KEY);
    return data ? JSON.parse(data) : [];
};

export const saveAlerts = (alerts) => {
    localStorage.setItem(ALERTS_KEY, JSON.stringify(alerts));
};

export const resetStorage = () => {
    localStorage.setItem(ORDERS_KEY, JSON.stringify(initialOrders));
    localStorage.setItem(INVENTORY_KEY, JSON.stringify(initialInventory));
    localStorage.setItem(ALERTS_KEY, JSON.stringify([]));
    return { 
        orders: initialOrders,
        inventory: initialInventory,
        alerts: []
    };
};