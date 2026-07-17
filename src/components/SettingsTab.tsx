import React, { useState, useEffect } from 'react';
import { 
  User as UserIcon, 
  Volume2, 
  Pause, 
  Play, 
  Sliders, 
  VolumeX,
  LogOut,
  Lock
} from 'lucide-react';
import { audioSynthesizer } from '../lib/audio';
import { motion } from 'motion/react';
import { supabase } from '../lib/supabaseClient';

interface SettingsTabProps {
  profile?: any;
  onLogout?: () => void;
}

export default function SettingsTab({ profile, onLogout }: SettingsTabProps) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [pwdMessage, setPwdMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [currentSound, setCurrentSound] = useState<'brown' | 'rain' | 'binaural'>('brown');
  const [volume, setVolume] = useState(40);
  const [focusGoal, setFocusGoal] = useState(60);
  const [reminderInterval, setReminderInterval] = useState(5);

  // Monitor playing state change on tab render
  useEffect(() => {
    const activeType = audioSynthesizer.getCurrentType();
    if (activeType !== 'none') {
      setIsPlaying(true);
      setCurrentSound(activeType);
    }
  }, []);

  const handleSoundToggle = (type: 'brown' | 'rain' | 'binaural') => {
    if (isPlaying && currentSound === type) {
      audioSynthesizer.stop();
      setIsPlaying(false);
    } else {
      audioSynthesizer.play(type, volume);
      setCurrentSound(type);
      setIsPlaying(true);
    }
  };

  const handleVolumeChange = (newVal: number) => {
    setVolume(newVal);
    audioSynthesizer.setVolume(newVal);
  };

  const ambientTracks = [
    { id: 'brown' as const, name: 'Sóng sẫm tĩnh tâm (Brownian Focus)', desc: 'Tần số trầm giúp triệt tiêu tạp âm xao động cực tốt cho người mắc bệnh ADHD.', icon: '🌊' },
    { id: 'rain' as const, name: 'Tiếng mưa nhân tạo (Synthetic Rain)', desc: 'Hồi âm rớt giọt tự nhiên kết hợp bão ẩm mang đến cảm giác an toàn dễ chịu.', icon: '🌧️' },
    { id: 'binaural' as const, name: 'Sóng Theta hỗ trợ Thần kinh (6Hz Binaural Beat)', desc: 'Tạo dải sóng 6Hz ảo giữa 2 tai, hỗ trợ lôi cuốn xung não về trạng thái học tập.', icon: '🧠' }
  ];

  const getInitials = (name: string) => {
    if (!name) return 'US';
    return name.split(' ').map(n => n[0]).join('').toUpperCase().substring(0, 3);
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setPwdMessage(null);

    if (newPassword.length < 6) {
      setPwdMessage({ type: 'error', text: 'Mật khẩu phải chứa ít nhất 6 ký tự.' });
      return;
    }

    if (newPassword !== confirmPassword) {
      setPwdMessage({ type: 'error', text: 'Mật khẩu xác nhận không khớp.' });
      return;
    }

    setIsUpdating(true);
    try {
      const { error } = await supabase.auth.updateUser({
        password: newPassword
      });

      if (error) {
        setPwdMessage({ type: 'error', text: `Lỗi: ${error.message}` });
      } else {
        setPwdMessage({ type: 'success', text: 'Đổi mật khẩu thành công!' });
        setNewPassword('');
        setConfirmPassword('');
      }
    } catch (err) {
      setPwdMessage({ type: 'error', text: 'Không thể kết nối đến Supabase.' });
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <div className="space-y-6 select-none">
      {/* 1. ADHD Environment Binaural Soundscapes */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-1">
          <Volume2 className="w-4.5 h-4.5 text-teal-600" /> Nhịp nền Âm thanh hỗ trợ Tập trung
        </h3>
        <p className="text-xs text-slate-400 mb-6 font-medium leading-relaxed">
          Sử dụng mạch tổng hợp âm thanh đa dải **Web Audio API** trực tiếp nội bộ trên trình duyệt của bạn để triệt tiêu xao nhãng hiệu quả.
        </p>

        {/* Dynamic sound controls list */}
        <div className="space-y-3 mb-6">
          {ambientTracks.map((track) => {
            const isThisPlaying = isPlaying && currentSound === track.id;
            return (
              <div 
                key={track.id}
                className={`p-4 rounded-2xl border transition-all flex items-center justify-between gap-4 ${
                  isThisPlaying 
                    ? 'bg-teal-50/50 border-teal-200 text-slate-800' 
                    : 'bg-slate-50 border-slate-200/60 text-slate-700 hover:bg-slate-100/50'
                }`}
              >
                <div className="flex gap-3 items-start">
                  <span className="text-2xl pt-0.5 filter drop-shadow hover:scale-115 transition-transform duration-205 shrink-0 select-none">
                    {track.icon}
                  </span>
                  <div className="space-y-0.5">
                    <p className="text-xs font-bold text-slate-800">{track.name}</p>
                    <p className="text-[11px] text-slate-500 leading-normal">{track.desc}</p>
                  </div>
                </div>

                <button
                  id={`play-sound-btn-${track.id}`}
                  onClick={() => handleSoundToggle(track.id)}
                  className={`w-10 h-10 rounded-full flex items-center justify-center transition-all shadow-xs shrink-0 cursor-pointer ${
                    isThisPlaying 
                      ? 'bg-teal-600 text-white hover:bg-teal-700 font-bold' 
                      : 'bg-white text-slate-500 border border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                  }`}
                >
                  {isThisPlaying ? <Pause className="w-4 h-4 fill-white" /> : <Play className="w-4 h-4 fill-slate-500 translate-x-0.5" />}
                </button>
              </div>
            );
          })}
        </div>

        {/* Global Volume Controller */}
        {isPlaying && (
          <motion.div 
            className="bg-teal-50/40 border border-teal-100 rounded-2xl p-4 flex flex-col sm:flex-row items-center justify-between gap-4"
            initial={{ opacity: 0, scale: 0.98 }}
            animate={{ opacity: 1, scale: 1 }}
          >
            <div className="flex items-center gap-2">
              <Sliders className="w-4 h-4 text-teal-600 shrink-0" />
              <div className="text-xs text-slate-750">
                Đang phát: <span className="font-bold text-slate-800 uppercase text-[10px]">{currentSound === 'brown' ? 'Brownian Wind' : currentSound === 'rain' ? 'Rain FX' : 'Theta Wave'}</span>
              </div>
            </div>

            <div className="flex items-center gap-3 w-full sm:w-60">
              <VolumeX className="w-4 h-4 text-slate-400 shrink-0" />
              <input 
                id="synthesizer-volume-slider"
                type="range"
                min="0"
                max="100"
                value={volume}
                onChange={e => handleVolumeChange(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-200 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
              <Volume2 className="w-4 h-4 text-teal-600 shrink-0" />
              <span className="font-mono text-xs font-bold text-slate-700 shrink-0">{volume}%</span>
            </div>
          </motion.div>
        )}
      </div>

      {/* 2. User Profile Setup Details */}
      <div className="bg-white rounded-[24px] p-6 border border-slate-200 shadow-sm">
        <h3 className="font-bold text-slate-800 text-sm flex items-center gap-2 mb-4 border-b border-slate-100 pb-3">
          <UserIcon className="w-4.5 h-4.5 text-teal-600" /> Hồ sơ Người dùng & Chỉ tiêu ADHD
        </h3>

        <div className="flex flex-col sm:flex-row items-center sm:items-start gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-teal-50 border border-teal-100 flex items-center justify-center text-teal-700 font-bold text-2xl select-none shrink-0 shadow-sm">
            {getInitials(profile?.full_name)}
          </div>
          <div className="text-center sm:text-left space-y-0.5 w-full">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h4 className="font-bold text-base text-slate-800">{profile?.full_name || 'Người dùng'}</h4>
                <p className="text-xs text-teal-800 font-semibold bg-teal-50 px-2.5 py-0.5 rounded-full inline-block mt-1">
                  Chuẩn đoán ADHD - {profile?.adhd_type || 'Thể Inattentive'}
                </p>
                <p className="text-[11px] text-slate-400 font-medium mt-1">Bản ghi điện não kết nối qua Headband 14 ngày</p>
              </div>

              {onLogout && (
                <button
                  onClick={onLogout}
                  className="px-4 py-2 bg-rose-50 border border-rose-200 text-rose-600 hover:bg-rose-100 hover:text-rose-700 text-xs font-bold rounded-xl transition-all flex items-center gap-1.5 cursor-pointer self-center sm:self-start"
                >
                  <LogOut className="w-3.5 h-3.5" /> Đăng xuất tài khoản
                </button>
              )}
            </div>
          </div>
        </div>

        {/* Configuration variables details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="space-y-1">
            <label htmlFor="settings-focus-goal" className="text-xs text-slate-500 font-bold block">Chỉ tiêu tập trung / ngày</label>
            <select
              id="settings-focus-goal"
              value={focusGoal}
              onChange={e => setFocusGoal(parseInt(e.target.value))}
              className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 bg-white"
            >
              <option value="30">30 phút (Nhẹ nhàng)</option>
              <option value="45">45 phút (Gợi ý dải trung)</option>
              <option value="60">60 phút (Trưởng thành tích cực)</option>
              <option value="90">90 phút (Thành thục rèn luyện)</option>
            </select>
          </div>

          <div className="space-y-1">
            <label htmlFor="settings-reminder-interval" className="text-xs text-slate-500 font-bold block">Thời gian nhắc nhở phiên hở</label>
            <select
              id="settings-reminder-interval"
              value={reminderInterval}
              onChange={e => setReminderInterval(parseInt(e.target.value))}
              className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 bg-white"
            >
              <option value="3">Mỗi 3 phút (Tần suất bám sát)</option>
              <option value="5">Mỗi 5 phút (Yên tĩnh ổn định)</option>
              <option value="10">Mỗi 10 phút (Kiểm soát tự động)</option>
              <option value="0">Không bao giờ</option>
            </select>
          </div>
        </div>

        {/* Change Password Section */}
        <div className="border-t border-slate-100 pt-5 mt-5">
          <h4 className="font-bold text-slate-800 text-xs flex items-center gap-1.5 mb-3">
            <Lock className="w-4 h-4 text-teal-600" /> Thay đổi mật khẩu tài khoản
          </h4>
          
          <form onSubmit={handleChangePassword} className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-end">
            <div className="space-y-1 sm:col-span-1">
              <label htmlFor="settings-new-password" className="text-[10px] text-slate-400 font-bold block">Mật khẩu mới</label>
              <input
                id="settings-new-password"
                type="password"
                value={newPassword}
                onChange={e => setNewPassword(e.target.value)}
                placeholder="Tối thiểu 6 ký tự..."
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 outline-none focus:border-teal-400 bg-white"
                required
                minLength={6}
              />
            </div>
            <div className="space-y-1 sm:col-span-1">
              <label htmlFor="settings-confirm-password" className="text-[10px] text-slate-400 font-bold block">Xác nhận mật khẩu</label>
              <input
                id="settings-confirm-password"
                type="password"
                value={confirmPassword}
                onChange={e => setConfirmPassword(e.target.value)}
                placeholder="Nhập lại mật khẩu..."
                className="w-full text-xs py-2 px-3 rounded-xl border border-slate-200 outline-none focus:border-teal-400 bg-white"
                required
                minLength={6}
              />
            </div>
            <button
              id="settings-change-password-submit"
              type="submit"
              disabled={isUpdating}
              className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold py-2 px-3 transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-xs h-[36px]"
            >
              {isUpdating ? 'Đang cập nhật...' : 'Đổi mật khẩu'}
            </button>
          </form>
          
          {pwdMessage && (
            <p className={`text-[10px] font-semibold mt-2.5 ${
              pwdMessage.type === 'success' ? 'text-emerald-600' : 'text-rose-600'
            }`}>
              {pwdMessage.text}
            </p>
          )}
        </div>
      </div>

      {/* 3. FocusGlow EEG Connectivity status */}
      <div className="bg-slate-50 border border-slate-200 p-5 rounded-[24px] flex justify-between items-center shadow-xs">
        <div className="flex gap-3 items-center">
          <div className="relative flex h-3 w-3">
            <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-teal-400 opacity-75"></span>
            <span className="relative inline-flex rounded-full h-3 w-3 bg-teal-500"></span>
          </div>
          <div>
            <h4 className="font-bold text-xs text-slate-800 leading-none">FocusGlow Headband v2</h4>
            <span className="text-[10px] text-slate-400 font-medium mt-1 block">Kết nối không dây bluetooth · Pin 87% khả dụng</span>
          </div>
        </div>

        <span className="text-[10px] font-bold text-teal-800 bg-teal-50 border border-teal-100 rounded-lg px-2.5 py-1">
          ĐÃ LIÊN KẾT ĐỈNH SÓNG
        </span>
      </div>
    </div>
  );
}
