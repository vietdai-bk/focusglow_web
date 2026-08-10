import React, { useState, useEffect } from 'react';
import { Award, Zap, Heart, TrendingUp, Sparkles, RefreshCw, BarChart2 } from 'lucide-react';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabaseClient';

interface AnalyticsTabProps {
  userId?: string;
}

interface FocusSession {
  id: string;
  timestamp: string;
  duration: number; // minutes
  score: number; // average focus score
  state: 'Deep Focus' | 'Focusing' | 'Neutral' | 'Distracted';
  pts: number;
}

export default function AnalyticsTab({ userId }: AnalyticsTabProps) {
  const [sessions, setSessions] = useState<FocusSession[]>([]);
  const localStorageKey = userId ? `focusglow_sessions_${userId}` : 'focusglow_sessions_default';

  // Load sessions from localStorage
  useEffect(() => {
    const stored = localStorage.getItem(localStorageKey);
    if (stored) {
      try {
        setSessions(JSON.parse(stored));
      } catch (err) {
        console.error('Error parsing stored sessions:', err);
      }
    } else {
      setSessions([]);
    }
  }, [localStorageKey]);

  // Handler to load sample data for testing
  const handleLoadSampleData = () => {
    const sampleData: FocusSession[] = [
      { id: 's1', timestamp: 'Hôm nay 08:20', duration: 24, score: 85, state: 'Deep Focus', pts: 48 },
      { id: 's2', timestamp: 'Hôm nay 10:15', duration: 18, score: 70, state: 'Focusing', pts: 27 },
      { id: 's3', timestamp: 'Hôm qua 14:00', duration: 32, score: 88, state: 'Deep Focus', pts: 64 },
      { id: 's4', timestamp: 'Hôm qua 09:30', duration: 11, score: 25, state: 'Distracted', pts: 6 },
      { id: 's5', timestamp: '2 ngày trước', duration: 27, score: 68, state: 'Focusing', pts: 40 },
      { id: 's6', timestamp: '3 ngày trước', duration: 35, score: 72, state: 'Focusing', pts: 55 },
      { id: 's7', timestamp: '4 ngày trước', duration: 45, score: 61, state: 'Focusing', pts: 68 },
      { id: 's8', timestamp: '5 ngày trước', duration: 50, score: 82, state: 'Deep Focus', pts: 90 },
      { id: 's9', timestamp: '6 ngày trước', duration: 15, score: 74, state: 'Focusing', pts: 30 },
    ];
    localStorage.setItem(localStorageKey, JSON.stringify(sampleData));
    setSessions(sampleData);
  };

  // Handler to clear history
  const handleClearHistory = () => {
    if (window.confirm('Bạn có chắc muốn xóa toàn bộ lịch sử thống kê?')) {
      localStorage.removeItem(localStorageKey);
      setSessions([]);
    }
  };

  // Calculations based on actual session data
  const totalSessions = sessions.length;
  const averageFocus = totalSessions 
    ? Math.round(sessions.reduce((acc, s) => acc + s.score, 0) / totalSessions) 
    : 0;
  const totalMinutes = sessions.reduce((acc, s) => acc + s.duration, 0);
  const deepFocusCount = sessions.filter(s => s.score > 75 || s.state === 'Deep Focus').length;

  // Weekly graph data (mapping 7 days dynamically)
  const getWeeklyData = () => {
    const dayScores: Record<string, number[]> = {
      'T2': [], 'T3': [], 'T4': [], 'T5': [], 'T6': [], 'T7': [], 'CN': []
    };

    sessions.forEach(s => {
      if (s.timestamp.includes('Hôm nay')) dayScores['T6'].push(s.score);
      else if (s.timestamp.includes('Hôm qua')) dayScores['T5'].push(s.score);
      else if (s.timestamp.includes('2 ngày trước')) dayScores['T4'].push(s.score);
      else if (s.timestamp.includes('3 ngày trước')) dayScores['T3'].push(s.score);
      else if (s.timestamp.includes('4 ngày trước')) dayScores['T2'].push(s.score);
      else if (s.timestamp.includes('5 ngày trước')) dayScores['CN'].push(s.score);
      else if (s.timestamp.includes('6 ngày trước')) dayScores['T7'].push(s.score);
    });

    const config = [
      { day: 'T2', color: 'bg-teal-300' },
      { day: 'T3', color: 'bg-emerald-400' },
      { day: 'T4', color: 'bg-teal-300' },
      { day: 'T5', color: 'bg-teal-650 bg-teal-600 animate-pulse' },
      { day: 'T6', color: 'bg-teal-500' },
      { day: 'T7', color: 'bg-emerald-400' },
      { day: 'CN', color: 'bg-teal-700' },
    ];

    return config.map(c => {
      const scores = dayScores[c.day];
      const avg = scores && scores.length ? Math.round(scores.reduce((acc, v) => acc + v, 0) / scores.length) : 0;
      return {
        day: c.day,
        value: avg,
        color: c.color
      };
    });
  };

  const weeklyData = getWeeklyData();

  // Brainwave Distribution percentages
  const getDistribution = () => {
    if (!totalSessions) {
      return [
        { name: 'Deep Focus', value: 0, color: 'bg-[#7F77DD]', text: 'text-[#3C3489]' },
        { name: 'Focusing', value: 0, color: 'bg-teal-500', text: 'text-teal-800' },
        { name: 'Neutral', value: 0, color: 'bg-[#a0aec0]', text: 'text-slate-600' },
        { name: 'Distracted', value: 0, color: 'bg-[#E24B4A]', text: 'text-[#791F1F]' },
      ];
    }

    const states = sessions.map(s => s.state);
    const deep = Math.round((states.filter(s => s === 'Deep Focus').length / totalSessions) * 100);
    const focusing = Math.round((states.filter(s => s === 'Focusing').length / totalSessions) * 100);
    const neutral = Math.round((states.filter(s => s === 'Neutral').length / totalSessions) * 100);
    const distracted = 100 - (deep + focusing + neutral); // balance to 100%

    return [
      { name: 'Deep Focus', value: deep, color: 'bg-[#7F77DD]', text: 'text-[#3C3489]' },
      { name: 'Focusing', value: focusing, color: 'bg-teal-500', text: 'text-teal-800' },
      { name: 'Neutral', value: neutral, color: 'bg-[#a0aec0]', text: 'text-slate-600' },
      { name: 'Distracted', value: Math.max(0, distracted), color: 'bg-[#E24B4A]', text: 'text-[#791F1F]' },
    ];
  };

  const categories = getDistribution();

  // Custom SVG donut stroke calculations
  const totalPercent = categories.reduce((acc, c) => acc + c.value, 0);
  const deepPercent = categories[0].value;
  const focusingPercent = categories[1].value;
  const circumference = 2 * Math.PI * 54; // ~339.2

  const strokeDashoffsetDeep = circumference - (deepPercent / 100) * circumference;
  const strokeDashoffsetFocusing = circumference - ((deepPercent + focusingPercent) / 100) * circumference;

  return (
    <div className="space-y-6 select-none">
      {/* Action Header bar for loading mock/clearing data */}
      <div className="flex justify-between items-center bg-white p-4 border-2 border-slate-200">
        <span className="text-xs text-slate-700 font-extrabold flex items-center gap-1.5">
          <BarChart2 className="w-4 h-4 text-teal-700" />
          {totalSessions === 0 
            ? 'Tài khoản mới: Chưa có lịch sử ghi nhận phiên' 
            : `Đã đồng bộ hóa ${totalSessions} phiên rèn luyện tập trung`}
        </span>
        <div className="flex gap-2">
          {totalSessions === 0 ? (
            <button
              onClick={handleLoadSampleData}
              className="px-3.5 py-1.5 bg-teal-100 border-2 border-teal-300 text-teal-950 hover:bg-teal-200 text-xs font-extrabold transition-all cursor-pointer flex items-center gap-1"
            >
              <Sparkles className="w-3.5 h-3.5" /> Tạo dữ liệu mẫu
            </button>
          ) : (
            <button
              onClick={handleClearHistory}
              className="px-3.5 py-1.5 bg-rose-50 border-2 border-rose-200 text-rose-700 hover:bg-rose-100 text-xs font-extrabold transition-all cursor-pointer"
            >
              Xóa lịch sử thống kê
            </button>
          )}
        </div>
      </div>

      {/* 1. Header Performance Highlights Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 border-2 border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-2xl font-black text-teal-800 tracking-tight">{averageFocus}%</p>
            <p className="text-xs text-slate-600 font-extrabold mt-1">Chỉ Số Tập Trung Trung Bình</p>
          </div>
          <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-1 font-extrabold border mt-3 self-start ${
            totalSessions ? 'text-teal-900 bg-teal-100 border-teal-300' : 'text-slate-500 bg-slate-100 border-slate-200'
          }`}>
            <TrendingUp className="w-3 h-3" /> {totalSessions ? '+8% so với tuần trước' : 'Chưa có dữ liệu'}
          </span>
        </div>

        <div className="bg-white p-5 border-2 border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-2xl font-black text-purple-800 tracking-tight">{totalMinutes} phút</p>
            <p className="text-xs text-slate-600 font-extrabold mt-1">Tổng Thời Gian Rèn Luyện</p>
          </div>
          <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-1 font-extrabold border mt-3 self-start ${
            totalSessions ? 'text-purple-900 bg-purple-100 border-purple-300' : 'text-slate-500 bg-slate-100 border-slate-200'
          }`}>
            <Zap className="w-3 h-3 text-purple-700" /> {totalSessions ? `+${sessions[0]?.duration || 0} phút hôm nay` : 'Chưa ghi nhận'}
          </span>
        </div>

        <div className="bg-white p-5 border-2 border-slate-200 flex flex-col justify-between">
          <div>
            <p className="text-2xl font-black text-indigo-800 tracking-tight">{deepFocusCount} phiên</p>
            <p className="text-xs text-slate-600 font-extrabold mt-1">Trạng Thái Sâu Đạt Được</p>
          </div>
          <span className={`inline-flex items-center gap-1 text-[10px] px-2.5 py-1 font-extrabold border mt-3 self-start ${
            totalSessions ? 'text-indigo-900 bg-indigo-100 border-indigo-300' : 'text-slate-500 bg-slate-100 border-slate-200'
          }`}>
            <Heart className="w-3 h-3 text-indigo-700 fill-indigo-300" /> {totalSessions ? 'Nhịp tập trung đều đặn' : 'Đang theo dõi'}
          </span>
        </div>
      </div>

      {/* 2. Custom Weekly Bar Graph */}
      <div className="bg-white p-6 border-2 border-slate-200">
        <h3 className="font-extrabold text-slate-900 text-sm mb-1">Mức độ tập trung các ngày trong tuần</h3>
        <p className="text-xs text-slate-600 mb-6 font-bold">
          {totalSessions 
            ? 'Theo dõi xu hướng các khoảng thời gian học tập đạt hiệu quả cao trong tuần.' 
            : 'Chưa có phiên tập trung nào được thực hiện trong tuần này.'}
        </p>

        {/* Custom SVG responsive graph layout */}
        <div className="flex justify-between items-end h-48 border-b-2 border-slate-200 px-4 pb-2">
          {weeklyData.map((data, idx) => (
            <div key={idx} className="flex flex-col items-center gap-2 group w-12 text-center relative">
              {/* Tooltip value */}
              {data.value > 0 && (
                <div className="opacity-0 group-hover:opacity-100 transition-opacity bg-slate-900 text-white text-[10px] border border-slate-950 py-1 px-2 font-extrabold absolute -translate-y-12 shadow">
                  {data.value}%
                </div>
              )}
              {/* The styled bar */}
              <motion.div 
                className={`w-5 sm:w-7 ${data.color} border border-slate-400`}
                initial={{ height: 0 }}
                animate={{ height: `${data.value * 1.4}px` }}
                transition={{ duration: 0.8, delay: idx * 0.05, ease: 'easeOut' }}
              />
              <span className="text-xs font-extrabold text-slate-700">{data.day}</span>
            </div>
          ))}
        </div>
      </div>

      {/* 3. EEG Brainwave State donut and logs */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Brainwave Distribution Breakdown */}
        <div className="lg:col-span-5 bg-white p-6 border-2 border-slate-200 space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm mb-1">Tỷ lệ các trạng thái tập trung</h3>
          
          {/* Custom graphic circle visual representation */}
          <div className="relative w-36 h-36 mx-auto flex items-center justify-center select-none my-6">
            <svg width="144" height="144" viewBox="0 0 144 144" className="transform -rotate-90">
              {/* Outer stroke categories overlapping with gap */}
              <circle cx="72" cy="72" r="54" fill="none" stroke="#EEEDFE" strokeWidth="16" />
              {totalSessions > 0 && (
                <>
                  <circle cx="72" cy="72" r="54" fill="none" stroke="#7F77DD" strokeWidth="16" strokeDasharray="339.2" strokeDashoffset={strokeDashoffsetDeep} />
                  <circle cx="72" cy="72" r="54" fill="none" stroke="#1D9E75" strokeWidth="16" strokeDasharray="339.2" strokeDashoffset={strokeDashoffsetFocusing} />
                </>
              )}
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center text-center">
              <span className="text-lg font-black text-slate-900">{totalSessions > 0 ? '73%' : '0%'}</span>
              <span className="text-[9px] text-slate-600 font-extrabold uppercase">{totalSessions > 0 ? 'Ổn định' : 'Chưa có'}</span>
            </div>
          </div>

          <div className="space-y-3">
            {categories.map((cat, idx) => (
              <div key={idx} className="flex justify-between items-center text-xs">
                <div className="flex items-center gap-2">
                  <span className={`w-3 h-3 border border-slate-400 ${cat.color}`} />
                  <span className="text-slate-800 font-bold">{cat.name}</span>
                </div>
                <span className="font-extrabold text-slate-900">{cat.value}%</span>
              </div>
            ))}
          </div>
        </div>

        {/* Detailed Historic Logs */}
        <div className="lg:col-span-7 bg-white p-6 border-2 border-slate-200 space-y-4">
          <h3 className="font-extrabold text-slate-900 text-sm">Nhật ký lịch sử rèn luyện</h3>
          
          <div className="overflow-x-auto">
            {totalSessions === 0 ? (
              <div className="text-center py-12 text-slate-500 space-y-3">
                <div className="w-12 h-12 bg-slate-100 border border-slate-300 flex items-center justify-center mx-auto">
                  <RefreshCw className="w-5 h-5 text-slate-400" />
                </div>
                <div className="max-w-xs mx-auto space-y-1">
                  <p className="text-xs font-extrabold text-slate-800">Chưa có lịch sử phiên nào</p>
                  <p className="text-[10px] text-slate-600 font-bold leading-normal">
                    Thực hiện bài tập hoặc kích hoạt giả lập sóng não ở Trang chủ để ghi lại kết quả rèn luyện.
                  </p>
                </div>
              </div>
            ) : (
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="border-b-2 border-slate-200 text-[11px] text-slate-600 uppercase font-extrabold tracking-wider">
                    <th className="py-2 pb-3">Thời gian</th>
                    <th className="py-2 pb-3">Thời lượng</th>
                    <th className="py-2 pb-3">Trạng thái</th>
                    <th className="py-2 pb-3 text-right">Điểm thưởng</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs font-bold text-slate-800">
                  {sessions.map((session) => (
                    <tr key={session.id}>
                      <td className="py-3">{session.timestamp}</td>
                      <td className="py-3">{session.duration} phút</td>
                      <td className="py-3">
                        <span className={`px-2 py-0.5 border text-[10px] font-extrabold ${
                          session.state === 'Deep Focus' ? 'bg-purple-100 text-purple-900 border-purple-300' :
                          session.state === 'Focusing' ? 'bg-emerald-100 text-emerald-950 border-emerald-300' :
                          session.state === 'Neutral' ? 'bg-sky-100 text-sky-950 border-sky-300' : 'bg-rose-100 text-rose-950 border-rose-300'
                        }`}>
                          {session.state}
                        </span>
                      </td>
                      <td className="py-3 text-right text-emerald-800 font-extrabold">+{session.pts} điểm</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
