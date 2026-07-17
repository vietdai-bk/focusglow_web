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
    <div className="bg-white border border-slate-200 rounded-[28px] p-6 relative overflow-hidden shadow-sm">
      <div className="absolute top-0 right-0 p-3 select-none opacity-5">
        <Sparkles className="w-20 h-20 text-teal-600" />
      </div>

      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-5">
        <div>
          <h3 className="font-bold text-base text-teal-950 flex items-center gap-2">
            Simulation Control Panel <span className="text-[10px] bg-teal-50 text-teal-700 px-2.5 py-1 rounded-full font-bold uppercase tracking-wider">Thử nghiệm UI/UX</span>
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Điều chỉnh giả lập sóng não thời gian thực để kiểm chứng khả năng tương tác sinh học thần kinh của ứng dụng.
          </p>
        </div>

        <button
          id="toggle-sim-btn"
          onClick={() => setIsSimulating(!isSimulating)}
          className={`px-4 py-2.5 rounded-xl text-xs font-bold transition-all flex items-center gap-2 shadow-sm ${
            isSimulating 
              ? 'bg-teal-600 text-white hover:bg-teal-700' 
              : 'bg-indigo-600 text-white hover:bg-indigo-700'
          }`}
        >
          {isSimulating ? (
            <>
              <Pause className="w-3.5 h-3.5 fill-white" /> Đang cập nhật tự động (2 giây)
            </>
          ) : (
            <>
              <Play className="w-3.5 h-3.5 fill-white" /> Đã tắt cập nhật (Thay đổi thủ công)
            </>
          )}
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-stretch">
        {/* State Toggle Buttons */}
        <div className="lg:col-span-4 flex flex-col gap-2">
          <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider mb-1">
            Chuyển nhanh Trạng thái
          </span>
          {(['Deep Focus', 'Focusing', 'Neutral', 'Distracted'] as FocusState[]).map((st) => {
            const isActive = currentState === st;
            return (
              <button
                key={st}
                id={`sim-state-btn-${st.replace(/\s+/g, '-').toLowerCase()}`}
                onClick={() => handleStateClick(st)}
                className={`w-full py-2.5 px-4 rounded-xl text-xs font-bold transition-all text-left flex items-center justify-between border ${
                  isActive
                    ? 'bg-white text-slate-900 shadow-xs border-indigo-200'
                    : 'bg-slate-50/70 border-slate-100/60 text-slate-600 hover:bg-slate-100'
                }`}
              >
                <span className="flex items-center gap-2">
                  <span className={`w-2.5 h-2.5 rounded-full ${
                    st === 'Deep Focus' ? 'bg-purple-500' :
                    st === 'Focusing' ? 'bg-emerald-500' :
                    st === 'Neutral' ? 'bg-sky-500' : 'bg-rose-500'
                  }`} />
                  {st}
                </span>
                {isActive && <span className="text-[10px] text-indigo-600 font-extrabold font-mono">ACTIVE</span>}
              </button>
            );
          })}
        </div>

        {/* Brainwave sliders / Manual tweak */}
        <div className="lg:col-span-8 bg-white/60 rounded-2xl p-4 border border-slate-50 flex flex-col justify-between">
          <div className="space-y-3">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider block">
              Tần số Sóng não giả lập (% Biên độ)
            </span>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {/* Alpha */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span className="font-bold text-[#378ADD]">Alpha (Thăng hoa)</span>
                  <span className="font-mono">{eegWaves.alpha}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={eegWaves.alpha}
                  onChange={(e) => handleWaveChange('alpha', parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#378ADD]"
                />
              </div>

              {/* Beta */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span className="font-bold text-[#1D9E75]">Beta (Giao động)</span>
                  <span className="font-mono">{eegWaves.beta}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={eegWaves.beta}
                  onChange={(e) => handleWaveChange('beta', parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#1D9E75]"
                />
              </div>

              {/* Theta */}
              <div className="space-y-1">
                <div className="flex justify-between text-xs font-medium text-slate-600">
                  <span className="font-bold text-[#BA7517]">Theta (Mộng mơ)</span>
                  <span className="font-mono">{eegWaves.theta}%</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="100"
                  value={eegWaves.theta}
                  onChange={(e) => handleWaveChange('theta', parseInt(e.target.value))}
                  className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-[#BA7517]"
                />
              </div>
            </div>
          </div>

          <div className="mt-3 pt-3 border-t border-slate-200/50 flex gap-2 items-start text-xs text-slate-600">
            <AlertCircle className="w-4 h-4 text-[#378ADD] shrink-0 mt-0.5" />
            <p className="italic">
              <span className="font-bold text-slate-800">Cơ chế khoa học: </span>
              {stateDescriptions[currentState]}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
