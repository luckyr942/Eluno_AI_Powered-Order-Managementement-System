# Architecture Note: Eluno AI Order Management System (OMS)

This document outlines the architecture, data flows, and AI integration systems developed for the Eluno AI Eyewear Order Management System (OMS).

---

## 1. System Architecture Diagram

```mermaid
graph TD
    User([Eyewear Operator]) --> UI[React + Vite Frontend]
    UI --> PageDashboard[Operations Dashboard]
    UI --> PageOrders[Orders Flow Table / Kanban]
    UI --> PageInventory[SPH vs CYL Matrix Inventory]
    UI --> PageAlerts[SLA Alert Center]
    UI --> PageScanner[AI OCR Prescription Scanner]
    
    PageScanner --> OCR_Engine[AI OCR Parsing Engine]
    UI --> Chat_Bot[Interactive AI Assistant]
    
    OCR_Engine --> GeminiAPI[Gemini 2.5 Flash API / Offline Fallback]
    Chat_Bot --> GeminiAPI
    
    UI --> Storage[LocalStorage State Manager]
    Storage --> InventoryEngine[Prescription-Inventory Match Engine]
    Storage --> TATEngine[SLA Prediction Engine]
    
    PageAlerts --> AlertDispatcher[WhatsApp / Email Dispatch Simulator]
```

---

## 2. Core Modules & Engineering Decisions

### Module 1: Lens Inventory Management Engine (`inventoryEngine.js`)
* **Objective**: Automatically determine if a doctor's prescription can be fulfilled using in-house lens blanks.
* **Architecture**: Matches sphere (SPH) and cylinder (CYL) values for both Right Eye (OD) and Left Eye (OS) against the active inventory registry.
* **Inventory Outcomes**:
  * **In Stock**: Both SPH/CYL powers exist in the lab inventory with quantities > 0.
  * **Partial Match**: Only one eye's power is available in-house.
  * **Procurement Required**: Neither eye's power is in-house, triggering automatic procurement flags.
* **Deduction Rule**: Reduces matrix inventory levels automatically when an order is created, protecting stock levels from dipping below zero.

### Module 2: SLA Status & Delay Auditing Engine (`tatEngine.js`)
* **Objective**: Track order progress against standard SLA targets (24 hours for Single Vision, 48 hours for Progressives).
* **Architecture**: Estimates risk using a dynamic progress deficit algorithm. If an order's elapsed time percentage exceeds its current manufacturing stage progress (e.g. still at *Placed* stage when 60% of the SLA timeframe has elapsed), the engine penalizes its risk index.
* **Status States**: Categorized into `SAFE`, `WARNING`, `CRITICAL`, or `BREACHED`.
* **Delay Auditing**: When advancing an order in a warning/critical/breached state, operators are required to select a delay category (e.g., machine calibration, cracked blank, frame stock out). This writes a timestamped record to the order's history audit logs.

### Module 3: TAT Prediction & Team Alerts (`AlertsPage.jsx`)
* **Objective**: Alert operations supervisors of imminent breaches and dispatch notifications via Email or WhatsApp.
* **Architecture**: Aggregates all orders where `SLA !== SAFE`. Operators can invoke quick-remediation tools:
  * **Expedite**: Jump order to next workflow stage.
  * **Extend SLA**: Reschedule delivery deadlines (+24 hours).
  * **Dispatch Team Alert**: Opens a preview window displaying WhatsApp or Email formats containing the order's ID, patient, stage, SLA risk index, and delay reason. Dispatch logs the event to the order's audit record.

---

## 3. Artificial Intelligence Integrations

We integrated the **Google Gemini API** (utilizing the `gemini-2.5-flash` model via the `@google/generative-ai` SDK) to automate operations at two key stages:

| Feature | Model & API | Rationale |
| :--- | :--- | :--- |
| **Prescription OCR Intake** | `gemini-2.5-flash` (Structured JSON outputs) | Parses unstructured doctor prescription scans (handwritten cards or printouts) into structured optical values: Right/Left SPH, CYL, Axis, ADD, lens type, material, and frame model. |
| **Lab AI Chatbot Assistant** | `gemini-2.5-flash` (Contextual RAG simulation) | Analyzes the current queue state (localStorage) to answer operational questions, identify inventory bottlenecks, list critical orders, and summarize order details. |

* **Offline Fallback Architecture**: To guarantee immediate execution out of the box, `gemini.js` features a rule-based regex parser that mimics Gemini responses locally if a `VITE_GEMINI_API_KEY` is not present in the environment variables.
