import React, { useState } from 'react';
import { Volume2, VolumeX, Copy, Check, Heart, RefreshCw, Sparkles, Share2, Compass, Zap, Flame, ArrowLeft } from 'lucide-react';
import { DailyQuote } from '../types';
import { speakArabicText, stopSpeaking } from '../utils/audioSynth';
import { MOTTO } from '../data/motivationalData';

interface DailyBoosterProps {
  currentQuote: DailyQuote;
  onNextQuote: () => void;
  onSelectMoodForAI: (moodId: string) => void;
  onOpenPosterStudio: (quote: DailyQuote) => void;
  favorites: string[];
  onToggleFavorite: (id: string) => void;
}

export const DailyBooster: React.FC<DailyBoosterProps> = ({
  currentQuote,
  onNextQuote,
  onSelectMoodForAI,
  onOpenPosterStudio,
  favorites,
  onToggleFavorite,
}) => {
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [copied, setCopied] = useState(false);
  const [energyLevel, setEnergyLevel] = useState<number>(75);

  const isFav = favorites.includes(currentQuote.id);

  const handleSpeak = () => {
    if (isSpeaking) {
      stopSpeaking();
      setIsSpeaking(false);
    } else {
      setIsSpeaking(true);
      const textToRead = `${currentQuote.text}. قالها ${currentQuote.author}.`;
      speakArabicText(textToRead, () => setIsSpeaking(false));
    }
  };

  const handleCopy = () => {
    const textToCopy = `"${currentQuote.text}"\n— ${currentQuote.author}\n\n🌟 ${MOTTO} | منصة حفزني اليوم`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const energyTips: Record<string, string> = {
    low: "طاقتك منخفضة قليلاً؟ لا بأس! ابدأ بقاعدة الـ 5 دقائق فقط أو خذ نفساً عميقاً واشرب كوب ماء بارد.",
    medium: "طاقتك جيدة ومستقرة! وقت مثالي للدخول في جلسة تركيز مدتها 25 دقيقة لإنجاز أولوياتك.",
    high: "طاقتك في أوج قوتها النارية 🔥! استغل هذا الزخم الآن لمهاجمة أصعب مهمة في جدولك وقهرها!",
  };

  const getEnergyStatus = (val: number) => {
    if (val < 40) return { key: 'low', label: 'تحتاج شحن', color: 'text-rose-400', bar: 'bg-rose-500' };
    if (val < 75) return { key: 'medium', label: 'جاهز للإنجاز', color: 'text-amber-400', bar: 'bg-amber-500' };
    return { key: 'high', label: 'طاقة نارية خارقة', color: 'text-emerald-400', bar: 'bg-emerald-500' };
  };

  const energyStatus = getEnergyStatus(energyLevel);

  return (
    <div className="space-y-6">
      {/* Featured Quote Card */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-stone-900 via-stone-900/90 to-stone-950 border border-amber-500/30 p-6 sm:p-8 shadow-2xl shadow-amber-950/20">
        {/* Background ambient decorative glow */}
        <div className="absolute -top-24 -right-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl pointer-events-none"></div>
        <div className="absolute -bottom-24 -left-24 w-64 h-64 bg-amber-700/10 rounded-full blur-3xl pointer-events-none"></div>

        {/* Top meta row */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6 relative z-10">
          <div className="flex items-center gap-2">
            <span className="px-3 py-1 rounded-full text-xs font-semibold bg-amber-500/15 border border-amber-500/30 text-amber-300 flex items-center gap-1.5">
              <Sparkles className="w-3.5 h-3.5 text-amber-400" />
              حكمة اليوم الملهمة ({currentQuote.category})
            </span>
          </div>

          <div className="flex items-center gap-2">
            <button
              id="quote-audio-btn"
              onClick={handleSpeak}
              className={`p-2.5 rounded-xl border transition-all text-xs flex items-center gap-1.5 font-medium ${
                isSpeaking
                  ? 'bg-amber-500 text-stone-950 border-amber-400 animate-pulse'
                  : 'bg-stone-800/80 border-stone-700 text-stone-300 hover:text-amber-300 hover:bg-stone-800'
              }`}
              title={isSpeaking ? 'إيقاف القراءة الصوتية' : 'استمع للحكمة بصوت عربي'}
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4 text-amber-400" />}
              <span className="hidden sm:inline">{isSpeaking ? 'جارٍ الاستماع...' : 'استمع'}</span>
            </button>

            <button
              id="quote-copy-btn"
              onClick={handleCopy}
              className="p-2.5 rounded-xl bg-stone-800/80 border border-stone-700 text-stone-300 hover:text-amber-300 hover:bg-stone-800 transition-all text-xs flex items-center gap-1.5"
              title="نسخ الاقتباس"
            >
              {copied ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
              <span className="hidden sm:inline">{copied ? 'تم النسخ' : 'نسخ'}</span>
            </button>

            <button
              id="quote-fav-btn"
              onClick={() => onToggleFavorite(currentQuote.id)}
              className={`p-2.5 rounded-xl border transition-all ${
                isFav
                  ? 'bg-rose-950/60 border-rose-600/50 text-rose-400'
                  : 'bg-stone-800/80 border-stone-700 text-stone-400 hover:text-rose-400 hover:bg-stone-800'
              }`}
              title="حفظ في المفضلة"
            >
              <Heart className={`w-4 h-4 ${isFav ? 'fill-rose-500 text-rose-500' : ''}`} />
            </button>

            <button
              id="quote-poster-btn"
              onClick={() => onOpenPosterStudio(currentQuote)}
              className="p-2.5 rounded-xl bg-stone-800/80 border border-stone-700 text-stone-300 hover:text-amber-300 hover:bg-stone-800 transition-all text-xs flex items-center gap-1.5"
              title="تصميم بطاقة قابلة للمشاركة"
            >
              <Share2 className="w-4 h-4 text-amber-400" />
              <span className="hidden sm:inline">تصميم بطاقة</span>
            </button>

            <button
              id="quote-next-btn"
              onClick={onNextQuote}
              className="p-2.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold transition-all text-xs flex items-center gap-1.5 shadow-md shadow-amber-500/20"
              title="حكمة أخرى"
            >
              <RefreshCw className="w-4 h-4" />
              <span className="hidden sm:inline">حكمة جديدة</span>
            </button>
          </div>
        </div>

        {/* Main Quote Content */}
        <div className="relative z-10 my-6">
          <div className="text-4xl sm:text-5xl text-amber-500/30 font-serif leading-none select-none">“</div>
          <p className="text-xl sm:text-2xl md:text-3xl font-bold leading-relaxed text-stone-100 text-right font-sans my-2">
            {currentQuote.text}
          </p>
          <div className="text-4xl sm:text-5xl text-amber-500/30 font-serif text-left leading-none select-none">”</div>

          {/* Author */}
          <div className="mt-4 flex items-center justify-between flex-wrap gap-2 border-t border-stone-800/80 pt-4">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-amber-400"></div>
              <span className="text-base font-bold text-amber-300">{currentQuote.author}</span>
            </div>
            {currentQuote.context && (
              <p className="text-xs sm:text-sm text-stone-400 max-w-xl text-right">
                💡 <span className="text-stone-300">{currentQuote.context}</span>
              </p>
            )}
          </div>
        </div>
      </div>

      {/* Interactive Quick Energy Gauge & Mood Pulse */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {/* Energy Meter */}
        <div className="md:col-span-1 rounded-2xl bg-stone-900/80 border border-stone-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm font-bold text-stone-200 flex items-center gap-2">
                <Flame className="w-4 h-4 text-orange-400" />
                مقياس طاقتك الحالية
              </span>
              <span className={`text-xs font-bold ${energyStatus.color}`}>
                {energyLevel}% ({energyStatus.label})
              </span>
            </div>
            {/* Slider */}
            <input
              type="range"
              min="10"
              max="100"
              value={energyLevel}
              onChange={(e) => setEnergyLevel(Number(e.target.value))}
              className="w-full accent-amber-500 h-2 bg-stone-800 rounded-lg cursor-pointer my-2"
            />
            <div className="h-1.5 w-full bg-stone-800 rounded-full overflow-hidden">
              <div
                className={`h-full ${energyStatus.bar} transition-all duration-300`}
                style={{ width: `${energyLevel}%` }}
              ></div>
            </div>
          </div>

          <div className="mt-4 p-3 rounded-xl bg-stone-950/60 border border-stone-800/80 text-xs text-stone-300 leading-relaxed">
            {energyTips[energyStatus.key]}
          </div>
        </div>

        {/* Instant Mood Trigger for AI Generation */}
        <div className="md:col-span-2 rounded-2xl bg-stone-900/80 border border-stone-800 p-5 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-sm font-bold text-stone-200 flex items-center gap-2">
                <Zap className="w-4 h-4 text-amber-400" />
                كيف تشعر الآن؟ اختر شحنتك المباشرة
              </span>
              <span className="text-xs text-stone-400">توليد فوري بالذكاء الاصطناعي</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
              {[
                { id: 'procrastinating', label: 'مماطلة وتسويف ⏳', desc: 'أريد كسر التردد فوراً' },
                { id: 'tired', label: 'إرهاق وتعب 🔋', desc: 'شحنة تجديد الطاقة' },
                { id: 'nervous', label: 'توتر قبل خطوة هامة 🎯', desc: 'ثقة وهدوء ذهني' },
                { id: 'starting', label: 'بداية هدف جديد 🚀', desc: 'خطة انطلاق حماسية' },
                { id: 'ambitious', label: 'طامح للتفوق الخارق ⚡', desc: 'مضاعفة الإنجاز' },
                { id: 'custom', label: 'تخصيص كامل ✍️', desc: 'اكتب تفاصيلك الخاصة' },
              ].map((m) => (
                <button
                  key={m.id}
                  id={`quick-mood-${m.id}`}
                  onClick={() => onSelectMoodForAI(m.id)}
                  className="p-3 rounded-xl bg-stone-950/70 border border-stone-800 hover:border-amber-500/50 hover:bg-stone-800/80 text-right transition-all group"
                >
                  <div className="text-xs font-bold text-stone-200 group-hover:text-amber-300">
                    {m.label}
                  </div>
                  <div className="text-[10px] text-stone-400 group-hover:text-stone-300 mt-0.5">
                    {m.desc}
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-3 text-left">
            <span className="text-[11px] text-amber-400/80 flex items-center gap-1 justify-end font-medium">
              اضغط على أي زر لتوليد خطاب تحفيزي مخصص لك الآن
              <ArrowLeft className="w-3.5 h-3.5" />
            </span>
          </div>
        </div>
      </div>
    </div>
  );
};
