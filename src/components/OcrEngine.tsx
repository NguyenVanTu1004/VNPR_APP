import React, { useState, useEffect } from 'react';
import { Play, Check, ChevronRight, Cpu, Eye, Binary, Layers } from 'lucide-react';
import { CHARACTER_TEMPLATES } from '../data/mockData';

interface OcrEngineProps {
  plateText: string;
  vehicleColor: string;
  onOcrComplete: (detectedPlate: string) => void;
  isScanning: boolean;
  onScanReset?: () => void;
}

export default function OcrEngine({ plateText, vehicleColor, onOcrComplete, isScanning, onScanReset }: OcrEngineProps) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [segmentedChars, setSegmentedChars] = useState<string[]>([]);
  const [matchingIndex, setMatchingIndex] = useState<number>(-1);
  const [currentCandidate, setCurrentCandidate] = useState<string>('');
  const [confidenceList, setConfidenceList] = useState<{ char: string; confidence: number }[]>([]);
  const [matchingStepState, setMatchingStepState] = useState<'idle' | 'matching' | 'complete'>('idle');
  const [finalOutput, setFinalOutput] = useState<string[]>([]);

  // Clean formatted plate chars (removing punctuation for character grid matching)
  const cleanPlateChars = plateText.replace(/[-.]/g, '').split('');

  useEffect(() => {
    if (isScanning) {
      setCurrentStep(0);
      setSegmentedChars([]);
      setMatchingIndex(-1);
      setCurrentCandidate('');
      setConfidenceList([]);
      setMatchingStepState('idle');
      setFinalOutput([]);

      // Phase 1: Plate Extraction (takes 1.5 seconds)
      const t1 = setTimeout(() => {
        setCurrentStep(1); // Grayscale & Thresholding
      }, 1000);

      // Phase 2: Character Segmentation (takes 1.5 seconds)
      const t2 = setTimeout(() => {
        setCurrentStep(2);
        setSegmentedChars(cleanPlateChars);
      }, 2500);

      // Phase 3: Character Template Matching
      const t3 = setTimeout(() => {
        setCurrentStep(3);
        startTemplateMatching();
      }, 4000);

      return () => {
        clearTimeout(t1);
        clearTimeout(t2);
        clearTimeout(t3);
      };
    } else {
      setCurrentStep(0);
      setSegmentedChars([]);
      setMatchingIndex(-1);
      setMatchingStepState('idle');
    }
  }, [isScanning, plateText]);

  const startTemplateMatching = async () => {
    setMatchingStepState('matching');
    const detected: string[] = [];
    
    // Process each character one by one with a fast delay to show matching
    for (let i = 0; i < cleanPlateChars.length; i++) {
      setMatchingIndex(i);
      const targetChar = cleanPlateChars[i];
      
      // Simulate scanning through templates
      const templates = Object.keys(CHARACTER_TEMPLATES);
      for (let j = 0; j < Math.min(templates.length, 12); j++) {
        const candidate = templates[Math.floor(Math.random() * templates.length)];
        setCurrentCandidate(candidate);
        // Calculate dynamic confidence (increasing to near-100% when close or equal)
        const matchScore = candidate === targetChar ? 94 + Math.floor(Math.random() * 5) : 10 + Math.floor(Math.random() * 50);
        
        // Show confidence list
        setConfidenceList(prev => [
          { char: candidate, confidence: matchScore },
          ...prev.slice(0, 3)
        ]);
        
        await new Promise(resolve => setTimeout(resolve, 80));
      }

      // Lock-in the correct character
      setCurrentCandidate(targetChar);
      setConfidenceList(prev => [
        { char: targetChar, confidence: 98 },
        ...prev.slice(0, 3)
      ]);
      detected.push(targetChar);
      setFinalOutput([...detected]);
      await new Promise(resolve => setTimeout(resolve, 400));
    }

    setMatchingStepState('complete');
    // Format detected string back to original format with dash and dot (e.g. 29A-123.45)
    // 29A12345 -> 29A-123.45
    // let's just complete with the original formatted plateText
    onOcrComplete(plateText);
  };

  const renderPixelGrid = (char: string, active: boolean) => {
    const template = CHARACTER_TEMPLATES[char] || CHARACTER_TEMPLATES['0'];
    return (
      <div className={`grid grid-cols-5 gap-0.5 p-1.5 border rounded-md transition-colors ${active ? 'bg-amber-50 border-amber-300' : 'bg-gray-50 border-gray-200'} w-16 h-20 flex flex-col justify-between`}>
        <div className="flex-1 flex flex-col justify-center">
          {template.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-0.5">
              {row.split('').map((cell, cIdx) => (
                <div
                  key={cIdx}
                  className={`w-1.5 h-1.5 rounded-sm ${cell === '#' ? 'bg-zinc-800' : 'bg-transparent'}`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className="text-center font-mono text-xs font-bold text-amber-700 bg-amber-100 rounded py-0.5 mt-1">
          {char}
        </div>
      </div>
    );
  };

  if (!isScanning) {
    return (
      <div className="flex flex-col items-center justify-center p-8 bg-zinc-900 text-gray-400 border border-zinc-800 rounded-xl" id="ocr-engine-idle">
        <Cpu className="w-12 h-12 text-zinc-600 mb-3 animate-pulse" />
        <p className="font-medium text-zinc-300">Máy Quét Biển Số Sẵn Sàng</p>
        <p className="text-xs text-zinc-500 mt-1">Vui lòng chọn xe và bấm "Bắt Đầu Quét" trên điện thoại Android</p>
      </div>
    );
  }

  return (
    <div className="bg-zinc-900 border border-zinc-800 rounded-2xl p-6 shadow-2xl text-white" id="ocr-engine-active">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-zinc-800 pb-4 mb-6">
        <div className="flex items-center gap-2">
          <div className="w-2.5 h-2.5 bg-green-500 rounded-full animate-ping" />
          <h3 className="font-mono text-sm font-bold uppercase tracking-wider text-green-400">
            Android Plate Recognition Service
          </h3>
        </div>
        <div className="text-xs text-zinc-400 font-mono">
          Model: TemplateMatching_v2.0
        </div>
      </div>

      {/* Progress pipeline */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
        <div className={`p-4 rounded-xl border transition-all ${currentStep >= 1 ? 'bg-zinc-800/80 border-green-500/40' : 'bg-zinc-900 border-zinc-800'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Layers className={`w-4 h-4 ${currentStep >= 1 ? 'text-green-400' : 'text-zinc-500'}`} />
            <span className="text-xs font-mono font-bold text-zinc-300">1. Tách Vùng Biển Số</span>
          </div>
          {currentStep >= 1 ? (
            <div className="space-y-1.5">
              <div className="text-xs text-green-400 font-mono flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Khớp tọa độ bounding box
              </div>
              <div className="h-2 bg-zinc-700 rounded overflow-hidden">
                <div className="h-full bg-green-500 w-full rounded" />
              </div>
            </div>
          ) : (
            <div className="text-xs text-zinc-500 font-mono">Đang tìm vùng biên...</div>
          )}
        </div>

        <div className={`p-4 rounded-xl border transition-all ${currentStep >= 2 ? 'bg-zinc-800/80 border-green-500/40' : 'bg-zinc-900 border-zinc-800'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Binary className={`w-4 h-4 ${currentStep >= 2 ? 'text-green-400' : 'text-zinc-500'}`} />
            <span className="text-xs font-mono font-bold text-zinc-300">2. Phân Tách Ký Tự</span>
          </div>
          {currentStep >= 2 ? (
            <div className="space-y-1.5">
              <div className="text-xs text-green-400 font-mono flex items-center gap-1">
                <Check className="w-3.5 h-3.5" /> Đã binarize & cắt {segmentedChars.length} ký tự
              </div>
              <div className="h-2 bg-zinc-700 rounded overflow-hidden">
                <div className="h-full bg-green-500 w-full rounded" />
              </div>
            </div>
          ) : (
            <div className="text-xs text-zinc-500 font-mono">Đang nhị phân hóa ảnh...</div>
          )}
        </div>

        <div className={`p-4 rounded-xl border transition-all ${currentStep >= 3 ? 'bg-zinc-800/80 border-green-500/40' : 'bg-zinc-900 border-zinc-800'}`}>
          <div className="flex items-center gap-2 mb-2">
            <Cpu className={`w-4 h-4 ${currentStep >= 3 ? 'text-amber-400' : 'text-zinc-500'}`} />
            <span className="text-xs font-mono font-bold text-zinc-300">3. Template Matching OCR</span>
          </div>
          {currentStep >= 3 ? (
            <div className="space-y-1.5">
              <div className="text-xs text-amber-400 font-mono flex items-center gap-1">
                {matchingStepState === 'matching' ? (
                  <span className="animate-pulse">Đang tính ma trận pixel...</span>
                ) : (
                  <span className="text-green-400 flex items-center gap-1"><Check className="w-3.5 h-3.5" /> Hoàn thành đối sánh</span>
                )}
              </div>
              <div className="h-2 bg-zinc-700 rounded overflow-hidden">
                <div 
                  className={`h-full ${matchingStepState === 'complete' ? 'bg-green-500' : 'bg-amber-500 animate-pulse'}`} 
                  style={{ width: `${((matchingIndex + 1) / cleanPlateChars.length) * 100}%` }}
                />
              </div>
            </div>
          ) : (
            <div className="text-xs text-zinc-500 font-mono">Đang chờ tiền xử lý...</div>
          )}
        </div>
      </div>

      {/* Visual Simulation Screen */}
      <div className="bg-zinc-950 p-6 rounded-2xl border border-zinc-800 space-y-6">
        {/* Grayscale / Binarization display */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50 flex flex-col justify-center items-center">
            <span className="text-xs font-mono text-zinc-400 mb-2">ẢNH CẮT ĐƯỢC (RGB)</span>
            <div className="bg-white/95 px-6 py-4 rounded border-2 border-zinc-400 text-black font-extrabold text-2xl tracking-widest relative overflow-hidden flex items-center justify-center">
              {plateText}
              <div className="absolute top-0 left-0 right-0 h-0.5 bg-red-500/50 animate-bounce" />
            </div>
            <div className="text-[10px] text-zinc-500 font-mono mt-1">Kích thước chuẩn: 140x70 px</div>
          </div>

          <div className="bg-zinc-900/50 p-4 rounded-xl border border-zinc-800/50 flex flex-col justify-center items-center">
            <span className="text-xs font-mono text-zinc-400 mb-2">NHỊ PHÂN HÓA (Canny Edge / Binary)</span>
            {currentStep >= 1 ? (
              <div className="bg-black border border-green-900 px-6 py-4 rounded text-green-500 font-mono text-2xl font-black tracking-widest relative select-none">
                {plateText.toUpperCase()}
                <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,_var(--tw-gradient-stops))] from-green-500/10 via-transparent to-transparent pointer-events-none" />
              </div>
            ) : (
              <div className="h-14 flex items-center text-zinc-600 font-mono text-xs">Đang xử lý nhiễu...</div>
            )}
            <div className="text-[10px] text-zinc-500 font-mono mt-1">Ngưỡng xám thích ứng (Adaptive Threshold)</div>
          </div>
        </div>

        {/* Character segmentation visualization */}
        {currentStep >= 2 && (
          <div className="bg-zinc-900/40 p-4 rounded-xl border border-zinc-800/80">
            <div className="text-xs font-mono text-zinc-400 mb-3 uppercase tracking-wider text-center">
              Kết Quả Phân Cắt Ký Tự (Character Segments)
            </div>
            <div className="flex flex-wrap justify-center gap-3">
              {cleanPlateChars.map((char, idx) => {
                const isSelected = idx === matchingIndex;
                const isProcessed = idx < matchingIndex || matchingStepState === 'complete';
                return (
                  <div
                    key={idx}
                    className={`w-10 h-12 flex flex-col items-center justify-center rounded-lg border font-mono font-bold text-lg transition-all ${
                      isSelected 
                        ? 'bg-amber-500/20 border-amber-500 text-amber-400 scale-110 shadow-lg shadow-amber-500/10'
                        : isProcessed
                        ? 'bg-green-500/10 border-green-500/50 text-green-400'
                        : 'bg-zinc-900 border-zinc-800 text-zinc-600'
                    }`}
                  >
                    <span>{char}</span>
                    <span className="text-[8px] text-zinc-500 mt-0.5">Seg {idx + 1}</span>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* Template matching comparator */}
        {currentStep >= 3 && matchingIndex !== -1 && (
          <div className="bg-zinc-900/60 p-5 rounded-xl border border-zinc-800 space-y-4">
            <div className="flex items-center justify-between text-xs font-mono text-zinc-400 border-b border-zinc-800 pb-2">
              <span className="uppercase">Thuật Toán Đối Sánh Mẫu (Template Matching)</span>
              <span className="text-amber-400">Đang quét ký tự thứ {matchingIndex + 1}</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {/* Segment Segment pixel grid */}
              <div className="flex flex-col items-center justify-center bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                <span className="text-[10px] text-zinc-500 font-mono mb-2">MA TRẬN KÝ TỰ BẢN MẪU (Segment)</span>
                {renderPixelGrid(cleanPlateChars[matchingIndex], true)}
              </div>

              {/* Matching indicator symbol */}
              <div className="flex flex-col items-center justify-center space-y-1">
                <span className="text-[10px] text-zinc-500 font-mono">ĐỘ TƯƠNG ĐỒNG (Similarity)</span>
                <div className="text-2xl font-mono font-bold text-amber-400 animate-pulse">
                  {confidenceList[0]?.confidence || 0}%
                </div>
                <div className="w-16 h-1 bg-zinc-800 rounded-full overflow-hidden">
                  <div 
                    className="h-full bg-amber-500" 
                    style={{ width: `${confidenceList[0]?.confidence || 0}%` }}
                  />
                </div>
                <div className="text-[10px] text-zinc-500 font-mono mt-2">
                  Hàm đối sánh: SSD (Sum of Squared Differences)
                </div>
              </div>

              {/* Active candidate templates */}
              <div className="flex flex-col items-center justify-center bg-zinc-950 p-3 rounded-lg border border-zinc-800">
                <span className="text-[10px] text-zinc-500 font-mono mb-2">ĐỐI CHIẾU MẪU CHỮ (Template)</span>
                {renderPixelGrid(currentCandidate || '0', false)}
              </div>
            </div>

            {/* Confidence Table Logs */}
            <div className="bg-zinc-950 p-3 rounded-lg border border-zinc-800">
              <span className="text-[10px] text-zinc-500 font-mono block mb-2">BẢNG XẾP HẠNG MA TRẬN KHỚP (Top Matches)</span>
              <div className="grid grid-cols-4 gap-2">
                {confidenceList.slice(0, 4).map((item, index) => (
                  <div key={index} className="bg-zinc-900 p-2 rounded border border-zinc-800 flex justify-between items-center font-mono text-xs">
                    <span className="font-bold text-zinc-300">Ký tự: {item.char}</span>
                    <span className={item.confidence > 80 ? 'text-green-400' : 'text-zinc-500'}>
                      {item.confidence}%
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Real-time final string rendering */}
      {finalOutput.length > 0 && (
        <div className="mt-6 p-4 bg-zinc-950 border border-zinc-800 rounded-xl flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-zinc-900 p-2 rounded-lg border border-zinc-800 text-zinc-400">
              <Cpu className="w-5 h-5 text-green-400 animate-spin" />
            </div>
            <div>
              <p className="text-[10px] text-zinc-500 font-mono uppercase">Kết quả chuyển đổi (Encoded text string)</p>
              <p className="text-xl font-mono font-bold tracking-widest text-green-400">
                {finalOutput.join('')}
              </p>
            </div>
          </div>
          {matchingStepState === 'complete' && (
            <div className="bg-green-500/10 text-green-400 px-3 py-1.5 rounded-lg border border-green-500/20 text-xs font-mono font-bold flex items-center gap-1.5">
              <Check className="w-4 h-4" /> SUCCESSFUL
            </div>
          )}
        </div>
      )}
    </div>
  );
}
