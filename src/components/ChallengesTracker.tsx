import React, { useState } from 'react';
import { Check, Flame, Trophy, Award, Plus, Sparkles, RefreshCw, Zap, Shield, Target, CheckCircle2, ChevronDown, ChevronUp } from 'lucide-react';
import confetti from 'canvas-confetti';
import { DailyChallenge, UserProgress } from '../types';
import { INITIAL_CHALLENGES, MOTTO } from '../data/motivationalData';

interface ChallengesTrackerProps {
  progress: UserProgress;
  onUpdateProgress: (newProgress: Partial<UserProgress>) => void;
}

export const ChallengesTracker: React.FC<ChallengesTrackerProps> = ({
  progress,
  onUpdateProgress
}) => {
  const [challenges, setChallenges] = useState<DailyChallenge[]>(() => {
    try {
      const stored = localStorage.getItem('haffezni_challenges');
      return stored ? JSON.parse(stored) : INITIAL_CHALLENGES;
    } catch {
      return INITIAL_CHALLENGES;
    }
  });

  const [isGeneratingChallenge, setIsGeneratingChallenge] = useState(false);
  const [customGoalInput, setCustomGoalInput] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newTitle, setNewTitle] = useState('');
  const [newDesc, setNewDesc] = useState('');

  const saveChallenges = (items: DailyChallenge[]) => {
    setChallenges(items);
    try {
      localStorage.setItem('haffezni_challenges', JSON.stringify(items));
    } catch (e) {}
  };

  const triggerCelebration = () => {
    try {
      confetti({
        particleCount: 80,
        spread: 70,
        origin: { y: 0.6 },
        colors: ['#f59e0b', '#fbbf24', '#10b981', '#ffffff']
      });
    } catch (e) {}
  };

  const handleToggleChallenge = (id: string) => {
    const updated = challenges.map((c) => {
      if (c.id === id) {
        const nextState = !c.completed;
        if (nextState) {
          triggerCelebration();
          const newXp = progress.totalXp + c.xp;
          onUpdateProgress({
            totalXp: newXp,
            completedChallengesCount: progress.completedChallengesCount + 1,
            levelTitle: getLevelTitle(newXp)
          });
        }
        return { ...c, completed: nextState };
      }
      return c;
    });

    saveChallenges(updated);
  };

  const handleGenerateAIChallenge = async () => {
    setIsGeneratingChallenge(true);
    try {
      const res = await fetch('/api/gemini/custom-challenge', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          category: 'إنتاجية وتركيز',
          difficulty: 'متوسط',
          userGoal: customGoalInput || 'بناء انضباط خارق وإنجاز المهام'
        })
      });

      const data = await res.json();
      const newChal: DailyChallenge = {
        id: `ai_${Date.now()}`,
        title: data.title || 'تحدي التركيز الذهبي',
        description: data.description || 'أنجز أهم مهمة لك في 20 دقيقة.',
        category: (data.category as any) || 'إنتاجية',
        xp: data.xp || 45,
        completed: false,
        tips: data.tips || 'ابدأ فوراً دون تردد',
        custom: true
      };

      const updated = [newChal, ...challenges];
      saveChallenges(updated);
      setCustomGoalInput('');
      triggerCelebration();
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingChallenge(false);
    }
  };

  const handleAddManualChallenge = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    const manual: DailyChallenge = {
      id: `man_${Date.now()}`,
      title: newTitle.trim(),
      description: newDesc.trim() || 'تحدي مخصص من إعدادك الخاص.',
      category: 'تطوير ذاتي',
      xp: 35,
      completed: false,
      custom: true
    };

    saveChallenges([manual, ...challenges]);
    setNewTitle('');
    setNewDesc('');
    setShowAddModal(false);
  };

  const getLevelTitle = (xp: number) => {
    if (xp < 100) return 'مبتدئ طموح 🌱';
    if (xp < 250) return 'صانع همة ⚡';
    if (xp < 500) return 'محارب أهداف 🎯';
    if (xp < 1000) return 'عقلية الفائز الخارق 🏆';
    return 'الأسطورة الملهم 👑';
  };

  const completedCount = challenges.filter(c => c.completed).length;
  const progressPercent = challenges.length > 0 ? Math.round((completedCount / challenges.length) * 100) : 0;

  return (
    <div className="space-y-6">
      {/* Rank & Stats Overview Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-500/30 p-6 sm:p-8">
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          {/* User Rank & Info */}
          <div className="space-y-2">
            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30 flex items-center gap-1">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                رتبة الفائز: {progress.levelTitle}
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-stone-100">
              تحديات الفوز اليومية وتتبع العزيمة
            </h2>
            <p className="text-xs sm:text-sm text-stone-400 max-w-xl">
              الإنجازات العظيمة تبدأ بخطوات يومية صغيرة. أنجز التحديات لتجمع نقاط الـ XP وترتقي في سلم الفائزين.
            </p>
          </div>

          {/* Quick Stats Block */}
          <div className="flex items-center gap-3 w-full lg:w-auto">
            <div className="flex-1 lg:flex-initial p-4 rounded-2xl bg-stone-950/80 border border-stone-800 text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-orange-400 text-xs font-semibold mb-1">
                <Flame className="w-4 h-4 fill-orange-400" />
                <span>السلسلة</span>
              </div>
              <div className="text-xl font-black text-stone-100">{progress.streak} <span className="text-xs font-normal text-stone-400">أيام</span></div>
            </div>

            <div className="flex-1 lg:flex-initial p-4 rounded-2xl bg-stone-950/80 border border-stone-800 text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-amber-400 text-xs font-semibold mb-1">
                <Zap className="w-4 h-4" />
                <span>النقاط</span>
              </div>
              <div className="text-xl font-black text-amber-400">{progress.totalXp} <span className="text-xs font-normal text-amber-500/80">XP</span></div>
            </div>

            <div className="flex-1 lg:flex-initial p-4 rounded-2xl bg-stone-950/80 border border-stone-800 text-center min-w-[110px]">
              <div className="flex items-center justify-center gap-1 text-emerald-400 text-xs font-semibold mb-1">
                <CheckCircle2 className="w-4 h-4" />
                <span>المكتمل</span>
              </div>
              <div className="text-xl font-black text-emerald-400">{completedCount}/{challenges.length}</div>
            </div>
          </div>
        </div>

        {/* Level Progress bar */}
        <div className="mt-6 pt-5 border-t border-stone-800 space-y-2">
          <div className="flex items-center justify-between text-xs">
            <span className="font-semibold text-stone-300">نسبة إنجاز تحديات اليوم:</span>
            <span className="font-bold text-amber-400">{progressPercent}%</span>
          </div>
          <div className="h-2.5 w-full bg-stone-950 rounded-full overflow-hidden border border-stone-800">
            <div
              className="h-full bg-gradient-to-r from-amber-500 via-amber-400 to-emerald-400 transition-all duration-500 rounded-full"
              style={{ width: `${progressPercent}%` }}
            ></div>
          </div>
        </div>
      </div>

      {/* AI Challenge Generator & Custom Action Bar */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="md:col-span-2 rounded-2xl bg-stone-900/80 border border-stone-800 p-4 flex flex-col sm:flex-row items-center gap-3">
          <input
            type="text"
            placeholder="اكتب هدفك (مثال: أريد تحدياً لقراءة 10 صفحات أو إنهاء مهمة صعبة)..."
            value={customGoalInput}
            onChange={(e) => setCustomGoalInput(e.target.value)}
            className="w-full px-4 py-2.5 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 text-xs focus:outline-none focus:border-amber-500"
          />
          <button
            onClick={handleGenerateAIChallenge}
            disabled={isGeneratingChallenge}
            className="w-full sm:w-auto px-4 py-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs whitespace-nowrap transition-all shadow-md shadow-amber-500/20 flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
          >
            {isGeneratingChallenge ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>جارٍ التوليد...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-3.5 h-3.5" />
                <span>تحدي ذكي جديد ⚡</span>
              </>
            )}
          </button>
        </div>

        <div className="md:col-span-1 flex items-center">
          <button
            onClick={() => setShowAddModal(true)}
            className="w-full py-3 rounded-2xl bg-stone-900/80 border border-stone-700 hover:border-amber-500/50 text-xs font-bold text-stone-200 hover:text-amber-300 transition-all flex items-center justify-center gap-2"
          >
            <Plus className="w-4 h-4 text-amber-400" />
            <span>إضافة تحدٍ خاص بك</span>
          </button>
        </div>
      </div>

      {/* Challenge List */}
      <div className="space-y-3">
        {challenges.map((c) => (
          <div
            key={c.id}
            onClick={() => handleToggleChallenge(c.id)}
            className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer flex items-start justify-between gap-4 ${
              c.completed
                ? 'bg-emerald-950/20 border-emerald-500/40 text-stone-300 shadow-sm'
                : 'bg-stone-900/80 border-stone-800 hover:border-amber-500/40 hover:bg-stone-900 text-stone-100'
            }`}
          >
            <div className="flex items-start gap-3.5">
              {/* Checkbox button */}
              <div
                className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 transition-all ${
                  c.completed
                    ? 'bg-emerald-500 text-stone-950 shadow-md shadow-emerald-500/30'
                    : 'border-2 border-stone-600 bg-stone-950 hover:border-amber-400'
                }`}
              >
                {c.completed && <Check className="w-4 h-4 stroke-[3]" />}
              </div>

              {/* Title & desc */}
              <div className="space-y-1">
                <div className="flex items-center gap-2 flex-wrap">
                  <h4 className={`text-sm sm:text-base font-bold ${c.completed ? 'line-through text-stone-400' : 'text-stone-100'}`}>
                    {c.title}
                  </h4>
                  <span className="px-2 py-0.5 rounded text-[10px] font-semibold bg-stone-950 text-stone-400 border border-stone-800">
                    {c.category}
                  </span>
                  {c.custom && (
                    <span className="px-1.5 py-0.5 rounded text-[9px] font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                      مخصص
                    </span>
                  )}
                </div>

                <p className="text-xs text-stone-400 leading-relaxed max-w-2xl">
                  {c.description}
                </p>

                {c.tips && (
                  <p className="text-[11px] text-amber-400/80 italic pt-0.5">
                    💡 تلميح: {c.tips}
                  </p>
                )}
              </div>
            </div>

            {/* XP Award badge */}
            <div className="shrink-0 flex flex-col items-end">
              <span className={`px-2.5 py-1 rounded-xl text-xs font-extrabold border ${
                c.completed
                  ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
                  : 'bg-amber-500/15 border-amber-500/30 text-amber-300'
              }`}>
                +{c.xp} XP
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Manual Challenge Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-stone-950/85 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md rounded-3xl bg-stone-900 border border-amber-500/30 p-6 space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-stone-100 flex items-center gap-2">
              <Plus className="w-4 h-4 text-amber-400" />
              إضافة تحدٍ يومي مخصص
            </h3>

            <form onSubmit={handleAddManualChallenge} className="space-y-3">
              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">عنوان التحدي</label>
                <input
                  type="text"
                  required
                  placeholder="مثال: الاستيقاظ في السادسة صباحاً وممارسة الجري"
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-stone-300 mb-1">تفاصيل أو هدف التحدي</label>
                <textarea
                  rows={2}
                  placeholder="اكتب ما يلزمك لتنفيذه..."
                  value={newDesc}
                  onChange={(e) => setNewDesc(e.target.value)}
                  className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-xs text-stone-100 focus:outline-none focus:border-amber-500 resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-stone-800 text-stone-300 text-xs font-medium hover:bg-stone-700"
                >
                  إلغاء
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 text-xs font-bold"
                >
                  إضافة التحدي
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
