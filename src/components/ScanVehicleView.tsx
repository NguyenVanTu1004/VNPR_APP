import React, { useState } from 'react';
import { Smartphone, Scan, RefreshCw, MapPin, ShieldAlert, CheckCircle, ShieldCheck, Database, Camera, AlertCircle } from 'lucide-react';
import { SAMPLE_CARS, VEHICLE_DATABASE } from '../data/mockData';
import { Vehicle, ScanHistory } from '../types';
import OcrEngine from './OcrEngine';

interface ScanVehicleViewProps {
  onScanLogged: (historyItem: Omit<ScanHistory, 'Id'>) => void;
  activePoliceName: string;
}

export default function ScanVehicleView({ onScanLogged, activePoliceName }: ScanVehicleViewProps) {
  const [selectedSampleId, setSelectedSampleId] = useState<string>(SAMPLE_CARS[0].id);
  const [customPlate, setCustomPlate] = useState<string>('');
  const [customColor, setCustomColor] = useState<string>('Trắng');
  const [customLocation, setCustomLocation] = useState<string>('Chốt tuần tra liên ngành Hà Nội');
  const [isScanning, setIsScanning] = useState<boolean>(false);
  const [isCompleted, setIsCompleted] = useState<boolean>(false);

  // Scan result state
  const [scannedPlate, setScannedPlate] = useState<string>('');
  const [matchedVehicle, setMatchedVehicle] = useState<Vehicle | null>(null);

  const selectedSample = SAMPLE_CARS.find(c => c.id === selectedSampleId);

  // Determine what to scan
  const plateToScan = customPlate ? customPlate.toUpperCase().trim() : (selectedSample?.plateText || '');
  const colorToScan = customPlate ? customColor : (selectedSample?.color || 'Đen');
  const locationToScan = customPlate ? customLocation : (selectedSample?.location || 'Chốt giao lộ chính');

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
      OwnerName: "Chưa Đăng Ký (Không tìm thấy)",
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
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-6" id="scan-vehicle-view">
      {/* Left Column: Android Device Simulator Bezel Frame */}
      <div className="lg:col-span-5 flex justify-center">
        <div className="w-[340px] h-[670px] bg-zinc-950 rounded-[40px] border-[10px] border-zinc-800 shadow-2xl relative overflow-hidden flex flex-col select-none ring-4 ring-zinc-900 ring-offset-2 ring-offset-zinc-100">
          
          {/* Phone Ear Speaker / Camera Notch */}
          <div className="absolute top-0 left-1/2 -translate-x-1/2 w-40 h-6 bg-zinc-800 rounded-b-2xl z-50 flex justify-center items-center">
            <span className="w-12 h-1 bg-zinc-900 rounded-full" />
            <span className="w-2.5 h-2.5 bg-zinc-900 rounded-full ml-3" />
          </div>

          {/* Android Status Bar */}
          <div className="pt-7 px-6 pb-2 bg-zinc-900 text-zinc-400 font-mono text-[10px] flex justify-between items-center z-40 shrink-0">
            <span className="font-bold">Android 12.0</span>
            <div className="flex items-center gap-1.5">
              <span>LTE 4G</span>
              <span className="w-5 h-2.5 border border-zinc-500 rounded-sm relative flex items-center p-0.5"><span className="h-full w-4/5 bg-green-500 rounded-2xs" /></span>
            </div>
          </div>

          {/* Android Mobile Screen App Header */}
          <div className="bg-zinc-900 text-white py-3.5 px-4 flex items-center justify-between border-b border-zinc-800 shrink-0">
            <div className="flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-green-400" />
              <span className="font-bold font-mono text-xs uppercase tracking-wider text-green-400">VPNR Mobile App</span>
            </div>
            <div className="text-[9px] bg-zinc-800 px-2 py-0.5 rounded text-zinc-400 font-mono">
              Badge: {activePoliceName.split(' ').pop()}
            </div>
          </div>

          {/* Screen Content Scrollable Area */}
          <div className="flex-1 overflow-y-auto bg-zinc-900 text-zinc-300 p-4 space-y-4">
            
            {!isScanning && !isCompleted ? (
              <div className="space-y-4">
                {/* Simulated Camera Viewfinder */}
                <div className="bg-zinc-950 aspect-video rounded-2xl border-2 border-dashed border-zinc-800 relative overflow-hidden flex flex-col items-center justify-center text-zinc-500">
                  <Camera className="w-8 h-8 text-zinc-700 mb-2 animate-pulse" />
                  <span className="text-[10px] font-mono">Camera Viewfinder Idle</span>
                  <div className="absolute top-2 left-2 w-4 h-4 border-t-2 border-l-2 border-green-500" />
                  <div className="absolute top-2 right-2 w-4 h-4 border-t-2 border-r-2 border-green-500" />
                  <div className="absolute bottom-2 left-2 w-4 h-4 border-b-2 border-l-2 border-green-500" />
                  <div className="absolute bottom-2 right-2 w-4 h-4 border-b-2 border-r-2 border-green-500" />
                </div>

                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 space-y-3">
                  <span className="text-[10px] font-mono text-green-400 uppercase font-bold block">1. Cấu hình quét biển số</span>
                  
                  {/* Select vehicle sample */}
                  <div className="space-y-1.5">
                    <label className="text-[10.5px] font-bold text-zinc-400 block">Chọn xe mẫu (Simulated Camera Feed)</label>
                    <select
                      value={selectedSampleId}
                      onChange={e => {
                        setSelectedSampleId(e.target.value);
                        setCustomPlate('');
                      }}
                      disabled={isScanning}
                      className="w-full text-xs p-2.5 bg-zinc-900 border border-zinc-800 rounded-xl focus:outline-none focus:ring-1 focus:ring-green-500 text-white"
                    >
                      {SAMPLE_CARS.map(c => (
                        <option key={c.id} value={c.id}>
                          {c.plateText} ({c.color} - {c.brand})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Or Custom parameters */}
                  <div className="border-t border-zinc-800/80 pt-3 mt-2">
                    <span className="text-[9.5px] font-mono text-zinc-500 block mb-2">- HOẶC NHẬP BIỂN SỐ TỰ CHỌN -</span>
                    <div className="space-y-2">
                      <div>
                        <input
                          type="text"
                          placeholder="Nhập biển: 29A-123.45..."
                          value={customPlate}
                          onChange={e => setCustomPlate(e.target.value)}
                          className="w-full text-xs p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white font-mono uppercase"
                        />
                      </div>
                      <div className="grid grid-cols-2 gap-2">
                        <select
                          value={customColor}
                          onChange={e => setCustomColor(e.target.value)}
                          className="text-[10.5px] p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-white"
                        >
                          <option value="Đỏ">Đỏ</option>
                          <option value="Đen">Đen</option>
                          <option value="Trắng">Trắng</option>
                          <option value="Xanh Dương">Xanh Dương</option>
                          <option value="Bạc">Bạc</option>
                          <option value="Xám">Xám</option>
                        </select>
                        <input
                          type="text"
                          placeholder="Vị trí tuần tra"
                          value={customLocation}
                          onChange={e => setCustomLocation(e.target.value)}
                          className="text-[10.5px] p-2 bg-zinc-900 border border-zinc-800 rounded-lg text-zinc-300"
                        />
                      </div>
                    </div>
                  </div>
                </div>

                {/* Scan action button */}
                <button
                  onClick={startScanning}
                  className="w-full bg-green-600 hover:bg-green-700 text-white font-bold text-xs py-3 rounded-2xl flex items-center justify-center gap-2 transition-all shadow-md active:scale-98"
                >
                  <Scan className="w-4 h-4" /> BẮT ĐẦU QUÉT (SCAN NOW)
                </button>
              </div>
            ) : isScanning ? (
              <div className="space-y-6 py-6 text-center">
                <div className="relative w-28 h-28 mx-auto flex items-center justify-center">
                  <div className="absolute inset-0 border-4 border-dashed border-green-500 rounded-full animate-spin" />
                  <Scan className="w-12 h-12 text-green-400 animate-pulse" />
                </div>
                <div className="space-y-1">
                  <h4 className="font-bold text-sm text-white font-mono uppercase tracking-wider animate-pulse">OCR SCANNING...</h4>
                  <p className="text-[11px] text-zinc-500 font-mono">Binarizing pixel matrix and comparing character templates</p>
                </div>
                <div className="bg-zinc-950 p-3 rounded-xl border border-zinc-800 font-mono text-[10px] text-left text-zinc-400 space-y-1.5">
                  <p className="text-green-500 font-bold">&gt; Camera stream loaded</p>
                  <p className="text-green-500 font-bold">&gt; Detected plate dimensions</p>
                  <p className="animate-pulse text-amber-500">&gt; Computing SSD template score...</p>
                </div>
              </div>
            ) : (
              /* Scanning Completed Result Screen on Mobile */
              <div className="space-y-4">
                <div className="bg-zinc-950 p-4 rounded-2xl border border-zinc-800 text-center space-y-3">
                  <span className="text-[10px] font-mono text-green-400 uppercase font-bold block">Quét thành công (Success)</span>
                  
                  <div className="bg-white text-black font-mono font-black py-2.5 px-4 rounded-lg text-lg tracking-widest border-2 border-zinc-400 inline-block">
                    {scannedPlate}
                  </div>

                  <div className="text-xs text-zinc-400 font-mono">
                    Màu: {colorToScan}
                  </div>
                </div>

                {/* Query result status info box */}
                {matchedVehicle ? (
                  <div className={`p-4 rounded-2xl border text-xs space-y-2.5 ${
                    matchedVehicle.Status === 'Blacklist' 
                      ? 'bg-red-950/40 border-red-800/60 text-red-300' 
                      : matchedVehicle.Status === 'Whitelist'
                      ? 'bg-green-950/40 border-green-800/60 text-green-300'
                      : 'bg-zinc-950 border-zinc-800 text-zinc-300'
                  }`}>
                    <div className="flex items-center gap-2 border-b border-zinc-800/60 pb-1.5 font-bold">
                      {matchedVehicle.Status === 'Blacklist' ? (
                        <>
                          <ShieldAlert className="w-4 h-4 text-red-500" />
                          <span className="text-red-500 font-bold">PHÁT HIỆN SỔ ĐEN (BLACKLIST)</span>
                        </>
                      ) : matchedVehicle.Status === 'Whitelist' ? (
                        <>
                          <ShieldCheck className="w-4 h-4 text-green-500" />
                          <span className="text-green-400 font-bold">XE SỔ TRẮNG (WHITELIST)</span>
                        </>
                      ) : (
                        <>
                          <CheckCircle className="w-4 h-4 text-zinc-400" />
                          <span className="text-zinc-400">THÔNG TIN HỢP LỆ (CLEAR)</span>
                        </>
                      )}
                    </div>

                    <div className="space-y-1 text-[11px] font-mono text-zinc-300">
                      <div>Chủ phương tiện: <span className="font-bold text-white">{matchedVehicle.OwnerName}</span></div>
                      <div>Số điện thoại: <span className="font-bold text-white">{matchedVehicle.Phone}</span></div>
                      {matchedVehicle.Reason && (
                        <div className="mt-2 p-2 bg-black/40 border border-zinc-800 rounded text-red-400 font-sans">
                          <span className="font-bold text-[10.5px]">Lưu ý vi phạm:</span> {matchedVehicle.Reason}
                        </div>
                      )}
                    </div>
                  </div>
                ) : (
                  <div className="bg-zinc-950 border border-zinc-800 p-4 rounded-2xl text-center text-xs">
                    Không tìm thấy xe trên cơ sở dữ liệu quốc gia. Đã lưu dưới dạng xe ngoài vùng kiểm soát.
                  </div>
                )}

                {/* Alarm notification status */}
                {matchedVehicle?.Status === 'Blacklist' && (
                  <div className="bg-red-500/15 border border-red-500/30 rounded-xl p-3 text-[10.5px] text-red-400 leading-relaxed flex gap-2">
                    <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
                    <div>
                      Hệ thống đã tự động ghi nhận lịch sử và kích hoạt báo động khẩn cấp gửi về Trung Tâm Admin.
                    </div>
                  </div>
                )}

                <button
                  onClick={resetScan}
                  className="w-full bg-zinc-800 hover:bg-zinc-700 text-white font-bold text-xs py-2.5 rounded-2xl flex items-center justify-center gap-1.5 transition-all"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Quét xe khác
                </button>
              </div>
            )}

          </div>

          {/* Android Navigation Keys */}
          <div className="bg-zinc-950 py-3 px-12 border-t border-zinc-900 flex justify-between items-center text-zinc-500 shrink-0">
            <span className="w-3.5 h-3.5 border-2 border-zinc-700 rotate-45 rounded-xs" />
            <span className="w-4 h-4 border-2 border-zinc-700 rounded-full" />
            <span className="w-4 h-1 bg-zinc-700 rounded-full" />
          </div>

        </div>
      </div>

      {/* Right Column: OCR Algorithmic Steps and Live View */}
      <div className="lg:col-span-7 space-y-6">
        <div className="bg-white rounded-2xl border border-zinc-100 shadow-sm p-6">
          <h3 className="text-lg font-bold text-zinc-900 border-b border-zinc-100 pb-3 mb-4 flex items-center gap-2">
            <Database className="w-5 h-5 text-zinc-800" />
            Chi Tiết Quá Trình Xử Lý Thuật Toán OCR (Plate Recognition Service)
          </h3>
          <p className="text-xs text-zinc-500 mb-6">
            Màn hình trực quan hóa các thuật toán xử lý từ camera di động Android truyền về server C# MVC theo luồng quy định trong hồ sơ thiết kế kỹ thuật.
          </p>

          <OcrEngine
            plateText={plateToScan}
            vehicleColor={colorToScan}
            onOcrComplete={handleOcrComplete}
            isScanning={isScanning}
            onScanReset={resetScan}
          />
        </div>
      </div>
    </div>
  );
}
