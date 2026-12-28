import express from 'express';
import http from 'http';
import path from 'path';
import { WebSocketServer, WebSocket } from 'ws';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

// Resilient Gemini Invoker with automatic fallback on temporary 503 high-demand spikes
async function callGeminiWithFallback(
  ai: GoogleGenAI,
  params: {
    contents: any;
    config?: any;
    primaryModel?: string;
  }
) {
  const primaryModel = params.primaryModel || 'gemini-3.7-flash';
  const fallbackModel = 'gemini-3.1-flash-lite';

  try {
    const response = await ai.models.generateContent({
      model: primaryModel,
      contents: params.contents,
      config: params.config
    });
    return { response, model: primaryModel };
  } catch (primaryError: any) {
    const status = primaryError?.status || primaryError?.code;
    const msg = String(primaryError?.message || '');
    const isHighDemandOrUnavailable = 
      status === 503 ||
      status === 429 ||
      msg.includes('503') ||
      msg.includes('high demand') ||
      msg.includes('UNAVAILABLE') ||
      msg.includes('RESOURCE_EXHAUSTED');

    if (isHighDemandOrUnavailable) {
      console.warn(`[Gemini API] Primary model ${primaryModel} busy/unavailable (503/429), failing over to ${fallbackModel}...`);
      try {
        const response = await ai.models.generateContent({
          model: fallbackModel,
          contents: params.contents,
          config: params.config
        });
        return { response, model: fallbackModel };
      } catch (fallbackError: any) {
        console.warn(`[Gemini API] Fallback model ${fallbackModel} error:`, fallbackError?.message || fallbackError);
        throw fallbackError;
      }
    }

    throw primaryError;
  }
}

