import React, { useState } from 'react';
import { Sparkles, Send, Volume2, VolumeX, Copy, Check, Share2, RefreshCw, Flame, ArrowRight, Shield, Rocket, Target, BookOpen, Briefcase, Dumbbell, Brain, HeartHandshake } from 'lucide-react';
import { MotivationResult, MotivationGenerationParams, DailyQuote } from '../types';
import { MOOD_OPTIONS, GOAL_OPTIONS, TONE_OPTIONS, MOTTO } from '../data/motivationalData';
import { speakArabicText, stopSpeaking } from '../utils/audioSynth';

interface AIMotivationStudioProps {
  initialMood?: string;
  onOpenPosterStudio: (quote: DailyQuote) => void;
  onAddXp: (amount: number) => void;
}

export const AIMotivationStudio: React.FC<AIMotivationStudioProps> = ({
  initialMood,
  onOpenPosterStudio,
  onAddXp
}) => {
  const [userName, setUserName] = useState('');
  const [selectedMood, setSelectedMood] = useState(initialMood || 'procrastinating');
  const [selectedGoal, setSelectedGoal] = useState('study');
  const [selectedTone, setSelectedTone] = useState('fiery');
  const [customDetails, setCustomDetails] = useState('');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<MotivationResult | null>(null);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const handleGenerate = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    setLoading(true);
    setErrorMsg(null);
    stopSpeaking();
    setIsSpeaking(false);

    try {
      const moodObj = MOOD_OPTIONS.find(m => m.id === selectedMood);
      const goalObj = GOAL_OPTIONS.find(g => g.id === selectedGoal);
      const toneObj = TONE_OPTIONS.find(t => t.id === selectedTone);

      const payload: MotivationGenerationParams = {
        userName: userName.trim() || undefined,
        mood: moodObj ? `${moodObj.label} (${moodObj.description})` : selectedMood,
        goal: goalObj ? goalObj.label : selectedGoal,
        tone: toneObj ? `${toneObj.label} - ${toneObj.desc}` : selectedTone,
        customDetails: customDetails.trim() || undefined,
      };

      const res = await fetch('/api/gemini/motivate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });

      if (!res.ok) {
        throw new Error('فشل توليد التحفيز، يرجى إعادة المحاولة');
      }

      const data = await res.json();
      setResult(data);
      onAddXp(25); // Award XP for generating a daily boost
    } catch (err: any) {
      console.error(err);
      setErrorMsg(err.message || 'حدث خطأ غير متوقع');
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = () => {
    if (!result) return;
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const fullText = `${result.title}. ${result.speech}. خطواتك العملية: ${result.actionSteps.join('. ')}. حكمتك الذهبية: ${result.quote}`;
      speakArabicText(fullText, () => setIsSpeaking(false));
    }
  };

  const handleCopy = () => {
    if (!result) return;
    const textToCopy = `✨ ${result.title}\n\n${result.speech}\n\n🎯 خطوات العمل الفورية:\n${result.actionSteps.map((s, i) => `${i + 1}. ${s}`).join('\n')}\n\n💡 حكمة اليوم: "${result.quote}"\n🗣️ التوكيد: ${result.affirmation}\n\n🌟 ${MOTTO} | منصة حفزني اليوم`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCreatePosterFromResult = () => {
    if (!result) return;
    const fakeQuote: DailyQuote = {
      id: `ai_${Date.now()}`,
      text: result.quote || result.affirmation || result.title,
      author: userName ? `إلهام مخصص لـ ${userName}` : MOTTO,
      category: 'نجاح',
      context: result.title,
    };
    onOpenPosterStudio(fakeQuote);
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/30 to-stone-900 border border-amber-500/20 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-500/40 text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              المولد الذكي فائق الدقة
            </span>
            <span className="text-xs text-stone-400">مدعوم بـ Gemini AI</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-100">
            مولد التحفيز وخطط الإنجاز المخصصة
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-2xl">
            حدد حالتك الحالية وهدفك، وسيقوم المحرك الذكي بصياغة خطاب تحفيزي شخصي مع 3 خطوات عمل مجهرية لكسر أي تسويف وإشعال طاقتك.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-4 py-2 rounded-2xl bg-stone-950/70 border border-stone-800">
            <div className="text-xs text-stone-400">المكافأة</div>
            <div className="text-sm font-black text-amber-400">+25 XP</div>
          </div>
        </div>
      </div>

      {/* Generator Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleGenerate} className="lg:col-span-6 space-y-5 rounded-3xl bg-stone-900/80 border border-stone-800 p-6">
          {/* User Name input */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              اسمك أو لقبك المفضل (اختياري)
            </label>
            <input
              type="text"
              id="ai-user-name"
              placeholder="مثال: البطل أحمد / سارة / قائد المستقبل"
              value={userName}
              onChange={(e) => setUserName(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-stone-950/80 border border-stone-700 text-stone-100 text-sm focus:outline-none focus:border-amber-500 transition-all placeholder:text-stone-600"
            />
          </div>

          {/* 1. Mood Selection */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              1. ما هي حالتك النفسية أو التحدي الحالي؟
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {MOOD_OPTIONS.map((m) => {
                const isSelected = selectedMood === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    id={`mood-opt-${m.id}`}
                    onClick={() => setSelectedMood(m.id)}
                    className={`p-3 rounded-xl border text-right transition-all flex items-start gap-2.5 ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700 hover:bg-stone-950'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg text-xs ${isSelected ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-400'}`}>
                      {m.icon === 'Clock' && '⏳'}
                      {m.icon === 'BatteryLow' && '🔋'}
                      {m.icon === 'ShieldAlert' && '🎯'}
                      {m.icon === 'Rocket' && '🚀'}
                      {m.icon === 'Zap' && '⚡'}
                    </div>
                    <div>
                      <div className="text-xs font-bold">{m.label}</div>
                      <div className="text-[10px] text-stone-400 mt-0.5">{m.description}</div>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 2. Goal Selection */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              2. ما هو المجال الذي تريد الإنجاز فيه اليوم؟
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {GOAL_OPTIONS.map((g) => {
                const isSelected = selectedGoal === g.id;
                return (
                  <button
                    key={g.id}
                    type="button"
                    id={`goal-opt-${g.id}`}
                    onClick={() => setSelectedGoal(g.id)}
                    className={`p-2.5 rounded-xl border text-center transition-all text-xs font-medium ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200 font-bold'
                        : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700 hover:bg-stone-950'
                    }`}
                  >
                    {g.label}
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Tone Selection */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              3. النبرة والأسلوب التحفيزي المفضل
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {TONE_OPTIONS.map((t) => {
                const isSelected = selectedTone === t.id;
                return (
                  <button
                    key={t.id}
                    type="button"
                    id={`tone-opt-${t.id}`}
                    onClick={() => setSelectedTone(t.id)}
                    className={`p-2.5 rounded-xl border text-right transition-all ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-stone-950/60 border-stone-800 text-stone-300 hover:border-stone-700 hover:bg-stone-950'
                    }`}
                  >
                    <div className="text-xs font-bold">{t.label}</div>
                    <div className="text-[10px] text-stone-400">{t.desc}</div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 4. Custom Details */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              تفاصيل إضافية عن موقفك الحالي (اختياري)
            </label>
            <textarea
              rows={2}
              id="ai-custom-details"
              placeholder="مثال: لدي اختبار غداً وأشعر بالخوف، أو أريد إنهاء تقرير العمل دون تأجيل..."
              value={customDetails}
              onChange={(e) => setCustomDetails(e.target.value)}
              className="w-full px-4 py-2.5 rounded-xl bg-stone-950/80 border border-stone-700 text-stone-100 text-sm focus:outline-none focus:border-amber-500 transition-all placeholder:text-stone-600 resize-none"
            />
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            id="ai-generate-submit-btn"
            disabled={loading}
            className="w-full py-3.5 rounded-2xl bg-gradient-to-r from-amber-500 via-amber-600 to-amber-500 text-stone-950 font-black text-sm hover:brightness-110 active:scale-[0.99] transition-all shadow-lg shadow-amber-500/25 flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
          >
            {loading ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                <span>جارٍ صياغة جرعة التحفيز بالذكاء الاصطناعي...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>ولّد جرعة التحفيز وخطة العمل الآن ⚡</span>
              </>
            )}
          </button>
        </form>

        {/* Result Showcase */}
        <div className="lg:col-span-6 flex flex-col">
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs mb-4">
              ⚠️ {errorMsg}
            </div>
          )}

          {result ? (
            <div className="flex-1 rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900 to-stone-950 border border-amber-500/40 p-6 sm:p-7 shadow-2xl flex flex-col justify-between space-y-5">
              {/* Header result actions */}
              <div className="flex items-center justify-between border-b border-stone-800 pb-4">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                  <span className="text-xs font-bold text-amber-400">جرعتك المخصصة جاهزة!</span>
                </div>

                <div className="flex items-center gap-2">
                  <button
                    id="result-speak-btn"
                    onClick={handleSpeak}
                    className={`p-2 rounded-xl text-xs flex items-center gap-1 font-bold border transition-all ${
                      isSpeaking
                        ? 'bg-amber-500 text-stone-950 border-amber-400 animate-pulse'
                        : 'bg-stone-800 border-stone-700 text-stone-300 hover:text-amber-300'
                    }`}
                    title={isSpeaking ? 'إيقاف الصوت' : 'استمع للخطاب التحفيزي'}
                  >
                    {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
                    <span className="hidden sm:inline">{isSpeaking ? 'استماع...' : 'استمع'}</span>
                  </button>

                  <button
                    id="result-copy-btn"
                    onClick={handleCopy}
                    className="p-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-amber-300 text-xs flex items-center gap-1 transition-all"
                    title="نسخ النص"
                  >
                    {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                    <span className="hidden sm:inline">{copied ? 'تم النسخ' : 'نسخ'}</span>
                  </button>

                  <button
                    id="result-poster-btn"
                    onClick={handleCreatePosterFromResult}
                    className="p-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-amber-300 text-xs flex items-center gap-1 transition-all"
                    title="تصميم بطاقة"
                  >
                    <Share2 className="w-4 h-4 text-amber-400" />
                    <span className="hidden sm:inline">بطاقة</span>
                  </button>
                </div>
              </div>

              {/* Title & Speech */}
              <div className="space-y-3">
                <h3 className="text-lg sm:text-xl font-black text-amber-300 flex items-center gap-2">
                  <Flame className="w-5 h-5 text-orange-500 shrink-0" />
                  {result.title}
                </h3>
                <p className="text-sm sm:text-base leading-relaxed text-stone-200 bg-stone-950/50 p-4 rounded-2xl border border-stone-800/80">
                  {result.speech}
                </p>
              </div>

              {/* Action Steps */}
              <div className="space-y-2">
                <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
                  <Target className="w-4 h-4 text-amber-400" />
                  خطة العمل الفورية (3 خطوات حاسمة):
                </div>
                <div className="space-y-1.5">
                  {result.actionSteps.map((step, idx) => (
                    <div
                      key={idx}
                      className="flex items-start gap-2.5 p-2.5 rounded-xl bg-stone-950/70 border border-stone-800/70 text-xs text-stone-200"
                    >
                      <span className="w-5 h-5 rounded-full bg-amber-500/20 text-amber-300 border border-amber-500/40 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Affirmation & Quote */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-2 border-t border-stone-800">
                <div className="p-3 rounded-xl bg-amber-950/20 border border-amber-500/20 text-xs">
                  <div className="text-[10px] text-amber-400 font-bold mb-1">💡 حكمة ذهبية:</div>
                  <div className="text-stone-300 italic">"{result.quote}"</div>
                </div>

                <div className="p-3 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-xs">
                  <div className="text-[10px] text-emerald-400 font-bold mb-1">🗣️ توكيدك لليوم:</div>
                  <div className="text-emerald-200 font-medium">"{result.affirmation}"</div>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 rounded-3xl bg-stone-900/40 border border-dashed border-stone-800 p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[350px]">
              <div className="w-16 h-16 rounded-3xl bg-amber-500/10 border border-amber-500/20 flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-amber-400/70 animate-bounce" />
              </div>
              <div>
                <h4 className="text-base font-bold text-stone-300">في انتظار انطلاقك</h4>
                <p className="text-xs text-stone-500 max-w-sm mt-1">
                  اختر معطياتك على اليمين ثم اضغط على زر التوليد لتستلم جرعة طاقة مصممة خصيصاً لك وفق أحدث تقنيات التحفيز الذاتي.
                </p>
              </div>
              <div className="text-xs text-amber-400/70 font-semibold">
                🌟 تذكر: "{MOTTO}"
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
