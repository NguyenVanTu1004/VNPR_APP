import React, { useState, useEffect } from 'react';
import { Play, Check, Cpu, Binary, Layers, AlertCircle, RefreshCw, BarChart2 } from 'lucide-react';
import { CHARACTER_TEMPLATES } from '../../data/mockData';
import CustomButton from '../shared/CustomButton';

interface ResultViewProps {
  plateText: string;
  vehicleColor: string;
  onOcrComplete: (detectedPlate: string) => void;
  isScanning: boolean;
  onScanReset?: () => void;
}

export default function ResultView({
  plateText,
  vehicleColor,
  onOcrComplete,
  isScanning,
  onScanReset,
}: ResultViewProps) {
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [segmentedChars, setSegmentedChars] = useState<string[]>([]);
  const [matchingIndex, setMatchingIndex] = useState<number>(-1);
  const [currentCandidate, setCurrentCandidate] = useState<string>('');
  const [confidenceList, setConfidenceList] = useState<{ char: string; confidence: number }[]>([]);
  const [matchingStepState, setMatchingStepState] = useState<'idle' | 'matching' | 'complete'>('idle');
  const [finalOutput, setFinalOutput] = useState<string[]>([]);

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

      // Step 1: Plate Extraction (Grayscale & Thresholding)
      const t1 = setTimeout(() => {
        setCurrentStep(1);
      }, 800);

      // Step 2: Character Segmentation (Adaptive Binarization)
      const t2 = setTimeout(() => {
        setCurrentStep(2);
        setSegmentedChars(cleanPlateChars);
      }, 1800);

      // Step 3: Template Matching OCR
      const t3 = setTimeout(() => {
        setCurrentStep(3);
        startTemplateMatching();
      }, 2800);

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
    
    for (let i = 0; i < cleanPlateChars.length; i++) {
      setMatchingIndex(i);
      const targetChar = cleanPlateChars[i];
      
      const templates = Object.keys(CHARACTER_TEMPLATES);
      for (let j = 0; j < 8; j++) {
        const candidate = templates[Math.floor(Math.random() * templates.length)];
        setCurrentCandidate(candidate);
        const matchScore = candidate === targetChar 
          ? 96 + Math.floor(Math.random() * 3) 
          : 8 + Math.floor(Math.random() * 45);
        
        setConfidenceList(prev => [
          { char: candidate, confidence: matchScore },
          ...prev.slice(0, 3)
        ]);
        
        await new Promise(resolve => setTimeout(resolve, 60));
      }

      setCurrentCandidate(targetChar);
      setConfidenceList(prev => [
        { char: targetChar, confidence: 98 },
        ...prev.slice(0, 3)
      ]);
      detected.push(targetChar);
      setFinalOutput([...detected]);
      await new Promise(resolve => setTimeout(resolve, 300));
    }

    setMatchingStepState('complete');
    onOcrComplete(plateText);
  };

  const renderPixelGrid = (char: string, active: boolean) => {
    const template = CHARACTER_TEMPLATES[char] || CHARACTER_TEMPLATES['0'];
    return (
      <div className={`grid grid-cols-5 gap-0.5 p-2.5 border rounded-lg transition-all duration-150 w-20 h-24 flex flex-col justify-between ${
        active 
          ? 'bg-blue-50 border-blue-200 shadow-sm' 
          : 'bg-slate-50 border-slate-200'
      }`}>
        <div className="flex-1 flex flex-col justify-center gap-[1px]">
          {template.map((row, rIdx) => (
            <div key={rIdx} className="flex justify-center gap-[1px]">
              {row.split('').map((cell, cIdx) => (
                <div
                  key={cIdx}
                  className={`w-2.5 h-2.5 rounded-sm transition-colors ${
                    cell === '#' ? 'bg-slate-900' : 'bg-transparent'
                  }`}
                />
              ))}
            </div>
          ))}
        </div>
        <div className={`text-center font-mono text-[11px] font-black rounded py-0.5 mt-2 uppercase ${
          active ? 'bg-blue-600 text-white shadow-sm' : 'bg-slate-200 text-slate-700'
        }`}>
          {char}
        </div>
      </div>
    );
  };

  if (!isScanning && finalOutput.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center p-12 bg-white border border-slate-200 rounded-xl shadow-sm text-slate-400 text-center min-h-[400px]">
        <Cpu className="w-12 h-12 text-slate-300 mb-4 animate-pulse" />
        <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700">Recognition Pipeline Idle</h4>
        <p className="text-[11px] text-slate-400 mt-1 max-w-xs">
          Select a mock vehicle scan profile or input custom parameters inside the mobile terminal shell to load the OCR stream.
        </p>
      </div>
    );
  }

  return (
    <div className="bg-white border border-slate-200 rounded-xl p-6 shadow-sm space-y-6" id="result-view-ocr">
      {/* Title */}
      <div className="flex items-center justify-between border-b border-slate-100 pb-4">
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-blue-500 animate-ping" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-950">
            Plate Recognition Service (OCR Engine)
          </h3>
        </div>
        <div className="text-[10px] bg-slate-100 text-slate-600 font-mono font-bold px-2.5 py-1 rounded">
          Algorithmic SSD Matching
        </div>
      </div>

      {/* Pipeline Steps Indicators */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Step 1 */}
        <div className={`p-4 rounded-lg border transition-all ${
          currentStep >= 1 ? 'bg-blue-50/20 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 mb-1.5">
            <Layers className="w-4 h-4 text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-800">1. Edge Isolation</span>
          </div>
          <div className="h-1 bg-slate-200 rounded-full overflow-hidden mt-2">
            <div className={`h-full bg-blue-600 transition-all ${currentStep >= 1 ? 'w-full' : 'w-0'}`} />
          </div>
        </div>

        {/* Step 2 */}
        <div className={`p-4 rounded-lg border transition-all ${
          currentStep >= 2 ? 'bg-blue-50/20 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 mb-1.5">
            <Binary className="w-4 h-4 text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-800">2. Character Slicing</span>
          </div>
          <div className="h-1 bg-slate-200 rounded-full overflow-hidden mt-2">
            <div className={`h-full bg-blue-600 transition-all ${currentStep >= 2 ? 'w-full' : 'w-0'}`} />
          </div>
        </div>

        {/* Step 3 */}
        <div className={`p-4 rounded-lg border transition-all ${
          currentStep >= 3 ? 'bg-blue-50/20 border-blue-200' : 'bg-slate-50 border-slate-200 opacity-60'
        }`}>
          <div className="flex items-center gap-2 mb-1.5">
            <Cpu className="w-4 h-4 text-blue-600" />
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-800">3. Template Match</span>
          </div>
          <div className="h-1 bg-slate-200 rounded-full overflow-hidden mt-2">
            <div
              className={`h-full bg-blue-600 transition-all ${
                matchingStepState === 'complete' ? 'w-full' : 'w-1/2 animate-pulse'
              }`}
              style={{ width: currentStep >= 3 ? `${((matchingIndex + 1) / cleanPlateChars.length) * 100}%` : '0%' }}
            />
          </div>
        </div>
      </div>

      {/* Live Previews */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 bg-slate-50 p-6 rounded-lg border border-slate-200">
        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-lg border border-slate-200/60 shadow-sm text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Segment Source Image (RGB)</span>
          <div className="bg-slate-900 border border-slate-800 text-white font-mono font-black py-3.5 px-6 rounded text-xl tracking-wider shadow-inner relative inline-block">
            {plateText}
            <div className="absolute left-0 right-0 top-0 h-0.5 bg-blue-500 animate-bounce" />
          </div>
          <p className="text-[9px] text-slate-400 font-mono mt-2">Bilinear Resize: 140 x 70 px</p>
        </div>

        <div className="flex flex-col items-center justify-center p-4 bg-white rounded-lg border border-slate-200/60 shadow-sm text-center">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">Adaptive Binarization (Luma)</span>
          {currentStep >= 1 ? (
            <div className="bg-slate-950 border border-slate-800 text-blue-500 font-mono font-bold py-3.5 px-6 rounded text-xl tracking-wider select-none relative inline-block">
              {plateText.toUpperCase()}
              <div className="absolute inset-0 bg-blue-500/5 mix-blend-color pointer-events-none" />
            </div>
          ) : (
            <div className="h-14 flex items-center justify-center text-slate-400 font-mono text-[10px] animate-pulse">
              Executing Filter Kernels...
            </div>
          )}
          <p className="text-[9px] text-slate-400 font-mono mt-2">Threshold Factor: Adaptive Canny</p>
        </div>
      </div>

      {/* Sliced Character List */}
      {currentStep >= 2 && (
        <div className="bg-slate-50 border border-slate-200 rounded-lg p-5">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-slate-500 mb-3 text-center">
            Extracted Matrix Character Array
          </h4>
          <div className="flex flex-wrap justify-center gap-2.5">
            {cleanPlateChars.map((char, idx) => {
              const isSelected = idx === matchingIndex;
              const isProcessed = idx < matchingIndex || matchingStepState === 'complete';
              return (
                <div
                  key={idx}
                  className={`w-9 h-11 flex flex-col items-center justify-center rounded-lg border font-mono font-bold text-base transition-all duration-150 ${
                    isSelected 
                      ? 'bg-blue-600 text-white border-blue-600 scale-110 shadow-md shadow-blue-500/25'
                      : isProcessed
                      ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                      : 'bg-white border-slate-200 text-slate-400'
                  }`}
                >
                  <span>{char}</span>
                  <span className={`text-[7px] font-bold ${isSelected ? 'text-blue-200' : 'text-slate-400'} mt-0.5 uppercase`}>
                    c{idx + 1}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Live Matching Matrix Comparator */}
      {currentStep >= 3 && matchingIndex !== -1 && (
        <div className="border border-slate-200 rounded-lg p-5 space-y-4">
          <div className="flex items-center justify-between text-[10px] font-bold uppercase tracking-wider text-slate-500 border-b border-slate-100 pb-2.5">
            <span>Template Comparator</span>
            <span className="text-blue-600 font-bold">Matching Segment {matchingIndex + 1}</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 items-center py-2">
            {/* Source pixel grid */}
            <div className="flex flex-col items-center justify-center bg-slate-50 p-4 rounded-lg border border-slate-200">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2.5">Live Matrix</span>
              {renderPixelGrid(cleanPlateChars[matchingIndex], true)}
            </div>

            {/* Confidence metric indicator */}
            <div className="flex flex-col items-center justify-center text-center space-y-2.5">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider">Similarity Index</span>
              <div className="text-2xl font-black text-blue-600 tracking-tight animate-pulse">
                {confidenceList[0]?.confidence || 0}%
              </div>
              <div className="w-20 h-1.5 bg-slate-100 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-blue-600 transition-all duration-100" 
                  style={{ width: `${confidenceList[0]?.confidence || 0}%` }}
                />
              </div>
              <span className="text-[9px] text-slate-400 font-semibold font-mono tracking-wide uppercase">
                Kernel: ADO.NET SSD
              </span>
            </div>

            {/* Target comparison template */}
            <div className="flex flex-col items-center justify-center bg-slate-50 p-4 rounded-lg border border-slate-200">
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider mb-2.5">Template Font</span>
              {renderPixelGrid(currentCandidate || '0', false)}
            </div>
          </div>

          {/* Ranking logs */}
          <div className="bg-slate-950 p-3 rounded-lg border border-slate-900">
            <span className="text-[9px] text-slate-500 font-mono font-bold block mb-2 uppercase tracking-wide">
              Top Matrix Correlations
            </span>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {confidenceList.slice(0, 4).map((item, index) => (
                <div key={index} className="bg-slate-900 p-2 rounded border border-slate-800 flex justify-between items-center font-mono text-[10px]">
                  <span className="font-bold text-slate-400 uppercase">Match: {item.char}</span>
                  <span className={`font-semibold ${item.confidence > 80 ? 'text-emerald-400' : 'text-slate-500'}`}>
                    {item.confidence}%
                  </span>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Completed Output footer */}
      {finalOutput.length > 0 && (
        <div className="p-4 bg-slate-900 border border-slate-950 rounded-xl flex items-center justify-between text-white">
          <div className="flex items-center gap-3">
            <div className="bg-slate-850 p-2 rounded-lg border border-slate-850">
              <Cpu className="w-5 h-5 text-blue-400 animate-spin" />
            </div>
            <div>
              <p className="text-[9px] text-slate-500 font-mono uppercase tracking-wider">OCR Binarization Value</p>
              <p className="text-xl font-mono font-black tracking-widest text-emerald-400">
                {finalOutput.join('')}
              </p>
            </div>
          </div>
          {matchingStepState === 'complete' && (
            <span className="bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-3 py-1 text-[10px] font-mono font-bold rounded uppercase tracking-wider">
              Ready
            </span>
          )}
        </div>
      )}
    </div>
  );
}