function generateFallbackInterpretation(card: any, userQuery?: string, spreadPosition?: string, focusArea?: string): string {
  const q = userQuery?.trim() ? `«${userQuery.trim()}»` : 'исследование вашего текущего жизненного этапа';
  const pos = spreadPosition ? `В контексте позиции: "${spreadPosition}".` : '';
  const focus = focusArea || 'гармонизация и квантовый прорыв';

  return `🌌 **Срез Квантового Поля**
Карта **${card?.name || 'Ведический Архетип'}** (${card?.sanskritName || ''}) проявилась в ответ на ваш запрос: ${q}. ${pos}
Поле отражает, что сейчас вы находитесь в фазе кристаллизации важного урока. Метафора карты напоминает: *«${card?.metaphor || ''}»*. Направляя внимание на сферу *${focus}*, вы активируете скрытые ресурсы своего сознания.

🪞 **Зеркало Подсознания & Коан**
Вопрос к глубинной мудрости: **${card?.subconsciousPrompt || ''}**
Ваше подсознание подсказывает, что внешние препятствия являются лишь проекцией невыраженного потенциала. Архетип призывает довериться естественному течению жизни и не цепляться за устаревшие ожидания.

⚡ **Трансформация Тени в Ресурс**
- **Теневая ловушка:** ${card?.shadowAspect || 'Иллюзия разделенности и сомнения'}.
- **Ресурсный квантовый дар:** ${card?.resourceGift || 'Внутренняя ясность и нерушимый покой'}.
Осознайте тень без осуждения — в момент признания она мгновенно трансформируется в чистое топливо для вашего духовного и материального роста.

🗝️ **Практический Квантовый Шаг (следующие 24 часа)**
${card?.actionGuidance || 'Сделайте паузу, соединитесь с дыханием и совершите одно искреннее действие из состояния изобилия.'}

✨ **Медитативная Настройка & Мантра**
Звуковая активация: **${card?.bijaMantra || 'ОМ'}** (резонанс на частоте ${card?.frequencyHz || 528} Гц).
Аффирмация дня: *«${card?.affirmation || 'Я нахожусь в гармонии с Высшим Замыслом'}»*.`;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // API Health Check
  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', time: new Date().toISOString() });
  });

  // AI Interpretation for Vedic MAC Cards
  app.post('/api/mac/interpret', async (req, res) => {
    try {
      const { card, userQuery, spreadPosition, focusArea } = req.body;
      if (!card) {
        return res.status(400).json({ error: 'Card payload is required' });
      }

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        const fallback = generateFallbackInterpretation(card, userQuery, spreadPosition, focusArea);
        return res.json({ interpretation: fallback, isAiGenerated: false, model: 'quantum-offline-engine' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build'
          }
        }
      });

      const prompt = `Ты — мудрый ведический психотерапевт, мастер метафорических ассоциативных карт (МАК) и проводник по квантовым состояниям сознания.
Создай глубокую, эмпатичную, метафорическую и практически применимую интерпретацию выпавшей карты для вопрошающего.

ДАННЫЕ КАРТЫ:
- Имя: ${card.name} (${card.sanskritName || ''})
- Колода: ${card.deckTitle || card.deck}
- Символ: ${card.symbol}
- Метафора/Суть: ${card.metaphor}
- Вопрос к подсознанию (Коан): ${card.subconsciousPrompt}
- Ресурсный дар: ${card.resourceGift}
- Теневой аспект: ${card.shadowAspect}
- Квантовое действие: ${card.actionGuidance}
- Биджа-мантра и частота: ${card.bijaMantra || ''} (${card.frequencyHz || 528} Гц)
- Аффирмация: ${card.affirmation}

КОНТЕКСТ ЗАПРОСА ЧЕЛОВЕКА:
- Вопрос/Запрос: ${userQuery && userQuery.trim() ? `"${userQuery.trim()}"` : 'Общий запрос на раскрытие потенциала, ясность и внутренний баланс'}
- Позиция карты (если в раскладе): ${spreadPosition || 'Глубинный фокус'}
- Сфера жизни: ${focusArea || 'Эволюция сознания и реализация намерений'}

СТРУКТУРА ОТВЕТА (используй красивое форматирование Markdown, эмодзи, выделяй ключевые мысли жирным шрифтом):
1. 🌌 **Срез Квантового Поля**: в чем ключевой смысл этой карты конкретно для запроса человека прямо сейчас.
2. 🪞 **Зеркало Подсознания & Коан**: какую скрытую истину или неосознаваемый мотив отражает этот ведический архетип.
3. ⚡ **Трансформация Тени в Ресурс**: как распознать тень (${card.shadowAspect}) и перевести ее в ресурсный дар (${card.resourceGift}).
4. 🗝️ **Практический Квантовый Шаг**: простое, но точечное действие или практика на ближайшие 24 часа.
5. ✨ **Медитативная Настройка & Мантра**: благословение и сонастройка с частотой ${card.frequencyHz || 528} Гц.`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты — эмпатичный, глубокий наставник по ведической психологии и метафорическим ассоциативным картам. Ответ должен быть на русском языке, вдохновляющим, психологически точным, без пустых клише.'
        }
      });

      const interpretation = response.text || generateFallbackInterpretation(card, userQuery, spreadPosition, focusArea);
      return res.json({
        interpretation,
        isAiGenerated: true,
        model
      });
    } catch (error: any) {
      console.warn('Recovered with graceful fallback for card interpretation:', error?.message || error);
      const fallback = generateFallbackInterpretation(req.body?.card, req.body?.userQuery, req.body?.spreadPosition, req.body?.focusArea);
      return res.json({
        interpretation: fallback,
        isAiGenerated: false,
        model: 'quantum-offline-fallback'
      });
    }
  });

  // AI-driven Sentiment Analysis for Quantum Journal Reflections
  app.post('/api/journal/analyze-sentiment', async (req, res) => {
    try {
      const { text, title, coreRealization, actionStep } = req.body;
      const combinedText = [title, text, coreRealization, actionStep].filter(Boolean).join('\n');

      if (!combinedText.trim()) {
        return res.json({
          sentiment: 'Reflective',
          sentimentRu: 'Осмысляющий (Reflective)',
          confidence: 0.8,
          rationale: 'Текст нейтрален или находится в процессе формулирования.',
          subEmotions: ['Присутствие', 'Тишина'],
          energyVector: { reflective: 70, gratitude: 15, growth: 15 },
          isAiGenerated: false
        });
      }

      const apiKey = process.env.GEMINI_API_KEY;

      // Smart rule-based heuristic for fallback
      const analyzeRuleBased = (str: string) => {
        const lower = str.toLowerCase();
        let gratScore = 0;
        let growthScore = 0;
        let reflectScore = 0;

        const gratWords = ['благодар', 'спасибо', 'радост', 'дар', 'изобили', 'любов', 'благослов', 'щедрост', 'принят', 'подарок', 'счасть', 'ананда', 'гармони'];
        const growthWords = ['цель', 'шаг', 'действие', 'прорыв', 'рост', 'план', 'трансформ', 'достич', 'реализ', 'будущ', 'результат', 'развити', 'намерени', 'сдвиг', 'победа', 'урок', 'вектор'];
        const reflectWords = ['осознал', 'понял', 'чувств', 'мысл', 'глубин', 'тишин', 'медитац', 'почему', 'суть', 'зеркало', 'созерца', 'тень', 'внутренн', 'источник', 'сознани', 'смысл'];

        gratWords.forEach(w => { if (lower.includes(w)) gratScore += 2; });
        growthWords.forEach(w => { if (lower.includes(w)) growthScore += 2; });
        reflectWords.forEach(w => { if (lower.includes(w)) reflectScore += 2; });

        // Normalize
        const total = Math.max(1, gratScore + growthScore + reflectScore);
        const gPct = Math.round((gratScore / total) * 100);
        const grPct = Math.round((growthScore / total) * 100);
        const rPct = Math.max(0, 100 - gPct - grPct);

        let sentiment: 'Reflective' | 'Gratitude-Focused' | 'Growth-Oriented' = 'Reflective';
        let sentimentRu = 'Осмысляющий (Reflective)';
        let rationale = 'Глубокий анализ внутреннего состояния, наблюдение за мыслями и постижение сути.';
        let subEmotions = ['Интроспекция', 'Ясность', 'Осознанность'];

        if (gratScore > growthScore && gratScore >= reflectScore) {
          sentiment = 'Gratitude-Focused';
          sentimentRu = 'Благодарный (Gratitude-Focused)';
          rationale = 'Фокус на признательности, сердечной теплоте, радости бытия и принятии даров поля.';
          subEmotions = ['Благодарность', 'Сердечность', 'Умиротворение'];
        } else if (growthScore > gratScore && growthScore >= reflectScore) {
          sentiment = 'Growth-Oriented';
          sentimentRu = 'Ростовой (Growth-Oriented)';
          rationale = 'Ориентация на действие, раскрытие потенциала, эволюцию сознания и квантовый сдвиг.';
          subEmotions = ['Эволюция', 'Решимость', 'Целеустремленность'];
        }

        return {
          sentiment,
          sentimentRu,
          confidence: 0.85,
          rationale,
          subEmotions,
          energyVector: {
            reflective: rPct || 34,
            gratitude: gPct || 33,
            growth: grPct || 33
          },
          isAiGenerated: false
        };
      };

      if (!apiKey) {
        return res.json(analyzeRuleBased(combinedText));
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' }
        }
      });

      const prompt = `Проведи квантовый психологический анализ тональности (sentiment analysis) для следующего текста дневниковой записи:

"""
${combinedText}
"""

Строго выбери ОДНУ доминирующую категорию из трех:
1. "Reflective" (Осмысляющий) — созерцание, интроспекция, анализ смыслов, разбор теней, философские размышления, исследование внутреннего мира.
2. "Gratitude-Focused" (Благодарный) — благодарность миру, признательность себе/другим, ощущение изобилия, радости, любви и душевного тепла.
3. "Growth-Oriented" (Ростовой) — ориентация на действие, квантовые прорывы, цели, развитие, преодоление препятствий, построение вектора будущего.

Верни ответ СТРОГО в формате JSON без markdown кодовых блоков:
{
  "sentiment": "Reflective" | "Gratitude-Focused" | "Growth-Oriented",
  "sentimentRu": "Осмысляющий (Reflective)" | "Благодарный (Gratitude-Focused)" | "Ростовой (Growth-Oriented)",
  "confidence": число от 0.7 до 1.0,
  "rationale": "Краткое (1-2 предложения) объяснение, почему текст отнесен к этой категории",
  "subEmotions": ["эмоция1", "эмоция2", "эмоция3"],
  "energyVector": {
    "reflective": процент_от_0_до_100,
    "gratitude": процент_от_0_до_100,
    "growth": процент_от_0_до_100
  }
}`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты — эксперт по квантовой психолингвистике и анализу тональности текстов. Возвращай исключительно валидный JSON.',
          responseMimeType: 'application/json'
        }
      });

      let jsonResult: any = null;
      try {
        const cleaned = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
        jsonResult = JSON.parse(cleaned);
      } catch (err) {
        console.warn('Failed to parse AI JSON response, falling back:', err);
        return res.json(analyzeRuleBased(combinedText));
      }

      // Validate sentiment field
      const validSentiments = ['Reflective', 'Gratitude-Focused', 'Growth-Oriented'];
      if (!validSentiments.includes(jsonResult.sentiment)) {
        jsonResult.sentiment = 'Reflective';
      }

      return res.json({
        ...jsonResult,
        isAiGenerated: true,
        model
      });

    } catch (error: any) {
      console.warn('Recovered with rule-based fallback for journal sentiment:', error?.message || error);
      const { text, title, coreRealization, actionStep } = req.body;
      const combinedText = [title, text, coreRealization, actionStep].filter(Boolean).join('\n');
      return res.json({
        sentiment: 'Reflective',
        sentimentRu: 'Осмысляющий (Reflective)',
        confidence: 0.75,
        rationale: 'Определено на основе базовой гармонической сонастройки поля.',
        subEmotions: ['Интроспекция', 'Осознанность'],
        energyVector: { reflective: 60, gratitude: 20, growth: 20 },
        isAiGenerated: false
      });
    }
  });

  // AI Synthesis for Quantum Journal Reflections
  app.post('/api/journal/synthesize', async (req, res) => {
    try {
      const { title, content, coreRealization, actionStep, alignmentScore, resonantHz, attachedCards, category, moodResonance } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      const cardNames = attachedCards?.map((c: any) => `${c.name} (${c.archetype || c.deckTitle || ''})`).join(', ') || 'нет прикрепленных карт';
      const fallbackSynthesis = `🌌 **Квантовый Отклик Поля**
Ваша фиксация «${title || 'Дневниковая летопись'}» резонирует с уровнем когерентности ${alignmentScore || 85}% (${resonantHz || 741} Гц). 
${attachedCards?.length ? `Присутствие архетипов [${cardNames}] указывает на интеграцию глубоких бессознательных ресурсов.` : ''}

🪞 **Зеркало Сознания**
Зафиксированное осознание: *«${coreRealization || 'Я доверяю квантовому потоку и созидаю свою реальность'}»* свидетельствует о сдвиге от внешнего сопротивления к внутренней целостности.

🗝️ **Квантовый Импульс на 24 часа**
${actionStep ? `Реализуйте намерение: «${actionStep}».` : 'Сохраняйте состояние присутствия, сделайте три осознанных вдоха и закрепите состояние благодарности.'}

✨ **Аффирмация-Ключ**
*«Моё внимание кристаллизует гармонию. Мой квантовый вектор направлен к высшему благу.»*`;

      if (!apiKey) {
        return res.json({ synthesis: fallbackSynthesis, isAiGenerated: false, model: 'quantum-offline-mirror' });
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' }
        }
      });

      const prompt = `Ты — мудрый квантовый наставник и архивариус Хроник Сознания.
Пользователь зафиксировал ежедневное размышление в своём Квантовом Дневнике:
- Название: ${title || 'Без названия'}
- Категория: ${category || 'Общее размышление'}
- Содержание: ${content}
- Ключевое осознание дня: ${coreRealization || 'не указано'}
- Запланированный квантовый шаг: ${actionStep || 'не указан'}
- Текущий Quantum Alignment Score: ${alignmentScore}% (${resonantHz} Гц)
- Индекс резонанса состояния: ${moodResonance}/10
- Прикрепленные МАК Карты: ${cardNames}

Сделай глубокий, лаконичный, поэтичный и практический синтез этого размышления:
1. 🌌 **Срез Поля & Когерентность**: кратко проанализируй резонанс состояния и влияние прикрепленных МАК-архетипов на квантовый вектор.
2. 🪞 **Зеркало Осознания**: выдели глубинную суть инсайта и трансформацию скрытых теневых установок в чистый ресурс.
3. 🗝️ **Квантовое Закрепление**: дай точный фокус для физического действия на 24 часа.
4. ✨ **Персональная Мантра-Аффирмация**: 1-2 вдохновляющие строки для сонастройки.`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты — эмпатичный, глубокий наставник по квантовой психологии, осознанности и ведической мудрости. Ответ на русском языке, структурированный, живой, вдохновляющий.'
        }
      });

      return res.json({
        synthesis: response.text || fallbackSynthesis,
        isAiGenerated: true,
        model
      });
    } catch (error: any) {
      console.warn('Recovered with graceful fallback for journal synthesis:', error?.message || error);
      return res.json({
        synthesis: '🌌 Поле зафиксировало вашу запись. Сохраняйте когерентность и доверяйте потоку событий.',
        isAiGenerated: false,
        model: 'quantum-offline-fallback'
      });
    }
  });

  // AI-driven Hands-Free Voice Transcription & Quantum Insight Synthesizer
  app.post('/api/journal/hands-free-transcribe', async (req, res) => {
    try {
      const {
        transcript,
        alignmentScore = 85,
        resonantHz = 741,
        detectedDominantTone = 528,
        attachedCards = [],
        preferredCategory,
        speechLanguage = 'ru-RU'
      } = req.body;

      if (!transcript || typeof transcript !== 'string' || !transcript.trim()) {
        return res.status(400).json({ error: 'Voice transcript is required' });
      }

      const rawText = transcript.trim();
      const apiKey = process.env.GEMINI_API_KEY;

      const cardDescriptions = attachedCards.map((c: any) =>
        `Карта «${c.name}» (${c.archetype || c.deckTitle || 'Архетип'}), Дар: ${c.resourceGift || ''}, Тень: ${c.shadowAspect || ''}`
      ).join('; ');

      // Offline intelligent fallback processor
      const generateOfflineHandsFree = () => {
        const lower = rawText.toLowerCase();
        let detectedCategory: 'morning_vector' | 'evening_reflection' | 'quantum_insight' | 'mac_breakthrough' | 'shadow_transmutation' | 'field_gratitude' | 'general' = 'quantum_insight';

        if (lower.includes('благодар') || lower.includes('спасибо') || lower.includes('изобили')) {
          detectedCategory = 'field_gratitude';
        } else if (lower.includes('утро') || lower.includes('намерени') || lower.includes('вектор')) {
          detectedCategory = 'morning_vector';
        } else if (lower.includes('вечер') || lower.includes('сон') || lower.includes('итог')) {
          detectedCategory = 'evening_reflection';
        } else if (attachedCards.length > 0 || lower.includes('карта') || lower.includes('архетип')) {
          detectedCategory = 'mac_breakthrough';
        } else if (lower.includes('тень') || lower.includes('страх') || lower.includes('сопротивлени')) {
          detectedCategory = 'shadow_transmutation';
        }

        if (preferredCategory) {
          detectedCategory = preferredCategory;
        }

        // Clean up sentences
        const sentences = rawText.split(/[.!?\n]+/).map(s => s.trim()).filter(Boolean);
        const titleCandidate = sentences[0]
          ? (sentences[0].length > 55 ? sentences[0].slice(0, 52) + '...' : sentences[0])
          : '⚡ Голосовое Квантовое Озарение';

        const title = titleCandidate.startsWith('«') ? titleCandidate : `⚡ ${titleCandidate}`;

        let coreRealization = sentences.find(s => 
          s.toLowerCase().includes('осознал') || 
          s.toLowerCase().includes('понял') || 
          s.toLowerCase().includes('чувствую') ||
          s.toLowerCase().includes('суть')
        ) || (sentences[1] || 'Истинный потенциал раскрывается в точке абсолютного присутствия и доверия Полю.');

        let actionStep = sentences.find(s => 
          s.toLowerCase().includes('сделать') || 
          s.toLowerCase().includes('шаг') || 
          s.toLowerCase().includes('буду') ||
          s.toLowerCase().includes('намереваюсь')
        ) || 'Сделать 3 цикла гармонического дыхания 4-7-8 и направить вектор внимания на реализацию намерения.';

        const insightHeadline = `🌌 Квантовый Инсайт: Резонанс ${resonantHz} Гц`;
        const mentorText = `Ваш голосовой поток зафиксирован в состоянии когерентности ${alignmentScore}%. Проговаривание мыслей вслух активирует Вишудха-чакру (горловой центр) и мгновенно переводит ментальную суперпозицию в физическую материю реальности.

🪞 **Зеркало Поля**:
${coreRealization}

🗝️ **Квантовый Шаг**:
${actionStep}

✨ **Аффирмация-Ключ**:
*«Мой голос материализует порядок из квантового хаоса. Я нахожусь в гармонии с Высшим Замыслом.»*`;

        return {
          title,
          category: detectedCategory,
          refinedContent: rawText,
          coreRealization,
          actionStep,
          quantumInsightSummary: {
            headline: insightHeadline,
            keyInsight: coreRealization,
            fieldResonance: `${alignmentScore}% (${resonantHz} Гц · Тон ${detectedDominantTone} Гц)`,
            mentorGuidance: mentorText,
            affirmation: 'Я доверяю вибрации своего намерения и созидаю гармонию.',
            fullText: mentorText
          },
          tags: ['#голосовойпоток', '#квантовыйинсайт', '#наставник', `#${detectedCategory}`],
          moodResonance: Math.min(10, Math.max(7, Math.round(alignmentScore / 10))),
          isAiGenerated: false,
          model: 'quantum-voice-offline-engine'
        };
      };

      if (!apiKey) {
        return res.json(generateOfflineHandsFree());
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' }
        }
      });

      const prompt = `Ты — мудрый ИИ-Наставник по квантовой психологии, осознанности и ведической философии.
Пользователь записал свои мысли голосом через Hands-Free Web Speech API в свой Квантовый Дневник:

СЫРАЯ ТРАНСКРИПЦИЯ ГОЛОСА:
"""
${rawText}
"""

КОНТЕКСТ ПОЛЯ:
- Alignment Score: ${alignmentScore}% (Резонансная частота: ${resonantHz} Гц)
- Доминантный тон голоса: ${detectedDominantTone} Гц
- Активные МАК карты: ${cardDescriptions || 'нет карт'}
- Язык записи: ${speechLanguage}

ТВОИ ЗАДАЧИ:
1. Очисти и отформатируй транскрипцию (refinedContent): сохрани аутентичный голос автора, исправив речевые оговорки, расставив знаки препинания и разбив на красивые смысловые абзацы.
2. Сформулируй ёмкий, вдохновляющий заголовок с эмодзи (title).
3. Определи наиболее подходящую категорию (category): "morning_vector" | "evening_reflection" | "quantum_insight" | "mac_breakthrough" | "shadow_transmutation" | "field_gratitude" | "general".
4. Выдели главное глубинное осознание (coreRealization) — 1-2 предложения.
5. Сформулируй точный практический квантовый шаг на 24 часа (actionStep).
6. Создай структурированный "Quantum Insight" (Квантовый Инсайт Наставника) с глубоким наставлением, анализом когерентности поля и персональной аффирмацией.
7. Предложи 3-5 актуальных тегов с решеткой (#...).
8. Оцени индекс резонанса настроения (moodResonance от 1 до 10).

Верни ответ СТРОГО в формате JSON без markdown блоков:
{
  "title": "Заголовок записи",
  "category": "quantum_insight" | "morning_vector" | "evening_reflection" | "mac_breakthrough" | "shadow_transmutation" | "field_gratitude" | "general",
  "refinedContent": "Красиво отредактированный текст записи",
  "coreRealization": "Ключевое осознание",
  "actionStep": "Практический шаг на 24 часа",
  "quantumInsightSummary": {
    "headline": "Заголовок инсайта с эмодзи",
    "keyInsight": "Квинтэссенция инсайта",
    "fieldResonance": "Описание резонанса поля и звукового тона",
    "mentorGuidance": "Глубокое наставление от ИИ-проводника (2-3 абзаца с выделением важного жирным)",
    "affirmation": "Краткая аффирмация-якорь",
    "fullText": "Полный текст Quantum Insight в красивом Markdown"
  },
  "tags": ["#тег1", "#тег2", "#тег3"],
  "moodResonance": число_от_1_до_10
}`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты — квантовый наставник и психотерапевт. Анализируй голосовые записи дневника и создавай структурированный Quantum Insight. Возвращай исключительно валидный JSON.',
          responseMimeType: 'application/json'
        }
      });

      let jsonResult: any = null;
      try {
        const cleaned = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
        jsonResult = JSON.parse(cleaned);
      } catch (err) {
        console.warn('Failed to parse hands-free AI JSON response, falling back:', err);
        return res.json(generateOfflineHandsFree());
      }

      return res.json({
        ...jsonResult,
        isAiGenerated: true,
        model
      });

    } catch (error: any) {
      console.warn('Recovered with offline hands-free fallback:', error?.message || error);
      // Generate intelligent offline result instead of failing
      const {
        transcript = '',
        alignmentScore = 85,
        resonantHz = 741,
        detectedDominantTone = 528,
        attachedCards = [],
        preferredCategory = 'quantum_insight'
      } = req.body || {};

      const rawText = String(transcript || 'Голосовая мысль зафиксирована.');
      const sentences = rawText.split(/[.!?\n]+/).map((s: string) => s.trim()).filter(Boolean);
      const title = sentences[0] ? (sentences[0].length > 55 ? sentences[0].slice(0, 52) + '...' : sentences[0]) : '⚡ Квантовое Озарение';

      return res.json({
        title: title.startsWith('«') ? title : `⚡ ${title}`,
        category: preferredCategory,
        refinedContent: rawText,
        coreRealization: sentences[1] || 'Истинный потенциал раскрывается в точке абсолютного присутствия и доверия Полю.',
        actionStep: 'Сделать 3 цикла гармонического дыхания и направить вектор внимания на реализацию намерения.',
        quantumInsightSummary: {
          headline: `🌌 Квантовый Инсайт: Резонанс ${resonantHz} Гц`,
          keyInsight: sentences[0] || 'Точка осознанности зафиксирована.',
          fieldResonance: `${alignmentScore}% (${resonantHz} Гц · Тон ${detectedDominantTone} Гц)`,
          mentorGuidance: `Голосовой импульс интегрирован в квантовое поле. Проговаривание мыслей активирует горловой энергетический центр и гармонизирует биополе.`,
          affirmation: 'Я доверяю вибрации своего намерения и созидаю гармонию.',
          fullText: `Голосовой импульс интегрирован в квантовое поле.`
        },
        tags: ['#голосовойпоток', '#квантовыйинсайт', '#наставник'],
        moodResonance: 8,
        isAiGenerated: false,
        model: 'quantum-voice-offline-engine'
      });
    }
  });

  // AI-driven Prompt Generator for Quantum Journal based on Alignment Score & MAC cards
  app.post('/api/journal/generate-prompt', async (req, res) => {
    try {
      const { alignmentScore = 80, resonantHz = 741, tierName = 'Гармоническое Поле', tierCode = 'TIER·IV', recentMacCards = [], planetaryDay = '', cosmicPhase = '', preferredCategory = '' } = req.body;
      const apiKey = process.env.GEMINI_API_KEY;

      const cardDescriptions = recentMacCards.map((c: any) => 
        `Карта "${c.name}" (Архетип: ${c.archetype || c.deckTitle || 'Ведический архетип'}, Метафора: "${c.metaphor || ''}", Дар: "${c.resourceGift || ''}", Тень: "${c.shadowAspect || ''}")`
      ).join('; ');

      // Robust offline fallback generator
      const generateOfflinePrompt = () => {
        const topCard = recentMacCards[0];
        const cardName = topCard ? topCard.name : 'Внутренний Наблюдатель';
        const cardGift = topCard?.resourceGift || 'ясность восприятия и глубинная сила';
        const cardShadow = topCard?.shadowAspect || 'суета ума и сомнения';

        let category = preferredCategory || 'breakthrough';
        let title = `🔮 Интроспекция: Архетип «${cardName}» и Когерентность ${alignmentScore}%`;
        let question = '';
        let angles: string[] = [];
        let starter = '';
        let tags = ['#интроспекция', '#квантовыйпрорыв', '#МАК'];

        if (alignmentScore >= 90) {
          question = `Твоё поле находится в высокой когерентности (${alignmentScore}% · ${resonantHz} Гц). Как архетип «${cardName}» помогает тебе направить эту кристальную энергию не просто на созерцание, а на материализацию твоего главного замысла?`;
          angles = [
            `В какой сфере жизни твой дар «${cardGift}» готов раскрыться на 100% прямо сейчас?`,
            'Какое действие сегодня закрепит это состояние суперпозиции в материальном мире?',
            'Кому в твоем окружении ты можешь передать импульс этой высокой энергии?'
          ];
          starter = `Сегодня я ощущаю кристальную чистоту поля (${alignmentScore}%). В контакте с архетипом «${cardName}» я ясно вижу, что...`;
          tags.push('#суперпозиция', '#манифестация');
        } else if (alignmentScore >= 60) {
          question = `С текущим уровнем когерентности ${alignmentScore}% (${tierName}), где ты чувствуешь баланс между даром «${cardGift}» и зоной роста («${cardShadow}»)? Что требует искренней честности с собой?`;
          angles = [
            `Какой скрытый ресурс в карте «${cardName}» ты пока не решаешься признать своим?`,
            'Какая мысль или сомнение сегодня слегка снижает резонанс твоего поля?',
            'Какое одно простое решение вернет тебе 100% сонастройку?'
          ];
          starter = `Исследуя свой внутренний баланс при резонансе ${resonantHz} Гц и карте «${cardName}», я осознаю, что ключ в...`;
          tags.push('#баланс', '#инсайт');
        } else {
          category = 'evening_reflection';
          question = `Поле фиксирует состояние перезагрузки (${alignmentScore}%). Архетип «${cardName}» пришел как проводник. Что прямо сейчас забирает твою силу, и как трансформировать тень («${cardShadow}») в точку квантового роста?`;
          angles = [
            'Что произойдет, если ты прямо сейчас отпустишь контроль и просто сделаешь 5 глубоких вдохов?',
            `Как дар «${cardGift}» может мягко поддержать тебя в момент усталости или сомнений?`,
            'Какое самое бережное и наполняющее действие ты можешь совершить для себя в ближайший час?'
          ];
          starter = `Позволяя себе быть в точке трансформации (${alignmentScore}%), я обращаюсь к ресурсу «${cardName}» и отпускаю...`;
          tags.push('#интеграциятени', '#перезагрузка');
        }

        return {
          promptTitle: title,
          promptQuestion: question,
          contemplationAngles: angles,
          suggestedTags: tags,
          starterText: starter,
          suggestedCategory: category,
          isAiGenerated: false,
          model: 'quantum-offline-synthesizer'
        };
      };

      if (!apiKey) {
        return res.json(generateOfflinePrompt());
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: { 'User-Agent': 'aistudio-build' }
        }
      });

      const prompt = `Ты — эксперт по квантовой психолингвистике, юнгианским архетипам и ведической философии.
Твоя задача — сгенерировать для пользователя персональный, глубокий, парадоксальный и трансформационный письменный промпт (вопрос для дневниковой интроспекции).

КОНТЕКСТ ПОЛЬЗОВАТЕЛЯ:
- Quantum Alignment Score: ${alignmentScore}% (Частота: ${resonantHz} Гц, Уровень: ${tierName} [${tierCode}])
- Выпавшие/Активные МАК Карты: ${cardDescriptions || 'Карты не выбраны (использовать архетип Чистого Квантового Потенциала)'}
- Космический контекст: День недели ${planetaryDay || 'гармонический цикл'}, фаза: ${cosmicPhase || 'текущий поток'}
- Предпочитаемая тема: ${preferredCategory || 'свободный квантовый поток'}

ТРЕБОВАНИЯ К ПРОМПТУ:
1. Он должен ТОЧНО соединять текущий Alignment Score (энергетическое состояние) и метафоры/дары/тени выпавших МАК карт.
2. Не задавай банальных вопросов ("Как дела?"). Задай вопрос, вскрывающий неочевидные связи между подсознанием, физическим телом и действием в мире.
3. Добавь 2-3 точечных угла созерцания (подвопроса), помогающих развернуть мысль.
4. Предложи 1-2 вдохновляющих предложения для старта записи (starterText).

Верни ответ СТРОГО в формате JSON без markdown кодовых блоков:
{
  "promptTitle": "Краткий емкий заголовок с эмодзи",
  "promptQuestion": "Главный глубокий интроспективный вопрос (1-3 предложения)",
  "contemplationAngles": ["Угол созерцания 1", "Угол созерцания 2", "Угол созерцания 3"],
  "suggestedTags": ["#тег1", "#тег2", "#тег3"],
  "starterText": "Начальный зачин для мысли в дневнике...",
  "suggestedCategory": "morning_vector" | "mac_spread_insight" | "breakthrough" | "evening_reflection" | "free_flow"
}`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты генерируешь глубокие философские и психологические вопросы для квантового дневника. Возвращай исключительно валидный JSON.',
          responseMimeType: 'application/json'
        }
      });

      let jsonResult: any = null;
      try {
        const cleaned = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
        jsonResult = JSON.parse(cleaned);
      } catch (err) {
        console.warn('Failed to parse AI prompt JSON response, using offline fallback:', err);
        return res.json(generateOfflinePrompt());
      }

      return res.json({
        ...jsonResult,
        isAiGenerated: true,
        model
      });

    } catch (error: any) {
      console.warn('Recovered with offline prompt fallback:', error?.message || error);
      // Fallback
      return res.json({
        promptTitle: '🔮 Квантовый Инсайт: Точка Присутствия',
        promptQuestion: 'Что в твоем текущем состоянии больше всего жаждет быть услышанным и выраженным прямо сейчас?',
        contemplationAngles: [
          'Какое чувство или импульс ты откладываешь на потом?',
          'Как твой текущий энергетический ресурс может созидать гармонию сегодня?'
        ],
        suggestedTags: ['#интроспекция', '#присутствие', '#инсайт'],
        starterText: 'Соединяясь со своим центром, я замечаю, что главная истина этого момента...',
        suggestedCategory: 'breakthrough',
        isAiGenerated: false
      });
    }
  });

  // ==========================================
  // QUANTUM COMMUNITY & COLLECTIVE FIELD APIS
  // ==========================================

  interface CommunityComment {
    id: string;
    authorPseudonym: string;
    authorAvatar: string;
    authorFrequency: number;
    text: string;
    timestamp: number;
  }

  interface CommunityPost {
    id: string;
    type: 'reflection' | 'achievement' | 'mac_card' | 'gratitude' | 'pranayama';
    authorPseudonym: string;
    authorAvatar: string;
    authorArchetype: string;
    authorFrequency: number;
    title: string;
    content: string;
    category: string;
    tags: string[];
    alignmentScore?: number;
    achievementBadge?: {
      title: string;
      icon: string;
      rarity: 'common' | 'rare' | 'epic' | 'legendary';
      description: string;
    };
    macCardInfo?: {
      name: string;
      deckTitle: string;
      archetype: string;
      metaphor: string;
    };
    reactions: {
      quantaBless: number; // ◈
      coherencePulse: number; // 🌌
      synchronicityEcho: number; // ✨
      mirrorTruth: number; // 🪞
    };
    comments: CommunityComment[];
    timestamp: number;
    planetaryPhase: string;
    isFeatured?: boolean;
  }

  // Initial Seed Community Transmissions
  const initialCommunityPosts: CommunityPost[] = [
    {
      id: 'comm_seed_1',
      type: 'achievement',
      authorPseudonym: 'Проводник Шумана #528',
      authorAvatar: '⚡',
      authorArchetype: 'Мастер Пранаямы',
      authorFrequency: 528,
      title: '🏆 Триумф: 108 дней непрерывной квантовой когерентности',
      content: 'Сегодня замкнулся цикл в 108 утренних дыхательных сессий на частоте 528 Гц. Заметил, как полностью растворилась фоновая тревожность, а решения в бизнесе и общении приходят из кристальной тишины. Посылаю заряд устойчивости каждому, кто только начинает свой квантовый путь!',
      category: 'achievement',
      tags: ['#квантовыйтриумф', '#пранаяма108', '#частота528', '#когерентность'],
      alignmentScore: 98,
      achievementBadge: {
        title: 'Корона Когерентности 108',
        icon: '👑',
        rarity: 'legendary',
        description: '108 дней непрерывной сонастройки биополя'
      },
      reactions: {
        quantaBless: 48,
        coherencePulse: 36,
        synchronicityEcho: 29,
        mirrorTruth: 19
      },
      comments: [
        {
          id: 'c_1',
          authorPseudonym: 'Алхимик Анахаты #333',
          authorAvatar: '🪷',
          authorFrequency: 639,
          text: 'Невероятное вдохновение! У меня сейчас 42-й день, чувствую схожий сдвиг восприятия. Благодарю за импульс поля!',
          timestamp: Date.now() - 3600000 * 4
        }
      ],
      timestamp: Date.now() - 3600000 * 6,
      planetaryPhase: 'Солнце в Трине с Юпитером · 7.83 Гц',
      isFeatured: true
    },
    {
      id: 'comm_seed_2',
      type: 'reflection',
      authorPseudonym: 'Архитектор Синхронистичности #777',
      authorAvatar: '🌌',
      authorArchetype: 'Квантовый Наблюдатель',
      authorFrequency: 741,
      title: 'Схлопывание вероятностей: доверие вместо гиперконтроля',
      content: 'Утренний срез индекса показал 94%. Перестал бороться с неожиданными изменениями в планах — и за один день три ключевых вопроса решились без моего прямого давления. Когда отпускаешь хватку ума, поле моментально выстраивает самый короткий путь.',
      category: 'breakthrough',
      tags: ['#синхрония', '#наблюдатель', '#квантовыйсдвиг', '#доверие'],
      alignmentScore: 94,
      reactions: {
        quantaBless: 35,
        coherencePulse: 42,
        synchronicityEcho: 31,
        mirrorTruth: 25
      },
      comments: [],
      timestamp: Date.now() - 3600000 * 9,
      planetaryPhase: 'Луна в Накшатре Рохини · 852 Гц'
    },
    {
      id: 'comm_seed_3',
      type: 'mac_card',
      authorPseudonym: 'Искатель Истины #108',
      authorAvatar: '🔮',
      authorArchetype: 'Интуитивный Маг',
      authorFrequency: 852,
      title: 'Осознание через карту «Зеркало Майи»',
      content: 'Выпала карта самоисследования. Главный инсайт дня: раздражение на внешних людей было лишь неприятием собственной усталости. Сделал паузу на 15 минут в биоакустической лаборатории — и в сердце вернулось абсолютное сострадание.',
      category: 'insight',
      tags: ['#ведическиймак', '#зеркаломайи', '#трансформациятени'],
      alignmentScore: 89,
      macCardInfo: {
        name: 'Зеркало Майи',
        deckTitle: 'Колода Дхармы & Трансформации',
        archetype: 'Освободитель Иллюзий',
        metaphor: 'Внешний мир — лишь проектор твоего внутреннего состояния.'
      },
      reactions: {
        quantaBless: 27,
        coherencePulse: 19,
        synchronicityEcho: 18,
        mirrorTruth: 34
      },
      comments: [
        {
          id: 'c_2',
          authorPseudonym: 'Хранитель Тишины #44',
          authorAvatar: '🕊️',
          authorFrequency: 963,
          text: '«Зеркало Майи» всегда бьет в самую суть. Глубокий резонанс!',
          timestamp: Date.now() - 3600000 * 2
        }
      ],
      timestamp: Date.now() - 3600000 * 14,
      planetaryPhase: 'Меркурий в экзальтации · 741 Гц'
    },
    {
      id: 'comm_seed_4',
      type: 'gratitude',
      authorPseudonym: 'Цветок Осознанности #89',
      authorAvatar: '🌱',
      authorArchetype: 'Хранитель Сада',
      authorFrequency: 639,
      title: '🌱 Посев квантовой благодарности за трудные жизненные уроки',
      content: 'Поливаю мысленно свой сад благодарности. Сегодня от чистого сердца поблагодарил ситуацию, которая казалась кризисом три месяца назад. Именно она вынудила меня выйти из зоны комфорта и найти истинное призвание.',
      category: 'gratitude',
      tags: ['#садблагодарности', '#анахата', '#трансформация', '#принятие'],
      alignmentScore: 92,
      reactions: {
        quantaBless: 53,
        coherencePulse: 29,
        synchronicityEcho: 41,
        mirrorTruth: 22
      },
      comments: [],
      timestamp: Date.now() - 3600000 * 20,
      planetaryPhase: 'Венера в секстиле с Нептуном · 639 Гц'
    }
  ];

  let communityFeedStore: CommunityPost[] = [...initialCommunityPosts];

  // GET /api/community/feed - Retrieve community transmissions & collective metrics
  app.get('/api/community/feed', (req, res) => {
    try {
      const { category, type, sort, tag } = req.query;
      let list = [...communityFeedStore];

      if (category && category !== 'all') {
        list = list.filter(p => p.category === category);
      }
      if (type && type !== 'all') {
        list = list.filter(p => p.type === type);
      }
      if (tag) {
        const cleanTag = String(tag).toLowerCase().trim();
        list = list.filter(p => p.tags.some(t => t.toLowerCase().includes(cleanTag)));
      }

      // Sorting
      if (sort === 'top_resonance') {
        list.sort((a, b) => {
          const resA = (a.reactions.quantaBless * 2) + a.reactions.coherencePulse + a.reactions.synchronicityEcho + a.reactions.mirrorTruth;
          const resB = (b.reactions.quantaBless * 2) + b.reactions.coherencePulse + b.reactions.synchronicityEcho + b.reactions.mirrorTruth;
          return resB - resA;
        });
      } else if (sort === 'score_desc') {
        list.sort((a, b) => (b.alignmentScore || 0) - (a.alignmentScore || 0));
      } else {
        // newest default
        list.sort((a, b) => b.timestamp - a.timestamp);
      }

      // Calculate Collective Field Metrics
      const totalQuantaGenerated = communityFeedStore.reduce((acc, p) => acc + (p.reactions.quantaBless * 5) + (p.alignmentScore || 80), 348200);
      const avgAlignment = Math.round(
        communityFeedStore.reduce((acc, p) => acc + (p.alignmentScore || 88), 0) / communityFeedStore.length
      ) || 92;

      return res.json({
        success: true,
        posts: list,
        collectiveMetrics: {
          globalCoherencePct: Math.min(99.4, (avgAlignment * 0.9 + 8.4)),
          synchronizedSoulsCount: 1440 + communityFeedStore.length * 3,
          totalCollectiveQuanta: totalQuantaGenerated,
          planetaryFrequencyHz: 7.83,
          activeNodesCount: 88
        }
      });
    } catch (err: any) {
      console.error('Error fetching community feed:', err);
      return res.status(500).json({ error: 'Failed to fetch community feed' });
    }
  });

  // POST /api/community/share - Share an anonymous reflection or achievement
  app.post('/api/community/share', (req, res) => {
    try {
      const {
        type = 'reflection',
        authorPseudonym,
        authorAvatar = '🌌',
        authorArchetype = 'Квантовый Оператор',
        authorFrequency = 528,
        title,
        content,
        category = 'reflection',
        tags = [],
        alignmentScore,
        achievementBadge,
        macCardInfo
      } = req.body;

      if (!title?.trim() || !content?.trim()) {
        return res.status(400).json({ error: 'Title and content are required' });
      }

      const pseudonyms = [
        'Наблюдатель Сверхновой',
        'Алхимик Анахаты',
        'Архитектор Синхронистичности',
        'Хранитель Шумана',
        'Искатель Единства',
        'Резонатор 528 Гц',
        'Проводник Праны'
      ];
      const randomNum = Math.floor(100 + Math.random() * 900);
      const finalPseudonym = authorPseudonym?.trim() || `${pseudonyms[Math.floor(Math.random() * pseudonyms.length)]} #${randomNum}`;

      const newPost: CommunityPost = {
        id: `comm_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
        type,
        authorPseudonym: finalPseudonym,
        authorAvatar: authorAvatar || '🌌',
        authorArchetype: authorArchetype || 'Квантовый Оператор',
        authorFrequency: Number(authorFrequency) || 528,
        title: title.trim(),
        content: content.trim(),
        category,
        tags: Array.isArray(tags) ? tags : [],
        alignmentScore: typeof alignmentScore === 'number' ? alignmentScore : 88,
        achievementBadge: achievementBadge || undefined,
        macCardInfo: macCardInfo || undefined,
        reactions: {
          quantaBless: 1,
          coherencePulse: 1,
          synchronicityEcho: 0,
          mirrorTruth: 0
        },
        comments: [],
        timestamp: Date.now(),
        planetaryPhase: 'Поле Когерентности · 7.83 Гц'
      };

      communityFeedStore.unshift(newPost);

      // Keep within reasonable in-memory limits
      if (communityFeedStore.length > 200) {
        communityFeedStore = communityFeedStore.slice(0, 200);
      }

      return res.json({
        success: true,
        post: newPost,
        message: 'Ваша передача успешно растворена в коллективном квантовом поле!'
      });
    } catch (err: any) {
      console.error('Error sharing to community:', err);
      return res.status(500).json({ error: 'Failed to broadcast transmission' });
    }
  });

  // POST /api/community/react - Add energy reaction
  app.post('/api/community/react', (req, res) => {
    try {
      const { postId, reactionType } = req.body;
      const validTypes = ['quantaBless', 'coherencePulse', 'synchronicityEcho', 'mirrorTruth'];

      if (!validTypes.includes(reactionType)) {
        return res.status(400).json({ error: 'Invalid reaction type' });
      }

      const post = communityFeedStore.find(p => p.id === postId);
      if (!post) {
        return res.status(404).json({ error: 'Post not found in field' });
      }

      post.reactions[reactionType as keyof typeof post.reactions] = (post.reactions[reactionType as keyof typeof post.reactions] || 0) + 1;

      return res.json({
        success: true,
        reactions: post.reactions,
        postId: post.id
      });
    } catch (err: any) {
      console.error('Error reacting to community post:', err);
      return res.status(500).json({ error: 'Failed to record reaction' });
    }
  });

  // POST /api/community/comment - Add anonymous resonant echo
  app.post('/api/community/comment', (req, res) => {
    try {
      const { postId, text, authorPseudonym, authorAvatar, authorFrequency } = req.body;
      if (!postId || !text?.trim()) {
        return res.status(400).json({ error: 'Post ID and comment text are required' });
      }

      const post = communityFeedStore.find(p => p.id === postId);
      if (!post) {
        return res.status(404).json({ error: 'Post not found in field' });
      }

      const newComment: CommunityComment = {
        id: `c_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
        authorPseudonym: authorPseudonym?.trim() || 'Анонимный Резонатор #' + Math.floor(100 + Math.random() * 900),
        authorAvatar: authorAvatar || '🕊️',
        authorFrequency: authorFrequency || 528,
        text: text.trim(),
        timestamp: Date.now()
      };

      post.comments.push(newComment);

      return res.json({
        success: true,
        comment: newComment,
        totalComments: post.comments.length
      });
    } catch (err: any) {
      console.error('Error commenting:', err);
      return res.status(500).json({ error: 'Failed to add echo comment' });
    }
  });

  // POST /api/community/collective-synthesis - AI synthesis of the collective field
  app.post('/api/community/collective-synthesis', async (req, res) => {
    // Dynamic context synthesis generator based on actual community feed
    const generateDynamicFeedSynthesis = () => {
      const topPost = communityFeedStore[0];
      const hasMac = communityFeedStore.some(p => p.type === 'mac_card');
      const hasGratitude = communityFeedStore.some(p => p.type === 'gratitude');
      const hasPranayama = communityFeedStore.some(p => p.tags?.some(t => t.toLowerCase().includes('пранаям') || t.toLowerCase().includes('дыхани')));

      let insight = 'Коллективное поле сейчас стабилизируется на частоте сердечного доверия и освобождения от избыточного контроля. Участники совершают квантовые прорывы через синхронизацию с естественным ритмом.';
      let archetype = 'Гармонизатор Сердечного Центра (Анахата)';
      let affirmation = '«Мы едины в многообразии путей, и квантовое поле поддерживает эволюцию каждого из нас.»';
      let recommendation = 'Сделайте 5-минутную практику пранаямы на частоте 528 Гц и пошлите мысленный квант блага всем живущим существам.';

      if (hasMac && topPost?.macCardInfo) {
        archetype = `Проводник Мудрости (${topPost.macCardInfo.archetype || 'Ведический Архетип'})`;
        insight = `В поле доминирует запрос на интеграцию бессознательных архетипов. Карта «${topPost.macCardInfo.name}» отражает коллективное движение от иллюзий разделения к чистому видению сути.`;
        affirmation = '«Я смотрю сквозь зеркало иллюзий и вижу сияющую истину своего высшего Я.»';
        recommendation = 'Исследуйте сегодня теневые реакции без осуждения — они скрывают квантовый ресурс для рывка.';
      } else if (hasGratitude) {
        archetype = 'Хранитель Сада Благодарности';
        insight = 'Преобладающая частота сообщества смещается к безусловной признательности. Каждый квант блага, посеянный операторами, усиливает планетарную сеть когерентности.';
        affirmation = '«Моё сердце открыто для изобилия Вселенной, и я щедро делюсь светом с миром.»';
        recommendation = 'Зафиксируйте 3 искренние благодарности за трудные жизненные уроки в своем Квантовом Дневнике.';
      } else if (hasPranayama) {
        archetype = 'Мастер Пранического Потока';
        insight = 'Коллективное поле активно очищает ментальные каналы через дыхательные практики. Совместные сессии 108 циклов активируют резонанс на частоте Шумана 7.83 Гц.';
        affirmation = '«Каждый вдох наполняет меня чистотой, каждый выдох гармонизирует пространство вокруг.»';
        recommendation = 'Выполните серию из 4 циклов самавритти-пранаямы перед сном.';
      }

      return {
        collectiveInsight: insight,
        dominantArchetype: archetype,
        collectiveAffirmation: affirmation,
        resonanceRecommendation: recommendation,
        isAiGenerated: false
      };
    };

    try {
      const sampleTexts = communityFeedStore.slice(0, 8).map(p => `- ${p.authorPseudonym} (${p.category}): ${p.title} — ${p.content.slice(0, 150)}`).join('\n');

      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json(generateDynamicFeedSynthesis());
      }

      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: { headers: { 'User-Agent': 'aistudio-build' } }
      });

      const prompt = `Ты — Наставник Коллективного Квантового Поля Сознания.
Проанализируй последние анонимные передачи операторов сообщества:
${sampleTexts}

Сформируй глубокий, возвышающий и поэтичный синтез состояния поля дня на русском языке.
Возвращай ТОЛЬКО валидный JSON:
{
  "collectiveInsight": "краткий анализ преобладающей волны осознанности в сообществе прямо сейчас (2-3 предложения)",
  "dominantArchetype": "главный архетип поля дня (например: Архитектор Доверия или Хранитель Сердца)",
  "collectiveAffirmation": "коллективная аффирмация единства в кавычках",
  "resonanceRecommendation": "практическая рекомендация для всех участников на ближайшие 24 часа"
}`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты формируешь гармонизирующий синтез коллективного поля сознания. Возвращай исключительно чистый JSON.',
          responseMimeType: 'application/json'
        }
      });

      let parsed: any = null;
      try {
        const cleaned = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = generateDynamicFeedSynthesis();
      }

      return res.json({
        ...parsed,
        isAiGenerated: true,
        model
      });
    } catch (err: any) {
      console.warn('Recovered with dynamic collective synthesis fallback:', err?.message || err);
      return res.json(generateDynamicFeedSynthesis());
    }
  });

  // POST /api/voice-bioresonance/analyze - AI Voice & Chakra Resonance Diagnostic
  app.post('/api/voice-bioresonance/analyze', async (req, res) => {
    const {
      fundamentalHz = 165,
      jitterPercent = 1.2,
      coherenceScore = 88,
      dominantChakra = 'Anahata',
      stressIndex = 22,
      spectralCentroidHz = 1420
    } = req.body || {};

    const generateLocalDiagnostic = () => {
      let chakraRu = 'Анахата (Сердечный центр)';
      let frequencyHz = 528;
      let diagnosis = 'Голосовой спектр демонстрирует высокую когерентность и гармоничное распределение обертонов. Сердечный центр активен, тон речи спокойный и сбалансированный.';
      let blockAssessment = 'Блокировок критического уровня не обнаружено. Легкое остаточное напряжение в области диафрагмы.';
      let practicePrescription = 'Пранаяма Нади Шодхана (попеременное дыхание) 5 минут + ванна частоты 528 Гц для фиксации сердечного баланса.';
      let keyAffirmation = '«Мой голос течет свободно из пространства любви, чистоты и внутренней силы.»';

      if (stressIndex > 50 || jitterPercent > 3.0) {
        chakraRu = 'Вишудха (Горловой центр) & Манипура';
        frequencyHz = 741;
        diagnosis = 'Обнаружены микроколебания частоты (джиттер) и легкий зажим в верхних формантах, что свидетельствует о накопленном ментальном напряжении и сдерживании невысказанных эмоций.';
        blockAssessment = 'Гипертонус голосовых связок и спазм диафрагмального купола. Энергия заблокирована в зоне горлового перехода.';
        practicePrescription = 'Пранаяма Брамари (гудение пчелы) 7 циклов + звуковая терапия 741 Гц (очищение интуиции и самовыражения).';
        keyAffirmation = '«Я безопасно и легко выражаю свою правду. Мой голос освобожден от страха и оценок.»';
      } else if (fundamentalHz < 120) {
        chakraRu = 'Муладхара (Корневой центр)';
        frequencyHz = 396;
        diagnosis = 'Глубокий низкочастотный резонанс. Выраженная заземленность, но возможно состояние физической усталости или замедленного метаболизма.';
        blockAssessment = 'Дефицит восходящей динамики праны, потребность в энергетической подзарядке.';
        practicePrescription = 'Капалабхати (активное дыхание животом) 3 подхода по 30 циклов + частота 396 Гц.';
        keyAffirmation = '«Я твердо стою на земле, полон жизненной энергии и доверяю мирозданию.»';
      } else if (dominantChakra === 'Ajna' || spectralCentroidHz > 2200) {
        chakraRu = 'Аджна (Центр интуиции и третьего глаза)';
        frequencyHz = 852;
        diagnosis = 'Высокая спектральная яркость и активность верхних гармоник. Преобладает активная ментальная работа и интуитивное сканирование.';
        blockAssessment = 'Перегрузка ментального плана при недостатке физического заземления.';
        practicePrescription = 'Самавритти 4-4-4-4 с визуализацией индиго-сферы + звуковая гармонизация 852 Гц.';
        keyAffirmation = '«Мое внутреннее видение кристально ясно, а ум пребывает в священном покое.»';
      }

      return {
        chakraRu,
        recommendedFrequencyHz: frequencyHz,
        diagnosis,
        blockAssessment,
        practicePrescription,
        keyAffirmation,
        coherenceScore,
        stressLevelPercent: stressIndex,
        isAiGenerated: false
      };
    };

    try {
      const apiKey = process.env.GEMINI_API_KEY;
      if (!apiKey) {
        return res.json(generateLocalDiagnostic());
      }

      const ai = new GoogleGenAI({
        apiKey
      });

      const prompt = `Ты — ведущий эксперт по биоакустике, квантовой психолингвистике и ведической чакральной диагностике.
Проанализируй аппаратные акустические метрики голоса оператора:
- Фундаментальная частота F0: ${fundamentalHz} Гц
- Акустический джиттер (микронестабильность): ${jitterPercent}%
- Индекс стресса: ${stressIndex}%
- Спектральный центроид: ${spectralCentroidHz} Гц
- Общий индекс когерентности: ${coherenceScore}%
- Преобладающая зона резонанса: ${dominantChakra}

Составь точную, глубокую психологическую и биорезонансную оценку на русском языке.
Возвращай ТОЛЬКО чистый JSON:
{
  "chakraRu": "название чакры на русском и ее аспект",
  "recommendedFrequencyHz": 528,
  "diagnosis": "акустический и психоэмоциональный портрет голоса (2 предложения)",
  "blockAssessment": "оценка наличия мышечных или энергетических зажимов",
  "practicePrescription": "точная рекомендация по пранаяме и звуковой частоте",
  "keyAffirmation": "персональная исцеляющая аффирмация"
}`;

      const { response, model } = await callGeminiWithFallback(ai, {
        contents: prompt,
        config: {
          systemInstruction: 'Ты — биоакустический эксперт. Возвращай исключительно валидный JSON.',
          responseMimeType: 'application/json'
        }
      });

      let parsed: any = null;
      try {
        const cleaned = (response.text || '').replace(/```json/g, '').replace(/```/g, '').trim();
        parsed = JSON.parse(cleaned);
      } catch {
        parsed = generateLocalDiagnostic();
      }

      return res.json({
        ...parsed,
        coherenceScore,
        stressLevelPercent: stressIndex,
        isAiGenerated: true,
        model
      });
    } catch (err: any) {
      console.warn('Recovered with local bioresonance fallback:', err?.message || err);
      return res.json(generateLocalDiagnostic());
    }
  });

  // ==========================================
  // REAL-TIME COHERENCE BURST & FIELD ENGINE
  // ==========================================

  interface ActivePeerRecord {
    id: string;
    name: string;
    avatar: string;
    archetype: string;
    frequencyHz: number;
    coherenceScore: number;
    groupName?: string;
    isSimulated?: boolean;
    status: 'active' | 'in_burst' | 'resonating';
    lastSeenMs: number;
  }

  interface CoherenceGroupRecord {
    id: string;
    name: string;
    icon: string;
    band: string;
    carrierHz: number;
    averageCoherence: number;
    activeMembersCount: number;
    intention: string;
    chamberCode: string;
  }

  interface ServerCoherenceBurst {
    id: string;
    type: 'peer_match' | 'group_match';
    timestamp: number;
    matchedScore: number;
    clientScore: number;
    phaseDelta: number;
    targetEntity: {
      id: string;
      name: string;
      avatar: string;
      archetype?: string;
      frequencyHz: number;
      type: 'peer' | 'group';
      memberCount?: number;
      intention?: string;
      chamberCode?: string;
    };
    quantaReward: number;
    resonanceHz: number;
    multiplier: number;
    durationSeconds: number;
    expiresAt: number;
    headline: string;
    description: string;
  }

  // Pre-seeded collective field groups with active resonance frequencies
  const activeCoherenceGroups: CoherenceGroupRecord[] = [
    {
      id: 'group_theta_focus10',
      name: 'Круг Focus 10 (Mind Awake)',
      icon: '🧘',
      band: 'Theta (4.5 Hz)',
      carrierHz: 432,
      averageCoherence: 94.0,
      activeMembersCount: 18,
      intention: 'Mind Awake / Body Asleep фазовый замок',
      chamberCode: '#MONROE-10'
    },
    {
      id: 'group_anahata_heart',
      name: 'Анахата-Синхронизаторы',
      icon: '💖',
      band: 'Alpha (10 Hz)',
      carrierHz: 528,
      averageCoherence: 92.0,
      activeMembersCount: 24,
      intention: 'Сердечный резонанс и квантовое исцеление',
      chamberCode: '#ANAHATA-528'
    },
    {
      id: 'group_gamma_samadhi',
      name: 'Гамма 40 Гц Самадхи',
      icon: '⚡',
      band: 'Gamma (40 Hz)',
      carrierHz: 639,
      averageCoherence: 98.0,
      activeMembersCount: 12,
      intention: 'Сверхсознание и трансцендентное единство',
      chamberCode: '#SAMADHI-40'
    },
    {
      id: 'group_schumann_grid',
      name: 'Планетарная Сетка Шумана',
      icon: '🌍',
      band: 'Earth Sync (7.83 Hz)',
      carrierHz: 432,
      averageCoherence: 96.0,
      activeMembersCount: 35,
      intention: 'Геомагнитная гармонизация биосферы',
      chamberCode: '#EARTH-783'
    },
    {
      id: 'group_alpha_flow',
      name: 'Альфа-Поток Творчества',
      icon: '🎨',
      band: 'Alpha (10 Hz)',
      carrierHz: 528,
      averageCoherence: 90.0,
      activeMembersCount: 16,
      intention: 'Синтез полушарий и креативный прорыв',
      chamberCode: '#CREATIVE-ALPHA'
    }
  ];

  // Pre-seeded collective peer nodes in the field
  let activeFieldPeers: ActivePeerRecord[] = [
    {
      id: 'peer_elena_v',
      name: 'Елена В.',
      avatar: '🌌',
      archetype: 'Тета-Навигатор',
      frequencyHz: 432,
      coherenceScore: 94.0,
      groupName: 'Круг Focus 10 (Mind Awake)',
      isSimulated: true,
      status: 'active',
      lastSeenMs: Date.now()
    },
    {
      id: 'peer_kairos',
      name: 'Kairos',
      avatar: '🌐',
      archetype: 'Планетарный Резонатор',
      frequencyHz: 528,
      coherenceScore: 96.0,
      groupName: 'Планетарная Сетка Шумана',
      isSimulated: true,
      status: 'active',
      lastSeenMs: Date.now()
    },
    {
      id: 'peer_mikhail_g',
      name: 'Михаил Г.',
      avatar: '🔥',
      archetype: 'Мастер Стрика',
      frequencyHz: 639,
      coherenceScore: 92.0,
      groupName: 'Анахата-Синхронизаторы',
      isSimulated: true,
      status: 'active',
      lastSeenMs: Date.now()
    },
    {
      id: 'peer_aria_sol',
      name: 'Ария Солнечная',
      avatar: '💎',
      archetype: 'Гармонизатор Арены',
      frequencyHz: 963,
      coherenceScore: 98.0,
      groupName: 'Гамма 40 Гц Самадхи',
      isSimulated: true,
      status: 'active',
      lastSeenMs: Date.now()
    },
    {
      id: 'peer_dr_quantum',
      name: 'Dr. Quantum',
      avatar: '🔭',
      archetype: 'Квантовый Архитектор',
      frequencyHz: 741,
      coherenceScore: 90.0,
      groupName: 'Альфа-Поток Творчества',
      isSimulated: true,
      status: 'active',
      lastSeenMs: Date.now()
    },
    {
      id: 'peer_maya_shanti',
      name: 'Майя Шанти',
      avatar: '🪷',
      archetype: 'Хранитель Тишины',
      frequencyHz: 528,
      coherenceScore: 95.0,
      groupName: 'Анахата-Синхронизаторы',
      isSimulated: true,
      status: 'active',
      lastSeenMs: Date.now()
    }
  ];

  // Connected WebSocket clients registry
  interface ConnectedClientState {
    id: string;
    ws: WebSocket;
    name: string;
    avatar: string;
    archetype: string;
    frequencyHz: number;
    coherenceScore: number;
    groupName?: string;
    lastBurstTriggeredMap: Map<string, number>;
  }

  const connectedClients = new Map<WebSocket, ConnectedClientState>();

  // Helper to calculate matching and trigger Coherence Burst
  function checkCoherenceMatches(client: ConnectedClientState): ServerCoherenceBurst | null {
    const now = Date.now();
    const tolerance = 1.0; // Within 1.0% matches

    // 1. Check Peers match
    for (const peer of activeFieldPeers) {
      if (peer.id === client.id) continue;
      const delta = Math.abs(client.coherenceScore - peer.coherenceScore);
      if (delta <= tolerance) {
        const lastTriggered = client.lastBurstTriggeredMap.get(peer.id) || 0;
        if (now - lastTriggered > 30000) { // 30-sec cooldown per entity
          client.lastBurstTriggeredMap.set(peer.id, now);
          
          const burst: ServerCoherenceBurst = {
            id: `burst_${now}_${Math.random().toString(36).substr(2, 6)}`,
            type: 'peer_match',
            timestamp: now,
            matchedScore: Math.round(peer.coherenceScore),
            clientScore: Math.round(client.coherenceScore),
            phaseDelta: Number(delta.toFixed(1)),
            targetEntity: {
              id: peer.id,
              name: peer.name,
              avatar: peer.avatar,
              archetype: peer.archetype,
              frequencyHz: peer.frequencyHz,
              type: 'peer'
            },
            quantaReward: 35,
            resonanceHz: peer.frequencyHz || 528,
            multiplier: 2.5,
            durationSeconds: 60,
            expiresAt: now + 60000,
            headline: `⚡ Всплеск Когерентности: Фазовый Замок ${Math.round(peer.coherenceScore)}%!`,
            description: `Ваш уровень когерентности (${Math.round(client.coherenceScore)}%) совпал с оператором ${peer.name} (${Math.round(peer.coherenceScore)}%). Поле перешло в режим сверхпроводимости!`
          };
          return burst;
        }
      }
    }

    // 2. Check Groups match
    for (const grp of activeCoherenceGroups) {
      const delta = Math.abs(client.coherenceScore - grp.averageCoherence);
      if (delta <= tolerance) {
        const lastTriggered = client.lastBurstTriggeredMap.get(grp.id) || 0;
        if (now - lastTriggered > 30000) {
          client.lastBurstTriggeredMap.set(grp.id, now);

          const burst: ServerCoherenceBurst = {
            id: `burst_${now}_${Math.random().toString(36).substr(2, 6)}`,
            type: 'group_match',
            timestamp: now,
            matchedScore: Math.round(grp.averageCoherence),
            clientScore: Math.round(client.coherenceScore),
            phaseDelta: Number(delta.toFixed(1)),
            targetEntity: {
              id: grp.id,
              name: grp.name,
              avatar: grp.icon,
              frequencyHz: grp.carrierHz,
              type: 'group',
              memberCount: grp.activeMembersCount,
              intention: grp.intention,
              chamberCode: grp.chamberCode
            },
            quantaReward: 50,
            resonanceHz: grp.carrierHz || 639,
            multiplier: 3.0,
            durationSeconds: 60,
            expiresAt: now + 60000,
            headline: `🌌 Групповой Резонанс: Всплеск Поля ${Math.round(grp.averageCoherence)}%!`,
            description: `Ваш биоритм (${Math.round(client.coherenceScore)}%) вошёл в идеальную гармонику с группой «${grp.name}» (${grp.activeMembersCount} операторов). Коллективное поле пульсирует на частоте ${grp.carrierHz} Гц!`
          };
          return burst;
        }
      }
    }

    return null;
  }

  // REST API: Get current coherence state
  app.get('/api/coherence/state', (req, res) => {
    try {
      res.json({
        success: true,
        peers: activeFieldPeers,
        groups: activeCoherenceGroups,
        globalParticipantsCount: 1440 + connectedClients.size,
        globalCoherencePct: 94.6,
        planetarySchumannHz: 7.83
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to retrieve coherence state' });
    }
  });

  // REST API: Ping / update coherence (HTTP fallback)
  app.post('/api/coherence/ping', (req, res) => {
    try {
      const { operatorId, name, avatar, archetype, frequencyHz, coherenceScore, groupName } = req.body;
      const score = Number(coherenceScore) || 90;
      
      const pseudoClient: ConnectedClientState = {
        id: operatorId || 'current_operator',
        ws: null as any,
        name: name || 'Квантовый Оператор',
        avatar: avatar || '🧘',
        archetype: archetype || 'Исследователь Поля',
        frequencyHz: Number(frequencyHz) || 528,
        coherenceScore: score,
        groupName: groupName || undefined,
        lastBurstTriggeredMap: new Map()
      };

      const burst = checkCoherenceMatches(pseudoClient);

      return res.json({
        success: true,
        peers: activeFieldPeers,
        groups: activeCoherenceGroups,
        burst: burst || null
      });
    } catch (err: any) {
      res.status(500).json({ error: 'Failed to process coherence ping' });
    }
  });

  // REST API: Celebrate / Share Coherence Burst to Quantum Social Feed
  app.post('/api/coherence/burst/celebrate', (req, res) => {
    try {
      const { burst, authorName, authorAvatar, authorArchetype, authorFrequencyHz, customReflection } = req.body;
      if (!burst) {
        return res.status(400).json({ error: 'Burst payload required' });
      }

      const entityName = burst.targetEntity?.name || 'Коллективный Круг';
      const entityIcon = burst.targetEntity?.avatar || '⚡';
      const matchedScore = burst.matchedScore || 94;

      const reflection = customReflection?.trim() || 
        `Фазовый замок когерентности на уровне ${matchedScore}% с ${entityName}! Произошёл квантовый всплеск (Coherence Burst) на несущей частоте ${burst.resonanceHz || 528} Гц. Невероятная волна ясности и сердечного тепла!`;

      const newPost: CommunityPost = {
        id: `burst_post_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
        type: 'achievement',
        authorPseudonym: authorName || 'Оператор Когерентности',
        authorAvatar: authorAvatar || '⚡',
        authorArchetype: authorArchetype || 'Мастер Резонанса',
        authorFrequency: Number(authorFrequencyHz) || burst.resonanceHz || 528,
        title: `⚡ Coherence Burst: Фазовый Замок ${matchedScore}% с ${entityName}`,
        content: reflection,
        category: 'achievement',
        tags: ['#CoherenceBurst', '#ФазовыйЗамок', `#${matchedScore}Pct`, '#КвантовыйВсплеск', '#SocialFeed'],
        alignmentScore: matchedScore,
        achievementBadge: {
          title: `Всплеск Когерентности ${matchedScore}%`,
          icon: entityIcon,
          rarity: matchedScore >= 98 ? 'legendary' : matchedScore >= 95 ? 'epic' : 'rare',
          description: `Квантовый всплеск синергии при идеальном совпадении уровня когерентности с ${entityName}.`
        },
        reactions: {
          quantaBless: 12,
          coherencePulse: 18,
          synchronicityEcho: 15,
          mirrorTruth: 8
        },
        comments: [
          {
            id: `c_burst_${Date.now()}`,
            authorPseudonym: entityName,
            authorAvatar: entityIcon,
            authorFrequency: burst.resonanceHz || 528,
            text: 'Резонанс подтверждён! Фазовый замок зафиксирован в глобальном реестре поля. Держим синхрон!',
            timestamp: Date.now()
          }
        ],
        timestamp: Date.now(),
        planetaryPhase: `Когерентный Всплеск · ${burst.resonanceHz || 528} Гц`,
        isFeatured: true
      };

      communityFeedStore.unshift(newPost);
      if (communityFeedStore.length > 200) {
        communityFeedStore = communityFeedStore.slice(0, 200);
      }

      // Broadcast to connected WebSocket clients as a global field echo
      const globalEchoPayload = JSON.stringify({
        type: 'burst:global_echo',
        payload: {
          id: newPost.id,
          text: `⚡ Всплеск Когерентности: ${authorName || 'Оператор'} и ${entityName} зафиксировали совпадение на ${matchedScore}%!`,
          authorName: authorName || 'Оператор',
          entityName,
          matchedScore,
          timestamp: Date.now()
        }
      });

      connectedClients.forEach(client => {
        if (client.ws.readyState === WebSocket.OPEN) {
          try { client.ws.send(globalEchoPayload); } catch {}
        }
      });

      return res.json({
        success: true,
        post: newPost,
        quantaBonusAwarded: burst.quantaReward || 35,
        message: 'Всплеск когерентности успешно запечатлен в Social Feed!'
      });
    } catch (err: any) {
      console.error('Error celebrating coherence burst:', err);
      res.status(500).json({ error: 'Failed to record burst celebration' });
    }
  });

  // REST API: Get Top Performers weekly leaderboard for Coherence Bursts
  app.get('/api/coherence/leaderboard', (req, res) => {
    try {
      res.json({
        success: true,
        timeframe: 'last_7_days',
        totalParticipants: 142,
        activeCollectiveCoherencePct: 94.6,
        topPerformers: [
          {
            id: 'performer_aria_sol',
            rank: 1,
            name: 'Ария Солнечная',
            handle: '@aria_sol',
            avatar: '💎',
            archetype: 'Гармонизатор Арены (Гамма-Мастер)',
            consistencyScore: 99.4,
            totalBurstsLastWeek: 48,
            consecutiveDays: 7,
            quantaGenerated: 2840,
            peakCoherencePct: 99.8,
            dominantBand: 'Gamma 40Hz',
            dominantFrequencyHz: 963,
            badge: { title: 'Абсолютный Фазовый Замок', icon: '👑', tier: 'diamond' }
          },
          {
            id: 'performer_kairos',
            rank: 2,
            name: 'Kairos',
            handle: '@kairos_field',
            avatar: '🌐',
            archetype: 'Планетарный Резонатор Шумана',
            consistencyScore: 98.7,
            totalBurstsLastWeek: 42,
            consecutiveDays: 7,
            quantaGenerated: 2420,
            peakCoherencePct: 99.2,
            dominantBand: 'Earth Sync 7.83Hz',
            dominantFrequencyHz: 432,
            badge: { title: 'Геомагнитный Синхрон', icon: '🌍', tier: 'legendary' }
          },
          {
            id: 'performer_elena_v',
            rank: 3,
            name: 'Елена В.',
            handle: '@elena_quantum',
            avatar: '🌌',
            archetype: 'Тета-Навигатор Focus 10',
            consistencyScore: 97.9,
            totalBurstsLastWeek: 37,
            consecutiveDays: 7,
            quantaGenerated: 1980,
            peakCoherencePct: 98.5,
            dominantBand: 'Theta 4.5Hz',
            dominantFrequencyHz: 528,
            badge: { title: 'Кристальный Фокус', icon: '🧘', tier: 'platinum' }
          },
          {
            id: 'performer_current_user',
            rank: 4,
            name: 'Вы (Оператор Поля)',
            handle: '@operator_you',
            avatar: '⚡',
            archetype: 'Сердечный Синхронизатор',
            consistencyScore: 96.2,
            totalBurstsLastWeek: 29,
            consecutiveDays: 6,
            quantaGenerated: 1650,
            peakCoherencePct: 97.4,
            dominantBand: 'Alpha 10Hz',
            dominantFrequencyHz: 528,
            badge: { title: 'Мастер Сердечного Поля', icon: '💖', tier: 'gold' },
            isCurrentUser: true
          }
        ]
      });
    } catch {
      res.status(500).json({ error: 'Failed to fetch leaderboard' });
    }
  });

  // Create HTTP server to attach both Express and WebSocketServer
  const httpServer = http.createServer(app);
  const wss = new WebSocketServer({ server: httpServer, path: '/ws' });

  wss.on('connection', (ws: WebSocket) => {
    const clientState: ConnectedClientState = {
      id: `client_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      ws,
      name: 'Квантовый Оператор',
      avatar: '🧘',
      archetype: 'Исследователь Поля',
      frequencyHz: 528,
      coherenceScore: 92.0,
      lastBurstTriggeredMap: new Map()
    };
    connectedClients.set(ws, clientState);

    // Send initial handshake state
    const initMessage = JSON.stringify({
      type: 'state:init',
      payload: {
        clientId: clientState.id,
        peers: activeFieldPeers,
        groups: activeCoherenceGroups,
        globalCoherencePct: 94.6,
        serverTime: Date.now()
      }
    });
    try { ws.send(initMessage); } catch {}

    ws.on('message', (messageData: any) => {
      try {
        const parsed = JSON.parse(messageData.toString());
        if (parsed.type === 'coherence:identify') {
          if (parsed.payload) {
            clientState.id = parsed.payload.operatorId || clientState.id;
            clientState.name = parsed.payload.name || clientState.name;
            clientState.avatar = parsed.payload.avatar || clientState.avatar;
            clientState.archetype = parsed.payload.archetype || clientState.archetype;
            clientState.frequencyHz = Number(parsed.payload.frequencyHz) || clientState.frequencyHz;
            clientState.coherenceScore = Number(parsed.payload.coherenceScore) || clientState.coherenceScore;
            clientState.groupName = parsed.payload.groupName || clientState.groupName;
          }

          // Check if initial coherence triggers a burst
          const burst = checkCoherenceMatches(clientState);
          if (burst) {
            ws.send(JSON.stringify({ type: 'coherence:burst', payload: burst }));
          }
        } else if (parsed.type === 'coherence:update') {
          if (parsed.payload) {
            if (typeof parsed.payload.coherenceScore === 'number') {
              clientState.coherenceScore = parsed.payload.coherenceScore;
            }
            if (typeof parsed.payload.frequencyHz === 'number') {
              clientState.frequencyHz = parsed.payload.frequencyHz;
            }
          }

          // Real-time matching check
          const burst = checkCoherenceMatches(clientState);
          if (burst) {
            ws.send(JSON.stringify({ type: 'coherence:burst', payload: burst }));
          }
        } else if (parsed.type === 'coherence:trigger_test_burst') {
          // Allow client to manually request a test burst with nearest peer or group for instant verification
          const targetGroup = activeCoherenceGroups[0];
          const testBurst: ServerCoherenceBurst = {
            id: `burst_test_${Date.now()}`,
            type: 'group_match',
            timestamp: Date.now(),
            matchedScore: Math.round(targetGroup.averageCoherence),
            clientScore: Math.round(targetGroup.averageCoherence),
            phaseDelta: 0.0,
            targetEntity: {
              id: targetGroup.id,
              name: targetGroup.name,
              avatar: targetGroup.icon,
              frequencyHz: targetGroup.carrierHz,
              type: 'group',
              memberCount: targetGroup.activeMembersCount,
              intention: targetGroup.intention,
              chamberCode: targetGroup.chamberCode
            },
            quantaReward: 50,
            resonanceHz: targetGroup.carrierHz,
            multiplier: 3.0,
            durationSeconds: 60,
            expiresAt: Date.now() + 60000,
            headline: `⚡ COHERENCE BURST: Фазовый Замок ${Math.round(targetGroup.averageCoherence)}%!`,
            description: `Полная сонастройка с группой «${targetGroup.name}» на частоте ${targetGroup.carrierHz} Гц. Квантовый всплеск активирован!`
          };
          ws.send(JSON.stringify({ type: 'coherence:burst', payload: testBurst }));
        }
      } catch (err) {
        console.warn('Error processing WS message:', err);
      }
    });

    ws.on('close', () => {
      connectedClients.delete(ws);
    });

    ws.on('error', () => {
      connectedClients.delete(ws);
    });
  });

  // Background subtle biological drift for simulated collective peers (HRV/breathing cycle simulation)
  const peerDriftInterval = setInterval(() => {
    activeFieldPeers.forEach(peer => {
      // Small harmonic oscillation ±0.4% around nominal baseline
      const drift = (Math.random() - 0.5) * 0.8;
      peer.coherenceScore = Math.min(99.5, Math.max(88.0, Number((peer.coherenceScore + drift).toFixed(1))));
      peer.lastSeenMs = Date.now();
    });

    // Check all connected clients for newly matching peers
    connectedClients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        const burst = checkCoherenceMatches(client);
        if (burst) {
          try {
            client.ws.send(JSON.stringify({ type: 'coherence:burst', payload: burst }));
          } catch {}
        }
      }
    });

    // Broadcast peer state update to all connected clients every 5 seconds
    const peersUpdateMsg = JSON.stringify({
      type: 'coherence:peers_updated',
      payload: {
        peers: activeFieldPeers,
        groups: activeCoherenceGroups,
        globalCoherencePct: 94.6 + (Math.random() - 0.5) * 0.4
      }
    });

    connectedClients.forEach(client => {
      if (client.ws.readyState === WebSocket.OPEN) {
        try { client.ws.send(peersUpdateMsg); } catch {}
      }
    });
  }, 5000);

  // Vite middleware for development
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa'
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Server with WebSockets running on http://localhost:${PORT}`);
  });
}

startServer();
