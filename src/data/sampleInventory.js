export const initialInventory = [
    //Single vision lens 
  { id: "INV-001", sph: -2.00, cyl: 0.00, type: "Single Vision", material: "CR-39", quantity:24, reorderLevel:5 },
  { id: "INV-002", sph: -2.00, cyl: -0.50, type: "Single Vision", material: "CR-39", quantity: 18, reorderLevel: 5},
  { id: "INV-003", sph: -2.00, cyl: -1.00, type: "Single Vision", material: "CR-39", quantity: 12, reorderLevel: 5 },
  { id: "INV-004", sph: -1.50, cyl: 0.00, type: "Single Vision", material: "CR-39", quantity: 30, reorderLevel: 5 },
  { id: "INV-005", sph: -1.50, cyl: -0.50, type: "Single Vision", material: "CR-39", quantity: 4, reorderLevel: 5 }, // Low stock!
  { id: "INV-006", sph: 0.00, cyl: 0.00, type: "Single Vision", material: "CR-39", quantity: 45, reorderLevel: 10 },
  { id: "INV-007", sph: +1.00, cyl: 0.00, type: "Single Vision", material: "CR-39", quantity: 15, reorderLevel: 5 },
  { id: "INV-008", sph: +1.50, cyl: -0.50, type: "Single Vision", material: "CR-39", quantity: 8, reorderLevel: 5 },

   //PolyCarbonated lenses - High Durability
  { id: "INV-010", sph: -3.00, cyl: 0.00, type: "Single Vision", material: "Polycarbonate", quantity: 15, reorderLevel: 5 },
  { id: "INV-011", sph: -3.00, cyl: -1.00, type: "Single Vision", material: "Polycarbonate", quantity: 0, reorderLevel: 5 }, // Out of stock!
  { id: "INV-012", sph: -4.00, cyl: -0.50, type: "Single Vision", material: "Polycarbonate", quantity: 7, reorderLevel: 3 },
  { id: "INV-013", sph: -4.00, cyl: -1.50, type: "Single Vision", material: "Polycarbonate", quantity: 2, reorderLevel: 3 },

  //High-Index Lenses (Thin lenses for high prescriptions)
  { id: "INV-020", sph: -6.00, cyl: 0.00, type: "Single Vision", material: "High Index 1.67", quantity: 10, reorderLevel: 2 },
  { id: "INV-021", sph: -6.00, cyl: -1.00, type: "Single Vision", material: "High Index 1.67", quantity: 5, reorderLevel: 2 },
  { id: "INV-022", sph: -6.00, cyl: -2.00, type: "Single Vision", material: "High Index 1.67", quantity: 1, reorderLevel: 2 }, // Critical!

  //Bifocal / Multifocals with ADD
  { id: "INV-030", sph: 0.00, cyl: 0.00, type: "Progressive", material: "CR-39", quantity: 12, reorderLevel: 3 },
  { id: "INV-031", sph: +1.00, cyl: 0.00, type: "Progressive", material: "CR-39", quantity: 8, reorderLevel: 3 },
  { id: "INV-032", sph: +2.00, cyl: 0.00, type: "Progressive", material: "CR-39", quantity: 0, reorderLevel: 3 } // Out of stock!
];
