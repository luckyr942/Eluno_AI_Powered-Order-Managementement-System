export const initialOrders = [
  {
    id: "EL-1001",
    patientName: "Priya Sharma",
    od: { sph: -2.00, cyl: 0.00, axis: 180, add: 0.00 },
    os: { sph: -2.00, cyl: -0.50, axis: 175, add: 0.00 },
    lensType: "Single Vision",
    lensMaterial: "CR-39",
    frameModel: "Aero Titanium Black",
    status: "Delivered",
    storeLocation: "Mumbai - Bandra",
    createdAt: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), // 3 days ago
    promisedDeliveryDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
    history: [
      { stage: "Placed", timestamp: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Inventory Check", timestamp: new Date(Date.now() - 2.8 * 24 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Lens Cutting", timestamp: new Date(Date.now() - 2.5 * 24 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Frame Assembly", timestamp: new Date(Date.now() - 2.2 * 24 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Quality Check", timestamp: new Date(Date.now() - 2.1 * 24 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Out for Delivery", timestamp: new Date(Date.now() - 2.0 * 24 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Delivered", timestamp: new Date(Date.now() - 1.8 * 24 * 60 * 60 * 1000).toISOString(), reason: "" }
    ],
    inventoryStatus: "In Stock"
  },
  {
    id: "EL-1002",
    patientName: "Lucky Raj",
    od: { sph: -1.50, cyl: 0.00, axis: 90, add: 0.00 },
    os: { sph: -1.50, cyl: -0.50, axis: 85, add: 0.00 },
    lensType: "Single Vision",
    lensMaterial: "CR-39",
    frameModel: "Red Gold Stark Aviator",
    status: "Lens Cutting",
    storeLocation: "Delhi - Connaught Place",
    createdAt: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(), // 14 hours ago (Promised in 24 hours)
    promisedDeliveryDate: new Date(Date.now() + 10 * 60 * 60 * 1000).toISOString(),
    history: [
      { stage: "Placed", timestamp: new Date(Date.now() - 14 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Inventory Check", timestamp: new Date(Date.now() - 13 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Lens Cutting", timestamp: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(), reason: "Machine maintenance delay" }
    ],
    inventoryStatus: "In Stock"
  },
  {
    id: "EL-1003",
    patientName: "Rahul Verma",
    od: { sph: -3.00, cyl: -1.00, axis: 45, add: 0.00 },
    os: { sph: -3.00, cyl: -1.00, axis: 45, add: 0.00 },
    lensType: "Single Vision",
    lensMaterial: "Polycarbonate",
    frameModel: "Flex-Fit Green",
    status: "Inventory Check",
    storeLocation: "Bangalore - Indiranagar",
    createdAt: new Date().toISOString(), // Created just now
    promisedDeliveryDate: new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString(),
    history: [
      { stage: "Placed", timestamp: new Date().toISOString(), reason: "" },
      { stage: "Inventory Check", timestamp: new Date().toISOString(), reason: "" }
    ],
    inventoryStatus: "Procurement Required"
  },
  {
    id: "EL-1004",
    patientName: "Amit Patel",
    od: { sph: -6.00, cyl: -2.00, axis: 10, add: 0.00 },
    os: { sph: -6.00, cyl: -2.00, axis: 10, add: 0.00 },
    lensType: "Single Vision",
    lensMaterial: "High Index 1.67",
    frameModel: "Spider Classic Red",
    status: "Quality Check",
    storeLocation: "Online Store",
    createdAt: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(), // 22 hours ago (Promised in 24 hours)
    promisedDeliveryDate: new Date(Date.now() + 2 * 60 * 60 * 1000).toISOString(), // 2 hours remaining!
    history: [
      { stage: "Placed", timestamp: new Date(Date.now() - 22 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Inventory Check", timestamp: new Date(Date.now() - 21 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Lens Cutting", timestamp: new Date(Date.now() - 15 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Frame Assembly", timestamp: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(), reason: "" },
      { stage: "Quality Check", timestamp: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(), reason: "Recutting due to lens scratch" }
    ],
    inventoryStatus: "In Stock"
  },
  {
    id: "EL-1005",
    patientName: "Aarav Mehta",
    od: { sph: +1.00, cyl: 0.00, axis: 0, add: 2.00 },
    os: { sph: +2.00, cyl: 0.00, axis: 0, add: 2.00 },
    lensType: "Progressive",
    lensMaterial: "CR-39",
    frameModel: "Super Black Horn-Rimmed",
    status: "Placed",
    storeLocation: "Mumbai - Bandra",
    createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), // 1 hour ago
    promisedDeliveryDate: new Date(Date.now() + 47 * 60 * 60 * 1000).toISOString(), // Progressive SLA is 48 hours
    history: [
      { stage: "Placed", timestamp: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(), reason: "" }
    ],
    inventoryStatus: "Partial Match"
  }
];
