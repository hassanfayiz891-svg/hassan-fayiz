import React, { useState } from 'react';
import { Share2, Download, Copy, Check, Sparkles, RefreshCw, Palette, Type, Layers, HeartHandshake } from 'lucide-react';
import { DailyQuote, PosterTheme } from '../types';
import { POSTER_THEMES, INITIAL_QUOTES, MOTTO, PLATFORM_NAME } from '../data/motivationalData';

interface QuotePosterCreatorProps {
  initialQuote?: DailyQuote | null;
  onAddXp: (amount: number) => void;
}

export const QuotePosterCreator: React.FC<QuotePosterCreatorProps> = ({
  initialQuote,
  onAddXp
}) => {
  const [quoteText, setQuoteText] = useState(
    initialQuote?.text || 'الناجحون لا ينتظرون الفرص، بل يصنعونها كل صباح بإصرارهم وعزيمتهم التي لا تلين.'
  );
  const [authorName, setAuthorName] = useState(initialQuote?.author || 'مع الفائز أنت فائز');
  const [selectedTheme, setSelectedTheme] = useState<PosterTheme>(POSTER_THEMES[0]);
  const [fontSize, setFontSize] = useState<'normal' | 'large' | 'huge'>('large');
  const [copied, setCopied] = useState(false);
  const [showWatermark, setShowWatermark] = useState(true);

  const fontClasses = {
    normal: 'text-base sm:text-lg leading-relaxed',
    large: 'text-lg sm:text-2xl leading-relaxed',
    huge: 'text-xl sm:text-3xl leading-relaxed font-extrabold',
  };

  const handleCopyText = () => {
    const textToCopy = `✨ "${quoteText}"\n— ${authorName}\n\n🌟 ${MOTTO} | منصة ${PLATFORM_NAME}`;
    navigator.clipboard.writeText(textToCopy);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    onAddXp(15);
  };

  const handleSelectPrebuiltQuote = (q: DailyQuote) => {
    setQuoteText(q.text);
    setAuthorName(q.author);
  };

  return (
    <div className="space-y-6">
      {/* Studio Header */}
      <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-500/30 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-amber-400" />
              استوديو البطاقات الملهمة
            </span>
            <span className="text-xs text-stone-400">شارك الإيجابية وانشر طاقة الفوز</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-100">
            صانع بطاقات الاقتباسات ومشاركتها
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-xl">
            صمم بطاقات تحفيزية عالية الجودة بلمسات فنية عربية راقية وشاركها مع أصدقائك عبر الواتساب أو قصص التواصل الاجتماعي.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            onClick={handleCopyText}
            className="px-4 py-2.5 rounded-2xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition-all cursor-pointer"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? 'تم النسخ بنجاح!' : 'نسخ النص للمشاركة (+15 XP)'}</span>
          </button>
        </div>
      </div>

      {/* Editor & Live Poster Preview Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-5 space-y-5 rounded-3xl bg-stone-900/80 border border-stone-800 p-6">
          {/* Quote Text Input */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              نص الحكمة أو الاقتباس
            </label>
            <textarea
              rows={3}
              value={quoteText}
              onChange={(e) => setQuoteText(e.target.value)}
              className="w-full p-3 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 text-xs focus:outline-none focus:border-amber-500 resize-none leading-relaxed"
            />
          </div>

          {/* Author Name */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2">
              القائل / التوقيع
            </label>
            <input
              type="text"
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              className="w-full px-3.5 py-2 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 text-xs focus:outline-none focus:border-amber-500"
            />
          </div>

          {/* Theme Palette Selection */}
          <div>
            <label className="block text-xs font-bold text-stone-300 mb-2 flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5 text-amber-400" />
              اختر سمة الألوان والخلفية
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {POSTER_THEMES.map((theme) => {
                const isSelected = selectedTheme.id === theme.id;
                return (
                  <button
                    key={theme.id}
                    onClick={() => setSelectedTheme(theme)}
                    className={`p-2.5 rounded-xl border text-right transition-all flex items-center gap-2.5 ${
                      isSelected
                        ? 'bg-amber-500/20 border-amber-500 text-amber-200'
                        : 'bg-stone-950 border-stone-800 text-stone-300 hover:border-stone-700'
                    }`}
                  >
                    <div className={`w-5 h-5 rounded-full bg-gradient-to-tr ${theme.bgGradient} shrink-0 border border-stone-700`}></div>
                    <span className="text-xs font-bold truncate">{theme.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Font Size & Options */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-stone-300 mb-1">حجم الخط</label>
              <div className="flex rounded-xl bg-stone-950 p-1 border border-stone-800">
                {(['normal', 'large', 'huge'] as const).map((size) => (
                  <button
                    key={size}
                    onClick={() => setFontSize(size)}
                    className={`flex-1 py-1 rounded-lg text-[10px] font-bold transition-all ${
                      fontSize === size
                        ? 'bg-amber-500 text-stone-950'
                        : 'text-stone-400 hover:text-stone-200'
                    }`}
                  >
                    {size === 'normal' ? 'متوسط' : size === 'large' ? 'كبير' : 'ضخم'}
                  </button>
                ))}
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-stone-300 mb-1">العلامة المائية</label>
              <button
                onClick={() => setShowWatermark(!showWatermark)}
                className={`w-full py-1.5 px-3 rounded-xl border text-xs font-semibold transition-all ${
                  showWatermark
                    ? 'bg-amber-500/20 border-amber-500 text-amber-300'
                    : 'bg-stone-950 border-stone-800 text-stone-400'
                }`}
              >
                {showWatermark ? 'مفعلة ("مع الفائز")' : 'بدون علامة'}
              </button>
            </div>
          </div>

          {/* Pick from library */}
          <div>
            <label className="block text-xs font-bold text-stone-400 mb-1.5">اقتراحات سريعة من المكتبة:</label>
            <div className="flex flex-wrap gap-1.5">
              {INITIAL_QUOTES.slice(0, 4).map((q) => (
                <button
                  key={q.id}
                  onClick={() => handleSelectPrebuiltQuote(q)}
                  className="px-2.5 py-1 rounded-lg bg-stone-950 border border-stone-800 text-[10px] text-stone-300 hover:border-amber-500/40 hover:text-amber-300 transition-all"
                >
                  {q.author}
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Live Preview Column */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center">
          <div className="w-full max-w-lg">
            {/* The Rendered Card */}
            <div
              id="rendered-quote-poster"
              className={`relative overflow-hidden rounded-3xl p-8 sm:p-10 shadow-2xl transition-all duration-300 bg-gradient-to-br ${selectedTheme.bgGradient} ${selectedTheme.borderStyle} min-h-[380px] flex flex-col justify-between`}
            >
              {/* Subtle pattern / glow */}
              <div className="absolute -top-12 -right-12 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>
              <div className="absolute -bottom-12 -left-12 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none"></div>

              {/* Top Header in card */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-amber-400"></div>
                  <span className="text-[11px] tracking-wider uppercase font-bold text-white/70">
                    {PLATFORM_NAME}
                  </span>
                </div>
                <Sparkles className="w-4 h-4 text-amber-400/80" />
              </div>

              {/* Center Quote Text */}
              <div className="relative z-10 my-8 text-center space-y-4">
                <div className="text-3xl text-amber-400/40 font-serif leading-none">“</div>
                <p className={`${fontClasses[fontSize]} ${selectedTheme.textColor} font-bold font-sans tracking-wide leading-relaxed`}>
                  {quoteText}
                </p>
                <div className="text-3xl text-amber-400/40 font-serif leading-none">”</div>
              </div>

              {/* Bottom Author & Motto Watermark */}
              <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 border-t border-white/10 pt-4">
                <div className="text-right">
                  <div className={`text-sm font-black ${selectedTheme.accentColor}`}>
                    {authorName}
                  </div>
                </div>

                {showWatermark && (
                  <div className="flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/40 border border-white/10 text-[10px] text-amber-200 font-bold">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    <span>{MOTTO}</span>
                  </div>
                )}
              </div>
            </div>

            {/* Hint below card */}
            <div className="mt-4 flex items-center justify-between text-xs text-stone-400 px-2">
              <span>جاهزة للمشاركة كرسالة أو قصة ملهمة</span>
              <button
                onClick={handleCopyText}
                className="text-amber-400 hover:text-amber-300 font-semibold flex items-center gap-1"
              >
                <Copy className="w-3.5 h-3.5" />
                نسخ النص الآن
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
