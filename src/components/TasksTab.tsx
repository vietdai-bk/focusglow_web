import React, { useState } from 'react';
import { Task } from '../types';
import { Plus, Trash2, CheckCircle2, Target, Calendar, Sparkles, AlertCircle } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface TasksTabProps {
  tasks: Task[];
  setTasks: React.Dispatch<React.SetStateAction<Task[]>>;
  points: number;
  setPoints: React.Dispatch<React.SetStateAction<number>>;
  setPets: React.Dispatch<React.SetStateAction<any[]>>;
}

export default function TasksTab({ 
  tasks, 
  setTasks, 
  points, 
  setPoints, 
  setPets 
}: TasksTabProps) {
  const [newTaskName, setNewTaskName] = useState('');
  const [newTaskPts, setNewTaskPts] = useState(20);
  const [selectedEmoji, setSelectedEmoji] = useState('🎯');
  const [selectedCategory, setSelectedCategory] = useState<'Focus' | 'Routine' | 'Wellness'>('Focus');

  const emojis = ['🎯', '🌬️', '✍️', '📵', '💧', '🪑', '🏃‍♀️', '🧠', '🥗', '📚', '🧹', '🍵'];

  const handleAddTask = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTaskName.trim()) return;

    const newTask: Task = {
      id: Date.now(),
      name: newTaskName,
      pts: newTaskPts,
      done: false,
      icon: selectedEmoji,
      category: selectedCategory
    };

    setTasks(prev => [newTask, ...prev]);
    setNewTaskName('');
    setNewTaskPts(20);
    setSelectedEmoji('🎯');
  };

  const handleToggleTask = (taskId: number) => {
    setTasks(prev => prev.map(t => {
      if (t.id === taskId) {
        if (!t.done) {
          // Add points
          setPoints(curr => curr + t.pts);
          // Reward XP to pets
          setPets(pList => pList.map((pt, i) => {
            if (i === 0 && !pt.locked) {
              const nextXp = pt.xp + Math.round(t.pts / 2);
              return {
                ...pt,
                xp: nextXp >= 100 ? nextXp - 100 : nextXp,
                level: nextXp >= 100 ? pt.level + 1 : pt.level
              };
            }
            return pt;
          }));
        }
        return { ...t, done: !t.done };
      }
      return t;
    }));
  };

  const handleDeleteTask = (taskId: number, e: React.MouseEvent) => {
    e.stopPropagation();
    setTasks(prev => prev.filter(t => t.id !== taskId));
  };

  const categories = [
    { id: 'Focus', label: 'Tập trung 🎯', color: 'border-purple-200 text-purple-700 bg-purple-50' },
    { id: 'Routine', label: 'Thói quen 🗓️', color: 'border-sky-200 text-sky-700 bg-sky-50' },
    { id: 'Wellness', label: 'Sức khỏe 🥗', color: 'border-emerald-200 text-emerald-700 bg-emerald-50' },
  ];

  const doneCount = tasks.filter(t => t.done).length;
  const progressRatio = tasks.length ? (doneCount / tasks.length) * 100 : 0;

  return (
    <div className="space-y-6">
      {/* Progression streak bar card */}
      <div className="bg-white rounded-3xl p-6 border border-slate-100 flex flex-col sm:flex-row justify-between items-center gap-4">
        <div className="space-y-1 text-center sm:text-left">
          <h3 className="font-bold text-slate-800 text-base">Tiến độ kế hoạch</h3>
          <p className="text-xs text-slate-400">
            Duy trì hoàn thành các nhiệm vụ nhỏ giúp tạo đà dopamin giúp não bộ thoải mái.
          </p>
        </div>
        
        <div className="w-full sm:w-72 space-y-2">
          <div className="flex justify-between text-xs font-bold text-slate-500">
            <span>Tiến trình hoàn tất</span>
            <span>{doneCount} / {tasks.length} ({Math.round(progressRatio)}%)</span>
          </div>
          <div className="h-3.5 w-full bg-slate-100 rounded-full overflow-hidden p-0.5">
            <motion.div 
              className="bg-emerald-500 h-full rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progressRatio}%` }}
              transition={{ duration: 0.6, ease: 'easeOut' }}
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Form column to add plans */}
        <div className="lg:col-span-5">
          <form onSubmit={handleAddTask} className="bg-white rounded-[24px] p-6 border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5 border-b border-slate-100 pb-3">
              <Plus className="w-4.5 h-4.5 text-teal-600" /> Tạo nhiệm vụ mới
            </h3>

            {/* Title input */}
            <div className="space-y-1">
              <label htmlFor="task-name-input" className="text-xs text-slate-500 font-bold block">Tên nhiệm vụ</label>
              <input
                id="task-name-input"
                type="text"
                placeholder="Ví dụ: Đọc sách 10 phút, hít thở..."
                value={newTaskName}
                onChange={e => setNewTaskName(e.target.value)}
                className="w-full text-xs py-2.5 px-3.5 rounded-xl border border-slate-200 outline-none focus:border-teal-400 focus:bg-teal-50/10 transition-all text-slate-800"
              />
            </div>

            {/* Category toggle */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-bold block">Phân mục ADHD</label>
              <div className="grid grid-cols-3 gap-2">
                {categories.map((cat) => (
                  <button
                    key={cat.id}
                    id={`cat-btn-${cat.id.toLowerCase()}`}
                    type="button"
                    onClick={() => setSelectedCategory(cat.id as any)}
                    className={`text-[10px] font-bold py-2 rounded-xl border text-center transition-all ${
                      selectedCategory === cat.id
                        ? 'bg-teal-600 text-white border-teal-600 shadow-xs'
                        : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    {cat.id === 'Focus' ? 'Tập trung 🎯' : cat.id === 'Routine' ? 'Thói quen 🗓️' : 'Sức khỏe 🥗'}
                  </button>
                ))}
              </div>
            </div>

            {/* Rating XP points slider */}
            <div className="space-y-1">
              <div className="flex justify-between text-xs font-bold text-slate-500">
                <label htmlFor="task-points-slider">Dopamine điểm thưởng</label>
                <span className="text-teal-605 font-bold font-mono text-teal-650">+{newTaskPts} points</span>
              </div>
              <input
                id="task-points-slider"
                type="range"
                min="10"
                max="50"
                step="5"
                value={newTaskPts}
                onChange={e => setNewTaskPts(parseInt(e.target.value))}
                className="w-full h-1 bg-slate-100 rounded-lg appearance-none cursor-pointer accent-teal-600"
              />
            </div>

            {/* Emoji Quick selector */}
            <div className="space-y-1">
              <label className="text-xs text-slate-500 font-bold block">Biểu tượng gợi nhắc</label>
              <div className="flex flex-wrap gap-2">
                {emojis.map((em) => (
                  <button
                    key={em}
                    id={`emoji-btn-${em}`}
                    type="button"
                    onClick={() => setSelectedEmoji(em)}
                    className={`w-8 h-8 rounded-lg flex items-center justify-center text-lg border transition-all ${
                      selectedEmoji === em
                        ? 'border-teal-500 bg-teal-50 scale-110 shadow-xs'
                        : 'border-slate-100 bg-white hover:bg-slate-50 hover:border-slate-200'
                    }`}
                  >
                    {em}
                  </button>
                ))}
              </div>
            </div>

            <button
              id="add-task-submit-btn"
              type="submit"
              className="w-full bg-teal-600 text-white rounded-xl text-xs font-bold py-2.5 hover:bg-teal-700 transition-all flex items-center justify-center gap-1.5 shadow-sm mt-2"
            >
              <Plus className="w-4 h-4" /> Thêm kế hoạch rèn luyện
            </button>
          </form>

          {/* Attention guidance */}
          <div className="bg-teal-50/60 border border-teal-100 rounded-[24px] p-5 text-xs text-teal-800 space-y-2 mt-4">
            <div className="flex items-center gap-1.5 font-bold text-teal-900">
              <AlertCircle className="w-4 h-4 text-teal-600" /> Mẹo duy trì Dopamine (ADHD)
            </div>
            <p className="leading-relaxed">
              Phân tách công việc của bạn thành những mốc cực bé (Micro-steps). Nhận thưởng XP ngay sau mỗi lần tick xanh giúp tái lập mạch hăng say một cách tự nhiên!
            </p>
          </div>
        </div>

        {/* Right list column */}
        <div className="lg:col-span-7 bg-white rounded-[24px] p-6 border border-slate-200 shadow-sm">
          <div className="flex justify-between items-center mb-4 border-b border-slate-100 pb-3">
            <h3 className="font-bold text-slate-800 text-sm flex items-center gap-1.5">
              <Calendar className="w-4.5 h-4.5 text-teal-600" /> Nhiệm vụ rèn luyện đã giao
            </h3>
            <span className="text-xs text-slate-400 font-semibold uppercase font-mono tracking-wider">
              Danh sách ({tasks.length})
            </span>
          </div>

          <div className="space-y-2 max-h-[460px] overflow-y-auto pr-1">
            <AnimatePresence initial={false}>
              {tasks.length === 0 ? (
                <div className="text-center py-10 text-slate-400 space-y-2">
                  <Sparkles className="w-8 h-8 mx-auto text-teal-200 animate-pulse" />
                  <p className="text-xs font-medium">Bảng nhiệm vụ trống. Hãy lên kế hoạch nhỏ nhé!</p>
                </div>
              ) : (
                tasks.map((task) => (
                  <motion.div
                    key={task.id}
                    id={`task-item-${task.id}`}
                    role="button"
                    tabIndex={0}
                    onClick={() => handleToggleTask(task.id)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        handleToggleTask(task.id);
                      }
                    }}
                    className={`p-4 rounded-2xl border flex items-center justify-between cursor-pointer transition-all ${
                      task.done 
                        ? 'bg-emerald-50/50 border-emerald-100 text-emerald-800' 
                        : 'bg-slate-50 border-slate-200/60 hover:bg-slate-100/60 hover:border-slate-300 text-slate-700'
                    }`}
                    initial={{ opacity: 0, height: 0, y: 15 }}
                    animate={{ opacity: 1, height: 'auto', y: 0 }}
                    exit={{ opacity: 0, height: 0, scale: 0.95 }}
                    transition={{ duration: 0.2 }}
                  >
                    <div className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-md border flex items-center justify-center shrink-0 transition-all ${
                        task.done 
                          ? 'bg-emerald-500 border-emerald-500 text-white scale-105' 
                          : 'border-slate-300'
                      }`}>
                        {task.done && <CheckCircle2 className="w-4.5 h-4.5 stroke-[3]" />}
                      </div>

                      <span className="text-2xl filter drop-shadow-sm select-none shrink-0">{task.icon}</span>

                      <div>
                        <span className={`text-xs font-bold leading-none ${task.done ? 'line-through text-emerald-600/70' : 'text-slate-800'}`}>
                          {task.name}
                        </span>
                        <div className="flex gap-2 items-center mt-1">
                          <span className={`text-[9px] font-bold px-1.5 py-0.5 rounded-md ${
                            task.category === 'Focus' ? 'bg-purple-100 text-purple-700' :
                            task.category === 'Routine' ? 'bg-teal-50 text-teal-700 font-semibold' : 'bg-emerald-100 text-emerald-750'
                          }`}>
                            {task.category === 'Focus' ? 'Tập trung' : task.category === 'Routine' ? 'Thói quen' : 'Sức khỏe'}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      {task.done ? (
                        <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100 px-2 py-0.5 rounded-full shrink-0">
                          ✓ Xong
                        </span>
                      ) : (
                        <span className="text-[10px] font-bold text-teal-700 bg-teal-50 px-2 py-0.5 rounded-full shrink-0">
                          +{task.pts} đ
                        </span>
                      )}

                      <button
                        id={`delete-btn-${task.id}`}
                        onClick={(e) => handleDeleteTask(task.id, e)}
                        className="text-slate-400 hover:text-rose-500 hover:bg-rose-50 p-1.5 rounded-md transition-all shrink-0"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </motion.div>
                ))
              )}
            </AnimatePresence>
          </div>
        </div>
      </div>
    </div>
  );
}
