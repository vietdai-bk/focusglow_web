import React from 'react';
import { FocusState } from '../types';
import { Play, Pause, AlertCircle, ToggleLeft, ToggleRight, Sparkles } from 'lucide-react';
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
    
    // Auto-update representative frequencies for realism based on medical neurofeedback models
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

  const handleWaveChange = (wave: 'alpha' | 'beta' | 'theta', value: number) => {
    const updated = { ...eegWaves, [wave]: value };
    setEegWaves(updated);
    
    // Dynamically calculate focus score based on updated wave weights (Alpha + Beta higher, Theta lower)
    const formulaScore = updated.alpha * 0.42 + updated.beta * 0.33 - updated.theta * 0.25;
    const finalScore = Math.max(0, Math.min(100, Math.round(formulaScore)));
    setFocusScore(finalScore);
  };

  const stateDescriptions = {
    'Deep Focus': 'Sóng Alpha dồi dào, sóng Theta giảm mạnh. Trạng thái thiền sâu giúp thú cưng chuyển hóa động nhảy múa.',
    'Focusing': 'Sóng Alpha tỷ lệ thuận với Beta. Trạng thái học tập tập trung, giúp cộng điểm Dopamine mỗi 2 giây.',
    'Neutral': 'Tâm trạng ổn định bình thường. Sóng não phân bố cân đối. Đây là mốc nghỉ ngơi hồi sức lý tưởng.',
    'Distracted': 'Sóng Theta tăng vọt, lấn át Alpha. Tâm trí xao nhãng hoặc bồn bồn. Vòng tròn chỉ thị chuyển đỏ.'
  };

  return (
    <div className="bg-white border-2 border-slate-200 p-6 relative overflow-hidden select-none">
      <div className="absolute top-0 right-0 p-3 select-none opacity-5">
        <Sparkles className="w-20 h-20 text-teal-600" />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
        <div>
          <h3 className="font-extrabold text-base text-slate-900 flex items-center gap-2">
            Bảng Giả Lập Tín Hiệu Sóng Não <span className="text-[10px] bg-teal-100 text-teal-950 px-2.5 py-1 font-extrabold uppercase border border-teal-300">Thử nghiệm</span>
          </h3>
          <p className="text-xs text-slate-600 font-bold mt-1">
            Điều chỉnh giả lập tín hiệu điện não thời gian thực để kiểm chứng sự thay đổi của giao diện và hoạt động của thú cưng.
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
              <Pause className="w-3.5 h-3.5 fill-white" /> Đang tự động giả lập (2 giây)
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-white" /> Tắt giả lập (Điều chỉnh thủ công)
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* State Toggle Buttons */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider mb-1">
            Chuyển nhanh trạng thái tập trung
          </span>
          {(['Deep Focus', 'Focusing', 'Neutral', 'Distracted'] as FocusState[]).map((st) => {
            const isActive = currentState === st;
            return (
              <button
                key={st}
                id={`sim-state-btn-${st.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => handleStateClick(st)}
                className={`w-full py-2.5 px-4 text-xs font-extrabold transition-all text-left flex items-center justify-between border-2 cursor-pointer ${
                  isActive
                    ? 'bg-white text-slate-900 border-indigo-600'
                    : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 border ${
                    st === 'Deep Focus' ? 'bg-purple-600 border-purple-800' :
                    st === 'Focusing' ? 'bg-emerald-600 border-emerald-800' :
                    st === 'Neutral' ? 'bg-sky-600 border-sky-800' : 'bg-rose-600 border-rose-800'
                  }`} />
                  {st}
                </span>
                {isActive && <span className="text-[10px] text-indigo-700 font-extrabold">ĐANG CHỌN</span>}
              </button>
            );
          })}
        </div>

        {/* Brainwave sliders / Manual tweak */}
        <div className="lg:col-span-8 bg-slate-50 p-4 border-2 border-slate-200 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[11px] font-extrabold text-slate-700 uppercase tracking-wider block">
              Điều chỉnh biên độ các dải sóng não (%)
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Alpha */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span className="font-extrabold text-sky-800">Alpha (Tập trung)</span>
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
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span className="font-extrabold text-emerald-800">Beta (Tư duy)</span>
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
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-bold text-slate-700">
                  <span className="font-extrabold text-amber-800">Theta (Thư giãn)</span>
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

          <div className="mt-3 pt-3 border-t-2 border-slate-200 flex gap-2 items-start text-xs text-slate-700 font-bold">
            <AlertCircle className="w-4 h-4 text-sky-700 shrink-0 mt-0.5" />
            <p>
              <span className="font-extrabold text-slate-900">Giải thích: </span>
              {stateDescriptions[currentState]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
