import React, { useState } from 'react';
import { Play, Sparkles, Filter, Search, CheckCircle2, Award, Clock, User, MessageSquare, BookOpen, X, ChevronRight, Share2 } from 'lucide-react';
import { MotivationalVideo } from '../types';
import { INITIAL_VIDEOS } from '../data/motivationalData';

interface VideoHubProps {
  onAddXp: (amount: number) => void;
}

export const VideoHub: React.FC<VideoHubProps> = ({ onAddXp }) => {
  const [videos] = useState<MotivationalVideo[]>(INITIAL_VIDEOS);
  const [selectedCategory, setSelectedCategory] = useState<string>('الكل');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [activeVideo, setActiveVideo] = useState<MotivationalVideo | null>(null);
  const [reflectionAnswer, setReflectionAnswer] = useState<string>('');
  const [savedReflections, setSavedReflections] = useState<Record<string, string>>(() => {
    try {
      const stored = localStorage.getItem('haffezni_reflections');
      return stored ? JSON.parse(stored) : {};
    } catch {
      return {};
    }
  });
  const [completedVideos, setCompletedVideos] = useState<string[]>(() => {
    try {
      const stored = localStorage.getItem('haffezni_completed_videos');
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const categories = ['الكل', 'عقلية الفائز', 'الانضباط الذاتي', 'إصرار وتحدي الصعاب', 'قصص نجاح ملهمة'];

  const filteredVideos = videos.filter((video) => {
    const matchesCategory = selectedCategory === 'الكل' || video.category === selectedCategory;
    const matchesSearch =
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
      video.speaker.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleOpenVideo = (video: MotivationalVideo) => {
    setActiveVideo(video);
    setReflectionAnswer(savedReflections[video.id] || '');
  };

  const handleSaveReflection = () => {
    if (!activeVideo || !reflectionAnswer.trim()) return;
    const updated = { ...savedReflections, [activeVideo.id]: reflectionAnswer.trim() };
    setSavedReflections(updated);
    try {
      localStorage.setItem('haffezni_reflections', JSON.stringify(updated));
    } catch (e) {}

    if (!completedVideos.includes(activeVideo.id)) {
      const newCompleted = [...completedVideos, activeVideo.id];
      setCompletedVideos(newCompleted);
      try {
        localStorage.setItem('haffezni_completed_videos', JSON.stringify(newCompleted));
      } catch (e) {}
      onAddXp(30); // Award XP
    }
  };

  return (
    <div className="space-y-6">
      {/* Hub Hero Banner */}
      <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-500/20 p-6 sm:p-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-500/20 border border-amber-500/30 text-amber-300 flex items-center gap-1.5">
              <Play className="w-3.5 h-3.5 fill-amber-400 text-amber-400" />
              سينما الإلهام والتحدي
            </span>
            <span className="text-xs text-stone-400">مقاطع مختارة بعناية لبناء عقلية الأبطال</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-stone-100">
            فيديوهات وقصص تشعل طاقتك
          </h2>
          <p className="text-xs sm:text-sm text-stone-400 mt-1 max-w-2xl">
            شاهد مقاطع قصيرة مركزة، استخلص أهم الدروس الحياتية، وأجب عن أسئلة التأمل الذاتي لحصد نقاط الـ XP.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="text-center px-4 py-2 rounded-2xl bg-stone-950/70 border border-stone-800">
            <div className="text-xs text-stone-400">أنجزت</div>
            <div className="text-sm font-black text-amber-400">{completedVideos.length} / {videos.length}</div>
          </div>
        </div>
      </div>

      {/* Filter & Search Bar */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        {/* Category pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 max-w-full">
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3.5 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition-all ${
                selectedCategory === cat
                  ? 'bg-amber-500 text-stone-950 font-bold shadow-md shadow-amber-500/20'
                  : 'bg-stone-900/80 border border-stone-800 text-stone-400 hover:text-stone-200 hover:bg-stone-800'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Search input */}
        <div className="relative min-w-[240px]">
          <Search className="w-4 h-4 text-stone-500 absolute right-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            placeholder="ابحث عن موضوع، متحدث، أو قصة..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-4 pr-10 py-2 rounded-xl bg-stone-900/80 border border-stone-800 text-stone-200 text-xs focus:outline-none focus:border-amber-500 transition-all placeholder:text-stone-500"
          />
        </div>
      </div>

      {/* Video Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {filteredVideos.map((video) => {
          const isDone = completedVideos.includes(video.id);
          return (
            <div
              key={video.id}
              className="rounded-3xl bg-stone-900/80 border border-stone-800 hover:border-amber-500/40 transition-all overflow-hidden flex flex-col justify-between group shadow-lg shadow-stone-950/40"
            >
              <div>
                {/* Thumbnail / Video Preview Area */}
                <div className="relative aspect-video bg-stone-950 overflow-hidden cursor-pointer" onClick={() => handleOpenVideo(video)}>
                  <img
                    src={`https://img.youtube.com/vi/${video.youtubeId}/hqdefault.jpg`}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500 opacity-85 group-hover:opacity-100"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-stone-950 via-stone-950/30 to-transparent"></div>

                  {/* Play button overlay */}
                  <div className="absolute inset-0 flex items-center justify-center">
                    <div className="w-12 h-12 rounded-2xl bg-amber-500/90 text-stone-950 flex items-center justify-center shadow-xl shadow-amber-500/30 group-hover:scale-110 transition-transform">
                      <Play className="w-5 h-5 fill-stone-950 ml-0.5" />
                    </div>
                  </div>

                  {/* Badges */}
                  <div className="absolute top-3 right-3 flex items-center gap-1.5">
                    <span className="px-2 py-0.5 rounded-md bg-stone-950/80 backdrop-blur-md text-[10px] font-bold text-amber-300 border border-amber-500/30">
                      {video.category}
                    </span>
                  </div>

                  <div className="absolute bottom-3 left-3 flex items-center gap-1 text-[11px] px-2 py-0.5 rounded bg-stone-950/80 text-stone-300 font-medium">
                    <Clock className="w-3 h-3 text-amber-400" />
                    <span>{video.duration}</span>
                  </div>

                  {isDone && (
                    <div className="absolute top-3 left-3 flex items-center gap-1 text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/90 text-stone-950 font-black">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>تم الإنجاز</span>
                    </div>
                  )}
                </div>

                {/* Content */}
                <div className="p-5 space-y-3">
                  <div className="flex items-center gap-1.5 text-xs text-stone-400">
                    <User className="w-3.5 h-3.5 text-amber-400" />
                    <span>{video.speaker}</span>
                  </div>

                  <h3 className="text-base font-bold text-stone-100 line-clamp-2 group-hover:text-amber-300 transition-colors leading-snug">
                    {video.title}
                  </h3>

                  <p className="text-xs text-stone-400 line-clamp-2 leading-relaxed">
                    {video.description}
                  </p>
                </div>
              </div>

              {/* Bottom Action */}
              <div className="p-5 pt-0">
                <button
                  onClick={() => handleOpenVideo(video)}
                  className="w-full py-2.5 rounded-xl bg-stone-950 border border-stone-700 hover:border-amber-500/50 hover:bg-stone-800 text-xs font-bold text-amber-300 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Play className="w-3.5 h-3.5 fill-amber-400" />
                  <span>مشاهدة وتدوين الفوائد (+30 XP)</span>
                </button>
              </div>
            </div>
          );
        })}
      </div>

      {/* Video Modal & Reflection Drawer */}
      {activeVideo && (
        <div className="fixed inset-0 z-50 bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
          <div className="relative w-full max-w-4xl rounded-3xl bg-stone-900 border border-amber-500/30 overflow-hidden shadow-2xl my-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between p-4 sm:p-5 border-b border-stone-800 bg-stone-950/80">
              <div className="flex items-center gap-2">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-500/20 text-amber-300 border border-amber-500/30">
                  {activeVideo.category}
                </span>
                <h3 className="text-sm sm:text-base font-bold text-stone-100 truncate max-w-md">
                  {activeVideo.title}
                </h3>
              </div>
              <button
                onClick={() => setActiveVideo(null)}
                className="p-1.5 rounded-lg bg-stone-800 hover:bg-stone-700 text-stone-400 hover:text-white transition-all"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Video Player */}
            <div className="relative aspect-video w-full bg-black">
              <iframe
                src={`https://www.youtube-nocookie.com/embed/${activeVideo.youtubeId}?autoplay=1&rel=0`}
                title={activeVideo.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              ></iframe>
            </div>

            {/* Takeaways & Reflection Form */}
            <div className="p-5 sm:p-6 space-y-5 max-h-[40vh] overflow-y-auto">
              {/* Key takeaways */}
              <div>
                <h4 className="text-xs font-bold text-amber-400 flex items-center gap-1.5 mb-2">
                  <BookOpen className="w-4 h-4" />
                  أهم الدروس المستفادة من هذا المقطع:
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                  {activeVideo.takeaways.map((takeaway, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-xl bg-stone-950/60 border border-stone-800 text-xs text-stone-300 leading-relaxed flex items-start gap-2"
                    >
                      <span className="w-4 h-4 rounded-full bg-amber-500/20 text-amber-300 flex items-center justify-center font-bold text-[9px] shrink-0 mt-0.5">
                        {idx + 1}
                      </span>
                      <span>{takeaway}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reflection Question */}
              <div className="rounded-2xl bg-amber-950/20 border border-amber-500/30 p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
                    <MessageSquare className="w-4 h-4 text-amber-400" />
                    سؤال التأمل الذاتي:
                  </span>
                  <span className="text-[10px] text-amber-400/80 font-semibold">+30 XP عند الحفظ</span>
                </div>

                <p className="text-xs sm:text-sm font-semibold text-stone-200">
                  {activeVideo.reflectionQuestion}
                </p>

                <textarea
                  rows={2}
                  value={reflectionAnswer}
                  onChange={(e) => setReflectionAnswer(e.target.value)}
                  placeholder="اكتب قرارك أو إجابتك الصادقة هنا..."
                  className="w-full p-3 rounded-xl bg-stone-950 border border-stone-700 text-stone-100 text-xs focus:outline-none focus:border-amber-500 resize-none placeholder:text-stone-600"
                />

                <div className="flex items-center justify-end gap-2">
                  <button
                    onClick={handleSaveReflection}
                    className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>حفظ الإجابة وحصد النقاط ⚡</span>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
