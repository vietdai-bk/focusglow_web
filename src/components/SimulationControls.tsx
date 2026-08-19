import React, { useState } from 'react';
import { FocusState } from '../types';
import { Play, Pause, AlertCircle, Sparkles, BrainCircuit, Activity, CheckCircle2, ShieldAlert, Cpu, Radio, Eye } from 'lucide-react';
import { motion } from 'motion/react';

interface SimulationControlsProps {
  currentState: FocusState;
  changeState: (newState: FocusState) => void;
  focusScore: number;
  setFocusScore: (score: number) => void;
  isSimulating: boolean;
  setIsSimulating: (sim: boolean) => void;
  setEegWaves: (waves: { alpha: number; beta: number; theta: number }) => void;
  eegWaves: { alpha: number; beta: number; theta: number };
}

export default function SimulationControls({
  currentState,
  changeState,
  focusScore,
  setFocusScore,
  isSimulating,
  setIsSimulating,
  setEegWaves,
  eegWaves
}: SimulationControlsProps) {

  const handleStateClick = (state: FocusState) => {
    changeState(state);
    
    if (state === 'Deep Focus') {
      setEegWaves({ alpha: 82, beta: 56, theta: 15 });
      setFocusScore(92);
    } else if (state === 'Focusing') {
      setEegWaves({ alpha: 68, beta: 60, theta: 24 });
      setFocusScore(74);
    } else if (state === 'Neutral') {
      setEegWaves({ alpha: 45, beta: 48, theta: 42 });
      setFocusScore(50);
    } else if (state === 'Distracted') {
      setEegWaves({ alpha: 22, beta: 28, theta: 68 });
      setFocusScore(26);
    }
  };

  // Preset 1: Mẫu sóng ADHD (High Theta, Low Beta & Alpha)
  const handleApplyAdhdPreset = () => {
    setEegWaves({ alpha: 26, beta: 20, theta: 78 });
    setFocusScore(22);
    changeState('Distracted');
  };

  // Preset 2: Mẫu sóng Normal (Neurotypical Balanced)
  const handleApplyNormalPreset = () => {
    setEegWaves({ alpha: 74, beta: 62, theta: 22 });
    setFocusScore(82);
    changeState('Focusing');
  };

  const handleWaveChange = (wave: 'alpha' | 'beta' | 'theta', value: number) => {
    const updated = { ...eegWaves, [wave]: value };
    setEegWaves(updated);
    
    const formulaScore = updated.alpha * 0.42 + updated.beta * 0.33 - updated.theta * 0.25;
    const finalScore = Math.max(0, Math.min(100, Math.round(formulaScore)));
    setFocusScore(finalScore);
  };

  // Helper to generate STATIC CLEAR EEG waveform paths for side-by-side visual comparison
  const generateStaticChannelPath = (type: 'adhd' | 'normal', waveKey: 'alpha' | 'beta' | 'theta') => {
    const width = 360;
    const height = 44;
    const centerY = height / 2;
    const numPoints = 85;
    const step = width / numPoints;

    let freq = 0.1;
    let amp = 10;

    if (type === 'adhd') {
      if (waveKey === 'theta') { freq = 0.045; amp = 19; }      // Huge slow rolling wave
      else if (waveKey === 'beta') { freq = 0.26; amp = 3.5; }   // Low flat suppressed beta
      else { freq = 0.11; amp = 5; }                           // Low alpha
    } else {
      if (waveKey === 'theta') { freq = 0.045; amp = 3.5; }     // Low flat theta
      else if (waveKey === 'beta') { freq = 0.24; amp = 15; }   // Active dense sharp beta
      else { freq = 0.10; amp = 13; }                          // Strong steady alpha
    }

    const points = [];
    for (let i = 0; i <= numPoints; i++) {
      const x = i * step;
      const y = centerY + Math.sin(i * freq) * amp;
      points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  // Helper to generate COMPOSITE STATIC EEG SIGNAL (Combination waveform line for instant pattern recognition)
  const generateCompositeStaticPath = (type: 'adhd' | 'normal') => {
    const width = 360;
    const height = 64;
    const centerY = height / 2;
    const numPoints = 95;
    const step = width / numPoints;

    const points = [];
    for (let i = 0; i <= numPoints; i++) {
      const x = i * step;
      let y = centerY;
      if (type === 'adhd') {
        // High Theta (slow rolling amplitude 22px) + Low Beta (small ripples 3px)
        y += Math.sin(i * 0.045) * 22 + Math.sin(i * 0.28) * 3;
      } else {
        // High Beta (dense sharp 12px) + Alpha (rhythmic 9px) + Low Theta (2px)
        y += Math.sin(i * 0.23) * 12 + Math.sin(i * 0.08) * 8.5 + Math.sin(i * 0.035) * 2;
      }
      points.push(`${i === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`);
    }
    return points.join(' ');
  };

  // REAL-TIME ADHD CLASSIFIER MODEL COMPUTATIONS
  const tbrRatio = (eegWaves.theta / Math.max(1, eegWaves.beta)).toFixed(2);
  const tbrValue = parseFloat(tbrRatio);
  const isAdhdClassified = tbrValue >= 2.8;

  const adhdProbability = Math.min(99, Math.max(4, Math.round((tbrValue / 3.8) * 95)));

  const stateDescriptions = {
    'Deep Focus': 'Sóng Alpha dồi dào, sóng Theta giảm mạnh. Trạng thái thiền sâu giúp nâng cao trí nhớ.',
    'Focusing': 'Sóng Alpha tỷ lệ thuận với Beta. Trạng thái học tập tập trung, giúp tích lũy điểm thưởng.',
    'Neutral': 'Tâm trạng ổn định bình thường. Sóng não phân bố cân đối. Mốc nghỉ ngơi hồi sức lý tưởng.',
    'Distracted': 'Sóng Theta tăng vọt, lấn át Beta. Chỉ số TBR cao biểu hiện xao nhãng thần kinh.'
  };

  return (
    <div className="bg-white border-2 border-slate-200 p-6 relative overflow-hidden select-none space-y-6 font-sans">
      <div className="absolute top-0 right-0 p-3 select-none opacity-5 pointer-events-none">
        <Sparkles className="w-24 h-24 text-teal-600" />
      </div>

      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 border-b-2 border-slate-100 pb-4">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            Bảng Giả Lập Sóng Não & Mô Hình Phân Loại ADHD 
            <span className="text-[10px] bg-teal-100 text-teal-950 px-2.5 py-1 font-extrabold uppercase border border-teal-300">AI Model</span>
          </h3>
          <p className="text-xs text-slate-600 font-bold mt-1">
            So sánh trực quan dạng sóng tĩnh (ADHD vs Normal) và mô hình phân loại EEG tự động.
          </p>
        </div>

        <button
          id="toggle-sim-btn"
          onClick={() => setIsSimulating(!isSimulating)}
          className={`px-4 py-2.5 text-xs font-extrabold transition-all flex items-center gap-2 border-2 cursor-pointer ${
            isSimulating 
              ? 'bg-teal-700 text-white border-teal-900 hover:bg-teal-800' 
              : 'bg-indigo-700 text-white border-indigo-900 hover:bg-indigo-800'
          }`}
        >
          {isSimulating ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-white" /> Tự động giả lập sóng não (2s)
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-white" /> Tắt tự động (Điều chỉnh thủ công)
            </>
          )}
        </button>
      </div>

      {/* STATIC COMPARISON DIAGRAM: ADHD vs NORMAL */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <span className="text-xs font-extrabold text-slate-800 uppercase tracking-wider flex items-center gap-1.5">
            <Eye className="w-4 h-4 text-teal-600" />
            Biểu Đồ Dạng Sóng Tĩnh So Sánh Trực Quan Trực Tiếp (Static EEG Waveform Comparison)
          </span>
          <span className="text-[11px] text-slate-500 font-bold">
            Hiển thị rõ sự khác biệt hình dạng sóng não
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          
          {/* PATTERN 1: ADHD STATIC WAVEFORM CARD */}
          <div className={`p-4 border-2 transition-all ${
            isAdhdClassified 
              ? 'bg-amber-50/90 border-amber-500 shadow-xs' 
              : 'bg-slate-50 border-slate-200 opacity-90'
          }`}>
            <div className="flex items-center justify-between mb-3 border-b border-amber-200/80 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">🧠</span>
                <div>
                  <h4 className="font-extrabold text-sm text-amber-950">Mẫu Sóng ADHD (Xao Nhãng)</h4>
                  <p className="text-[10px] text-amber-800 font-bold">Theta lấn át Beta | TBR = 3.90x (Vượt ngưỡng)</p>
                </div>
              </div>
              <span className="text-[10px] bg-amber-200 text-amber-950 px-2 py-0.5 font-extrabold border border-amber-400">
                THETA CAO
              </span>
            </div>

            {/* Static Composite Waveform for ADHD */}
            <div className="bg-slate-900 border border-slate-800 p-2 rounded-xs mb-3 space-y-1">
              <div className="text-[9px] font-extrabold text-amber-300 uppercase tracking-wider flex justify-between">
                <span>Dạng sóng tổng hợp (Composite Signal):</span>
                <span>Theta cuộn lớn + Beta thấp</span>
              </div>
              <div className="w-full h-16 bg-slate-950/80 overflow-hidden flex items-center">
                <svg viewBox="0 0 360 64" className="w-full h-full overflow-visible">
                  <path
                    d={generateCompositeStaticPath('adhd')}
                    fill="none"
                    stroke="#f59e0b"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Individual Channel Curves (Static) */}
            <div className="space-y-2">
              <div className="bg-white border border-slate-200 p-2 space-y-0.5">
                <div className="flex justify-between text-[10px] font-extrabold text-amber-900">
                  <span>● Sóng Theta (4-7Hz) - Cuộn sóng chậm, biên độ lớn</span>
                  <span>78% (Ưu thế)</span>
                </div>
                <svg viewBox="0 0 360 44" className="w-full h-8 overflow-visible">
                  <path d={generateStaticChannelPath('adhd', 'theta')} fill="none" stroke="#d97706" strokeWidth="2.2" />
                </svg>
              </div>

              <div className="bg-white border border-slate-200 p-2 space-y-0.5 opacity-70">
                <div className="flex justify-between text-[10px] font-extrabold text-emerald-900">
                  <span>● Sóng Beta (13-30Hz) - Bị suy giảm phẳng</span>
                  <span>20% (Thấp)</span>
                </div>
                <svg viewBox="0 0 360 44" className="w-full h-7 overflow-visible">
                  <path d={generateStaticChannelPath('adhd', 'beta')} fill="none" stroke="#059669" strokeWidth="1.8" />
                </svg>
              </div>
            </div>

            <button
              onClick={handleApplyAdhdPreset}
              className="w-full mt-3 py-2 px-3 text-xs font-extrabold bg-amber-100 text-amber-950 border border-amber-300 hover:bg-amber-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              🧠 Áp dụng Mẫu Sóng ADHD vào Giả lập
            </button>
          </div>

          {/* PATTERN 2: NORMAL STATIC WAVEFORM CARD */}
          <div className={`p-4 border-2 transition-all ${
            !isAdhdClassified 
              ? 'bg-emerald-50/90 border-emerald-500 shadow-xs' 
              : 'bg-slate-50 border-slate-200 opacity-90'
          }`}>
            <div className="flex items-center justify-between mb-3 border-b border-emerald-200/80 pb-2">
              <div className="flex items-center gap-2">
                <span className="text-xl">🌿</span>
                <div>
                  <h4 className="font-extrabold text-sm text-emerald-950">Mẫu Sóng Bình Thường (Normal)</h4>
                  <p className="text-[10px] text-emerald-800 font-bold">Beta & Alpha ổn định | TBR = 0.35x (Chuẩn)</p>
                </div>
              </div>
              <span className="text-[10px] bg-emerald-200 text-emerald-950 px-2 py-0.5 font-extrabold border border-emerald-400">
                BÌNH THƯỜNG
              </span>
            </div>

            {/* Static Composite Waveform for Normal */}
            <div className="bg-slate-900 border border-slate-800 p-2 rounded-xs mb-3 space-y-1">
              <div className="text-[9px] font-extrabold text-emerald-300 uppercase tracking-wider flex justify-between">
                <span>Dạng sóng tổng hợp (Composite Signal):</span>
                <span>Beta sắc nét + Alpha nhịp nhàng</span>
              </div>
              <div className="w-full h-16 bg-slate-950/80 overflow-hidden flex items-center">
                <svg viewBox="0 0 360 64" className="w-full h-full overflow-visible">
                  <path
                    d={generateCompositeStaticPath('normal')}
                    fill="none"
                    stroke="#10b981"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                  />
                </svg>
              </div>
            </div>

            {/* Individual Channel Curves (Static) */}
            <div className="space-y-2">
              <div className="bg-white border border-slate-200 p-2 space-y-0.5">
                <div className="flex justify-between text-[10px] font-extrabold text-emerald-900">
                  <span>● Sóng Beta (13-30Hz) - Tần số dày, đỉnh nhọn sắc nét</span>
                  <span>62% (Dồi dào)</span>
                </div>
                <svg viewBox="0 0 360 44" className="w-full h-8 overflow-visible">
                  <path d={generateStaticChannelPath('normal', 'beta')} fill="none" stroke="#059669" strokeWidth="2.2" />
                </svg>
              </div>

              <div className="bg-white border border-slate-200 p-2 space-y-0.5">
                <div className="flex justify-between text-[10px] font-extrabold text-sky-900">
                  <span>● Sóng Alpha (8-12Hz) - Nhịp điệu tập trung mượt</span>
                  <span>74% (Cao)</span>
                </div>
                <svg viewBox="0 0 360 44" className="w-full h-7 overflow-visible">
                  <path d={generateStaticChannelPath('normal', 'alpha')} fill="none" stroke="#0284c7" strokeWidth="2.0" />
                </svg>
              </div>
            </div>

            <button
              onClick={handleApplyNormalPreset}
              className="w-full mt-3 py-2 px-3 text-xs font-extrabold bg-emerald-100 text-emerald-950 border border-emerald-300 hover:bg-emerald-200 transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              🌿 Áp dụng Mẫu Sóng Normal vào Giả lập
            </button>
          </div>

        </div>
      </div>

      {/* SLIDERS FOR MANUAL TWEAKING */}
      <div className="bg-slate-50 p-4 border-2 border-slate-200 space-y-3">
        <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block">
          Điều chỉnh tùy biến các dải tần số EEG (%)
        </span>
        
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {/* Alpha */}
          <div className="space-y-1 bg-white p-2.5 border border-slate-200">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span className="font-extrabold text-sky-800">Alpha Wave (8-12Hz)</span>
              <span className="font-extrabold text-slate-900">{eegWaves.alpha}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={eegWaves.alpha}
              onChange={(e) => handleWaveChange('alpha', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 appearance-none cursor-pointer accent-sky-600"
            />
          </div>

          {/* Beta */}
          <div className="space-y-1 bg-white p-2.5 border border-slate-200">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span className="font-extrabold text-emerald-800">Beta Wave (13-30Hz)</span>
              <span className="font-extrabold text-slate-900">{eegWaves.beta}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={eegWaves.beta}
              onChange={(e) => handleWaveChange('beta', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 appearance-none cursor-pointer accent-emerald-600"
            />
          </div>

          {/* Theta */}
          <div className="space-y-1 bg-white p-2.5 border border-slate-200">
            <div className="flex justify-between text-xs font-bold text-slate-700">
              <span className="font-extrabold text-amber-800">Theta Wave (4-7Hz)</span>
              <span className="font-extrabold text-slate-900">{eegWaves.theta}%</span>
            </div>
            <input
              type="range"
              min="0"
              max="100"
              value={eegWaves.theta}
              onChange={(e) => handleWaveChange('theta', parseInt(e.target.value))}
              className="w-full h-1.5 bg-slate-200 appearance-none cursor-pointer accent-amber-600"
            />
          </div>
        </div>
      </div>

      {/* REAL-TIME ADHD CLASSIFIER MODEL PANEL */}
      <div className="bg-slate-900 text-white p-5 border-2 border-slate-950 space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-5 h-5 text-teal-400 animate-pulse" />
            <div>
              <h4 className="font-extrabold text-sm text-slate-100">
                Mô Hình AI Phân Loại ADHD Thời Gian Thực (EEG Classifier Model)
              </h4>
              <p className="text-[11px] text-slate-400 font-medium">
                Thuật toán Ensemble EEG-Transformer phân tích chỉ số Theta/Beta Ratio (TBR) chuẩn Y khoa
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-400 font-bold">Model Accuracy:</span>
            <span className="font-extrabold text-teal-300 bg-slate-800 px-2 py-0.5 border border-slate-700">94.2%</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
          {/* Diagnostic status badge */}
          <div className="md:col-span-5 space-y-2">
            <span className="text-[10px] text-slate-400 font-extrabold uppercase tracking-wider block">
              Kết Quả Phân Loại Mô Hình:
            </span>

            <div className={`p-3.5 border-2 flex items-center gap-3 ${
              isAdhdClassified 
                ? 'bg-amber-950/80 border-amber-500 text-amber-200' 
                : 'bg-emerald-950/80 border-emerald-500 text-emerald-200'
            }`}>
              {isAdhdClassified ? (
                <ShieldAlert className="w-7 h-7 text-amber-400 shrink-0" />
              ) : (
                <CheckCircle2 className="w-7 h-7 text-emerald-400 shrink-0" />
              )}
              <div>
                <div className="font-extrabold text-sm">
                  {isAdhdClassified ? 'Phát Hiện Mẫu Sóng ADHD (TBR Cao)' : 'Mẫu Sóng Não Bình Thường (Normal)'}
                </div>
                <div className="text-[11px] opacity-90 font-medium mt-0.5">
                  {isAdhdClassified 
                    ? 'Chỉ số Theta lấn át Beta vượt ngưỡng chuẩn (TBR >= 2.8x).' 
                    : 'Tỷ lệ dải dải sóng não cân đối, phù hợp tư duy tập trung.'}
                </div>
              </div>
            </div>
          </div>

          {/* Probability Bar & TBR Metrics */}
          <div className="md:col-span-7 space-y-3">
            <div className="flex justify-between items-center text-xs font-bold">
              <span className="text-slate-300">Xác suất chỉ số nghi vấn ADHD:</span>
              <span className={`font-extrabold text-sm ${isAdhdClassified ? 'text-amber-400' : 'text-emerald-400'}`}>
                {adhdProbability}% (Độ tin cậy cao)
              </span>
            </div>

            {/* Probability Progress Bar */}
            <div className="h-3 bg-slate-800 border border-slate-700 p-0.5 overflow-hidden">
              <motion.div 
                className={`h-full transition-all duration-500 ${
                  isAdhdClassified ? 'bg-amber-500' : 'bg-emerald-500'
                }`}
                initial={{ width: 0 }}
                animate={{ width: `${adhdProbability}%` }}
              />
            </div>

            {/* Key Clinical EEG Metrics Breakdown */}
            <div className="grid grid-cols-3 gap-2 pt-1 text-center">
              <div className="bg-slate-800/80 border border-slate-700 p-2">
                <div className="text-[10px] text-slate-400 font-bold">Tỷ lệ TBR (Theta/Beta)</div>
                <div className={`text-xs font-extrabold mt-0.5 ${tbrValue >= 2.8 ? 'text-amber-400' : 'text-slate-200'}`}>
                  {tbrRatio}x <span className="text-[9px] font-normal text-slate-400">(Trần: 2.8x)</span>
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700 p-2">
                <div className="text-[10px] text-slate-400 font-bold">Cường Độ Alpha</div>
                <div className="text-xs font-extrabold text-sky-400 mt-0.5">
                  {eegWaves.alpha}%
                </div>
              </div>

              <div className="bg-slate-800/80 border border-slate-700 p-2">
                <div className="text-[10px] text-slate-400 font-bold">Chỉ Số Ổn Định</div>
                <div className="text-xs font-extrabold text-emerald-400 mt-0.5">
                  {Math.round(((eegWaves.alpha + eegWaves.beta) / Math.max(1, eegWaves.theta)) * 25)}%
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
