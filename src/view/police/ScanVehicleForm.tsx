import React, { useState } from 'react';
import { Smartphone, Scan, RefreshCw, ShieldAlert, CheckCircle, ShieldCheck, Camera, AlertCircle } from 'lucide-react';
import { SAMPLE_CARS } from '../../data/mockData';
import { Vehicle, ScanHistory } from '../../types';
import ResultView from './ResultView';
import CustomButton from '../shared/CustomButton';

interface ScanVehicleFormProps {
  onScanLogged: (historyItem: Omit<ScanHistory, 'Id'>) => void;
  activePoliceName: string;
}

export default function ScanVehicleForm({ onScanLogged, activePoliceName }: ScanVehicleFormProps) {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_CARS[0].id);
  const [customPlate, setCustomPlate] = useState<string>('');
  const [customColor, setCustomColor] = useState<string>('White');
  const [customLocation, setCustomLocation] = useState<string>('Ha Noi Highway Patrol Checkpoint');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Scan result state
  const [scannedPlate, setScannedPlate] = useState<string>('');
  const [matchedVehicle, setMatchedVehicle] = useState<Vehicle | null>(null);

  const selectedSample = SAMPLE_CARS.find(c => c.id === selectedSampleId);

  // Determine what to scan
  const plateToScan = customPlate ? customPlate.toUpperCase().trim() : (selectedSample?.plateText || '');
  const colorToScan = customPlate ? customColor : (selectedSample?.color || 'Black');
  const locationToScan = customPlate ? customLocation : (selectedSample?.location || 'Central Interchange');

  const startScanning = () => {
    setIsScanning(true);
    setIsCompleted(false);
    setMatchedVehicle(null);
  };

  const handleOcrComplete = (detectedPlate: string) => {
    setScannedPlate(detectedPlate);
    setIsScanning(false);
    setIsCompleted(true);

    // Look up vehicle in simulated SQL Database
    const dbVehicles: Vehicle[] = JSON.parse(localStorage.getItem('vpnr_vehicles') || '[]');
    const matched = dbVehicles.find(v => v.PlateNumber.replace(/[-.]/g, '').toLowerCase() === detectedPlate.replace(/[-.]/g, '').toLowerCase());

    const resultStatus = matched ? matched.Status : 'Clear';
    const finalMatched: Vehicle = matched || {
      PlateNumber: detectedPlate,
      Color: colorToScan,
      OwnerName: "Unknown Owner (Not registered)",
      Phone: "N/A",
      Status: 'Clear'
    };

    setMatchedVehicle(finalMatched);

    // Trigger repository saving
    const dateStr = new Date().toISOString().replace('T', ' ').substring(0, 19);
    onScanLogged({
      PlateNumber: detectedPlate,
      Color: colorToScan,
      DateTime: dateStr,
      Location: locationToScan,
      PoliceName: activePoliceName,
      IsFlagged: resultStatus === 'Blacklist',
      StatusResult: resultStatus
    });
  };

  const resetScan = () => {
    setIsScanning(false);
    setIsCompleted(false);
    setMatchedVehicle(null);
    setCustomPlate('');
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="scan-vehicle-form">
      {/* Left Column: Android Device Simulator Bezel Frame */}
      <div className="lg:col-span-5 flex justify-center">
        <div className="w-[320px] h-[640px] bg-slate-950 rounded-[38px] border-[8px] border-slate-800 shadow-xl relative overflow-hidden flex flex-col select-none ring-4 ring-slate-900 ring-offset-2 ring-offset-slate-100">
          
          {/* Phone Ear Speaker / Camera Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-32 h-5 bg-slate-800 rounded-b-xl z-50 flex justify-center items-center">
            <span className="w-10 h-1 bg-slate-900 rounded-full" />
            <span className="w-2 h-2 bg-slate-900 rounded-full ml-3" />
          </div>

          {/* Android Status Bar */}
          <div className="pt-6 px-6 pb-2 bg-slate-900 text-slate-400 font-mono text-[9px] flex justify-between items-center z-40 shrink-0">
            <span className="font-bold">Android 12.0</span>
            <div className="flex items-center gap-1">
              <span>LTE 5G</span>
              <span className="w-4 h-2 border border-slate-500 rounded-sm relative flex items-center p-0.5"><span className="h-full w-4/5 bg-emerald-500 rounded-2xs" /></span>
            </div>
          </div>

          {/* Android Mobile Screen App Header */}
          <div className="bg-slate-900 text-white py-3 px-4 flex items-center justify-between border-b border-slate-800 shrink-0">
            <div className="flex items-center gap-1.5">
              <Smartphone className="w-4 h-4 text-blue-400" />
              <span className="font-black font-mono text-[10px] uppercase tracking-wider text-blue-400">VNPR Terminal</span>
            </div>
            <div className="text-[8px] bg-slate-850 px-2 py-0.5 rounded text-slate-400 font-mono font-bold">
              Badge: {activePoliceName.split(' ').pop()}
            </div>
          </div>

          {/* Screen Content Scrollable Area */}
          <div className="flex-1 overflow-y-auto bg-slate-900 text-slate-300 p-4 space-y-4">
            
            {!isScanning && !isCompleted ? (
              <div className="space-y-4">
                {/* Simulated Camera Viewfinder */}
                <div className="bg-slate-950 aspect-video rounded-xl border border-dashed border-slate-800 relative overflow-hidden flex flex-col items-center justify-center text-slate-500">
                  <Camera className="w-8 h-8 text-slate-700 mb-1.5 animate-pulse" />
                  <span className="text-[9px] font-mono font-bold tracking-wider uppercase text-slate-600">Camera Feed Idle</span>
                  <div className="absolute top-2 left-2 w-3.5 h-3.5 border-t border-l border-blue-500" />
                  <div className="absolute top-2 right-2 w-3.5 h-3.5 border-t border-r border-blue-500" />
                  <div className="absolute bottom-2 left-2 w-3.5 h-3.5 border-b border-l border-blue-500" />
                  <div className="absolute bottom-2 right-2 w-3.5 h-3.5 border-b border-r border-blue-500" />
                </div>

                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 space-y-3">
                  <span className="text-[9px] font-mono text-blue-400 uppercase font-bold block tracking-wider">1. Scan Configuration</span>
                  
                  {/* Select vehicle sample */}
                  <div className="space-y-1">
                    <label className="text-[10px] font-bold text-slate-400 block uppercase">Select Vehicle Feed</label>
                    <select
                      value={selectedSampleId}
                      onChange={e => {
                        setSelectedSampleId(e.target.value);
                        setCustomPlate('');
                      }}
                      disabled={isScanning}
                      className="w-full text-xs p-2 bg-slate-900 border border-slate-850 rounded-lg focus:outline-none focus:ring-1 focus:ring-blue-500 text-white font-medium"
                    >
                      {SAMPLE_CARS.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.plateText} ({c.color} - {c.brand})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Or Custom parameters */}
                  <div className="border-t border-slate-850/80 pt-3 mt-2">
                    <span className="text-[8.5px] font-mono font-bold text-slate-500 block mb-2 uppercase tracking-wide">Or Input Plate Coordinates</span>
                    <div className="space-y-2">
                      <div>
                        <input
                          type="text"
                          placeholder="Plate: 30K-123.45..."
                          value={customPlate}
                          onChange={e => setCustomPlate(e.target.value)}
                          className="w-full text-xs p-2 bg-slate-900 border border-slate-850 rounded-lg text-white font-mono uppercase font-semibold"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={customColor}
                          onChange={e => setCustomColor(e.target.value)}
                          className="text-[10px] p-2 bg-slate-900 border border-slate-850 rounded-lg text-white font-medium"
                        >
                          <option value="Red">Red</option>
                          <option value="Black">Black</option>
                          <option value="White">White</option>
                          <option value="Blue">Blue</option>
                          <option value="Silver">Silver</option>
                          <option value="Gray">Gray</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Location"
                          value={customLocation}
                          onChange={e => setCustomLocation(e.target.value)}
                          className="text-[10px] p-2 bg-slate-900 border border-slate-850 rounded-lg text-slate-300 font-medium"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scan action button */}
                <button
                  onClick={startScanning}
                  className="w-full bg-blue-600 hover:bg-blue-700 text-white font-bold text-[10px] py-3 rounded-xl flex items-center justify-center gap-1.5 transition-all shadow-sm uppercase tracking-wider"
                >
                  <Scan className="w-4 h-4" /> Trigger Capture Scanner
                </button>
              </div>
            ) : isScanning ? (
              <div className="space-y-6 py-8 text-center">
                <div className="relative w-24 h-24 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-2 border-dashed border-blue-500 rounded-full animate-spin" />
                  <Scan className="w-10 h-10 text-blue-400 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-xs text-white font-mono uppercase tracking-wider animate-pulse">Scanning Matrix...</h4>
                  <p className="text-[9px] text-slate-500 font-mono">Binarizing characters and matching templates</p>
                </div>
                <div className="bg-slate-950 p-3 rounded-lg border border-slate-850 font-mono text-[9px] text-left text-slate-400 space-y-1.5">
                  <p className="text-blue-500 font-bold">&gt; Camera frames loaded</p>
                  <p className="text-blue-500 font-bold">&gt; Slicing plate bounding box</p>
                  <p className="animate-pulse text-amber-500">&gt; Matching font matrices...</p>
                </div>
              </div>
            ) : (
              /* Scanning Completed Result Screen on Mobile */
              <div className="space-y-4">
                <div className="bg-slate-950 p-4 rounded-xl border border-slate-850 text-center space-y-3">
                  <span className="text-[9px] font-mono text-emerald-400 uppercase font-bold block tracking-wider">Plate Captured</span>
                  
                  <div className="bg-white text-slate-900 font-mono font-black py-2.5 px-4 rounded border-2 border-slate-300 text-lg tracking-wider inline-block">
                    {scannedPlate}
                  </div>

                  <div className="text-[10px] text-slate-400 font-mono">
                    Color: {colorToScan}
                  </div>
                </div>

                {/* Query result status info box */}
                {matchedVehicle ? (
                  <div className={`p-4 rounded-xl border text-[11px] space-y-2.5 ${
                    matchedVehicle.Status === 'Blacklist' 
                      ? 'bg-red-950/30 border-red-800/50 text-red-300' 
                      : matchedVehicle.Status === 'Whitelist'
                      ? 'bg-emerald-950/30 border-emerald-800/50 text-emerald-300'
                      : 'bg-slate-950 border-slate-850 text-slate-300'
                  }`}>
                    <div className="flex items-center gap-1.5 border-b border-slate-850 pb-1.5 font-bold uppercase tracking-wide">
                      {matchedVehicle.Status === 'Blacklist' ? (
                        <>
                          <ShieldAlert className="w-4 h-4 text-red-500 shrink-0" />
                          <span className="text-red-500">Blacklist Match Detected</span>
                        </>
                      ) : matchedVehicle.Status === 'Whitelist' ? (
                        <>
                          <ShieldCheck className="w-4 h-4 text-emerald-500 shrink-0" />
                          <span className="text-emerald-400">Whitelist Registered</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 text-slate-400 shrink-0" />
                          <span className="text-slate-400">Authorized Clear</span>
                        </>
                      )}
                    </div>

                    <div className="space-y-1 font-mono text-[10px]">
                      <div>Owner: <span className="font-bold text-white">{matchedVehicle.OwnerName}</span></div>
                      <div>Contact: <span className="font-bold text-white">{matchedVehicle.Phone}</span></div>
                      {matchedVehicle.Reason && (
                        <div className="mt-2 p-2 bg-slate-900 border border-slate-850 rounded text-red-400 font-sans text-[10px]">
                          <span className="font-bold block uppercase text-[8.5px] tracking-wider mb-0.5">Alert Flags:</span>
                          {matchedVehicle.Reason}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-slate-950 border border-slate-850 p-4 rounded-xl text-center text-[10px] font-medium text-slate-400">
                    No registry match found. Automatically stored as unclassified.
                  </div>
                )}

                {matchedVehicle?.Status === 'Blacklist' && (
                  <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-3 text-[9.5px] text-red-400 leading-normal flex gap-1.5 font-medium">
                    <AlertCircle className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      Match logged automatically. Central Admin dispatch warning has been generated.
                    </div>
                  </div>
                )}

                <button
                  onClick={resetScan}
                  className="w-full bg-slate-800 hover:bg-slate-700 text-white font-bold text-[10px] py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition-all uppercase tracking-wider"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Next Patrol Scan
                </button>
              </div>
            )}

          </div>

          {/* Android Navigation Keys */}
          <div className="bg-slate-950 py-3.5 px-12 border-t border-slate-900 flex justify-between items-center text-slate-500 shrink-0">
            <span className="w-3 h-3 border-2 border-slate-700 rotate-45 rounded-2xs" />
            <span className="w-3.5 h-3.5 border-2 border-slate-700 rounded-full" />
            <span className="w-3.5 h-1 bg-slate-700 rounded-full" />
          </div>

        </div>
      </div>

      {/* Right Column: OCR Algorithmic Steps and Live View */}
      <div className="lg:col-span-7 space-y-6">
        <ResultView
          plateText={plateToScan}
          vehicleColor={colorToScan}
          onOcrComplete={handleOcrComplete}
          isScanning={isScanning}
          onScanReset={resetScan}
        />
      </div>
    </div>
  );
}
