export interface DailyQuote {
  id: string;
  text: string;
  author: string;
  category: 'نجاح' | 'إصرار' | 'انضباط' | 'تفاؤل' | 'حكمة' | 'شجاعة';
  context?: string;
  favorite?: boolean;
}

export interface MotivationalVideo {
  id: string;
  title: string;
  speaker: string;
  youtubeId: string;
  duration: string;
  category: 'إصرار وتحدي الصعاب' | 'قصص نجاح ملهمة' | 'الانضباط الذاتي' | 'عقلية الفائز';
  description: string;
  takeaways: string[];
  reflectionQuestion: string;
  thumbnailUrl?: string;
}

export interface DailyChallenge {
  id: string;
  title: string;
  description: string;
  category: 'إنتاجية' | 'صحة وعافية' | 'تطوير ذاتي' | 'ذهنية الفوز' | 'علاقات وامتنان';
  xp: number;
  completed: boolean;
  tips?: string;
  custom?: boolean;
}

export interface MotivationGenerationParams {
  userName?: string;
  mood: string;
  goal: string;
  tone: string;
  customDetails?: string;
}

export interface MotivationResult {
  title: string;
  speech: string;
  actionSteps: string[];
  quote: string;
  affirmation: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  content: string;
  timestamp: string;
}

export interface UserProgress {
  streak: number;
  totalXp: number;
  completedChallengesCount: number;
  favoriteQuotesCount: number;
  lastActiveDate: string;
  levelTitle: string;
}

export interface SoundscapeTrack {
  id: string;
  name: string;
  icon: string;
  type: 'rain' | 'waves' | 'fire' | 'alpha' | 'zen' | 'forest';
  description: string;
}

export interface PosterTheme {
  id: string;
  name: string;
  bgGradient: string;
  textColor: string;
  accentColor: string;
  borderStyle: string;
}
