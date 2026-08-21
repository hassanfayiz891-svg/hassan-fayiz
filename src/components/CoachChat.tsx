import React, { useState, useRef, useEffect } from 'react';
import { Send, Sparkles, Volume2, VolumeX, RefreshCw, Trash2, Bot, User, Flame, ArrowRight, ShieldCheck, HeartHandshake } from 'lucide-react';
import { ChatMessage } from '../types';
import { speakArabicText, stopSpeaking } from '../utils/audioSynth';
import { MOTTO } from '../data/motivationalData';

interface CoachChatProps {
  onAddXp: (amount: number) => void;
}

export const CoachChat: React.FC<CoachChatProps> = ({ onAddXp }) => {
  const [messages, setMessages] = useState<ChatMessage[]>(() => {
    try {
      const stored = localStorage.getItem('haffezni_coach_chat');
      if (stored) return JSON.parse(stored);
    } catch {}
    return [
      {
        id: 'msg_welcome',
        role: 'assistant',
        content: `أهلاً بك يا بطل! أنا مدربك التحفيزي "الفائز".\nقاعدتنا الذهبية التي لا تتغير أبداً هي: "${MOTTO}".\n\nمهما كان الشعور الذي يثقل كاهلك اليوم—سواء تسويف، تردد، قلق من اختبار، أو رغبة في تحقيق قفزة كبرى—أنا هنا لأرشدك خطوة بخطوة. ما الذي يقف في طريقك الآن؟`,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
      }
    ];
  });

  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const [speakingId, setSpeakingId] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      localStorage.setItem('haffezni_coach_chat', JSON.stringify(messages));
    } catch {}
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const quickChips = [
    "أشعر بالرغبة في التسويف والتأجيل ⏳",
    "خائف من الفشل والبدء في مشروعي 🎯",
    "أشعر بضغط الاختبارات وتشتت الذهن 📚",
    "أريد عادة صباحية لشحن طاقتي فوراً ⚡",
    "كيف أستعيد انضباطي بعد انقطاع؟ 🔄",
  ];

  const handleSendMessage = async (textToSend?: string) => {
    const text = (textToSend || input).trim();
    if (!text || loading) return;

    const userMsg: ChatMessage = {
      id: `user_${Date.now()}`,
      role: 'user',
      content: text,
      timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
    };

    const newHistory = [...messages, userMsg];
    setMessages(newHistory);
    setInput('');
    setLoading(true);

    try {
      const res = await fetch('/api/gemini/coach', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: newHistory.map(m => ({ role: m.role, content: m.content })),
        }),
      });

      const data = await res.json();
      const assistantMsg: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        content: data.reply || `مع الفائز أنت فائز دائماً! واصل المسير.`,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      };

      setMessages([...newHistory, assistantMsg]);
      onAddXp(20); // Award XP
    } catch (e) {
      console.error(e);
      const fallbackMsg: ChatMessage = {
        id: `ast_${Date.now()}`,
        role: 'assistant',
        content: `أيها البطل، تذكر أن أعظم النجاحات تبدأ بقرار شجاع الآن. خذ نفساً عميقاً وابدأ بأبسط خطوة متاحة!`,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' }),
      };
      setMessages([...newHistory, fallbackMsg]);
    } finally {
      setLoading(false);
    }
  };

  const handleSpeak = (msgId: string, text: string) => {
    if (speakingId === msgId) {
      stopSpeaking();
      setSpeakingId(null);
    } else {
      setSpeakingId(msgId);
      speakArabicText(text, () => setSpeakingId(null));
    }
  };

  const handleClearChat = () => {
    stopSpeaking();
    setSpeakingId(null);
    setMessages([
      {
        id: 'msg_welcome',
        role: 'assistant',
        content: `جلسة جديدة بروح متجددة! ما هو الهدف الذي سنحققه معاً الآن؟`,
        timestamp: new Date().toLocaleTimeString('ar-SA', { hour: '2-digit', minute: '2-digit' })
      }
    ]);
  };

  return (
    <div className="space-y-6">
      {/* Coach Header */}
      <div className="rounded-3xl bg-gradient-to-r from-stone-900 via-amber-950/40 to-stone-900 border border-amber-500/30 p-6 flex items-center justify-between gap-4">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-stone-950 shadow-lg shadow-amber-500/20 shrink-0">
            <Bot className="w-6 h-6 stroke-[2.5]" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h2 className="text-lg sm:text-xl font-black text-stone-100">
                المستشار التحفيزي "الفائز"
              </h2>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-semibold border border-emerald-500/30">
                متصل وجاهز
              </span>
            </div>
            <p className="text-xs text-stone-400">
              دعم نفسي وسلوكي فوري لإعادة شحن العزيمة وكسر حواجز التردد
            </p>
          </div>
        </div>

        <button
          onClick={handleClearChat}
          className="p-2.5 rounded-xl bg-stone-900 border border-stone-800 text-stone-400 hover:text-rose-400 hover:bg-stone-800 transition-all text-xs flex items-center gap-1.5"
          title="بدء محادثة جديدة"
        >
          <Trash2 className="w-4 h-4" />
          <span className="hidden sm:inline">جلسة جديدة</span>
        </button>
      </div>

      {/* Chat Messages Window */}
      <div className="rounded-3xl bg-stone-900/80 border border-stone-800 overflow-hidden flex flex-col h-[550px] shadow-xl">
        {/* Messages List */}
        <div className="flex-1 p-5 sm:p-6 overflow-y-auto space-y-4">
          {messages.map((msg) => {
            const isUser = msg.role === 'user';
            const isPlaying = speakingId === msg.id;

            return (
              <div
                key={msg.id}
                className={`flex items-start gap-3 ${isUser ? 'flex-row-reverse' : 'flex-row'}`}
              >
                {/* Avatar */}
                <div
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 text-xs ${
                    isUser
                      ? 'bg-amber-500 text-stone-950 font-bold'
                      : 'bg-stone-800 text-amber-400 border border-amber-500/30'
                  }`}
                >
                  {isUser ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                </div>

                {/* Message Bubble */}
                <div
                  className={`max-w-[85%] sm:max-w-[75%] rounded-2xl p-4 text-xs sm:text-sm leading-relaxed space-y-2 ${
                    isUser
                      ? 'bg-amber-500 text-stone-950 font-semibold rounded-tl-sm shadow-md'
                      : 'bg-stone-950/90 border border-stone-800 text-stone-100 rounded-tr-sm'
                  }`}
                >
                  <p className="whitespace-pre-line">{msg.content}</p>

                  <div
                    className={`flex items-center justify-between gap-3 text-[10px] pt-1 border-t ${
                      isUser ? 'border-amber-600/40 text-stone-900' : 'border-stone-800 text-stone-500'
                    }`}
                  >
                    <span>{msg.timestamp}</span>

                    {!isUser && (
                      <button
                        onClick={() => handleSpeak(msg.id, msg.content)}
                        className={`p-1 rounded-md transition-all flex items-center gap-1 ${
                          isPlaying
                            ? 'bg-amber-500 text-stone-950 font-bold animate-pulse'
                            : 'hover:text-amber-400 text-stone-400'
                        }`}
                        title={isPlaying ? 'إيقاف الصوت' : 'استمع للإجابة بالصوت'}
                      >
                        {isPlaying ? <VolumeX className="w-3.5 h-3.5" /> : <Volume2 className="w-3.5 h-3.5" />}
                        <span>{isPlaying ? 'استماع...' : 'استمع'}</span>
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}

          {loading && (
            <div className="flex items-start gap-3">
              <div className="w-8 h-8 rounded-xl bg-stone-800 text-amber-400 border border-amber-500/30 flex items-center justify-center shrink-0">
                <Bot className="w-4 h-4 animate-spin" />
              </div>
              <div className="p-4 rounded-2xl bg-stone-950 border border-stone-800 text-stone-400 text-xs flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-amber-400 animate-pulse" />
                <span>الكوتش يكتب لك نصيحة الفوز الآن...</span>
              </div>
            </div>
          )}

          <div ref={messagesEndRef} />
        </div>

        {/* Quick Chips */}
        <div className="px-4 py-2 bg-stone-950/60 border-t border-stone-800/80 overflow-x-auto flex items-center gap-2">
          <span className="text-[10px] font-bold text-stone-400 whitespace-nowrap">اقتراحات سريعة:</span>
          {quickChips.map((chip, idx) => (
            <button
              key={idx}
              onClick={() => handleSendMessage(chip)}
              className="px-2.5 py-1 rounded-lg bg-stone-900 border border-stone-800 hover:border-amber-500/40 text-[11px] text-stone-300 hover:text-amber-300 whitespace-nowrap transition-all"
            >
              {chip}
            </button>
          ))}
        </div>

        {/* Chat Input Bar */}
        <form
          onSubmit={(e) => {
            e.preventDefault();
            handleSendMessage();
          }}
          className="p-3 sm:p-4 bg-stone-950 border-t border-stone-800 flex items-center gap-2"
        >
          <input
            type="text"
            placeholder="تحدث مع الكوتش الفائز... (مثال: أشعر بالإحباط كيف أعود بقوة؟)"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            disabled={loading}
            className="flex-1 px-4 py-2.5 rounded-xl bg-stone-900 border border-stone-700 text-stone-100 text-xs sm:text-sm focus:outline-none focus:border-amber-500 placeholder:text-stone-500"
          />
          <button
            type="submit"
            disabled={!input.trim() || loading}
            className="p-2.5 sm:px-5 rounded-xl bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold text-xs flex items-center gap-1.5 transition-all shadow-md shadow-amber-500/20 disabled:opacity-40 cursor-pointer"
          >
            <Send className="w-4 h-4 -rotate-90" />
            <span className="hidden sm:inline">إرسال</span>
          </button>
        </form>
      </div>
    </div>
  );
};
