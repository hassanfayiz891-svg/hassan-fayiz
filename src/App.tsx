import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { DailyBooster } from './components/DailyBooster';
import { AIMotivationStudio } from './components/AIMotivationStudio';
import { VideoHub } from './components/VideoHub';
import { ChallengesTracker } from './components/ChallengesTracker';
import { CoachChat } from './components/CoachChat';
import { QuotePosterCreator } from './components/QuotePosterCreator';
import { AudioFocusRoom } from './components/AudioFocusRoom';
import { DailyQuote, UserProgress, SoundscapeTrack } from './types';
import { INITIAL_QUOTES, MOTTO, PLATFORM_NAME } from './data/motivationalData';
import { soundscapeSynth } from './utils/audioSynth';
import { Sparkles, Heart, Trophy, Flame, Volume2, VolumeX, Square } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState<string>('booster');
  const [quoteIndex, setQuoteIndex] = useState<number>(0);
  const [selectedQuoteForPoster, setSelectedQuoteForPoster] = useState<DailyQuote | null>(null);
  const [selectedMoodForAI, setSelectedMoodForAI] = useState<string>('procrastinating');

  // Favorites
  const [favorites, setFavorites] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('haffezni_favorites');
      return stored ? JSON.parse(stored) : ['q1', 'q4'];
    } catch {
      return ['q1', 'q4'];
    }
  });

  // User Progress
  const [progress, setProgress] = useState<UserProgress>(() => {
    try {
      const stored = localStorage.getItem('haffezni_user_progress');
      if (stored) return JSON.parse(stored);
    } catch {}
    return {
      streak: 3,
      totalXp: 140,
      completedChallengesCount: 4,
      favoriteQuotesCount: 2,
      lastActiveDate: new Date().toISOString(),
      levelTitle: 'صانع همة ⚡',
    };
  });

  // Audio Soundscape State
  const [isAudioPlaying, setIsAudioPlaying] = useState<boolean>(false);
  const [activeAudioTrack, setActiveAudioTrack] = useState<string | null>(null);

  useEffect(() => {
    try {
      localStorage.setItem('haffezni_user_progress', JSON.stringify(progress));
    } catch {}
  }, [progress]);

  useEffect(() => {
    try {
      localStorage.setItem('haffezni_favorites', JSON.stringify(favorites));
    } catch {}
  }, [favorites]);

  const handleNextQuote = () => {
    setQuoteIndex((prev) => (prev + 1) % INITIAL_QUOTES.length);
  };

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) => {
      const exists = prev.includes(id);
      const updated = exists ? prev.filter((i) => i !== id) : [...prev, id];
      setProgress((p) => ({ ...p, favoriteQuotesCount: updated.length }));
      return updated;
    });
  };

  const handleAddXp = (amount: number) => {
    setProgress((prev) => {
      const newXp = prev.totalXp + amount;
      let newTitle = prev.levelTitle;
      if (newXp >= 1000) newTitle = 'الأسطورة الملهم 👑';
      else if (newXp >= 500) newTitle = 'عقلية الفائز الخارق 🏆';
      else if (newXp >= 250) newTitle = 'محارب أهداف 🎯';
      else if (newXp >= 100) newTitle = 'صانع همة ⚡';
      return {
        ...prev,
        totalXp: newXp,
        levelTitle: newTitle,
      };
    });
  };

  const handleUpdateProgress = (newProg: Partial<UserProgress>) => {
    setProgress((prev) => ({ ...prev, ...newProg }));
  };

  const handleSelectMoodForAI = (moodId: string) => {
    setSelectedMoodForAI(moodId);
    setActiveTab('booster');
    // Scroll smoothly to studio section
    const el = document.getElementById('ai-motivation-studio-section');
    if (el) {
      el.scrollIntoView({ behavior: 'smooth' });
    }
  };

  const handleOpenPosterStudio = (quote: DailyQuote) => {
    setSelectedQuoteForPoster(quote);
    setActiveTab('posters');
  };

  const handlePlaySoundscape = (track: SoundscapeTrack) => {
    soundscapeSynth.play(track.type as any);
    setIsAudioPlaying(true);
    setActiveAudioTrack(track.name);
  };

  const handleStopSoundscape = () => {
    soundscapeSynth.stop();
    setIsAudioPlaying(false);
    setActiveAudioTrack(null);
  };

  const handleToggleAudio = () => {
    if (isAudioPlaying) {
      handleStopSoundscape();
    } else {
      handlePlaySoundscape({
        id: 's1',
        name: 'أمطار الصباح والتركيز',
        icon: 'CloudRain',
        type: 'rain',
        description: 'صوت هطول المطر الهادئ',
      });
    }
  };

  const currentQuote = INITIAL_QUOTES[quoteIndex] || INITIAL_QUOTES[0];

  return (
    <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col font-sans selection:bg-amber-500/30 selection:text-amber-200">
      {/* App Header */}
      <Header
        progress={progress}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        isAudioPlaying={isAudioPlaying}
        activeAudioTrack={activeAudioTrack}
        toggleAudio={handleToggleAudio}
      />

      {/* Main Content Body */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
        {activeTab === 'booster' && (
          <div className="space-y-8">
            {/* Daily Quote & Energy Card */}
            <DailyBooster
              currentQuote={currentQuote}
              onNextQuote={handleNextQuote}
              onSelectMoodForAI={handleSelectMoodForAI}
              onOpenPosterStudio={handleOpenPosterStudio}
              favorites={favorites}
              onToggleFavorite={handleToggleFavorite}
            />

            {/* AI Generator Studio */}
            <div id="ai-motivation-studio-section">
              <AIMotivationStudio
                initialMood={selectedMoodForAI}
                onOpenPosterStudio={handleOpenPosterStudio}
                onAddXp={handleAddXp}
              />
            </div>
          </div>
        )}

        {activeTab === 'videos' && (
          <VideoHub onAddXp={handleAddXp} />
        )}

        {activeTab === 'challenges' && (
          <ChallengesTracker
            progress={progress}
            onUpdateProgress={handleUpdateProgress}
          />
        )}

        {activeTab === 'coach' && (
          <CoachChat onAddXp={handleAddXp} />
        )}

        {activeTab === 'posters' && (
          <QuotePosterCreator
            initialQuote={selectedQuoteForPoster}
            onAddXp={handleAddXp}
          />
        )}

        {activeTab === 'focus' && (
          <AudioFocusRoom
            isAudioPlaying={isAudioPlaying}
            activeAudioTrack={activeAudioTrack}
            onPlaySoundscape={handlePlaySoundscape}
            onStopSoundscape={handleStopSoundscape}
            onAddXp={handleAddXp}
          />
        )}
      </main>

      {/* Persistent Audio Mini-Floating Player */}
      {isAudioPlaying && (
        <div className="fixed bottom-5 left-5 z-40">
          <div className="flex items-center gap-3 px-4 py-2.5 rounded-2xl bg-stone-900/95 border border-amber-500/40 shadow-2xl backdrop-blur-md text-xs text-stone-200">
            <div className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></div>
            <div className="flex items-center gap-1.5 font-medium">
              <Volume2 className="w-4 h-4 text-amber-400" />
              <span>{activeAudioTrack}</span>
            </div>
            <button
              onClick={handleStopSoundscape}
              className="p-1 rounded-lg bg-stone-800 hover:bg-rose-950 text-stone-400 hover:text-rose-300 transition-colors"
              title="إيقاف"
            >
              <Square className="w-3 h-3 fill-current" />
            </button>
          </div>
        </div>
      )}

      {/* Footer */}
      <footer className="border-t border-stone-800/80 bg-stone-950 py-8 px-4 text-center mt-12">
        <div className="max-w-7xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-stone-500">
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-lg bg-amber-500/20 border border-amber-500/40 flex items-center justify-center text-amber-400 font-bold text-[10px]">
              ف
            </div>
            <span className="font-bold text-stone-300">{PLATFORM_NAME}</span>
            <span>—</span>
            <span className="text-amber-300 font-semibold">"{MOTTO}"</span>
          </div>

          <div>
            جميع الحقوق محفوظة © {new Date().getFullYear()} • منصتك اليومية لصناعة الفوز والهمة
          </div>
        </div>
      </footer>
    </div>
  );
}
