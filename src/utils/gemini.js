import { GoogleGenerativeAI } from '@google/generative-ai';
import { calculateSLA } from './tatEngine';

// Initialize the Gemini SDK if the API key is present
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || "";
let genAI = null;

if (apiKey) {
  try {
    genAI = new GoogleGenerativeAI(apiKey);
  } catch (e) {
    console.error("Failed to initialize GoogleGenerativeAI with key:", e);
  }
}

/**
 * Helper to simulate patient prescription extraction (OCR Fallback)
 */
export const extractPrescriptionMock = (presetName) => {
  const presets = {
    "Lucky Raj": {
      patientName: "Lucky Raj",
      od: { sph: -2.00, cyl: 0.00, axis: 180, add: 0.00 },
      os: { sph: -2.00, cyl: -0.50, axis: 175, add: 0.00 },
      lensType: "Single Vision",
      lensMaterial: "CR-39",
      frameModel: "Neo Classic Black"
    },
    "Aarav Mehta": {
      patientName: "Aarav Mehta",
      od: { sph: -2.25, cyl: -0.75, axis: 180, add: 1.25 },
      os: { sph: -2.00, cyl: -0.50, axis: 170, add: 1.25 },
      lensType: "Progressive",
      lensMaterial: "High Index 1.67",
      frameModel: "Gotham Matte Noir"
    },
    "Amit Patel": {
      patientName: "Amit Patel",
      od: { sph: -6.00, cyl: -2.00, axis: 10, add: 0.00 },
      os: { sph: -6.00, cyl: -2.00, axis: 10, add: 0.00 },
      lensType: "Single Vision",
      lensMaterial: "High Index 1.67",
      frameModel: "Spider Classic Red"
    },
    "Rahul Verma": {
      patientName: "Rahul Verma",
      od: { sph: -3.00, cyl: -1.00, axis: 45, add: 0.00 },
      os: { sph: -3.00, cyl: -1.00, axis: 45, add: 0.00 },
      lensType: "Single Vision",
      lensMaterial: "Polycarbonate",
      frameModel: "Gotham Noir Matte"
    },
    "Priya Sharma": {
      patientName: "Priya Sharma",
      od: { sph: +0.50, cyl: -0.25, axis: 90, add: 1.50 },
      os: { sph: +0.75, cyl: -0.50, axis: 95, add: 1.50 },
      lensType: "Progressive",
      lensMaterial: "CR-39",
      frameModel: "Amazonian Gold Rim"
    }
  };

  return presets[presetName] || presets["Lucky Raj"];
};

/**
 * Extracts prescription values from a uploaded image (via prompt or simulation)
 */
export const runOCRScanner = async (imageFile, presetName = "Lucky Raj", options = {}) => {
  const { allowPresetFallback = true } = options;
  const imagePart = imageFile ? await fileToGenerativePart(imageFile) : null;

  if (imagePart && !genAI && !allowPresetFallback) {
    throw new Error("Gemini API key is not available in this browser session. Restart the dev server after adding VITE_GEMINI_API_KEY.");
  }

  if (genAI && imagePart) {
    try {
      const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
      const prompt = `You are reading an eyewear prescription image for a demo OMS.
      Extract the prescription and return valid JSON only, with no markdown.
      Use this exact schema:
      {
        "patientName": "string",
        "od": { "sph": number, "cyl": number, "axis": number, "add": number },
        "os": { "sph": number, "cyl": number, "axis": number, "add": number },
        "lensType": "Single Vision or Progressive",
        "lensMaterial": "CR-39, Polycarbonate, or High Index 1.67",
        "frameModel": "string"
      }
      Preserve negative signs and plus additions exactly from the image.`;
      
      const result = await model.generateContent([prompt, imagePart]);
      const text = result.response.text();
      // Clean JSON formatting
      const cleanJson = text.replace(/```json/g, "").replace(/```/g, "").trim();
      return JSON.parse(cleanJson);
    } catch (e) {
      console.warn("Gemini OCR failed, falling back to mock extraction:", e);
      if (!allowPresetFallback) {
        throw e;
      }
    }
  }

  // Delay simulation to feel like processing
  await new Promise(resolve => setTimeout(resolve, 1500));
  return extractPrescriptionMock(presetName);
};

