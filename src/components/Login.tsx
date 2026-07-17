import React, { useState, useEffect } from 'react';
import { supabase } from '../lib/supabaseClient';
import { 
  BrainCircuit, 
  Lock, 
  Mail, 
  Loader2, 
  AlertCircle, 
  X, 
  ChevronRight, 
  Cpu, 
  Layers, 
  Award, 
  Sparkles, 
  Activity, 
  CheckCircle2,
  Users,
  ShieldCheck
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
// @ts-ignore
import myTeamImg from '../../assets/my_team.jpg';

interface LoginProps {
  onLoginSuccess: () => void;
}

export default function Login({ onLoginSuccess }: LoginProps) {
  // Login form state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);

  // Interactive EEG Simulator State for Landing Page Demo
  const [selectedDemoMode, setSelectedDemoMode] = useState<'focus' | 'flow' | 'distract'>('focus');
  const [waveOffset, setWaveOffset] = useState(0);

  useEffect(() => {
    let animationId: number;
    const animate = () => {
      setWaveOffset(prev => (prev + 0.05) % (Math.PI * 2));
      animationId = requestAnimationFrame(animate);
    };
    animationId = requestAnimationFrame(animate);
    return () => cancelAnimationFrame(animationId);
  }, []);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setIsLoading(true);
    setErrorMsg(null);

    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) {
        setErrorMsg(
          error.message === 'Invalid login credentials'
            ? 'Email hoặc mật khẩu không chính xác.'
            : error.message
        );
        setIsLoading(false);
      } else {
        setIsModalOpen(false);
        onLoginSuccess();
      }
    } catch (err: any) {
      setErrorMsg('Đã xảy ra lỗi kết nối. Vui lòng thử lại.');
      setIsLoading(false);
    }
  };

  // Helper to generate dynamic SVG wave path for landing page demo
  const getDemoWavePath = (frequency: number, amplitude: number, noiseAmp: number, color: string) => {
    const points = [];
    const width = 450;
    const height = 120;
    const centerY = height / 2;
    
    for (let x = 0; x <= width; x += 3) {
      // Base sine wave with time offset
      const angle = (x / width) * Math.PI * 2 * frequency + waveOffset;
      // Add multiple frequencies for organic noise feel
      const noise = Math.sin(angle * 2.5) * noiseAmp + Math.cos(angle * 4) * (noiseAmp / 2);
      const y = centerY + Math.sin(angle) * amplitude + noise;
      points.push(`${x},${y}`);
    }
    
    return (
      <path
        d={`M ${points.join(' L ')}`}
        fill="none"
        stroke={color}
        strokeWidth="2.5"
        strokeLinecap="round"
        className="transition-all duration-300"
      />
    );
  };

  return (
    <div className="min-h-screen w-screen bg-[#F8FAFC] overflow-x-hidden font-sans text-slate-700 select-none">
      
      {/* 1. HEADER / NAVIGATION BAR */}
      <header className="sticky top-0 bg-white/70 backdrop-blur-md border-b border-slate-100 z-40 transition-all">
        <div className="max-w-6xl mx-auto px-4 h-16 sm:h-20 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 bg-teal-600 rounded-xl flex items-center justify-center shadow-md shadow-teal-150">
              <BrainCircuit className="w-5.5 h-5.5 text-white" />
            </div>
            <div>
              <span className="font-bold text-slate-800 text-lg tracking-tight block">FocusGlow</span>
              <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block -mt-1">
                ADHD Neurotech
              </span>
            </div>
          </div>

          <nav className="hidden md:flex items-center gap-8 text-xs font-semibold text-slate-500">
            <a href="#features" className="hover:text-teal-600 transition-colors">Hệ Sinh Thái</a>
            <a href="#headband" className="hover:text-teal-600 transition-colors">Thiết Bị EEG</a>
            <a href="#about" className="hover:text-teal-600 transition-colors">Về Chúng Tôi</a>
            <a href="#pricing" className="hover:text-teal-600 transition-colors">Đặt Mua</a>
          </nav>

          <button
            onClick={() => setIsModalOpen(true)}
            className="bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs px-5 py-2.5 rounded-xl transition-all cursor-pointer shadow-sm hover:shadow flex items-center gap-1.5"
          >
            <ShieldCheck className="w-4 h-4 text-teal-400" /> Cổng Portal Luyện Tập
          </button>
        </div>
      </header>

      {/* 2. HERO SECTION */}
      <section className="relative pt-12 pb-20 md:py-28 overflow-hidden bg-radial from-teal-500/5 via-transparent to-transparent">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Hero text content */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 bg-teal-50 border border-teal-100 text-teal-800 font-bold text-[10px] px-3.5 py-1.5 rounded-full uppercase tracking-wider">
              <Sparkles className="w-3.5 h-3.5 text-teal-650" /> Công nghệ sóng não đột phá 2026
            </div>
            <h1 className="text-3xl sm:text-5xl font-black text-slate-900 tracking-tight leading-tight">
              Giúp trẻ ADHD rèn luyện tập trung bằng <span className="text-teal-600 relative inline-block">Sóng Não Cảm Biến</span>
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-xl mx-auto lg:mx-0">
              FocusGlow là giải pháp kết hợp giữa vòng đeo đầu EEG cảm biến sóng não y tế thời gian thực và ứng dụng game hóa (Vườn thú nuôi thú cưng) được thiết kế đặc trị dựa trên phản hồi sinh học (Neurofeedback) cho học viên mắc chứng mất tập trung tăng động.
            </p>
            <div className="flex flex-col sm:flex-row items-center justify-center lg:justify-start gap-4 pt-3">
              <button
                onClick={() => setIsModalOpen(true)}
                className="w-full sm:w-auto bg-teal-600 hover:bg-teal-700 text-white font-bold text-xs px-8 py-3.5 rounded-xl transition-all cursor-pointer shadow-lg shadow-teal-150 flex items-center justify-center gap-2"
              >
                Trải nghiệm Portal ngay <ChevronRight className="w-4 h-4" />
              </button>
              <a
                href="#headband"
                className="w-full sm:w-auto text-slate-600 hover:bg-slate-100 font-bold text-xs px-8 py-3.5 rounded-xl border border-slate-200 text-center transition-all cursor-pointer"
              >
                Tìm hiểu thiết bị Headband v2
              </a>
            </div>

            {/* Quick trust metrics */}
            <div className="grid grid-cols-3 gap-4 pt-8 max-w-md mx-auto lg:mx-0 border-t border-slate-200/60 mt-10">
              <div className="text-center lg:text-left">
                <span className="block font-black text-xl text-slate-800">92%</span>
                <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">Học viên cải thiện độ tập trung</span>
              </div>
              <div className="text-center lg:text-left">
                <span className="block font-black text-xl text-slate-800">14 Ngày</span>
                <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">Liệu trình kích hoạt thói quen</span>
              </div>
              <div className="text-center lg:text-left">
                <span className="block font-black text-xl text-slate-800">CE/FDA</span>
                <span className="text-[10px] text-slate-400 font-semibold block mt-0.5">Chứng chỉ cảm biến y khoa</span>
              </div>
            </div>
          </div>

          {/* Interactive EEG simulator visualization */}
          <div className="lg:col-span-5 bg-white border border-slate-200 p-6 rounded-[32px] shadow-xl space-y-6 relative">
            <div className="flex justify-between items-center border-b border-slate-100 pb-4">
              <div>
                <h3 className="font-bold text-slate-800 text-xs flex items-center gap-1.5">
                  <Activity className="w-4 h-4 text-purple-650" /> Trải nghiệm tín hiệu điện não đồ (EEG)
                </h3>
                <p className="text-[10px] text-slate-400 font-medium">Bản mô phỏng sóng não tương tác</p>
              </div>
              <span className="text-[9px] bg-teal-50 text-teal-800 border border-teal-100 font-bold uppercase rounded-lg px-2 py-0.5">
                Headband Connected
              </span>
            </div>

            {/* Simulated wave canvas */}
            <div className="bg-slate-900 rounded-2xl p-4 relative h-36 flex flex-col justify-center overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(13,148,136,0.1),transparent_70%)] pointer-events-none" />
              <svg className="w-full h-24 overflow-visible">
                {/* Theta wave (slow) */}
                {selectedDemoMode === 'distract' && getDemoWavePath(3, 14, 8, 'rgba(244,63,94,0.7)')}
                {selectedDemoMode === 'flow' && getDemoWavePath(4.5, 8, 4, 'rgba(14,165,233,0.5)')}
                {selectedDemoMode === 'focus' && getDemoWavePath(6, 4, 2, 'rgba(14,165,233,0.3)')}
                
                {/* Alpha wave */}
                {selectedDemoMode === 'distract' && getDemoWavePath(6, 8, 3, 'rgba(251,191,36,0.3)')}
                {selectedDemoMode === 'flow' && getDemoWavePath(8, 12, 5, 'rgba(16,185,129,0.8)')}
                {selectedDemoMode === 'focus' && getDemoWavePath(9, 6, 2, 'rgba(16,185,129,0.4)')}

                {/* Beta wave (fast focus) */}
                {selectedDemoMode === 'distract' && getDemoWavePath(12, 4, 1, 'rgba(255,255,255,0.2)')}
                {selectedDemoMode === 'flow' && getDemoWavePath(14, 6, 2, 'rgba(255,255,255,0.4)')}
                {selectedDemoMode === 'focus' && getDemoWavePath(16, 16, 6, 'rgba(147,51,234,0.95)')}
              </svg>

              <div className="absolute bottom-2 right-3 flex items-center gap-1 text-[8px] font-mono text-slate-400">
                <span className="w-1.5 h-1.5 bg-teal-500 rounded-full animate-ping" />
                Live 250Hz · {selectedDemoMode === 'focus' ? 'Deep Focus Status' : selectedDemoMode === 'flow' ? 'Normal Flow Status' : 'Distracted Status'}
              </div>
            </div>

            {/* Mode switch triggers */}
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setSelectedDemoMode('focus')}
                className={`py-2 rounded-xl text-[10px] font-bold text-center border transition-all cursor-pointer ${
                  selectedDemoMode === 'focus'
                    ? 'bg-purple-50 border-purple-200 text-purple-700'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Deep Focus Mode
              </button>
              <button
                onClick={() => setSelectedDemoMode('flow')}
                className={`py-2 rounded-xl text-[10px] font-bold text-center border transition-all cursor-pointer ${
                  selectedDemoMode === 'flow'
                    ? 'bg-emerald-50 border-emerald-200 text-emerald-700'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Focusing Mode
              </button>
              <button
                onClick={() => setSelectedDemoMode('distract')}
                className={`py-2 rounded-xl text-[10px] font-bold text-center border transition-all cursor-pointer ${
                  selectedDemoMode === 'distract'
                    ? 'bg-rose-50 border-rose-200 text-rose-700'
                    : 'bg-white border-slate-200 text-slate-500 hover:bg-slate-50'
                }`}
              >
                Distracted Mode
              </button>
            </div>
            
            <p className="text-[10px] text-slate-400 leading-relaxed text-center font-medium">
              * Click các nút ở trên để xem dạng sóng não thay đổi trực quan như thế nào khi chuyển đổi các trạng thái tập trung.
            </p>
          </div>
          
        </div>
      </section>

      {/* 3. PRODUCT FEATURES */}
      <section id="features" className="py-20 bg-white border-y border-slate-200/50">
        <div className="max-w-6xl mx-auto px-4 space-y-12">
          
          <div className="text-center max-w-xl mx-auto space-y-3">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
              Hệ sinh thái Giáo dục & Trị liệu FocusGlow
            </h2>
            <p className="text-xs sm:text-sm text-slate-400 leading-relaxed font-semibold">
              Xây dựng trên nền tảng khoa học thần kinh hiện đại để kích thích Dopamine tự nhiên cho não học viên.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            
            {/* Feature 1 */}
            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-4 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-teal-50 rounded-2xl flex items-center justify-center">
                <Cpu className="w-6 h-6 text-teal-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Vòng chụp cảm biến EEG Headband</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Đeo đầu siêu nhẹ kết nối Bluetooth, cảm biến sóng Alpha (thư giãn), Beta (tập trung) và Theta (trì trệ) để cập nhật độ tập trung liên tục lên ứng dụng.
              </p>
            </div>

            {/* Feature 2 */}
            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-4 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-indigo-50 rounded-2xl flex items-center justify-center">
                <Layers className="w-6 h-6 text-indigo-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Vườn thú Dopamine đồng hành</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Học viên tập trung rèn luyện tốt sẽ nhận được điểm Dopamine Points để ấp trứng nở thú cưng, chăm sóc nâng cấp cấp độ thú cưng, tạo động lực thi đua tự nhiên.
              </p>
            </div>

            {/* Feature 3 */}
            <div className="p-6 bg-slate-50 border border-slate-100 rounded-3xl space-y-4 hover:shadow-md transition-all">
              <div className="w-12 h-12 bg-purple-50 rounded-2xl flex items-center justify-center">
                <Award className="w-6 h-6 text-purple-650 text-purple-600" />
              </div>
              <h3 className="font-bold text-slate-800 text-sm">Báo cáo kiểm soát ADHD</h3>
              <p className="text-xs text-slate-500 leading-relaxed">
                Biểu đồ thống kê hiệu quả tập trung 7 ngày gần nhất, giúp phụ huynh và giáo viên theo dõi chính xác mức độ tiến bộ vượt bậc của học viên ADHD mỗi ngày.
              </p>
            </div>

          </div>

        </div>
      </section>

      {/* 4. DETAILS OF HEADBAND */}
      <section id="headband" className="py-20 bg-slate-50">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          <div className="lg:col-span-5 bg-white border border-slate-200 rounded-[32px] p-6 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-xs uppercase tracking-wider text-teal-600">Đặc tính kỹ thuật Headband v2</h3>
            <h4 className="text-xl font-bold text-slate-900 leading-tight">Đo đạc sóng não chuẩn y khoa</h4>
            
            <div className="space-y-3 pt-2">
              {[
                '4 Kênh điện cực điện não đồ EEG vàng y tế chống nhiễu',
                'Kết nối không dây Bluetooth Low Energy v5.1 cực nhạy',
                'Thời lượng pin lithium liên tục lên tới 12 giờ sử dụng',
                'Chất liệu silicon dẻo tự điều chỉnh kích thước đầu học sinh',
                'Trọng lượng siêu nhẹ chỉ 45g không gây cấn mỏi tai'
              ].map((spec, i) => (
                <div key={i} className="flex items-start gap-2.5 text-xs text-slate-650">
                  <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{spec}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Phản hồi sinh học Neurofeedback hoạt động như thế nào?
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed">
              Trẻ em mắc ADHD gặp khó khăn trong việc kiểm soát sự tập trung tự nhiên do mức sản xuất Dopamine nền thấp. Phương pháp Neurofeedback hoạt động như một "phòng tập gym cho não bộ":
            </p>
            <div className="space-y-4">
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">1</div>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Phát hiện xao lãng tức thì</h5>
                  <p className="text-[11px] text-slate-455 text-slate-500 leading-relaxed mt-0.5">Khi não trẻ rơi vào sóng trì trệ (Theta) hoặc xao nhãng, headband phát hiện sự suy giảm biên độ tập trung và gửi tín hiệu về cổng Portal.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">2</div>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Cảnh báo và Định hướng</h5>
                  <p className="text-[11px] text-slate-455 text-slate-500 leading-relaxed mt-0.5">Ứng dụng phát âm thanh sóng 6Hz hoặc nhịp mưa, kết hợp nhắc nhở nhẹ nhàng để trẻ kéo suy nghĩ về công việc hiện tại.</p>
                </div>
              </div>
              <div className="flex gap-4">
                <div className="w-8 h-8 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-xs shrink-0 mt-0.5">3</div>
                <div>
                  <h5 className="font-bold text-slate-800 text-xs">Tự củng cố thói quen tập trung</h5>
                  <p className="text-[11px] text-slate-455 text-slate-500 leading-relaxed mt-0.5">Bằng cách lặp lại chu kỳ phát hiện - hiệu chỉnh này, các tế bào thần kinh của học viên được củng cố liên kết, giúp tập trung tự thân lâu hơn.</p>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 4.5 ABOUT US / TEAM SECTION */}
      <section id="about" className="py-20 bg-white border-b border-slate-200/50">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Team info */}
          <div className="lg:col-span-7 space-y-6 text-center lg:text-left">
            <div className="inline-flex items-center gap-1.5 bg-indigo-50 border border-indigo-100 text-indigo-800 font-bold text-[10px] px-3.5 py-1.5 rounded-full uppercase tracking-wider">
              <Users className="w-3.5 h-3.5 text-indigo-600" /> Đội ngũ phát triển dự án
            </div>
            <h2 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight leading-tight">
              Về Chúng Tôi
            </h2>
            <p className="text-xs sm:text-sm text-slate-500 leading-relaxed max-w-2xl mx-auto lg:mx-0">
              Chúng tôi là đội ngũ sinh viên và nhà nghiên cứu đam mê công nghệ giáo dục (EdTech) và kỹ thuật thần kinh (Neurotech) đến từ trường Đại học Bách khoa và Đại học Kinh tế, Đại học Đà Nẵng. Với FocusGlow, chúng tôi mong muốn mang đến một giải pháp công nghệ toàn diện giúp hỗ trợ các em học sinh có chứng tăng động giảm chú ý (ADHD) cải thiện khả năng rèn luyện tập trung một cách khoa học, nhân văn và tự nhiên nhất.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-1 text-left">
                <span className="font-bold text-slate-800 text-xs block">Nhiệm vụ cốt lõi</span>
                <span className="text-[11px] text-slate-400 leading-normal block">Nghiên cứu ứng dụng Neurofeedback hỗ trợ tối đa việc cải thiện hành vi tự nhiên cho trẻ em ADHD.</span>
              </div>
              <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl space-y-1 text-left">
                <span className="font-bold text-slate-800 text-xs block">Tầm nhìn dài hạn</span>
                <span className="text-[11px] text-slate-400 leading-normal block">Phổ cập thiết bị cảm biến EEG hỗ trợ học tập giá thành rẻ cho tất cả các trung tâm giáo dục chuyên biệt.</span>
              </div>
            </div>
          </div>

          {/* Right Column: Team photo with modern frame */}
          <div className="lg:col-span-5 flex justify-center">
            <div className="relative group max-w-sm w-full">
              {/* Decorative background glow behind photo */}
              <div className="absolute inset-0 bg-gradient-to-tr from-teal-400 to-indigo-50 rounded-[32px] filter blur-xl opacity-30 group-hover:opacity-40 transition-opacity pointer-events-none" />
              
              <div className="relative bg-white border border-slate-200 p-2.5 rounded-[32px] shadow-lg overflow-hidden">
                <img 
                  src={myTeamImg} 
                  alt="FocusGlow Team" 
                  className="w-full h-auto rounded-[24px] object-cover aspect-[4/3] filter contrast-[1.02]"
                />
                <div className="absolute bottom-5 left-5 right-5 bg-white/80 backdrop-blur-md border border-slate-100 p-3.5 rounded-2xl text-center shadow-sm select-none">
                  <span className="font-bold text-slate-800 text-xs block leading-tight">Đội Ngũ Sáng Lập</span>
                  <span className="text-[9px] text-slate-400 font-bold uppercase tracking-wider block mt-0.5">FocusGlow Project Team</span>
                </div>
              </div>
            </div>
          </div>

        </div>
      </section>

      {/* 5. FOOTER */}
      <footer className="bg-slate-900 text-slate-400 py-12 border-t border-slate-800">
        <div className="max-w-6xl mx-auto px-4 grid grid-cols-1 md:grid-cols-2 gap-8 items-center">
          <div>
            <div className="flex items-center gap-2 mb-4">
              <BrainCircuit className="w-5.5 h-5.5 text-teal-400" />
              <span className="font-bold text-white text-base tracking-tight">FocusGlow</span>
            </div>
            <p className="text-[11px] leading-relaxed max-w-sm">
              FocusGlow là thiết bị và ứng dụng hỗ trợ luyện tập, không có chức năng thay thế chỉ định y tế chính thức. Bản quyền © 2026 FocusGlow.
            </p>
          </div>
          <div className="text-left md:text-right space-y-2">
            <span className="block text-xs font-bold text-white">Cổng quản trị Portal</span>
            <button
              onClick={() => setIsModalOpen(true)}
              className="text-xs text-teal-400 hover:text-teal-350 hover:text-teal-300 font-bold underline cursor-pointer"
            >
              Đăng nhập tài khoản Quản trị viên / Học viên
            </button>
            <span className="block text-[10px] text-slate-500 mt-2">Dự án công nghệ giáo dục Đại học Đà Nẵng</span>
          </div>
        </div>
      </footer>

      {/* 6. LOGIN DIALOG MODAL */}
      <AnimatePresence>
        {isModalOpen && (
          <div className="fixed inset-0 bg-slate-955 bg-slate-950/70 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fadeIn">
            <motion.div
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="w-full max-w-md bg-white border border-slate-200 p-8 rounded-[32px] shadow-2xl relative"
            >
              {/* Close Button */}
              <button 
                onClick={() => setIsModalOpen(false)}
                className="absolute top-4 right-4 p-1.5 rounded-full text-slate-400 hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Brand logo */}
              <div className="flex flex-col items-center text-center mb-6 select-none">
                <div className="w-12 h-12 bg-teal-600 rounded-xl flex items-center justify-center shadow-lg shadow-teal-150 relative mb-3">
                  <BrainCircuit className="w-6.5 h-6.5 text-white" />
                </div>
                <h2 className="font-bold text-xl text-teal-900 tracking-tight">Cổng Portal Luyện Tập</h2>
                <p className="text-[10px] text-slate-400 font-bold tracking-wider uppercase mt-1">
                  Đăng nhập tài khoản FocusGlow
                </p>
              </div>

              {/* Error notification */}
              {errorMsg && (
                <motion.div
                  className="bg-rose-50 border border-rose-200 rounded-xl p-3.5 flex items-start gap-2.5 mb-5 text-[11px] text-rose-800"
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                >
                  <AlertCircle className="w-4 h-4 text-rose-600 shrink-0 mt-0.5" />
                  <span className="font-semibold leading-relaxed">{errorMsg}</span>
                </motion.div>
              )}

              <form onSubmit={handleLogin} className="space-y-4">
                {/* Email input */}
                <div className="space-y-1">
                  <label htmlFor="login-email" className="text-xs text-slate-500 font-bold block">
                    Địa chỉ Email
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="login-email"
                      type="email"
                      required
                      placeholder="hocsinh@focusglow.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full text-xs py-3 pl-10 pr-4 rounded-xl border border-slate-200 outline-none focus:border-teal-400 transition-all text-slate-800 bg-white"
                    />
                  </div>
                </div>

                {/* Password input */}
                <div className="space-y-1">
                  <label htmlFor="login-password" className="text-xs text-slate-500 font-bold block">
                    Mật khẩu tài khoản
                  </label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                    <input
                      id="login-password"
                      type="password"
                      required
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full text-xs py-3 pl-10 pr-4 rounded-xl border border-slate-200 outline-none focus:border-teal-400 transition-all text-slate-800 bg-white"
                    />
                  </div>
                </div>

                <button
                  id="login-submit-btn"
                  type="submit"
                  disabled={isLoading}
                  className="w-full bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold py-3.5 transition-all flex items-center justify-center gap-1.5 shadow-sm mt-5 cursor-pointer"
                >
                  {isLoading ? (
                    <>
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Đang xác thực thông tin...
                    </>
                  ) : (
                    'Đăng nhập Portal'
                  )}
                </button>
              </form>

              <div className="mt-6 text-center text-[10px] text-slate-400 font-medium">
                Tài khoản do Quản trị viên cấp. Liên hệ Admin nếu bạn chưa có tài khoản.
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

    </div>
  );
}
