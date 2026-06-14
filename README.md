# Eluno AI Order Management System

AI-powered order management system for an eyewear brand. The app manages eyewear orders from prescription intake through delivery, with inventory checks, SLA prediction, breach alerts, and operational status updates.

## Modules Covered

- **Lens Inventory Management**
  - Tracks in-house lens blanks by sphere, cylinder, lens type, and material.
  - Checks whether both eyes can be fulfilled from in-house stock.
  - Marks orders as `In Stock`, `Partial Match`, or `Procurement Required`.
  - Deducts available stock when a new order is created.

- **Order Lifecycle Dashboard**
  - Tracks orders across: `Placed`, `Inventory Check`, `Lens Cutting`, `Frame Assembly`, `Quality Check`, `Out for Delivery`, and `Delivered`.
  - Shows active orders, current stage, SLA state, breach risk, and dashboard metrics.
  - Supports filtering by status, lens type, and store location.
  - Lets the team update order status and log delay reasons for risky orders.

- **TAT Prediction and Breach Alerts**
  - Calculates SLA risk from order creation time, promised delivery time, and current workflow stage.
  - Uses different SLA windows for single vision and progressive orders.
  - Highlights `SAFE`, `WARNING`, `CRITICAL`, and `BREACHED` orders.
  - Simulates WhatsApp and email alert dispatch to the lab team.

- **AI Assistance**
  - Prescription scanner simulates Gemini-powered prescription extraction with an offline fallback.
  - Floating AI assistant answers operational questions about risky orders, order status, and inventory.

## Tech Stack

- React + Vite
- LocalStorage demo persistence
- Recharts for dashboard charts
- Lucide React for icons
- Google Gemini SDK with offline fallback logic

## Run Locally

```bash
npm install
npm run dev
```

Then open the local Vite URL shown in the terminal, usually:

```text
http://localhost:5173/
```

## Build and Quality Checks

```bash
npm run lint
npm run build
```

Both checks are currently passing.

## Demo Walkthrough

Suggested 15-minute flow:

1. Open the dashboard and explain active orders, SLA cards, station workload, and breach matrix.
2. Go to **Lens Inventory** and show the SPH/CYL stock matrix plus low/out-of-stock indicators.
3. Go to **Prescription Scanner**, parse a preset prescription, verify inventory match, and create an order.
4. Go to **Orders Flow**, filter by status/lens/store, update a risky order, and log a delay reason.
5. Go to **Alert Center**, open an at-risk order, preview WhatsApp/email alert, and dispatch it.
6. Use the simulation controls to fast-forward SLA deadlines and show alerts appearing.

## Architecture

See [architecture_note.md](./architecture_note.md) for the system architecture, AI model choices, and module-level design notes.
