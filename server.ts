import express from 'express';
import path from 'path';
import dotenv from 'dotenv';
import { GoogleGenAI } from '@google/genai';
import { createServer as createViteServer } from 'vite';

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json());

// Initialize Gemini SDK with User-Agent header
let aiClient: GoogleGenAI | null = null;
function getAIClient(): GoogleGenAI | null {
  if (!aiClient && process.env.GEMINI_API_KEY) {
    aiClient = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });
  }
  return aiClient;
}

// Health check endpoint
app.get('/api/health', (req, res) => {
  res.json({
    status: 'ok',
    hasGeminiKey: Boolean(process.env.GEMINI_API_KEY),
  });
});

// AI Motivation Generation Endpoint
app.post('/api/gemini/motivate', async (req, res) => {
  try {
    const { mood, goal, tone, userName, customDetails } = req.body;

    const ai = getAIClient();
    if (!ai) {
      // Fallback motivational response if API key is missing
      const fallbackSpeeches: Record<string, any> = {
        default: {
          title: "لحظة الانطلاق الحقيقي نحو القمة",
          speech: `أيها البطل ${userName ? userName : ''}، تذكر دائماً أن أعظم الإنجازات لم تبدأ بظروف مثالية، بل بإرادة فولاذية وقرار لا رجعة فيه! كل دقيقة تتردد فيها هي دقيقة يتقدم فيها غيرك. أنت تملك داخلك طاقة كامنة وقدرة على قهر الصعاب، وشعارنا الدائم: 'مع الفائز أنت فائز'! قف الآن، خذ نفساً عميقاً، وانطلق نحو هدفك بكل ما أوتيت من قوة.`,
          actionSteps: [
            "حدد أول 5 دقائق للبدء فوراً في أصعب مهمة دون تفكير.",
            "أبعد جميع المشتتات واغلق الإشعارات لمدة 25 دقيقة تركيز تام.",
            "تذكر أن الفوز ليس صدفة، بل هو مجموع خياراتك اليومية الصغيرة."
          ],
          quote: "الناجحون لا ينتظرون الفرص، بل يصنعونها كل صباح بإصرارهم.",
          affirmation: "أنا قادر، أنا مستعد، ولن أقبل بأقل من الفوز اليوم!"
        }
      };
      return res.json(fallbackSpeeches.default);
    }

    const systemPrompt = `أنت المدرب التحفيزي الأسطوري لمنصة "حفزني اليوم" وشعارك الرسمي "مع الفائز أنت فائز".
مهمتك هي كتابة رسالة تحفيزية خارقة باللغة العربية الفصحى البليغة والقوية، مخصصة تماماً للمستخدم.
يجب أن تشعل روح الحماس، وتكسر التردد والتسويف، وتمنح خطة عمل سريعة وعملية ترفع المعنويات فوراً.

يجب أن تكون الاستجابة بصيغة JSON حصراً بالشكل التالي:
{
  "title": "عنوان جذاب وحماسي للرسالة",
  "speech": "نص الخطاب التحفيزي المؤثر والموجه للمستخدم مباشرة (حوالي 100-150 كلمة مليئة بالطاقة والإيجابية)",
  "actionSteps": ["خطوة عملية أولى فورية (خلال 5 دقائق)", "خطوة عملية ثانية للتركيز", "خطوة عملية ثالثة لضمان الاستمرارية"],
  "quote": "حكمة ذهبية ملهمة تتناسب مع حالته",
  "affirmation": "توكيد إيجابي قوي يردده المستخدم الآن"
}`;

    const userPrompt = `بيانات المستخدم الحالية:
- الاسم: ${userName || 'البطل'}
- الحالة النفسية/الشعور الحالي: ${mood || 'أشعر ببعض الكسل والتسويف'}
- الهدف الذي يريد تحقيقه: ${goal || 'إنجاز المهام والتفوق'}
- النبرة التحفيزية المفضلة: ${tone || 'حماسي ناري ومباشر'}
- تفاصيل إضافية: ${customDetails || 'أريد دفعة طاقة فورية للتركيز والعمل'}

اكتب له جرعة التحفيز المخصصة الآن باللغة العربية بصيغة JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: userPrompt,
      config: {
        systemInstruction: systemPrompt,
        responseMimeType: 'application/json',
        temperature: 0.8,
      },
    });

    const text = response.text || '{}';
    const parsed = JSON.parse(text);
    return res.json(parsed);
  } catch (error: any) {
    console.error('Error generating motivation:', error);
    return res.status(500).json({
      error: 'فشل توليد التحفيز، يرجى المحاولة مرة أخرى',
      details: error?.message || 'خطأ غير معروف',
    });
  }
});

// AI Coach Chat Endpoint
app.post('/api/gemini/coach', async (req, res) => {
  try {
    const { messages, userContext } = req.body;

    const ai = getAIClient();
    if (!ai) {
      return res.json({
        reply: `أهلاً بك يا بطل! أنا مدربك التحفيزي من منصة 'حفزني اليوم'. تذكر قاعدتنا الذهبية: 'مع الفائز أنت فائز'! ما هو العائق الذي يقف أمامك اليوم؟ دعنا نحطمه معاً خطوة بخطوة.`,
      });
    }

    const systemInstruction = `أنت 'الفائز' - الكوتش والمدرب التحفيزي الذكي لمنصة 'حفزني اليوم'.
شعارك الدائم: 'مع الفائز أنت فائز'.
أسلوبك:
1. إيجابي جداً، واقعي، مشجع، ذو ذكاء عاطفي عالي وعقلية نمو (Growth Mindset).
2. تقدم حلولاً نفسية وسلوكية فورية للتغلب على (التسويف، الإحباط، الخوف من الفشل، التشتت، التعب الذهني).
3. تستخدم أساليب إنتاجية مثبتة مثل: قاعدة الـ 5 ثواني، تقنية البومودورو، تقسيم الأهداف الكبيرة إلى خطوات مجهرية.
4. تحافظ دائماً على لغة عربية فصحى راقية وممتعة، مع لمسات تشجيعية دافئة وعبارات قوية.
5. اجعل إجاباتك موجزة ومركزة (2-4 فقرات قصيرة مع نقاط عمل واضحة).`;

    // Convert messages to history format
    const formattedContents = (messages || []).map((m: { role: string; content: string }) => ({
      role: m.role === 'user' ? 'user' : 'model',
      parts: [{ text: m.content }],
    }));

    // If empty history, add initial query
    const contents = formattedContents.length > 0
      ? formattedContents
      : [{ role: 'user', parts: [{ text: 'أريد نصيحة للبدء اليوم بقوة وحماس' }] }];

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: contents,
      config: {
        systemInstruction,
        temperature: 0.7,
      },
    });

    const reply = response.text || 'مع الفائز أنت فائز دائماً! واصل المسير ولا تستسلم.';
    return res.json({ reply });
  } catch (error: any) {
    console.error('Error in coach chat:', error);
    return res.status(500).json({
      error: 'عذراً، حدث خطأ في التواصل مع المدرب التحفيزي.',
      details: error?.message,
    });
  }
});

// Dynamic Daily Challenge Generator
app.post('/api/gemini/custom-challenge', async (req, res) => {
  try {
    const { category, difficulty, userGoal } = req.body;
    const ai = getAIClient();

    if (!ai) {
      return res.json({
        title: "تحدي الـ 20 دقيقة الذهبية",
        description: "اختر أهم مهمة أجلتها اليوم وركز عليها لمدة 20 دقيقة كاملة دون لمس الهاتف أو أي مشتت.",
        category: category || "إنتاجية",
        xp: 50,
        tips: "ابدأ بالعد التنازلي: 5، 4، 3، 2، 1 ثم افتح العمل مباشرة."
      });
    }

    const prompt = `اصنع تحدياً تحفيزياً يومياً صغيراً وممتعاً لشخص يريد تطوير نفسه.
المجال: ${category || 'الإنتاجية وتطوير الذات'}
المستوى: ${difficulty || 'متوسط'}
الهدف الشخصي: ${userGoal || 'التغلب على الكسل وإنجاز المهام'}

يجب أن يكون الناتج بتنسيق JSON حصراً:
{
  "title": "عنوان مشوق للتحدي",
  "description": "شرح التحدي بالتفصيل وما المطلوب بالضبط (بسيط وواضح)",
  "category": "${category || 'إنتاجية'}",
  "xp": 50,
  "tips": "نصيحة ذهبية تضمن إتمام التحدي بنجاح"
}`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
      config: {
        responseMimeType: 'application/json',
        temperature: 0.7,
      },
    });

    const parsed = JSON.parse(response.text || '{}');
    return res.json(parsed);
  } catch (err: any) {
    return res.json({
      title: "تحدي التركيز الخارق",
      description: "قم بأداء مهمة أساسية لمدة 15 دقيقة بتركيز تام.",
      category: "إنتاجية",
      xp: 40,
      tips: "استعن بضبط مؤقت واعتزل كل المشتتات."
    });
  }
});

async function startServer() {
  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`🚀 Motivation App Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
