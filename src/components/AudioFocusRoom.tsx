import React, { useState, useEffect } from 'react';
import { Volume2, VolumeX, Play, Square, Sparkles, CloudRain, Waves, Flame, Trees, Heart, RefreshCw, Wind } from 'lucide-react';
import { SOUNDSCAPE_TRACKS, DAILY_AFFIRMATIONS, MOTTO } from '../data/motivationalData';
import { soundscapeSynth, speakArabicText, stopSpeaking } from '../utils/audioSynth';
import { SoundscapeTrack } from '../types';

interface AudioFocusRoomProps {
  isAudioPlaying: boolean;
  activeAudioTrack: string | null;
  onPlaySoundscape: (track: SoundscapeTrack) => void;
  onStopSoundscape: () => void;
  onAddXp: (amount: number) => void;
}

export const AudioFocusRoom: React.FC<AudioFocusRoomProps> = ({
  isAudioPlaying,
  activeAudioTrack,
  onPlaySoundscape,
  onStopSoundscape,
  onAddXp
}) => {
  const [volume, setVolume] = useState<number>(0.6);
  const [activeAffirmationIndex, setActiveAffirmationIndex] = useState(0);
  const [isReadingAffirmation, setIsReadingAffirmation] = useState(false);
  const [breathingPhase, setBreathingPhase] = useState<'inhale' | 'hold' | 'exhale'>('inhale');
  const [breathingSeconds, setBreathingSeconds] = useState(4);
  const [isBreathingActive, setIsBreathingActive] = useState(false);

  // Breathing 4-7-8 cycle timer
  useEffect(() => {
    if (!isBreathingActive) return;

    let timer: NodeJS.Timeout;

    if (breathingPhase === 'inhale') {
      setBreathingSeconds(4);
      timer = setTimeout(() => setBreathingPhase('hold'), 4000);
    } else if (breathingPhase === 'hold') {
      setBreathingSeconds(7);
      timer = setTimeout(() => setBreathingPhase('exhale'), 7000);
    } else if (breathingPhase === 'exhale') {
      setBreathingSeconds(8);
      timer = setTimeout(() => {
        setBreathingPhase('inhale');
        onAddXp(10);
      }, 8000);
    }

    return () => clearTimeout(timer);
  }, [breathingPhase, isBreathingActive]);

  const handleVolumeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = Number(e.target.value);
    setVolume(val);
    soundscapeSynth.setVolume(val);
  };

  const handleReadAffirmation = () => {
    const text = DAILY_AFFIRMATIONS[activeAffirmationIndex];
    if (isReadingAffirmation) {
      stopSpeaking();
      setIsReadingAffirmation(false);
    } else {
      setIsReadingAffirmation(true);
      speakArabicText(text, () => setIsReadingAffirmation(false));
      onAddXp(10);
    }
  };

  const handleNextAffirmation = () => {
    stopSpeaking();
    setIsReadingAffirmation(false);
    setActiveAffirmationIndex((prev) => (prev + 1) % DAILY_AFFIRMATIONS.length);
  };

  const getTrackIcon = (type: string) => {
    switch (type) {
      case 'rain': return <CloudRain className="w-5 h-5 text-sky-400" />;
      case 'waves': return <Waves className="w-5 h-5 text-teal-400" />;
      case 'fire': return <Flame className="w-5 h-5 text-orange-400" />;
      case 'alpha': return <Sparkles className="w-5 h-5 text-purple-400" />;
      case 'forest': return <Trees className="w-5 h-5 text-emerald-400" />;
      default: return <Sparkles className="w-5 h-5 text-amber-400" />;
    }
  };

  return (
    <div className="space-y-6">
      {/* Room Header */}
      <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-500/30 p-6 sm:p-8">
        <div className="flex items-center gap-2 mb-2">
          <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5 text-amber-400" />
            واحة التركيز وتجديد الطاقة
          </span>
          <span className="text-xs text-stone-400">أصوات محيطية + توكيدات + تمرين تنفس</span>
        </div>
        <h2 className="text-xl sm:text-2xl font-black text-stone-100">
          ركن التأمل الصوتي والتوكيدات الإيجابية
        </h2>
        <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-xl">
          ادخل في حالة التركيز القصوى (Flow State) مع أصوات بيئية مولدة فورياً، واستمع لتوكيدات العزيمة لتثبيت عقلية الفوز في عقلك الباطن.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Soundscapes Column */}
        <div className="lg:col-span-6 space-y-4 rounded-3xl bg-stone-900/80 border border-stone-800 p-6">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-stone-200 flex items-center gap-2">
              <Volume2 className="w-4 h-4 text-amber-400" />
              الأصوات المحيطية للتركيز (مولدة برمجياً)
            </h3>
            {isAudioPlaying && (
              <button
                onClick={onStopSoundscape}
                className="px-2.5 py-1 rounded-lg bg-rose-950/60 border border-rose-600/40 text-rose-300 text-xs flex items-center gap-1 hover:bg-rose-900"
              >
                <Square className="w-3 h-3 fill-rose-400" />
                إيقاف الصوت
              </button>
            )}
          </div>

          {/* Volume Control */}
          <div className="p-3 rounded-2xl bg-stone-950 border border-stone-800 flex items-center gap-3">
            <Volume2 className="w-4 h-4 text-stone-400" />
            <input
              type="range"
              min="0"
              max="1"
              step="0.05"
              value={volume}
              onChange={handleVolumeChange}
              className="flex-1 accent-amber-500 h-1.5 bg-stone-800 rounded-lg cursor-pointer"
            />
            <span className="text-xs font-mono text-stone-400">{Math.round(volume * 100)}%</span>
          </div>

          {/* Track Cards */}
          <div className="space-y-2.5">
            {SOUNDSCAPE_TRACKS.map((track) => {
              const isCurrent = isAudioPlaying && activeAudioTrack === track.name;
              return (
                <div
                  key={track.id}
                  onClick={() => onPlaySoundscape(track)}
                  className={`p-4 rounded-2xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                    isCurrent
                      ? 'bg-amber-500/15 border-amber-500 text-amber-200 shadow-md shadow-amber-500/10'
                      : 'bg-stone-950/70 border-stone-800 hover:border-stone-700 hover:bg-stone-950 text-stone-300'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-stone-900 border border-stone-800 flex items-center justify-center shrink-0">
                      {getTrackIcon(track.type)}
                    </div>
                    <div>
                      <div className="text-xs sm:text-sm font-bold flex items-center gap-2">
                        <span>{track.name}</span>
                        {isCurrent && (
                          <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                        )}
                      </div>
                      <div className="text-[11px] text-stone-400 mt-0.5">{track.description}</div>
                    </div>
                  </div>

                  <div className="shrink-0">
                    <div className={`w-8 h-8 rounded-xl flex items-center justify-center ${isCurrent ? 'bg-amber-500 text-stone-950' : 'bg-stone-800 text-stone-400'}`}>
                      {isCurrent ? <Square className="w-3.5 h-3.5 fill-stone-950" /> : <Play className="w-3.5 h-3.5 fill-stone-400 ml-0.5" />}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Affirmations & Breathing Column */}
        <div className="lg:col-span-6 space-y-6">
          {/* Daily Affirmations Card */}
          <div className="rounded-3xl bg-gradient-to-br from-stone-900 via-amber-950/30 to-stone-950 border border-amber-500/30 p-6 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-stone-800 pb-3">
              <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-amber-400" />
                توكيد الفوز اليومي ({activeAffirmationIndex + 1} / {DAILY_AFFIRMATIONS.length})
              </span>

              <div className="flex items-center gap-2">
                <button
                  onClick={handleReadAffirmation}
                  className={`p-2 rounded-xl text-xs font-bold border flex items-center gap-1 transition-all ${
                    isReadingAffirmation
                      ? 'bg-amber-500 text-stone-950 border-amber-400 animate-pulse'
                      : 'bg-stone-800 border-stone-700 text-stone-300 hover:text-amber-300'
                  }`}
                  title={isReadingAffirmation ? 'إيقاف التوكيد' : 'استمع للتوكيد بالصوت'}
                >
                  {isReadingAffirmation ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                  <span>{isReadingAffirmation ? 'استماع...' : 'استمع (+10 XP)'}</span>
                </button>

                <button
                  onClick={handleNextAffirmation}
                  className="p-2 rounded-xl bg-stone-800 border border-stone-700 text-stone-300 hover:text-amber-300 text-xs"
                  title="التوكيد التالي"
                >
                  <RefreshCw className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            <div className="p-4 rounded-2xl bg-stone-950/80 border border-stone-800 text-center space-y-2">
              <p className="text-base sm:text-lg font-bold text-stone-100 leading-relaxed font-sans">
                "{DAILY_AFFIRMATIONS[activeAffirmationIndex]}"
              </p>
              <div className="text-[11px] text-amber-400 font-semibold pt-1">
                🌟 {MOTTO}
              </div>
            </div>
          </div>

          {/* 4-7-8 Breathing Guide */}
          <div className="rounded-3xl bg-stone-900/80 border border-stone-800 p-6 space-y-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Wind className="w-4 h-4 text-sky-400" />
                <h4 className="text-sm font-bold text-stone-200">تمرين التنفس 4-7-8 لصفاء الذهن</h4>
              </div>
              <button
                onClick={() => setIsBreathingActive(!isBreathingActive)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all ${
                  isBreathingActive
                    ? 'bg-rose-950 border border-rose-600/50 text-rose-300'
                    : 'bg-amber-500 text-stone-950 hover:bg-amber-400'
                }`}
              >
                {isBreathingActive ? 'إيقاف التمرين' : 'بدء جلسة التنفس'}
              </button>
            </div>

            {isBreathingActive ? (
              <div className="flex flex-col items-center justify-center p-6 space-y-4">
                <div className="relative w-36 h-36 flex items-center justify-center">
                  <div
                    className={`absolute inset-0 rounded-full border-4 transition-all duration-1000 ${
                      breathingPhase === 'inhale'
                        ? 'border-sky-400 scale-110 bg-sky-500/10'
                        : breathingPhase === 'hold'
                        ? 'border-amber-400 scale-100 bg-amber-500/10'
                        : 'border-emerald-400 scale-75 bg-emerald-500/10'
                    }`}
                  ></div>
                  <div className="text-center relative z-10">
                    <div className="text-sm font-black text-stone-100">
                      {breathingPhase === 'inhale' && 'شهيق عميق 🫁'}
                      {breathingPhase === 'hold' && 'احبس النفس 🧘'}
                      {breathingPhase === 'exhale' && 'زفير هادئ 💨'}
                    </div>
                  </div>
                </div>
                <div className="text-xs text-stone-400">
                  شهيق 4 ثوانٍ • حبس 7 ثوانٍ • زفير 8 ثوانٍ
                </div>
              </div>
            ) : (
              <p className="text-xs text-stone-400 leading-relaxed">
                تقنية علمية معتمدة لخفض هرمون الكورتيزول (التوتر)، تنشيط الجهاز العصبي الباراسمبثاوي، وشحن طاقتك الذهنية بنسبة 30% خلال دقيقتين فقط.
              </p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
