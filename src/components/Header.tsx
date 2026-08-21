import React from 'react';
import { Sparkles, Flame, Trophy, Volume2, VolumeX, Award, HeartHandshake } from 'lucide-react';
import { UserProgress } from '../types';
import { MOTTO } from '../data/motivationalData';

interface HeaderProps {
  progress: UserProgress;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAudioPlaying: boolean;
  activeAudioTrack: string | null;
  toggleAudio: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  progress,
  activeTab,
  setActiveTab,
  isAudioPlaying,
  activeAudioTrack,
  toggleAudio
}) => {
  const tabs = [
    { id: 'booster', label: 'شحنة الطاقة والذكاء الاصطناعي', icon: '⚡' },
    { id: 'videos', label: 'معرض الإلهام والفيديو', icon: '🎬' },
    { id: 'challenges', label: 'تحديات الفوز والـ XP', icon: '🎯' },
    { id: 'coach', label: 'كوتش "الفائز"', icon: '💬' },
    { id: 'posters', label: 'استوديو بطاقات الإلهام', icon: '🎨' },
    { id: 'focus', label: 'ركن التأمل والتوكيدات', icon: '🎧' },
  ];

  return (
    <header className="sticky top-0 z-40 backdrop-blur-md bg-stone-950/85 border-b border-stone-800/80 transition-all">
      {/* Top Announcement & Motto Bar */}
      <div className="bg-gradient-to-r from-amber-950/60 via-stone-900/90 to-amber-950/60 border-b border-amber-500/20 py-1.5 px-4 text-center">
        <div className="max-w-7xl mx-auto flex items-center justify-between text-xs sm:text-sm">
          <div className="flex items-center gap-2 text-amber-300 font-medium">
            <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
            <span className="hidden sm:inline">شعارنا الخالد:</span>
            <span className="font-bold tracking-wide text-amber-200">"{MOTTO}"</span>
          </div>

          <div className="flex items-center gap-4">
            {/* Quick Audio Indicator */}
            {isAudioPlaying && (
              <button
                id="header-audio-toggle"
                onClick={toggleAudio}
                className="flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-amber-500/20 border border-amber-500/40 text-amber-300 text-xs hover:bg-amber-500/30 transition-all"
                title="التحكم بالصوت المحيطي"
              >
                <span className="w-2 h-2 rounded-full bg-amber-400 animate-ping"></span>
                <Volume2 className="w-3 h-3 text-amber-400" />
                <span className="truncate max-w-[100px]">{activeAudioTrack || 'يعمل الآن'}</span>
              </button>
            )}

            {/* Streak & XP Badges */}
            <div className="flex items-center gap-2 text-xs">
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-orange-950/50 border border-orange-600/30 text-orange-300 font-semibold">
                <Flame className="w-3.5 h-3.5 text-orange-400 fill-orange-400" />
                <span>{progress.streak} يوم</span>
              </div>
              <div className="flex items-center gap-1 px-2 py-0.5 rounded-md bg-amber-950/50 border border-amber-500/30 text-amber-300 font-semibold">
                <Trophy className="w-3.5 h-3.5 text-amber-400" />
                <span>{progress.totalXp} XP</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Main Header Row */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3.5 flex flex-wrap items-center justify-between gap-4">
        {/* Brand Logo & Name */}
        <div className="flex items-center gap-3">
          <div className="relative">
            <div className="w-11 h-11 rounded-2xl bg-gradient-to-br from-amber-500 via-amber-600 to-amber-700 flex items-center justify-center shadow-lg shadow-amber-500/20 border border-amber-400/30">
              <Sparkles className="w-6 h-6 text-stone-950 fill-stone-950 stroke-[2.5]" />
            </div>
            <div className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-emerald-500 border-2 border-stone-950 flex items-center justify-center">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping"></span>
            </div>
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="text-xl font-extrabold tracking-tight text-stone-100 font-sans">
                حفزني <span className="text-transparent bg-clip-text bg-gradient-to-r from-amber-400 to-amber-200">اليوم</span>
              </h1>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-amber-500/10 border border-amber-500/20 text-amber-300 font-medium">
                {progress.levelTitle}
              </span>
            </div>
            <p className="text-xs text-stone-400">طاقة إيجابية، عزيمة لا تنكسر، وتطوير يومي مستمر</p>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav className="flex items-center gap-1.5 p-1 bg-stone-900/90 rounded-2xl border border-stone-800/80 overflow-x-auto max-w-full">
          {tabs.map((tab) => {
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                id={`nav-tab-${tab.id}`}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-1.5 px-3 py-2 rounded-xl text-xs sm:text-sm font-medium transition-all whitespace-nowrap ${
                  isActive
                    ? 'bg-gradient-to-r from-amber-500 to-amber-600 text-stone-950 font-bold shadow-md shadow-amber-500/20'
                    : 'text-stone-300 hover:text-white hover:bg-stone-800/70'
                }`}
              >
                <span>{tab.icon}</span>
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </div>
    </header>
  );
};