const fileToGenerativePart = (file) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onloadend = () => {
      const base64Data = String(reader.result).split(',')[1];
      resolve({
        inlineData: {
          data: base64Data,
          mimeType: file.type || 'image/png'
        }
      });
    };
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
};

/**
 * Chat bot query parser that scans live data state and answers contextually
 */
export const askAIChatbot = async (message, context = { orders: [], inventory: [] }) => {
  const cleanMsg = message.toLowerCase();
  const { orders, inventory } = context;

  // Rule-based processing for offline mode to make it feel extremely responsive and smart
  if (!genAI) {
    // Artificial delay
    await new Promise(resolve => setTimeout(resolve, 800));

    if (cleanMsg.includes('at risk') || cleanMsg.includes('critical') || cleanMsg.includes('risk')) {
      const criticalOrders = orders.filter(o => {
        if (o.status === 'Delivered') return false;
        const sla = calculateSLA(o);
        return sla.status === 'CRITICAL' || sla.breached;
      });

      if (criticalOrders.length === 0) {
        return "All active orders are currently SAFE and running on track according to their SLAs.";
      }
      
      const orderList = criticalOrders.map(o => {
        const sla = calculateSLA(o);
        return `- **${o.id}** (${o.patientName}) at stage *${o.status}* - ${sla.breached ? 'Already breached!' : `${sla.hoursRemaining} hours remaining (Risk: ${sla.riskScore}%)`}`;
      }).join('\n');

      return `I analyzed the active queue. Here are the orders currently at risk of SLA breach:\n\n${orderList}\n\nI recommend expediting these orders.`;
    }

    if (cleanMsg.includes('stock') || cleanMsg.includes('inventory') || cleanMsg.includes('low')) {
      const lowStock = inventory.filter(i => i.quantity <= i.reorderLevel);
      
      if (lowStock.length === 0) {
        return "All lens blanks are currently fully stocked above warning thresholds.";
      }

      const list = lowStock.map(i => `- **SKU ${i.id}** (${i.material} ${i.type}): **${i.quantity}** left (Reorder threshold: ${i.reorderLevel})`).join('\n');
      return `Here are the lens items that are currently low or out of stock:\n\n${list}\n\nWould you like me to create a procurement order for these items?`;
    }

    if (cleanMsg.includes('status') || cleanMsg.includes('track') || cleanMsg.includes('el-')) {
      // Find matching order
      const match = orders.find(o => cleanMsg.includes(o.id.toLowerCase()));
      if (match) {
        const sla = calculateSLA(match);
        return `Order **${match.id}** for **${match.patientName}** is currently in the **${match.status}** department.\n- SLA Status: **${sla.status}**\n- Time remaining: **${sla.breached ? 'Breached' : `${sla.hoursRemaining} hours`}**\n- Prescription: OD [${match.od.sph}, ${match.od.cyl}] OS [${match.os.sph}, ${match.os.cyl}]`;
      }
      return "I couldn't locate that specific Order ID. Please check the ID (e.g. EL-1002).";
    }

    return "Hello! I am your Eluno AI operations assistant. You can ask me questions about active orders at risk, track specific orders (e.g., 'status of EL-1002'), or check inventory stock levels!";
  }

  // If Gemini API is available, query it with structured context
  try {
    const model = genAI.getGenerativeModel({ model: 'gemini-2.5-flash' });
    
    // Inject current dashboard status as system context
    const contextPrompt = `You are the Eluno AI Lab Operations Assistant.
    Below is the live operational data of the lab. Use it to answer the user's question clearly.
    
    Active Orders: ${JSON.stringify(orders.map(o => ({
      id: o.id, name: o.patientName, status: o.status, 
      created: o.createdAt, promised: o.promisedDeliveryDate, 
      inventory: o.inventoryStatus
    })))}
    
    Low Stock Inventory: ${JSON.stringify(inventory.filter(i => i.quantity <= i.reorderLevel))}
    
    User Query: "${message}"`;

    const result = await model.generateContent([contextPrompt]);
    return result.response.text();
  } catch (e) {
    console.error("Gemini chatbot prompt failed, fallback to rules:", e);
    return "I ran into a connection issue with the Gemini API. Let me check the local registry. What order or stock item would you like me to inspect?";
  }
};
