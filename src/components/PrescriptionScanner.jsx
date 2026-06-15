// src/components/PrescriptionScanner.jsx
import { useMemo, useState } from 'react';
import { runOCRScanner } from '../utils/gemini';
import { checkInventoryMatch, deductInventoryStock } from '../utils/inventoryEngine';
import { Scan, Upload, Check, AlertTriangle } from 'lucide-react';
import demoPrescriptionImage from '../assets/demo-prescription.png';

export default function PrescriptionScanner({ orders, setOrders, inventory, setInventory, setActiveTab }) {
  const [selectedPreset, setSelectedPreset] = useState('Lucky Raj');
  const [isScanning, setIsScanning] = useState(false);
  const [fileName, setFileName] = useState('');
  const [selectedFile, setSelectedFile] = useState(null);
  const [scanMessage, setScanMessage] = useState('');
  
  // OCR Form State
  const [patientName, setPatientName] = useState('');
  const [odSph, setOdSph] = useState(-2.00);
  const [odCyl, setOdCyl] = useState(0.00);
  const [odAxis, setOdAxis] = useState(180);
  const [odAdd, setOdAdd] = useState(0.00);

  const [osSph, setOsSph] = useState(-2.00);
  const [osCyl, setOsCyl] = useState(-0.50);
  const [osAxis, setOsAxis] = useState(175);
  const [osAdd, setOsAdd] = useState(0.00);

  const [lensType, setLensType] = useState('Single Vision');
  const [lensMaterial, setLensMaterial] = useState('CR-39');
  const [frameModel, setFrameModel] = useState('Aero Titanium Black');

  const matchResult = useMemo(() => {
    const od = { sph: parseFloat(odSph), cyl: parseFloat(odCyl), axis: parseInt(odAxis, 10), add: parseFloat(odAdd) };
    const os = { sph: parseFloat(osSph), cyl: parseFloat(osCyl), axis: parseInt(osAxis, 10), add: parseFloat(osAdd) };
    return checkInventoryMatch(od, os, lensType, lensMaterial, inventory);
  }, [odSph, odCyl, odAxis, odAdd, osSph, osCyl, osAxis, osAdd, lensType, lensMaterial, inventory]);

  const handlePresetChange = (e) => {
    setSelectedPreset(e.target.value);
    setFileName(e.target.value === 'Aarav Mehta' ? 'demo-prescription.png' : '');
    setSelectedFile(null);
    setScanMessage('');
  };

  const handleFileUpload = (e) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setSelectedFile(file);
      setFileName(file.name);
      setScanMessage('');
    }
  };

  const getPrescriptionImageFile = async () => {
    if (selectedFile) return selectedFile;
    if (selectedPreset !== 'Aarav Mehta') return null;

    const response = await fetch(demoPrescriptionImage);
    const blob = await response.blob();
    return new File([blob], 'demo-prescription.png', { type: blob.type || 'image/png' });
  };

  const handleScan = async () => {
    setIsScanning(true);
    setScanMessage('');
    try {
      const prescriptionFile = await getPrescriptionImageFile();
      const extracted = await runOCRScanner(prescriptionFile, selectedPreset, {
        allowPresetFallback: !selectedFile
      });
      
      setPatientName(extracted.patientName);
      setOdSph(extracted.od.sph);
      setOdCyl(extracted.od.cyl);
      setOdAxis(extracted.od.axis);
      setOdAdd(extracted.od.add);

      setOsSph(extracted.os.sph);
      setOsCyl(extracted.os.cyl);
      setOsAxis(extracted.os.axis);
      setOsAdd(extracted.os.add);

      setLensType(extracted.lensType);
      setLensMaterial(extracted.lensMaterial);
      setFrameModel(extracted.frameModel);
      setScanMessage(prescriptionFile ? 'Gemini OCR extracted the prescription image.' : 'Loaded sample preset data.');
    } catch (e) {
      console.error("OCR Extraction failed", e);
      setScanMessage(e.message || 'OCR failed. Please check the image and Gemini API key.');
      alert("Gemini OCR could not read this uploaded image. Please check the API key, restart the dev server, or use the Aarav Mehta demo preset.");
    } finally {
      setIsScanning(false);
    }
  };

  const handleSubmitOrder = (e) => {
    e.preventDefault();
    if (!patientName.trim()) {
      alert("Please enter a patient name or scan a prescription.");
      return;
    }

    const od = { sph: parseFloat(odSph), cyl: parseFloat(odCyl), axis: parseInt(odAxis, 10), add: parseFloat(odAdd) };
    const os = { sph: parseFloat(osSph), cyl: parseFloat(osCyl), axis: parseInt(osAxis, 10), add: parseFloat(osAdd) };

    const newOrderId = `EL-${1000 + orders.length + 1}`;
    
    // SLA target: Single vision 24h, Progressives 48h
    const slaHours = lensType === 'Progressive' ? 48 : 24;
    const promisedDate = new Date(Date.now() + slaHours * 60 * 60 * 1000).toISOString();

    const newOrder = {
      id: newOrderId,
      patientName,
      od,
      os,
      lensType,
      lensMaterial,
      frameModel,
      status: "Placed",
      storeLocation: "Online Store",
      createdAt: new Date().toISOString(),
      promisedDeliveryDate: promisedDate,
      history: [
        { stage: "Placed", timestamp: new Date().toISOString(), reason: "" }
      ],
      inventoryStatus: matchResult ? matchResult.status : "Procurement Required"
    };

    // Update orders
    setOrders([newOrder, ...orders]);

    // Deduct inventory if matched successfully
    if (matchResult && matchResult.status !== "Procurement Required") {
      const updatedInventory = deductInventoryStock(od, os, lensType, lensMaterial, inventory);
      setInventory(updatedInventory);
    }

    alert(`Order ${newOrderId} created successfully! Redirecting to Orders list.`);
    setActiveTab('orders');
  };

  return (
    <div className="page-container" style={{ maxWidth: '900px' }}>
      <h1>AI Prescription OCR Scanner</h1>
      <p className="subtitle">Upload prescription scans or load presets to parse patient specs using Gemini AI</p>

      <div className="grid-2" style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr', gap: '2rem', marginTop: '1rem' }}>
        
        {/* Left column: Scanning Controls */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
          <div className="glass-panel" style={{ padding: '1.5rem' }}>
            <h3 style={{ fontSize: '1.1rem', marginBottom: '1rem' }}>1. Load Prescription Source</h3>
            
            <div className="form-group">
              <label className="form-label">Select Sample Preset</label>
              <select 
                value={selectedPreset} 
                onChange={handlePresetChange} 
                className="form-select"
                disabled={isScanning}
              >
                <option value="Lucky Raj">Lucky Raj (Standard Myopia)</option>
                <option value="Aarav Mehta">Aarav Mehta (Progressive / ADD)</option>
                <option value="Amit Patel">Amit Patel (High Myopia)</option>
                <option value="Rahul Verma">Rahul Verma (Polycarbonate Sports)</option>
                <option value="Priya Sharma">Priya Sharma (Gold Metal Progressive)</option>
              </select>
            </div>

            {selectedPreset === 'Aarav Mehta' && (
              <div style={{ marginTop: '1rem' }}>
                <label className="form-label">Demo Prescription Image</label>
                <a href={demoPrescriptionImage} target="_blank" rel="noreferrer">
                  <img
                    src={demoPrescriptionImage}
                    alt="Demo prescription for Aarav Mehta"
                    style={{
                      width: '100%',
                      maxHeight: '260px',
                      objectFit: 'contain',
                      border: '1px solid var(--border-color)',
                      borderRadius: '8px',
                      background: '#fff'
                    }}
                  />
                </a>
              </div>
            )}

            <div style={{ margin: '1rem 0', textAlign: 'center', color: 'var(--text-muted)', fontSize: '0.8rem', fontWeight: 'bold' }}>
              — OR —
            </div>

            <div className="form-group">
              <label className="form-label">Upload Custom Prescription Image</label>
              <div 
                style={{
                  border: '2px dashed var(--border-color)',
                  borderRadius: '8px',
                  padding: '1.5rem 1rem',
                  textAlign: 'center',
                  cursor: 'pointer',
                  background: 'rgba(99, 102, 241, 0.02)',
                  position: 'relative'
                }}
              >
                <input 
                  type="file" 
                  accept="image/*" 
                  onChange={handleFileUpload} 
                  style={{
                    position: 'absolute', top: 0, left: 0, width: '100%', height: '100%', opacity: 0, cursor: 'pointer'
                  }}
                  disabled={isScanning}
                />
                <Upload size={24} style={{ color: 'var(--primary)', marginBottom: '0.5rem' }} />
                <div style={{ fontSize: '0.8rem', fontWeight: '600' }}>
                  {fileName ? fileName : 'Choose photo or drag here'}
                </div>
              </div>
            </div>

            <button 
              onClick={handleScan} 
              className="btn btn-primary" 
              style={{ width: '100%', marginTop: '1rem' }}
              disabled={isScanning}
            >
              {isScanning ? (
                <>
                  <div className="loader" style={{ width: '16px', height: '16px' }}></div>
                  <span>Scanning with Gemini...</span>
                </>
              ) : (
                <>
                  <Scan size={16} />
                  <span>Parse Prescription</span>
                </>
              )}
            </button>
            {scanMessage && (
              <div style={{ marginTop: '0.75rem', fontSize: '0.8rem', color: 'var(--text-secondary)', lineHeight: 1.45 }}>
                {scanMessage}
              </div>
            )}
          </div>

          {/* Inventory Matching Alert Box */}
          {matchResult && (
            <div className="glass-panel" style={{ 
              padding: '1.25rem', 
              borderLeft: matchResult.status === 'In Stock' ? '4px solid var(--status-safe)' :
                          matchResult.status === 'Partial Match' ? '4px solid var(--status-warning)' : '4px solid var(--status-critical)'
            }}>
              <h4 style={{ fontSize: '0.95rem', display: 'flex', alignItems: 'center', gap: '0.5rem', marginBottom: '0.5rem' }}>
                {matchResult.status === 'In Stock' ? (
                  <><Check size={18} style={{ color: 'var(--status-safe)' }} /> Inventory Match: Ready</>
                ) : (
                  <><AlertTriangle size={18} style={{ color: matchResult.status === 'Partial Match' ? 'var(--status-warning)' : 'var(--status-critical)' }} /> Stock Warnings</>
                )}
              </h4>
              <div style={{ fontSize: '0.8rem', color: 'var(--text-secondary)' }}>
                <div>Right Eye (OD): {matchResult.odMatch ? '🟢 Available in house' : '🔴 Out of Stock / Order Required'}</div>
                <div style={{ marginTop: '0.25rem' }}>Left Eye (OS): {matchResult.osMatch ? '🟢 Available in house' : '🔴 Out of Stock / Order Required'}</div>
              </div>
            </div>
          )}
        </div>

        {/* Right column: Extracted Details Form */}
        <form onSubmit={handleSubmitOrder} className="glass-panel" style={{ padding: '1.5rem' }}>
          <h3 style={{ fontSize: '1.1rem', marginBottom: '1.5rem' }}>2. Verify Extracted Prescription</h3>
          
          <div className="form-group">
            <label className="form-label">Patient Full Name</label>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <input 
                type="text" 
                required 
                placeholder="Enter patient name or click Parse" 
                value={patientName} 
                onChange={(e) => setPatientName(e.target.value)} 
                className="form-input" 
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem', marginBottom: '1rem' }}>
            {/* OD specs */}
            <div>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--primary)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>Right Eye (OD)</h4>
              <div className="form-group">
                <span className="form-label">Sphere (SPH)</span>
                <input type="number" step="0.25" value={odSph} onChange={(e) => setOdSph(parseFloat(e.target.value))} className="form-input" />
              </div>
              <div className="form-group">
                <span className="form-label">Cylinder (CYL)</span>
                <input type="number" step="0.25" max="0" value={odCyl} onChange={(e) => setOdCyl(parseFloat(e.target.value))} className="form-input" />
              </div>
              <div className="form-group">
                <span className="form-label">Axis (°)</span>
                <input type="number" min="0" max="180" value={odAxis} onChange={(e) => setOdAxis(parseInt(e.target.value, 10))} className="form-input" />
              </div>
              <div className="form-group">
                <span className="form-label">Addition (ADD)</span>
                <input type="number" step="0.25" min="0" value={odAdd} onChange={(e) => setOdAdd(parseFloat(e.target.value))} className="form-input" />
              </div>
            </div>

            {/* OS specs */}
            <div>
              <h4 style={{ fontSize: '0.9rem', color: 'var(--accent)', borderBottom: '1px solid var(--border-color)', paddingBottom: '0.25rem', marginBottom: '0.75rem' }}>Left Eye (OS)</h4>
              <div className="form-group">
                <span className="form-label">Sphere (SPH)</span>
                <input type="number" step="0.25" value={osSph} onChange={(e) => setOsSph(parseFloat(e.target.value))} className="form-input" />
              </div>
              <div className="form-group">
                <span className="form-label">Cylinder (CYL)</span>
                <input type="number" step="0.25" max="0" value={osCyl} onChange={(e) => setOsCyl(parseFloat(e.target.value))} className="form-input" />
              </div>
              <div className="form-group">
                <span className="form-label">Axis (°)</span>
                <input type="number" min="0" max="180" value={osAxis} onChange={(e) => setOsAxis(parseInt(e.target.value, 10))} className="form-input" />
              </div>
              <div className="form-group">
                <span className="form-label">Addition (ADD)</span>
                <input type="number" step="0.25" min="0" value={osAdd} onChange={(e) => setOsAdd(parseFloat(e.target.value))} className="form-input" />
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }} className="mb-2">
            <div className="form-group">
              <label className="form-label">Lens Type</label>
              <select value={lensType} onChange={(e) => setLensType(e.target.value)} className="form-select">
                <option value="Single Vision">Single Vision</option>
                <option value="Progressive">Progressive (Bifocal)</option>
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Lens Material</label>
              <select value={lensMaterial} onChange={(e) => setLensMaterial(e.target.value)} className="form-select">
                <option value="CR-39">CR-39 (Plastic)</option>
                <option value="Polycarbonate">Polycarbonate</option>
                <option value="High Index 1.67">High Index 1.67</option>
              </select>
            </div>
          </div>

          <div className="form-group" style={{ marginBottom: '2rem' }}>
            <label className="form-label">Frame Model</label>
            <input 
              type="text" 
              required 
              value={frameModel} 
              onChange={(e) => setFrameModel(e.target.value)} 
              className="form-input" 
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
          >
            Create Order & Deduct Stock
          </button>
        </form>
      </div>
    </div>
  );
}
