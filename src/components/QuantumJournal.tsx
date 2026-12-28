import React, { useState, useEffect, useMemo, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  AreaChart,
  Area,
  BarChart,
  Bar
} from 'recharts';
import { engine } from '../quantumbless';
import { VEDIC_MAC_CARDS, VedicMacCard } from '../data/vedicMacCardsData';
import { QuantumRichEditor, FormattedReflectionContent } from './QuantumRichEditor';
import { exportQuantumEntryToPrintablePdf, downloadJournalEntryHtml } from '../utils/quantumJournalPdfExport';
import { QuantumSoundscapePlayer } from './QuantumSoundscapePlayer';
import { MultiCardSpreadModal } from './MultiCardSpreadModal';
import { QuantumRitualsAndVault } from './QuantumRitualsAndVault';
import { downloadObsidianMarkdownFile } from '../utils/quantumObsidianSync';
import { QuantumVoiceStreamModal } from './QuantumVoiceStreamModal';
import { QuantumKnowledgeGraph } from './QuantumKnowledgeGraph';
import { QuantumPranayamaResonator } from './QuantumPranayamaResonator';
import { SacredGeometryGenerator } from './SacredGeometryGenerator';
import { QuantumCoherenceHeatmap } from './QuantumCoherenceHeatmap';
import { QuantumHabits } from './QuantumHabits';
import { Mic, Activity, Network, CircleDot, CheckSquare, Search, Calendar, CalendarDays, Filter, X, RotateCcw, Tag, SlidersHorizontal, Sparkles } from 'lucide-react';

export interface QuantumJournalCardTag {
  cardId: string;
  name: string;
  sanskritName: string;
  archetype: string;
  deckTitle: string;
  metaphor: string;
  positionTitle?: string;
  resourceGift: string;
  shadowAspect: string;
  affirmation: string;
  color: string;
  frequencyHz: number;
  symbol: string;
  source: 'daily_draw' | 'active_spread' | 'manual_picker';
}

export interface AlignmentPillarsSnapshot {
  gratitude: number; // 0-20
  affirmation: number; // 0-20
  breath: number; // 0-20
  intention: number; // 0-20
  deeds: number; // 0-20
}

export type JournalSentimentType = 'Reflective' | 'Gratitude-Focused' | 'Growth-Oriented';

export interface JournalSentimentAnalysis {
  sentiment: JournalSentimentType;
  sentimentRu: string;
  confidence: number;
  rationale: string;
  subEmotions?: string[];
  energyVector?: {
    reflective: number;
    gratitude: number;
    growth: number;
  };
  isAiGenerated?: boolean;
}

export const SENTIMENT_META: Record<JournalSentimentType, {
  id: JournalSentimentType;
  labelRu: string;
  icon: string;
  color: string;
  bg: string;
  border: string;
  desc: string;
  archetypeKeyword: string;
}> = {
  'Reflective': {
    id: 'Reflective',
    labelRu: 'Осмысляющий',
    icon: '🪞',
    color: '#b48ce8',
    bg: 'rgba(180, 140, 232, 0.15)',
    border: 'rgba(180, 140, 232, 0.4)',
    desc: 'Интроспекция, осознание сути, самоанализ и созерцание',
    archetypeKeyword: 'Осознанность & Суть'
  },
  'Gratitude-Focused': {
    id: 'Gratitude-Focused',
    labelRu: 'Благодарный',
    icon: '🙏',
    color: '#46c39d',
    bg: 'rgba(70, 195, 157, 0.15)',
    border: 'rgba(70, 195, 157, 0.4)',
    desc: 'Признательность миру, сердечная теплота, радость бытия и изобилие',
    archetypeKeyword: 'Изобилие & Принятие'
  },
  'Growth-Oriented': {
    id: 'Growth-Oriented',
    labelRu: 'Ростовой',
    icon: '🌱',
    color: '#ffd700',
    bg: 'rgba(255, 215, 0, 0.15)',
    border: 'rgba(255, 215, 0, 0.4)',
    desc: 'Квантовый прорыв, фокус на действии, эволюция и преодоление',
    archetypeKeyword: 'Действие & Эволюция'
  }
};

export interface QuantumJournalEntry {
  id: string;
  timestamp: number;
  createdAt: string; // ISO
  dateFormatted: string; // "30.08.2026 18:45"
  dateOnly: string; // "2026-08-30"
  title: string;
  content: string;
  category: 'morning_vector' | 'evening_reflection' | 'quantum_insight' | 'mac_breakthrough' | 'shadow_transmutation' | 'field_gratitude' | 'general';
  moodResonance: number; // 1 to 10
  intentionActionStep?: string;
  coreRealization?: string;
  tags: string[];
  
  // AI-Driven Sentiment Analysis
  sentimentAnalysis?: JournalSentimentAnalysis;

  // Live Quantum Alignment Score Snapshot
  alignmentSnapshot: {
    score: number; // 0-100%
    tierName: string;
    tierCode: string;
    tierColor: string;
    resonantHz: number;
    pillars: AlignmentPillarsSnapshot;
    capturedAt: number;
  };

  // Attached Vedic MAC Cards
  attachedMacCards: QuantumJournalCardTag[];

  // Cosmic & Environmental Context
  cosmicContext?: {
    planetaryDay: string;
    cosmicPhase: string;
    qubitsCount: number;
  };

  // AI Mentor Reflection Mirror
  aiSynthesis?: {
    text: string;
    model: string;
    generatedAt: number;
  };
}

const JOURNAL_STORAGE_KEY = 'qb_quantum_journal_entries_v2';
const MAC_STORAGE_KEY = 'qb_vedic_mac_journal_v1';
const MAC_DAILY_DRAWN_KEY = 'quantum_mac_last_drawn_date';

// Category Definitions
export const JOURNAL_CATEGORIES = [
  { id: 'morning_vector', label: '🌅 Утренний Вектор', color: '#ffd700', desc: 'Фокус намерения, настройка на день и призыв ресурсов' },
  { id: 'mac_breakthrough', label: '🎴 МАК-Инсайт & Прорыв', color: '#5cd6e8', desc: 'Осознание через призму ведического архетипа и зеркала подсознания' },
  { id: 'quantum_insight', label: '⚡ Квантовое Озарение', color: '#f2789f', desc: 'Синхроничность, знаки поля, эврика и сдвиг вероятностей' },
  { id: 'shadow_transmutation', label: '🌓 Трансформация Тени', color: '#b48ce8', desc: 'Интеграция сопротивления и распаковка теневого дара в силу' },
  { id: 'field_gratitude', label: '🌌 Полевая Благодарность', color: '#46c39d', desc: 'Глубинная фиксация изобилия и даров Вселенной' },
  { id: 'evening_reflection', label: '🌙 Вечерний Срез', color: '#8ca6f6', desc: 'Итоги дня, декогеренция ума и гармонизация перед сном' },
  { id: 'general', label: '📝 Свободный Поток', color: '#e8b45a', desc: 'Поток сознания, спонтанные озарения и заметки' }
] as const;

// Quick Starters
const TEMPLATE_PROMPTS = [
  {
    id: 'morning',
    icon: '🌅',
    title: 'Утренний Вектор',
    category: 'morning_vector' as const,
    presetTitle: '🌅 Сонастройка Дня: Фокус и Намерение',
    prompt: 'Какое ключевое состояние я выбираю транслировать сегодня? Где сейчас фокус моего главного намерения, и какому уроку я открываюсь?',
    realization: 'Я нахожусь в точке сборки реальности. Моё внимание определяет квантовый исход.',
    action: 'Сделать 5 минут осознанного дыхания и направить благодарность в начало каждого запланированного дела.'
  },
  {
    id: 'mac_break',
    icon: '🎴',
    title: 'Интеграция МАК',
    category: 'mac_breakthrough' as const,
    presetTitle: '🎴 Архетипический Срез: Коан и Ресурс Карты',
    prompt: 'Как выпавшая карта отражает мою текущую ситуацию? Какую теневую установку мне важно отпустить, и какой ресурсный дар готов проявиться прямо сейчас?',
    realization: 'То, что казалось внешним препятствием, является лишь непроявленным квантовым даром.',
    action: 'Сделать один точечный шаг из состояния доверия выпавшему архетипу.'
  },
  {
    id: 'sync',
    icon: '⚡',
    title: 'Квантовая Эврика',
    category: 'quantum_insight' as const,
    presetTitle: '⚡ Синхроничность и Знак Вселенной',
    prompt: 'Какое неожиданное совпадение или глубокий инсайт произошел сегодня? О чем сигнализирует ткань реальности через эти символы?',
    realization: 'Вселенная говорит на языке знаков, когда ум спокоен и открыт.',
    action: 'Зафиксировать полученный ответ и немедленно применить его на практике.'
  },
  {
    id: 'evening',
    icon: '🌙',
    title: 'Вечерняя Декогеренция',
    category: 'evening_reflection' as const,
    presetTitle: '🌙 Вечерняя Летопись: Итоги и Покой',
    prompt: 'За что я искренне благодарю уходящий день? Что я осознал(а) о себе и какие уроки забираю в копилку мудрости?',
    realization: 'День завершен в совершенстве. Я отпускаю контроль и возвращаюсь в точку покоя.',
    action: 'Выполнить вечернюю практику дыхания 4-7-8 и погрузиться в глубокий восстановительный сон.'
  }
];

// Helper: Calculate live Quantum Alignment Score
export const computeLiveAlignmentSnapshot = () => {
  const today = new Date().toLocaleDateString('ru-RU');
  
  // 1. Gratitude (0-20)
  let gratitudeCount = 0;
  try {
    const raw = localStorage.getItem('qb_quantum_gratitude_log');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        const todayEntries = parsed.filter((item: any) => {
          if (item.date && item.date.includes(today)) return true;
          if (item.timestamp && Date.now() - item.timestamp < 24 * 3600 * 1000) return true;
          return false;
        });
        gratitudeCount = todayEntries.length > 0 ? todayEntries.length : parsed.length;
      }
    }
    if (gratitudeCount === 0 && engine.state.gratitudes?.length) {
      gratitudeCount = engine.state.gratitudes.length;
    }
  } catch {
    gratitudeCount = 0;
  }
  const gratitudeScore = Math.min(20, gratitudeCount >= 2 ? 20 : gratitudeCount === 1 ? 10 : 0);

  // 2. Affirmation (0-20)
  let isAffirmationSynced = false;
  let hasInquiry = false;
  try {
    isAffirmationSynced = localStorage.getItem('qb_daily_affirmation_synced_date') === today;
    hasInquiry = localStorage.getItem(`qb_inquiry_done_${today}`) === 'true';
  } catch {}
  if (!isAffirmationSynced && engine.state.dailyIntention?.bridgeActivated) {
    isAffirmationSynced = true;
  }
  const affirmationScore = (isAffirmationSynced ? 10 : 0) + (hasInquiry ? 10 : 0) || (isAffirmationSynced || hasInquiry ? 20 : 0);

  // 3. Breath (0-20)
  let breathCount = 0;
  try {
    const raw = localStorage.getItem('quantum_breath_session_logs');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed) && parsed.length > 0) breathCount = parsed.length;
    }
    if (breathCount === 0) {
      const s = localStorage.getItem('qb_breath_sessions');
      if (s) breathCount = parseInt(s, 10) || 0;
    }
  } catch {
    breathCount = 0;
  }
  const breathScore = breathCount > 0 ? 20 : 0;

  // 4. Intention (0-20)
  const hasIntention = Boolean(engine.state.dailyIntention && engine.state.dailyIntention.text);
  const isBridgeDone = Boolean(engine.state.dailyIntention?.bridgeActivated);
  const intentionScore = isBridgeDone ? 20 : hasIntention ? 10 : 0;

  // 5. Deeds (0-20)
  const deedsCount = (engine.state.deedsCompleted?.length || 0) + (engine.state.asceticisms?.length || 0);
  const deedsScore = deedsCount >= 1 ? 20 : 0;

  const totalScore = Math.min(100, gratitudeScore + affirmationScore + breathScore + intentionScore + deedsScore);
  const resonantHz = Math.round(432 + (totalScore / 100) * 531);

  let tierName = 'Инициация Поля';
  let tierCode = 'TIER·I · INITIATION';
  let tierColor = '#5c7ce8';

  if (totalScore >= 95) {
    tierName = 'Абсолютная Суперпозиция';
    tierCode = 'TIER·V · SUPREMACY';
    tierColor = '#ffd700';
  } else if (totalScore >= 80) {
    tierName = 'Высокая Когерентность';
    tierCode = 'TIER·IV · COHERENT';
    tierColor = '#e8b45a';
  } else if (totalScore >= 50) {
    tierName = 'Гармонический Резонанс';
    tierCode = 'TIER·III · HARMONIC';
    tierColor = '#46c39d';
  } else if (totalScore >= 20) {
    tierName = 'Сборка Вектора';
    tierCode = 'TIER·II · ASSEMBLY';
    tierColor = '#5cd6e8';
  }

  return {
    score: totalScore,
    tierName,
    tierCode,
    tierColor,
    resonantHz,
    pillars: {
      gratitude: gratitudeScore,
      affirmation: affirmationScore,
      breath: breathScore,
      intention: intentionScore,
      deeds: deedsScore
    },
    capturedAt: Date.now()
  };
};

// Client-side instant sentiment classification heuristic
export const performClientSentimentAnalysis = (
  text: string,
  title = '',
  coreRealization = '',
  actionStep = ''
): JournalSentimentAnalysis => {
  const combined = [title, text, coreRealization, actionStep].filter(Boolean).join('\n').toLowerCase();
  
  if (!combined.trim()) {
    return {
      sentiment: 'Reflective',
      sentimentRu: 'Осмысляющий',
      confidence: 0.85,
      rationale: 'Нейтральный созерцательный фон, готовность к фиксации квантового потока.',
      subEmotions: ['Присутствие', 'Тишина'],
      energyVector: { reflective: 65, gratitude: 18, growth: 17 },
      isAiGenerated: false
    };
  }

  let gratScore = 0;
  let growthScore = 0;
  let reflectScore = 0;

  const gratWords = ['благодар', 'спасибо', 'радост', 'дар', 'изобили', 'любов', 'благослов', 'щедрост', 'принят', 'подарок', 'счасть', 'ананда', 'гармони', 'тепло', 'сердц', 'целостност'];
  const growthWords = ['цель', 'шаг', 'действие', 'прорыв', 'рост', 'план', 'трансформ', 'достич', 'реализ', 'будущ', 'результат', 'развити', 'намерени', 'сдвиг', 'победа', 'урок', 'вектор', 'эволюци', 'воплот', 'мастерств'];
  const reflectWords = ['осознал', 'понял', 'чувств', 'мысл', 'глубин', 'тишин', 'медитац', 'почему', 'суть', 'зеркало', 'созерца', 'тень', 'внутренн', 'источник', 'сознани', 'смысл', 'инсайт', 'наблюдател'];

  gratWords.forEach(w => { if (combined.includes(w)) gratScore += 2.5; });
  growthWords.forEach(w => { if (combined.includes(w)) growthScore += 2.5; });
  reflectWords.forEach(w => { if (combined.includes(w)) reflectScore += 2.5; });

  const total = Math.max(1, gratScore + growthScore + reflectScore);
  const gPct = Math.round((gratScore / total) * 100);
  const grPct = Math.round((growthScore / total) * 100);
  const rPct = Math.max(0, 100 - gPct - grPct);

  let sentiment: JournalSentimentType = 'Reflective';
  let sentimentRu = 'Осмысляющий';
  let rationale = 'Глубокий анализ внутреннего состояния, созерцание смыслов и трансформация ментальных структур.';
  let subEmotions = ['Интроспекция', 'Ясность', 'Осознанность'];

  if (gratScore > growthScore && gratScore >= reflectScore) {
    sentiment = 'Gratitude-Focused';
    sentimentRu = 'Благодарный';
    rationale = 'Фокус на признательности миру, сердечной теплоте, радости бытия и принятии даров поля.';
    subEmotions = ['Благодарность', 'Сердечность', 'Умиротворение'];
  } else if (growthScore > gratScore && growthScore >= reflectScore) {
    sentiment = 'Growth-Oriented';
    sentimentRu = 'Ростовой';
    rationale = 'Ориентация на действие, раскрытие потенциала, эволюцию сознания и квантовый сдвиг.';
    subEmotions = ['Эволюция', 'Решимость', 'Целеустремленность'];
  }

  const confidence = Math.min(0.98, 0.78 + Math.min(combined.length / 500, 0.2));

  return {
    sentiment,
    sentimentRu,
    confidence: Number(confidence.toFixed(2)),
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

// AI Generated Introspective Prompt Interface
export interface GeneratedJournalPrompt {
  promptTitle: string;
  promptQuestion: string;
  contemplationAngles: string[];
  suggestedTags: string[];
  starterText: string;
  suggestedCategory?: QuantumJournalEntry['category'];
  isAiGenerated?: boolean;
  model?: string;
  scoreContext?: number;
  hzContext?: number;
  cardsContext?: string[];
}

// Client-side fallback generator for introspective prompts
export const generateClientIntrospectivePrompt = (
  alignmentScore: number,
  resonantHz: number,
  tierName: string,
  attachedCards: QuantumJournalCardTag[],
  preferredCategory?: QuantumJournalEntry['category']
): GeneratedJournalPrompt => {
  const topCard = attachedCards && attachedCards.length > 0 ? attachedCards[0] : null;
  const cardName = topCard ? topCard.name : 'Внутренний Наблюдатель';
  const cardGift = topCard?.resourceGift || 'ясность восприятия, интуитивная глубина и чистота намерения';
  const cardShadow = topCard?.shadowAspect || 'сомнения ума и рассеянность внимания';
  const cardArchetype = topCard?.archetype || 'Квантовый Архитектор Реальности';

  let promptTitle = `🔮 Интроспекция: Архетип «${cardName}» и Когерентность ${alignmentScore}%`;
  let promptQuestion = '';
  let contemplationAngles: string[] = [];
  let starterText = '';
  let suggestedTags = ['#интроспекция', '#квантовыйпрорыв', '#МАК'];
  let suggestedCategory: QuantumJournalEntry['category'] = preferredCategory || 'mac_breakthrough';

  if (topCard) {
    suggestedTags.push(`#${topCard.name.toLowerCase().replace(/[\s()«»]+/g, '')}`);
  }

  if (alignmentScore >= 90) {
    promptTitle = `👑 Квантовая Суперпозиция: Раскрытие Архетипа «${cardName}» (${alignmentScore}%)`;
    promptQuestion = `Твое квантовое поле вибрирует на пиковой когерентности (${alignmentScore}% · ${resonantHz} Гц). Как архетип «${cardName}» (${cardArchetype}) помогает тебе направить эту кристальную энергию на материализацию твоего истинного замысла?`;
    contemplationAngles = [
      `В какой сфере жизни твой дар «${cardGift}» готов раскрыться на 100% прямо сегодня?`,
      `Какое конкретное физическое действие закрепит этот высокий резонанс (${resonantHz} Гц) в материальном мире?`,
      `Кому в твоем пространстве ты можешь передать импульс этой чистой энергии и ясности?`
    ];
    starterText = `Находясь в кристальном резонансе поля (${alignmentScore}% · ${resonantHz} Гц) и соединяясь с архетипом «${cardName}», я ясно осознаю, что мой следующий шаг...`;
    suggestedTags.push('#суперпозиция', '#манифестация', '#ясность');
    if (!preferredCategory) suggestedCategory = 'mac_breakthrough';
  } else if (alignmentScore >= 60) {
    promptTitle = `⚖️ Гармонический Баланс: Мост Дара «${cardName}» (${alignmentScore}%)`;
    promptQuestion = `С уровнем когерентности ${alignmentScore}% (${tierName}), где ты сейчас ощущаешь границу между ресурсом «${cardGift}» и зоной внутреннего роста («${cardShadow}»)? Что требует искреннего признания?`;
    contemplationAngles = [
      `Какой скрытый ресурс в метафоре «${topCard?.metaphor || cardName}» ты пока откладываешь проявить?`,
      `Какая мысль или незавершенное дело сегодня создает легкую турбулентность в поле?`,
      `Какое одно простое решение вернет тебя в 100% состояние потока и доверия?`
    ];
    starterText = `Исследуя свой внутренний баланс при резонансе ${resonantHz} Гц и карте «${cardName}», я замечаю, что за видимым сопротивлением скрывается...`;
    suggestedTags.push('#баланс', '#осознанность', '#трансформация');
    if (!preferredCategory) suggestedCategory = 'quantum_insight';
  } else {
    promptTitle = `🌱 Точка Перезагрузки: Интеграция Тени с Архетипом «${cardName}» (${alignmentScore}%)`;
    promptQuestion = `Поле фиксирует состояние перезагрузки (${alignmentScore}%). Архетип «${cardName}» пришел как мудрый проводник. Что прямо сейчас забирает твою силу, и как трансформировать тень («${cardShadow}») в импульс квантового обновления?`;
    contemplationAngles = [
      `Что произойдет, если прямо сейчас ты полностью отпустишь ожидания ума и сделаешь 5 глубоких вдохов?`,
      `Как дар «${cardGift}» может мягко поддержать тебя в момент усталости или сомнений?`,
      `Какое самое бережное и наполняющее действие ты можешь совершить для себя прямо сейчас?`
    ];
    starterText = `Позволяя себе быть в точке искренней перезагрузки (${alignmentScore}%), я обращаюсь к силе «${cardName}» и отпускаю...`;
    suggestedTags.push('#перезагрузка', '#интеграциятени', '#доверие');
    if (!preferredCategory) suggestedCategory = 'shadow_transmutation';
  }

  return {
    promptTitle,
    promptQuestion,
    contemplationAngles,
    suggestedTags,
    starterText,
    suggestedCategory,
    isAiGenerated: false,
    model: 'quantum-offline-synthesizer',
    scoreContext: alignmentScore,
    hzContext: resonantHz,
    cardsContext: attachedCards.map(c => c.name)
  };
};

// Initial Seed reflections for demonstration
const INITIAL_DEMO_ENTRIES: QuantumJournalEntry[] = [
  {
    id: 'qj_seed_1',
    timestamp: Date.now() - 24 * 3600 * 1000 * 2,
    createdAt: new Date(Date.now() - 24 * 3600 * 1000 * 2).toISOString(),
    dateFormatted: new Date(Date.now() - 24 * 3600 * 1000 * 2).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    dateOnly: new Date(Date.now() - 24 * 3600 * 1000 * 2).toISOString().slice(0, 10),
    title: '🎴 Раскрытие Дхармического Потока & Коан Золотого Зерна',
    content: 'Сегодня утренняя сонастройка дала мощный сдвиг в восприятии текущего проекта. При раскладе выпал архетип Истинной Дхармы. Осознал, что долгое время пытался форсировать события из ума, вместо того чтобы довериться синхронистичности квантового поля.',
    category: 'mac_breakthrough',
    moodResonance: 9,
    coreRealization: 'Когда цель сонастроена с пользой для мира, сопротивление пространства растворяется само собой.',
    intentionActionStep: 'Написать вдохновляющее письмо партнерам из состояния благодарности и завершить ключевой этап без спешки.',
    tags: ['#дхарма', '#прорыв', '#МАК', '#синхроничность'],
    sentimentAnalysis: {
      sentiment: 'Growth-Oriented',
      sentimentRu: 'Ростовой (Growth-Oriented)',
      confidence: 0.94,
      rationale: 'Текст ориентирован на преодоление сопротивления, квантовый сдвиг в проекте и конкретное конструктивное действие.',
      subEmotions: ['Прорыв', 'Целеустремленность', 'Ясность'],
      energyVector: { reflective: 25, gratitude: 20, growth: 55 },
      isAiGenerated: true
    },
    alignmentSnapshot: {
      score: 90,
      tierName: 'Высокая Когерентность',
      tierCode: 'TIER·IV · COHERENT',
      tierColor: '#e8b45a',
      resonantHz: 910,
      pillars: { gratitude: 20, affirmation: 20, breath: 20, intention: 20, deeds: 10 },
      capturedAt: Date.now() - 24 * 3600 * 1000 * 2
    },
    attachedMacCards: [
      {
        cardId: 'dharma_1',
        name: 'Сатья (Истина)',
        sanskritName: 'Satya',
        archetype: 'Хранитель Чистого Света',
        deckTitle: 'Дхарма & Предназначение',
        metaphor: 'Алмаз, не знающий тени сомнения',
        resourceGift: 'Абсолютная искренность и ясность намерения',
        shadowAspect: 'Страх быть отвергнутым за свою правду',
        affirmation: 'Я говорю и действую из чистого сердца',
        color: '#ffd700',
        frequencyHz: 528,
        symbol: '💎',
        source: 'daily_draw'
      }
    ],
    cosmicContext: {
      planetaryDay: 'Пятница (Шукра / Венера)',
      cosmicPhase: 'Рассветный Вектор · Брахма-мухурта',
      qubitsCount: 4433
    },
    aiSynthesis: {
      text: '🌌 **Синтез Поля**: Ваша фиксация сонастроена на частоте 910 Гц. Архетип Сатьи указывает на завершение этапа внутренних компромиссов. Держите фокус на прозрачности и простоте.',
      model: 'gemini-3.7-flash',
      generatedAt: Date.now() - 24 * 3600 * 1000 * 2
    }
  },
  {
    id: 'qj_seed_2',
    timestamp: Date.now() - 24 * 3600 * 1000,
    createdAt: new Date(Date.now() - 24 * 3600 * 1000).toISOString(),
    dateFormatted: new Date(Date.now() - 24 * 3600 * 1000).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    dateOnly: new Date(Date.now() - 24 * 3600 * 1000).toISOString().slice(0, 10),
    title: '⚡ Квантовая Синхроничность: Знак в Момент Дыхания',
    content: 'Во время 5-минутной сессии 4-7-8 ощутил отчетливую волну тепла в анахате. Спустя 15 минут поступил долгожданный звонок по ключевому запросу. Убеждаюсь вновь: квантовое поле моментально откликается на внутреннюю когерентность.',
    category: 'quantum_insight',
    moodResonance: 10,
    coreRealization: 'Внутреннее состояние всегда первично. Внешние обстоятельства — лишь запоздалое эхо нашего биополя.',
    intentionActionStep: 'Зафиксировать 3 глубокие благодарности и посвятить вечер семье в полном присутствии.',
    tags: ['#биорезонанс', '#эврика', '#когерентность', '#благодарность'],
    sentimentAnalysis: {
      sentiment: 'Gratitude-Focused',
      sentimentRu: 'Благодарный (Gratitude-Focused)',
      confidence: 0.96,
      rationale: 'Выражение глубокой признательности квантовому полю, тепло в сердечном центре и фокус на благодарности семье.',
      subEmotions: ['Благодарность', 'Сердечность', 'Умиротворение'],
      energyVector: { reflective: 20, gratitude: 65, growth: 15 },
      isAiGenerated: true
    },
    alignmentSnapshot: {
      score: 100,
      tierName: 'Абсолютная Суперпозиция',
      tierCode: 'TIER·V · SUPREMACY',
      tierColor: '#ffd700',
      resonantHz: 963,
      pillars: { gratitude: 20, affirmation: 20, breath: 20, intention: 20, deeds: 20 },
      capturedAt: Date.now() - 24 * 3600 * 1000
    },
    attachedMacCards: [
      {
        cardId: 'lila_4',
        name: 'Ананда (Блаженство)',
        sanskritName: 'Ananda',
        archetype: 'Источник Беспричинной Радости',
        deckTitle: 'Лила & Игра Сознания',
        metaphor: 'Океан света внутри капли росы',
        resourceGift: 'Свобода от внешних условий счастья',
        shadowAspect: 'Привязанность к временным источникам удовольствия',
        affirmation: 'Я есть чистая радость и благословение',
        color: '#46c39d',
        frequencyHz: 639,
        symbol: '🪷',
        source: 'manual_picker'
      }
    ],
    cosmicContext: {
      planetaryDay: 'Суббота (Шани / Сатурн)',
      cosmicPhase: 'Зенитная Когерентность',
      qubitsCount: 4433
    },
    aiSynthesis: {
      text: '🌌 **Синтез Поля**: Максимальная суперпозиция 100% когерентности. Зафиксированная синхроничность закрепляет квантовый мост в вашей нейронной сети.',
      model: 'gemini-3.7-flash',
      generatedAt: Date.now() - 24 * 3600 * 1000
    }
  },
  {
    id: 'qj_seed_3',
    timestamp: Date.now() - 24 * 3600 * 1000 * 3,
    createdAt: new Date(Date.now() - 24 * 3600 * 1000 * 3).toISOString(),
    dateFormatted: new Date(Date.now() - 24 * 3600 * 1000 * 3).toLocaleString('ru-RU', { day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }),
    dateOnly: new Date(Date.now() - 24 * 3600 * 1000 * 3).toISOString().slice(0, 10),
    title: '🌙 Вечернее Созерцание: Интеграция Ментальных Шумов',
    content: 'Завершаю день наблюдением за тем, как ум цепляется за незавершенные диалоги. Сел в тишину на 10 минут, просто свидетельствуя каждый мысленный импульс. Постепенно хаос трансформировался в чистую внутреннюю тишину.',
    category: 'evening_reflection',
    moodResonance: 8,
    coreRealization: 'Мысли — это лишь рябь на поверхности бесконечного океана чистого Сознания.',
    intentionActionStep: 'Лечь спать без гаджетов за 30 минут до сна и сонастроиться с частотой 432 Гц.',
    tags: ['#созерцание', '#тишина', '#интроспекция', '#покой'],
    sentimentAnalysis: {
      sentiment: 'Reflective',
      sentimentRu: 'Осмысляющий (Reflective)',
      confidence: 0.92,
      rationale: 'Философская интроспекция, наблюдение за работой ума и разотождествление с ментальным шумом.',
      subEmotions: ['Интроспекция', 'Осознанность', 'Тишина'],
      energyVector: { reflective: 70, gratitude: 15, growth: 15 },
      isAiGenerated: true
    },
    alignmentSnapshot: {
      score: 85,
      tierName: 'Высокая Когерентность',
      tierCode: 'TIER·IV · COHERENT',
      tierColor: '#e8b45a',
      resonantHz: 852,
      pillars: { gratitude: 20, affirmation: 15, breath: 20, intention: 15, deeds: 15 },
      capturedAt: Date.now() - 24 * 3600 * 1000 * 3
    },
    attachedMacCards: [],
    cosmicContext: {
      planetaryDay: 'Четверг (Гуру / Юпитер)',
      cosmicPhase: 'Гармонический Вечер',
      qubitsCount: 4433
    },
    aiSynthesis: {
      text: '🌌 **Синтез Поля**: Прекрасный созерцательный процесс. Позиция свидетеля стабилизирует квантовый вектор и освобождает нервную систему от накопленной энтропии.',
      model: 'gemini-3.7-flash',
      generatedAt: Date.now() - 24 * 3600 * 1000 * 3
    }
  }
];

export const QuantumJournal: React.FC = () => {
  // Navigation & Sub-views
  const [activeTab, setActiveTab] = useState<'composer' | 'timeline' | 'graph' | 'habits' | 'analytics' | 'pranayama_geometry' | 'ai_mirror' | 'rituals_vault'>('composer');

  // Multi-Spread Modal State
  const [isMultiSpreadModalOpen, setIsMultiSpreadModalOpen] = useState<boolean>(false);

  // Voice Stream Modal State
  const [isVoiceModalOpen, setIsVoiceModalOpen] = useState<boolean>(false);

  // Entries List
  const [entries, setEntries] = useState<QuantumJournalEntry[]>(() => {
    try {
      const stored = localStorage.getItem(JOURNAL_STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (e) {
      console.warn('Failed to load journal entries:', e);
    }
    return INITIAL_DEMO_ENTRIES;
  });

  // Composer Form State
  const [formTitle, setFormTitle] = useState<string>('');
  const [formCategory, setFormCategory] = useState<QuantumJournalEntry['category']>('morning_vector');
  const [formContent, setFormContent] = useState<string>('');
  const [formMoodResonance, setFormMoodResonance] = useState<number>(8);
  const [formRealization, setFormRealization] = useState<string>('');
  const [formActionStep, setFormActionStep] = useState<string>('');
  const [formTags, setFormTags] = useState<string[]>(['#осознанность', '#вектор']);
  const [tagInput, setTagInput] = useState<string>('');
  
  // AI-Driven Sentiment State in Composer
  const [sentimentDraft, setSentimentDraft] = useState<JournalSentimentAnalysis>(() => 
    performClientSentimentAnalysis('', '', '', '')
  );
  const [isAnalyzingSentiment, setIsAnalyzingSentiment] = useState<boolean>(false);
  const [isSentimentManualOverride, setIsSentimentManualOverride] = useState<boolean>(false);

  // AI-Driven Introspective Prompt Generator State
  const [isGeneratingPrompt, setIsGeneratingPrompt] = useState<boolean>(false);
  const [generatedPrompt, setGeneratedPrompt] = useState<GeneratedJournalPrompt | null>(null);

  // Attached MAC Cards in Composer
  const [attachedCards, setAttachedCards] = useState<QuantumJournalCardTag[]>([]);
  
  // Live Alignment Score State (refreshes automatically)
  const [liveAlignment, setLiveAlignment] = useState(computeLiveAlignmentSnapshot());

  // UI / Modals
  const [isCardPickerOpen, setIsCardPickerOpen] = useState<boolean>(false);
  const [pickerSearch, setPickerSearch] = useState<string>('');
  const [pickerDeckFilter, setPickerDeckFilter] = useState<'all' | 'dharma' | 'lila' | 'navagraha'>('all');
  const [inspectCard, setInspectCard] = useState<QuantumJournalCardTag | VedicMacCard | null>(null);
  
  // Feed Filters & Search State
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterDateMode, setFilterDateMode] = useState<'all' | 'today' | 'yesterday' | '7d' | '30d' | 'this_month' | 'exact' | 'range'>('all');
  const [filterExactDate, setFilterExactDate] = useState<string>('');
  const [filterDateFrom, setFilterDateFrom] = useState<string>('');
  const [filterDateTo, setFilterDateTo] = useState<string>('');
  const [filterCategory, setFilterCategory] = useState<string>('all');
  const [filterSentiment, setFilterSentiment] = useState<'all' | JournalSentimentType>('all');
  const [filterTier, setFilterTier] = useState<string>('all');
  const [sortBy, setSortBy] = useState<'newest' | 'oldest' | 'score_desc' | 'resonance_desc'>('newest');

  // AI Synthesis in Composer
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [aiSynthesisDraft, setAiSynthesisDraft] = useState<string | null>(null);

  // Audio / Speech State
  const [speakingEntryId, setSpeakingEntryId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Import file ref
  const importFileRef = useRef<HTMLInputElement>(null);

  // Live Auto-Sentiment Analysis Debounce
  useEffect(() => {
    if (isSentimentManualOverride) return;

    // 1. Instant client-side heuristic prediction
    const clientResult = performClientSentimentAnalysis(formContent, formTitle, formRealization, formActionStep);
    setSentimentDraft(clientResult);

    // 2. Debounced deep Gemini AI Sentiment Analysis if text is substantial
    const combinedText = [formTitle, formContent, formRealization, formActionStep].filter(Boolean).join('\n');
    if (combinedText.trim().length < 25) return;

    const timer = setTimeout(async () => {
      try {
        setIsAnalyzingSentiment(true);
        const res = await fetch('/api/journal/analyze-sentiment', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            title: formTitle,
            content: formContent,
            coreRealization: formRealization,
            actionStep: formActionStep,
            category: formCategory,
            moodResonance: formMoodResonance
          })
        });

        if (res.ok) {
          const aiData = await res.json();
          if (aiData && aiData.sentiment) {
            setSentimentDraft({
              sentiment: aiData.sentiment,
              sentimentRu: aiData.sentimentRu || aiData.sentiment,
              confidence: aiData.confidence || 0.92,
              rationale: aiData.rationale || clientResult.rationale,
              subEmotions: aiData.subEmotions || clientResult.subEmotions,
              energyVector: aiData.energyVector || clientResult.energyVector,
              isAiGenerated: true
            });
          }
        }
      } catch (err) {
        console.warn('Auto AI Sentiment Analysis fetch error:', err);
      } finally {
        setIsAnalyzingSentiment(false);
      }
    }, 1200);

    return () => clearTimeout(timer);
  }, [formContent, formTitle, formRealization, formActionStep, formCategory, formMoodResonance, isSentimentManualOverride]);

  // Manual Trigger for AI Sentiment Analysis
  const handleTriggerAiSentiment = async () => {
    const combinedText = [formTitle, formContent, formRealization, formActionStep].filter(Boolean).join('\n');
    if (!combinedText.trim()) {
      showToast('⚠️ Введите текст для проведения ИИ-анализа тональности');
      return;
    }

    setIsAnalyzingSentiment(true);
    engine.playTone(639, 0.25, 'sine');

    try {
      const res = await fetch('/api/journal/analyze-sentiment', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle,
          content: formContent,
          coreRealization: formRealization,
          actionStep: formActionStep,
          category: formCategory,
          moodResonance: formMoodResonance
        })
      });

      if (res.ok) {
        const aiData = await res.json();
        setSentimentDraft({
          sentiment: aiData.sentiment,
          sentimentRu: aiData.sentimentRu || aiData.sentiment,
          confidence: aiData.confidence || 0.95,
          rationale: aiData.rationale,
          subEmotions: aiData.subEmotions,
          energyVector: aiData.energyVector,
          isAiGenerated: true
        });
        engine.playTone(852, 0.3, 'sine');
        showToast(`✨ Тональность определена: ${SENTIMENT_META[aiData.sentiment as JournalSentimentType]?.icon} ${aiData.sentiment} (${Math.round((aiData.confidence || 0.9) * 100)}%)`);
      } else {
        throw new Error('API analysis failed');
      }
    } catch (err) {
      console.warn('Manual sentiment analysis error, applying fallback:', err);
      const fallback = performClientSentimentAnalysis(formContent, formTitle, formRealization, formActionStep);
      setSentimentDraft(fallback);
      showToast(`✨ Тональность: ${SENTIMENT_META[fallback.sentiment]?.icon} ${fallback.sentiment}`);
    } finally {
      setIsAnalyzingSentiment(false);
    }
  };

  // Manual Sentiment Override Selector
  const handleSelectSentimentOverride = (sentimentKey: JournalSentimentType) => {
    setIsSentimentManualOverride(true);
    const meta = SENTIMENT_META[sentimentKey];
    setSentimentDraft(prev => ({
      sentiment: sentimentKey,
      sentimentRu: meta.labelRu,
      confidence: 1.0,
      rationale: meta.desc,
      subEmotions: sentimentKey === 'Gratitude-Focused' ? ['Благодарность', 'Сердечность', 'Изобилие'] : sentimentKey === 'Growth-Oriented' ? ['Прорыв', 'Целеустремленность', 'Эволюция'] : ['Интроспекция', 'Осознанность', 'Ясность'],
      energyVector: sentimentKey === 'Gratitude-Focused' ? { reflective: 15, gratitude: 75, growth: 10 } : sentimentKey === 'Growth-Oriented' ? { reflective: 15, gratitude: 15, growth: 70 } : { reflective: 70, gratitude: 15, growth: 15 },
      isAiGenerated: false
    }));
    engine.playTone(528, 0.2);
    showToast(`Тональность установлена: ${meta.icon} ${meta.id}`);
  };

  // Batch Auto-Analyze for entries that do not have sentiment analysis
  const handleBatchAnalyzeSentiments = () => {
    const updated = entries.map(entry => {
      if (entry.sentimentAnalysis) return entry;
      const computed = performClientSentimentAnalysis(entry.content, entry.title, entry.coreRealization, entry.intentionActionStep);
      return {
        ...entry,
        sentimentAnalysis: computed
      };
    });
    persistEntries(updated);
    showToast('✨ Все записи успешно категоризированы по тональности!');
  };

  // Refresh live alignment & auto-detect active MAC cards
  const refreshLiveContext = useCallback(() => {
    const updated = computeLiveAlignmentSnapshot();
    setLiveAlignment(updated);
  }, []);

  // Sync with system events
  useEffect(() => {
    refreshLiveContext();
    const handleSync = () => refreshLiveContext();

    window.addEventListener('storage', handleSync);
    window.addEventListener('quantum:stateChanged', handleSync);
    window.addEventListener('quantum:macDrawn', handleSync);
    window.addEventListener('quantum:gratitudeAdded', handleSync);
    window.addEventListener('quantum:breathLogAdded', handleSync);

    const interval = setInterval(refreshLiveContext, 4000);
    return () => {
      window.removeEventListener('storage', handleSync);
      window.removeEventListener('quantum:stateChanged', handleSync);
      window.removeEventListener('quantum:macDrawn', handleSync);
      window.removeEventListener('quantum:gratitudeAdded', handleSync);
      window.removeEventListener('quantum:breathLogAdded', handleSync);
      clearInterval(interval);
    };
  }, [refreshLiveContext]);

  // Save entries to localStorage
  const persistEntries = (newEntries: QuantumJournalEntry[]) => {
    setEntries(newEntries);
    try {
      localStorage.setItem(JOURNAL_STORAGE_KEY, JSON.stringify(newEntries));
    } catch (e) {
      console.error('Failed to save journal entries:', e);
    }
  };

  // Toast Notification
  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Pre-populate with today's drawn MAC card or latest spread card on initial mount if empty
  useEffect(() => {
    if (attachedCards.length === 0) {
      try {
        const lastDrawnDate = localStorage.getItem(MAC_DAILY_DRAWN_KEY);
        const todayStr = new Date().toISOString().slice(0, 10);
        
        // Find if user has drawn or has saved entries in MAC journal
        const rawMacJournal = localStorage.getItem(MAC_STORAGE_KEY);
        if (rawMacJournal) {
          const parsed = JSON.parse(rawMacJournal);
          if (Array.isArray(parsed) && parsed.length > 0) {
            const latest = parsed[0];
            if (latest.cards && latest.cards.length > 0) {
              const c = latest.cards[0];
              const matchedCard = VEDIC_MAC_CARDS.find(m => m.name === c.cardName || m.id === c.cardId) || VEDIC_MAC_CARDS[0];
              setAttachedCards([{
                cardId: matchedCard.id,
                name: matchedCard.name,
                sanskritName: matchedCard.sanskritName,
                archetype: matchedCard.archetype,
                deckTitle: matchedCard.deckTitle,
                metaphor: matchedCard.metaphor,
                positionTitle: c.positionTitle || 'Активный Архетип',
                resourceGift: matchedCard.resourceGift,
                shadowAspect: matchedCard.shadowAspect,
                affirmation: matchedCard.affirmation,
                color: matchedCard.color,
                frequencyHz: matchedCard.frequencyHz,
                symbol: matchedCard.symbol,
                source: 'active_spread'
              }]);
              return;
            }
          }
        }

        // Default to first card if nothing yet
        if (lastDrawnDate === todayStr || VEDIC_MAC_CARDS.length > 0) {
          const card = VEDIC_MAC_CARDS[0];
          setAttachedCards([{
            cardId: card.id,
            name: card.name,
            sanskritName: card.sanskritName,
            archetype: card.archetype,
            deckTitle: card.deckTitle,
            metaphor: card.metaphor,
            positionTitle: 'Карта Дня',
            resourceGift: card.resourceGift,
            shadowAspect: card.shadowAspect,
            affirmation: card.affirmation,
            color: card.color,
            frequencyHz: card.frequencyHz,
            symbol: card.symbol,
            source: 'daily_draw'
          }]);
        }
      } catch (err) {
        console.warn('Auto MAC tag detection:', err);
      }
    }
  }, []);

  // Template Loader
  const handleApplyTemplate = (tmpl: typeof TEMPLATE_PROMPTS[0]) => {
    setFormTitle(tmpl.presetTitle);
    setFormCategory(tmpl.category);
    setFormContent(tmpl.prompt);
    setFormRealization(tmpl.realization);
    setFormActionStep(tmpl.action);
    setAiSynthesisDraft(null);
    engine.playTone(528, 0.25, 'sine');
    showToast(`Применен шаблон: «${tmpl.title}»`);
  };

  // AI-Driven Introspective Prompt Generator based on Alignment Score & MAC Card Draws
  const handleGeneratePrompt = async (categoryOverride?: QuantumJournalEntry['category']) => {
    setIsGeneratingPrompt(true);
    engine.playTone(528, 0.3, 'sine');

    const cat = categoryOverride || formCategory;
    const now = new Date();
    const daysRu = ['Воскресенье (Сурья / Солнце)', 'Понедельник (Чандра / Луна)', 'Вторник (Мангала / Марс)', 'Среда (Будха / Меркурий)', 'Четверг (Гуру / Юпитер)', 'Пятница (Шукра / Венера)', 'Суббота (Шани / Сатурн)'];
    const planetDay = daysRu[now.getDay()];

    try {
      const response = await fetch('/api/journal/generate-prompt', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          alignmentScore: liveAlignment.score,
          resonantHz: liveAlignment.resonantHz,
          tierName: liveAlignment.tierName,
          tierCode: liveAlignment.tierCode,
          recentMacCards: attachedCards,
          planetaryDay: planetDay,
          cosmicPhase: liveAlignment.score >= 90 ? 'Пиковая Когерентность' : 'Гармонический Поток',
          preferredCategory: cat
        })
      });

      if (!response.ok) throw new Error('API prompt generation failed');
      const data = await response.json();
      
      const newPrompt: GeneratedJournalPrompt = {
        promptTitle: data.promptTitle || `🔮 Интроспекция: Квантовое Поле (${liveAlignment.score}%)`,
        promptQuestion: data.promptQuestion || 'Какой неочевидный инсайт готов раскрыться в вашем пространстве прямо сейчас?',
        contemplationAngles: data.contemplationAngles || [
          'Что требует вашего искреннего внимания?',
          'Как ваш ресурс созидает гармонию?'
        ],
        suggestedTags: data.suggestedTags || ['#интроспекция', '#квантовыйпрорыв'],
        starterText: data.starterText || 'Соединяясь с квантовым потоком, я осознаю, что...',
        suggestedCategory: data.suggestedCategory || cat,
        isAiGenerated: data.isAiGenerated !== false,
        model: data.model || 'gemini-3.7-flash',
        scoreContext: liveAlignment.score,
        hzContext: liveAlignment.resonantHz,
        cardsContext: attachedCards.map(c => c.name)
      };

      setGeneratedPrompt(newPrompt);
      engine.playTone(852, 0.35, 'sine');
      showToast(`✨ ИИ-Промпт сгенерирован (Скор: ${liveAlignment.score}%, карт: ${attachedCards.length})!`);
    } catch (err) {
      console.warn('AI Prompt Generator client fallback:', err);
      const fallbackPrompt = generateClientIntrospectivePrompt(
        liveAlignment.score,
        liveAlignment.resonantHz,
        liveAlignment.tierName,
        attachedCards,
        cat
      );
      setGeneratedPrompt(fallbackPrompt);
      engine.playTone(639, 0.3, 'sine');
      showToast('✨ Сгенерирован интроспективный квантовый вопрос');
    } finally {
      setIsGeneratingPrompt(false);
    }
  };

  // Apply Generated Prompt directly into composer fields
  const handleApplyGeneratedPrompt = (promptToApply?: GeneratedJournalPrompt) => {
    const p = promptToApply || generatedPrompt;
    if (!p) return;

    // Apply title
    setFormTitle(p.promptTitle);
    
    // Set category if suggested
    if (p.suggestedCategory && JOURNAL_CATEGORIES.some(c => c.id === p.suggestedCategory)) {
      setFormCategory(p.suggestedCategory as any);
    }

    // Populate Content with starter and question block
    const anglesText = p.contemplationAngles && p.contemplationAngles.length > 0 
      ? `\n> *Углы созерцания:*\n${p.contemplationAngles.map(a => `> • ${a}`).join('\n')}\n`
      : '';
    const inquiryBlock = `> 🔮 **Квантовый Вопрос:** *${p.promptQuestion}*${anglesText}\n\n${p.starterText}\n`;
    
    setFormContent(prev => {
      if (!prev.trim()) return inquiryBlock;
      return `${inquiryBlock}\n\n${prev}`;
    });

    // Add suggested tags
    if (p.suggestedTags && p.suggestedTags.length > 0) {
      setFormTags(prev => {
        const set = new Set([...prev, ...p.suggestedTags]);
        return Array.from(set);
      });
    }

    engine.playTone(528, 0.3);
    showToast('🚀 Промпт успешно применен в форму записи!');
  };

  // Add Tag
  const handleAddTag = (tag: string) => {
    const clean = tag.trim().startsWith('#') ? tag.trim() : `#${tag.trim()}`;
    if (clean.length > 1 && !formTags.includes(clean)) {
      setFormTags([...formTags, clean]);
      setTagInput('');
    }
  };

  // Remove Tag
  const handleRemoveTag = (tag: string) => {
    setFormTags(formTags.filter(t => t !== tag));
  };

  // Attach MAC Card
  const handleAttachCard = (card: VedicMacCard, position?: string) => {
    if (attachedCards.some(c => c.cardId === card.id)) {
      showToast(`Карта «${card.name}» уже прикреплена`);
      return;
    }
    const newTag: QuantumJournalCardTag = {
      cardId: card.id,
      name: card.name,
      sanskritName: card.sanskritName,
      archetype: card.archetype,
      deckTitle: card.deckTitle,
      metaphor: card.metaphor,
      positionTitle: position || 'Фокус Осознания',
      resourceGift: card.resourceGift,
      shadowAspect: card.shadowAspect,
      affirmation: card.affirmation,
      color: card.color,
      frequencyHz: card.frequencyHz,
      symbol: card.symbol,
      source: 'manual_picker'
    };
    setAttachedCards([...attachedCards, newTag]);
    setIsCardPickerOpen(false);
    engine.playTone(card.frequencyHz || 639, 0.3);
    showToast(`🎴 Прикреплена карта: «${card.name}»`);
  };

  // Remove Attached Card
  const handleRemoveAttachedCard = (cardId: string) => {
    setAttachedCards(attachedCards.filter(c => c.cardId !== cardId));
  };

  // AI Reflection Synthesizer
  const handleGenerateAiSynthesis = async () => {
    if (!formContent.trim()) {
      showToast('⚠️ Сначала запишите хотя бы несколько строк размышления');
      return;
    }

    setIsAiGenerating(true);
    engine.playTone(741, 0.3, 'sine');

    try {
      const response = await fetch('/api/journal/synthesize', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: formTitle || 'Хроника Сознания',
          content: formContent,
          coreRealization: formRealization,
          actionStep: formActionStep,
          alignmentScore: liveAlignment.score,
          resonantHz: liveAlignment.resonantHz,
          attachedCards: attachedCards,
          category: formCategory,
          moodResonance: formMoodResonance
        })
      });

      if (!response.ok) throw new Error('API request failed');
      const data = await response.json();
      setAiSynthesisDraft(data.synthesis);
      engine.playTone(963, 0.4, 'sine');
      showToast('✨ Квантовый ИИ-Синтез успешно сформирован!');
    } catch (err) {
      console.warn('AI Journal Synthesis fallback:', err);
      // Fallback
      const cardList = attachedCards.map(c => c.name).join(', ') || 'Полевой резонанс';
      const fallback = `🌌 **Квантовый Отклик Поля**
Ваша летопись сонастроена с когерентностью ${liveAlignment.score}% (${liveAlignment.resonantHz} Гц). 
Присутствие архетипов [${cardList}] указывает на то, что зафиксированные выводы служат прямой точкой сборки вашей реальности.

🪞 **Зеркало Осознания**
Зафиксированное озарение: *«${formRealization || 'Я доверяю квантовому потоку'}»* трансформирует скрытое напряжение в чистую созидательную энергию.

🗝️ **Квантовое Действие на 24 часа**
${formActionStep ? `Воплотите намерение: «${formActionStep}».` : 'Сделайте паузу, соединитесь с сердечным центром и сохраняйте состояние внутренней тишины.'}

✨ **Мантра-Ключ**
*«Моё сознание кристаллизует гармонию. Мой квантовый вектор чист и непоколебим.»*`;
      setAiSynthesisDraft(fallback);
      showToast('✨ Сформирован квантовый синтез сознания');
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Submit & Save Journal Entry
  const handleSaveEntry = () => {
    if (!formContent.trim() && !formTitle.trim()) {
      showToast('⚠️ Пожалуйста, введите название или текст размышления');
      return;
    }

    const currentLiveScore = computeLiveAlignmentSnapshot();
    const now = new Date();
    const formattedDate = now.toLocaleString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });

    const daysRu = ['Воскресенье (Сурья / Солнце)', 'Понедельник (Чандра / Луна)', 'Вторник (Мангала / Марс)', 'Среда (Будха / Меркурий)', 'Четверг (Гуру / Юпитер)', 'Пятница (Шукра / Венера)', 'Суббота (Шани / Сатурн)'];
    const planetDay = daysRu[now.getDay()];

    // Calculate final sentiment snapshot
    const finalSentiment = sentimentDraft || performClientSentimentAnalysis(formContent, formTitle, formRealization, formActionStep);

    const newEntry: QuantumJournalEntry = {
      id: `qj_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
      timestamp: Date.now(),
      createdAt: now.toISOString(),
      dateFormatted: formattedDate,
      dateOnly: now.toISOString().slice(0, 10),
      title: formTitle.trim() || `📖 Летопись ${formattedDate}`,
      content: formContent.trim(),
      category: formCategory,
      moodResonance: formMoodResonance,
      coreRealization: formRealization.trim() || undefined,
      intentionActionStep: formActionStep.trim() || undefined,
      tags: formTags,
      sentimentAnalysis: finalSentiment,
      alignmentSnapshot: currentLiveScore,
      attachedMacCards: [...attachedCards],
      cosmicContext: {
        planetaryDay: planetDay,
        cosmicPhase: now.getHours() >= 4 && now.getHours() <= 8 ? 'Брахма-мухурта · Исток' : now.getHours() >= 11 && now.getHours() <= 16 ? 'Зенитная Когерентность' : 'Гармонический Вечер',
        qubitsCount: 4433
      },
      aiSynthesis: aiSynthesisDraft ? {
        text: aiSynthesisDraft,
        model: 'gemini-3.7-flash',
        generatedAt: Date.now()
      } : undefined
    };

    const updatedList = [newEntry, ...entries];
    persistEntries(updatedList);

    // Play celebration tone & event
    engine.playTone(528, 0.4, 'sine');
    setTimeout(() => engine.playTone(852, 0.3, 'sine'), 160);

    // Reward quanta for conscious journaling
    engine.state.quanta = (engine.state.quanta || 0) + 10;
    engine.saveState();

    window.dispatchEvent(new CustomEvent('quantum:journalEntryAdded', { detail: newEntry }));
    window.dispatchEvent(new CustomEvent('quantum:stateChanged'));

    showToast(`📖 Запись зафиксирована с тональностью ${SENTIMENT_META[finalSentiment.sentiment]?.icon} ${finalSentiment.sentiment}! (+10 ◈)`);

    // Reset Form
    setFormTitle('');
    setFormContent('');
    setFormRealization('');
    setFormActionStep('');
    setAiSynthesisDraft(null);
    setIsSentimentManualOverride(false);
    setSentimentDraft(performClientSentimentAnalysis('', '', '', ''));
    setActiveTab('timeline');
  };

  // Delete Entry
  const handleDeleteEntry = (id: string) => {
    if (window.confirm('Удалить эту запись из Хроник?')) {
      const filtered = entries.filter(e => e.id !== id);
      persistEntries(filtered);
      showToast('Запись удалена');
    }
  };

  // Text to Speech
  const handleSpeakEntry = (entry: QuantumJournalEntry) => {
    if (speakingEntryId === entry.id) {
      engine.stopSpeaking();
      setSpeakingEntryId(null);
      return;
    }

    setSpeakingEntryId(entry.id);
    const sent = entry.sentimentAnalysis ? ` Тональность: ${entry.sentimentAnalysis.sentiment}.` : '';
    const speechText = `${entry.title}.${sent} Категория: ${JOURNAL_CATEGORIES.find(c => c.id === entry.category)?.label || ''}. Содержание: ${entry.content}. ${entry.coreRealization ? `Главное осознание: ${entry.coreRealization}.` : ''} ${entry.intentionActionStep ? `Квантовый шаг: ${entry.intentionActionStep}.` : ''}`;
    
    engine.initAudio();
    engine.playTone(528, 0.3);
    engine.speak(speechText, () => {
      setSpeakingEntryId(null);
    });
  };

  // Copy Markdown Entry
  const handleCopyMarkdown = (entry: QuantumJournalEntry) => {
    const cardText = entry.attachedMacCards.map(c => `- **${c.name}** (${c.archetype}): *«${c.metaphor}»* [Дар: ${c.resourceGift}]`).join('\n');
    const sentText = entry.sentimentAnalysis ? `\n**🎭 Тональность:** ${SENTIMENT_META[entry.sentimentAnalysis.sentiment]?.icon} **${entry.sentimentAnalysis.sentiment}** (${entry.sentimentAnalysis.sentimentRu}) [Достоверность: ${Math.round(entry.sentimentAnalysis.confidence * 100)}%]\n> *«${entry.sentimentAnalysis.rationale}»*\n` : '';
    const md = `### 📖 ${entry.title}
*Дата: ${entry.dateFormatted} | Скорость Поля: ${entry.alignmentSnapshot.score}% (${entry.alignmentSnapshot.resonantHz} Гц) | Резонанс: ${entry.moodResonance}/10*
**Категория:** ${JOURNAL_CATEGORIES.find(c => c.id === entry.category)?.label || entry.category}
${sentText}
${entry.content}

${entry.coreRealization ? `> 💎 **Ключевое Осознание:** ${entry.coreRealization}\n` : ''}
${entry.intentionActionStep ? `> 🗝️ **Квантовое Действие (24ч):** ${entry.intentionActionStep}\n` : ''}
${entry.attachedMacCards.length ? `\n**🎴 Прикрепленные МАК Карты:**\n${cardText}\n` : ''}
${entry.aiSynthesis ? `\n**🔮 ИИ-Синтез:**\n${entry.aiSynthesis.text}\n` : ''}
**Теги:** ${entry.tags.join(' ')}`;

    navigator.clipboard.writeText(md).then(() => {
      showToast('📋 Запись скопирована в формате Markdown!');
    });
  };

  // Export JSON Backup
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(entries, null, 2));
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `quantum_journal_backup_${new Date().toISOString().slice(0, 10)}.json`);
    dlAnchorElem.click();
    showToast('📥 Полный бэкап дневника скачан (JSON)');
  };

  // Export Markdown Full Diary
  const handleExportMarkdown = () => {
    const diaryContent = `# 📖 КВАНТОВЫЙ ДНЕВНИК ХРОНИК · QUANTUMBLESS
Экспортировано: ${new Date().toLocaleDateString('ru-RU')}
Всего записей: ${entries.length}

${entries.map(e => `---
## ${e.title}
- **Дата:** ${e.dateFormatted}
- **Категория:** ${JOURNAL_CATEGORIES.find(c => c.id === e.category)?.label || e.category}
- **Quantum Alignment Score:** ${e.alignmentSnapshot.score}% (${e.alignmentSnapshot.tierName} · ${e.alignmentSnapshot.resonantHz} Гц)
- **Индекс Резонанса:** ${e.moodResonance}/10
${e.sentimentAnalysis ? `- **Тональность Сознания:** ${SENTIMENT_META[e.sentimentAnalysis.sentiment]?.icon} ${e.sentimentAnalysis.sentiment} (${Math.round(e.sentimentAnalysis.confidence * 100)}%)` : ''}
${e.cosmicContext ? `- **Космический Цикл:** ${e.cosmicContext.planetaryDay} | ${e.cosmicContext.cosmicPhase}` : ''}

${e.content}

${e.coreRealization ? `> 💎 **Осознание:** ${e.coreRealization}\n` : ''}
${e.intentionActionStep ? `> 🗝️ **Квантовый Шаг:** ${e.intentionActionStep}\n` : ''}
${e.attachedMacCards.length ? `**Прикрепленные МАК-Архетипы:**\n${e.attachedMacCards.map(c => `- ${c.symbol} **${c.name}** (${c.deckTitle}): ${c.metaphor}`).join('\n')}` : ''}
${e.aiSynthesis ? `\n**🔮 ИИ-Синтез:**\n${e.aiSynthesis.text}\n` : ''}
Теги: ${e.tags.join(' ')}
`).join('\n\n')}`;

    const dataStr = 'data:text/markdown;charset=utf-8,' + encodeURIComponent(diaryContent);
    const dlAnchorElem = document.createElement('a');
    dlAnchorElem.setAttribute('href', dataStr);
    dlAnchorElem.setAttribute('download', `quantum_journal_diary_${new Date().toISOString().slice(0, 10)}.md`);
    dlAnchorElem.click();
    showToast('📄 Дневник успешно экспортирован в Markdown!');
  };

  // Import JSON Backup
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          // Merge avoiding duplicates and ensuring sentiment analysis exists
          const existingIds = new Set(entries.map(item => item.id));
          const newItems = parsed.filter((item: any) => item.id && !existingIds.has(item.id)).map((item: any) => {
            if (!item.sentimentAnalysis) {
              item.sentimentAnalysis = performClientSentimentAnalysis(item.content || '', item.title || '', item.coreRealization || '', item.intentionActionStep || '');
            }
            return item;
          });
          const merged = [...newItems, ...entries];
          persistEntries(merged);
          showToast(`📤 Успешно импортировано ${newItems.length} новых записей!`);
        }
      } catch (err) {
        showToast('❌ Ошибка при чтении файла JSON');
      }
    };
    reader.readAsText(file);
    e.target.value = '';
  };

  // Extract popular tags from entries for quick search chips
  const popularJournalTags = useMemo(() => {
    const counts: Record<string, number> = {};
    entries.forEach(e => {
      e.tags?.forEach(t => {
        const clean = t.trim();
        if (clean) counts[clean] = (counts[clean] || 0) + 1;
      });
    });
    return Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag, count]) => ({ tag, count }));
  }, [entries]);

  // Check if any filter is currently applied
  const isAnyFilterActive = searchQuery.trim() !== '' ||
    filterDateMode !== 'all' ||
    Boolean(filterExactDate) ||
    Boolean(filterDateFrom) ||
    Boolean(filterDateTo) ||
    filterCategory !== 'all' ||
    filterSentiment !== 'all' ||
    filterTier !== 'all';

  const handleResetAllFilters = () => {
    setSearchQuery('');
    setFilterDateMode('all');
    setFilterExactDate('');
    setFilterDateFrom('');
    setFilterDateTo('');
    setFilterCategory('all');
    setFilterSentiment('all');
    setFilterTier('all');
    setSortBy('newest');
  };

  // Filtered & Sorted Feed
  const filteredEntries = useMemo(() => {
    let list = [...entries];

    // 1. Keyword search query (matches title, content, core realizations, action steps, tags, MAC cards, sentiment, date, cosmic context, ai mentor reflections)
    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      list = list.filter(e => {
        const titleMatch = e.title.toLowerCase().includes(q);
        const contentMatch = e.content.toLowerCase().includes(q);
        const realizationMatch = e.coreRealization ? e.coreRealization.toLowerCase().includes(q) : false;
        const actionMatch = e.intentionActionStep ? e.intentionActionStep.toLowerCase().includes(q) : false;
        const tagsMatch = e.tags ? e.tags.some(t => t.toLowerCase().includes(q)) : false;
        const sentimentMatch = e.sentimentAnalysis ? (
          e.sentimentAnalysis.sentiment.toLowerCase().includes(q) ||
          e.sentimentAnalysis.sentimentRu.toLowerCase().includes(q) ||
          (e.sentimentAnalysis.rationale && e.sentimentAnalysis.rationale.toLowerCase().includes(q)) ||
          (e.sentimentAnalysis.subEmotions && e.sentimentAnalysis.subEmotions.some(s => s.toLowerCase().includes(q)))
        ) : false;
        const cardsMatch = e.attachedMacCards ? e.attachedMacCards.some(c =>
          c.name.toLowerCase().includes(q) ||
          c.archetype.toLowerCase().includes(q) ||
          c.deckTitle.toLowerCase().includes(q) ||
          (c.metaphor && c.metaphor.toLowerCase().includes(q)) ||
          (c.resourceGift && c.resourceGift.toLowerCase().includes(q))
        ) : false;
        const aiMatch = e.aiSynthesis ? e.aiSynthesis.text.toLowerCase().includes(q) : false;
        const dateMatch = e.dateFormatted.toLowerCase().includes(q) || (e.dateOnly && e.dateOnly.toLowerCase().includes(q));
        const cosmicMatch = e.cosmicContext ? (
          e.cosmicContext.planetaryDay.toLowerCase().includes(q) ||
          e.cosmicContext.cosmicPhase.toLowerCase().includes(q)
        ) : false;

        return titleMatch || contentMatch || realizationMatch || actionMatch || tagsMatch || sentimentMatch || cardsMatch || aiMatch || dateMatch || cosmicMatch;
      });
    }

    // 2. Date Filtering (Today, Yesterday, 7d, 30d, This Month, Exact Date, Date Range)
    if (filterDateMode === 'today') {
      const todayStr = new Date().toISOString().slice(0, 10);
      list = list.filter(e => e.dateOnly === todayStr || new Date(e.timestamp).toISOString().slice(0, 10) === todayStr);
    } else if (filterDateMode === 'yesterday') {
      const yesterday = new Date(Date.now() - 86400000).toISOString().slice(0, 10);
      list = list.filter(e => e.dateOnly === yesterday || new Date(e.timestamp).toISOString().slice(0, 10) === yesterday);
    } else if (filterDateMode === '7d') {
      const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
      list = list.filter(e => e.timestamp >= cutoff);
    } else if (filterDateMode === '30d') {
      const cutoff = Date.now() - 30 * 24 * 3600 * 1000;
      list = list.filter(e => e.timestamp >= cutoff);
    } else if (filterDateMode === 'this_month') {
      const now = new Date();
      const curYear = now.getFullYear();
      const curMonth = now.getMonth();
      list = list.filter(e => {
        const d = new Date(e.timestamp);
        return d.getFullYear() === curYear && d.getMonth() === curMonth;
      });
    } else if (filterDateMode === 'exact' && filterExactDate) {
      list = list.filter(e => e.dateOnly === filterExactDate || new Date(e.timestamp).toISOString().slice(0, 10) === filterExactDate);
    } else if (filterDateMode === 'range') {
      if (filterDateFrom) {
        list = list.filter(e => (e.dateOnly && e.dateOnly >= filterDateFrom) || new Date(e.timestamp).toISOString().slice(0, 10) >= filterDateFrom);
      }
      if (filterDateTo) {
        list = list.filter(e => (e.dateOnly && e.dateOnly <= filterDateTo) || new Date(e.timestamp).toISOString().slice(0, 10) <= filterDateTo);
      }
    }

    // 3. Category Filter
    if (filterCategory !== 'all') {
      list = list.filter(e => e.category === filterCategory);
    }

    // 4. Sentiment Filter
    if (filterSentiment !== 'all') {
      list = list.filter(e => {
        const s = e.sentimentAnalysis?.sentiment || performClientSentimentAnalysis(e.content, e.title).sentiment;
        return s === filterSentiment;
      });
    }

    // 5. Alignment Tier
    if (filterTier !== 'all') {
      if (filterTier === 'supremacy') list = list.filter(e => e.alignmentSnapshot.score >= 95);
      else if (filterTier === 'coherent') list = list.filter(e => e.alignmentSnapshot.score >= 80 && e.alignmentSnapshot.score < 95);
      else if (filterTier === 'harmonic') list = list.filter(e => e.alignmentSnapshot.score >= 50 && e.alignmentSnapshot.score < 80);
      else if (filterTier === 'lower') list = list.filter(e => e.alignmentSnapshot.score < 50);
    }

    // 6. Sorting
    list.sort((a, b) => {
      if (sortBy === 'newest') return b.timestamp - a.timestamp;
      if (sortBy === 'oldest') return a.timestamp - b.timestamp;
      if (sortBy === 'score_desc') return b.alignmentSnapshot.score - a.alignmentSnapshot.score;
      if (sortBy === 'resonance_desc') return b.moodResonance - a.moodResonance;
      return 0;
    });

    return list;
  }, [entries, searchQuery, filterDateMode, filterExactDate, filterDateFrom, filterDateTo, filterCategory, filterSentiment, filterTier, sortBy]);

  // Analytics Data Calculation
  const analyticsData = useMemo(() => {
    // 1. Chronological correlation data (Score vs Resonance)
    const sortedChrono = [...entries].sort((a, b) => a.timestamp - b.timestamp);
    const correlationTrend = sortedChrono.map((e, idx) => ({
      name: e.dateOnly.slice(5) || `Запись ${idx + 1}`,
      alignmentScore: e.alignmentSnapshot.score,
      moodResonanceScaled: e.moodResonance * 10, // Scale 1-10 to 10-100 for easy comparison
      hz: e.alignmentSnapshot.resonantHz,
      title: e.title
    }));

    // 2. Category distribution
    const catCounts: Record<string, number> = {};
    entries.forEach(e => {
      catCounts[e.category] = (catCounts[e.category] || 0) + 1;
    });
    const categoryStats = JOURNAL_CATEGORIES.map(c => ({
      name: c.label.split(' ')[1] || c.label,
      count: catCounts[c.id] || 0,
      color: c.color
    }));

    // 3. Sentiment Distribution & Cross-Metrics
    const sentimentCounts: Record<JournalSentimentType, number> = {
      'Reflective': 0,
      'Gratitude-Focused': 0,
      'Growth-Oriented': 0
    };
    const sentimentScores: Record<JournalSentimentType, { totalScore: number; totalResonance: number; count: number }> = {
      'Reflective': { totalScore: 0, totalResonance: 0, count: 0 },
      'Gratitude-Focused': { totalScore: 0, totalResonance: 0, count: 0 },
      'Growth-Oriented': { totalScore: 0, totalResonance: 0, count: 0 }
    };

    entries.forEach(e => {
      const sType: JournalSentimentType = e.sentimentAnalysis?.sentiment || performClientSentimentAnalysis(e.content, e.title).sentiment;
      if (sentimentCounts[sType] !== undefined) {
        sentimentCounts[sType] += 1;
        sentimentScores[sType].totalScore += e.alignmentSnapshot.score;
        sentimentScores[sType].totalResonance += e.moodResonance;
        sentimentScores[sType].count += 1;
      }
    });

    const sentimentStats = (['Reflective', 'Gratitude-Focused', 'Growth-Oriented'] as JournalSentimentType[]).map(key => {
      const meta = SENTIMENT_META[key];
      const count = sentimentCounts[key];
      const pct = entries.length > 0 ? Math.round((count / entries.length) * 100) : 0;
      const avgScore = sentimentScores[key].count > 0 ? Math.round(sentimentScores[key].totalScore / sentimentScores[key].count) : 0;
      const avgRes = sentimentScores[key].count > 0 ? (sentimentScores[key].totalResonance / sentimentScores[key].count).toFixed(1) : '0.0';

      return {
        key,
        name: key,
        labelRu: meta.labelRu,
        icon: meta.icon,
        count,
        percentage: pct,
        color: meta.color,
        avgAlignmentScore: avgScore,
        avgResonance: avgRes,
        archetype: meta.archetypeKeyword
      };
    });

    // Determine Dominant Sentiment
    const dominantSentiment = [...sentimentStats].sort((a, b) => b.count - a.count)[0];

    // 4. Archetype frequency
    const cardFreq: Record<string, { count: number; name: string; color: string; symbol: string }> = {};
    entries.forEach(e => {
      e.attachedMacCards.forEach(c => {
        if (!cardFreq[c.cardId]) {
          cardFreq[c.cardId] = { count: 0, name: c.name, color: c.color, symbol: c.symbol };
        }
        cardFreq[c.cardId].count += 1;
      });
    });
    const topCards = Object.values(cardFreq).sort((a, b) => b.count - a.count).slice(0, 5);

    // 5. Overall metrics
    const totalCount = entries.length;
    const avgScore = totalCount > 0 ? Math.round(entries.reduce((sum, e) => sum + e.alignmentSnapshot.score, 0) / totalCount) : 0;
    const avgResonance = totalCount > 0 ? (entries.reduce((sum, e) => sum + e.moodResonance, 0) / totalCount).toFixed(1) : '0.0';

    return {
      correlationTrend,
      categoryStats,
      sentimentStats,
      dominantSentiment,
      topCards,
      totalCount,
      avgScore,
      avgResonance
    };
  }, [entries]);

  return (
    <section id="quantumJournalSec" className="panel sec reveal in" style={{ marginBottom: '32px', position: 'relative' }}>
      {/* Toast Notification Popup */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            style={{
              position: 'fixed',
              top: '80px',
              right: '24px',
              zIndex: 9999,
              background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.96) 0%, rgba(6, 12, 22, 0.98) 100%)',
              border: '1.5px solid var(--gold)',
              boxShadow: '0 12px 36px rgba(0,0,0,0.6), 0 0 20px rgba(232, 180, 90, 0.35)',
              borderRadius: '10px',
              padding: '12px 18px',
              color: '#fff',
              fontSize: '13px',
              fontWeight: 600,
              display: 'flex',
              alignItems: 'center',
              gap: '10px'
            }}
          >
            <span>✨</span>
            <span>{toastMessage}</span>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Header Ribbon */}
      <div className="sec-head" style={{ borderBottom: '1px solid var(--line2)', paddingBottom: '16px', marginBottom: '20px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <span style={{ fontSize: '26px', filter: 'drop-shadow(0 0 10px #ffd700)' }}>📖</span>
              <h2 style={{ fontSize: '20px', fontWeight: 800, margin: 0, color: '#fff', letterSpacing: '0.04em' }}>
                КВАНТОВЫЙ ДНЕВНИК ХРОНИК
              </h2>
              <span
                style={{
                  fontSize: '10.5px',
                  fontFamily: 'var(--font-mono)',
                  padding: '2px 9px',
                  borderRadius: '12px',
                  background: 'rgba(232, 180, 90, 0.15)',
                  border: '1px solid rgba(232, 180, 90, 0.4)',
                  color: 'var(--gold)',
                  fontWeight: 700
                }}
              >
                AUTO-TAGGED · MAC & ALIGNMENT
              </span>
            </div>
            <p style={{ fontSize: '12px', color: 'var(--txt-dim)', margin: '4px 0 0 36px', maxWidth: '680px', lineHeight: 1.5 }}>
              Ежедневная летопись инсайтов и квантовых сонастроек. Каждая запись автоматически снабжается вашим живым
              <strong> Quantum Alignment Score</strong>, частотой в Гц и выбранными <strong>архетипами МАК</strong> для создания глубокого исторического контекста.
            </p>
          </div>

          {/* Live System State Indicators */}
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', flexWrap: 'wrap' }}>
            {/* Live Alignment Score Pill */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                padding: '6px 12px',
                borderRadius: '20px',
                background: 'rgba(0,0,0,0.5)',
                border: `1.5px solid ${liveAlignment.tierColor}`,
                boxShadow: `0 0 14px ${liveAlignment.tierColor}30`
              }}
              title="Текущий живой Quantum Alignment Score оператора"
            >
              <span style={{ fontSize: '13px' }}>🎯</span>
              <div style={{ fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: liveAlignment.tierColor, fontWeight: 800 }}>{liveAlignment.score}%</span>
                <span style={{ color: 'var(--txt-dim)', marginLeft: '4px' }}>({liveAlignment.resonantHz} Гц)</span>
              </div>
            </div>

            {/* Total Entries Count */}
            <div
              style={{
                padding: '6px 12px',
                borderRadius: '20px',
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid var(--line2)',
                fontSize: '11px',
                fontFamily: 'var(--font-mono)',
                color: 'var(--cyan)'
              }}
            >
              📜 {entries.length} {entries.length === 1 ? 'запись' : entries.length < 5 ? 'записи' : 'записей'}
            </div>
          </div>
        </div>

        {/* Soundscape Bioacoustic Player Embedded in Header */}
        <div style={{ marginTop: '16px' }}>
          <QuantumSoundscapePlayer />
        </div>

        {/* Tab Navigation */}
        <div style={{ display: 'flex', gap: '8px', marginTop: '18px', flexWrap: 'wrap' }}>
          {[
            { id: 'composer', label: '✍️ Новая Летопись', count: undefined },
            { id: 'timeline', label: '📜 Хроники Поля (Лента)', count: entries.length },
            { id: 'graph', label: '🌌 Созвездие (Граф)', count: undefined },
            { id: 'habits', label: '⚡ Привычки & Стрики', count: undefined },
            { id: 'analytics', label: '📊 Аналитика & Теплокарта', count: undefined },
            { id: 'pranayama_geometry', label: '🫁 Пранаяма & Мандалы', count: undefined },
            { id: 'ai_mirror', label: '🔮 ИИ-Зеркало Ментора', count: undefined },
            { id: 'rituals_vault', label: '⚡ Ритуалы & Хранилище', count: undefined }
          ].map(tab => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveTab(tab.id as any)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                fontSize: '12.5px',
                fontWeight: activeTab === tab.id ? 700 : 500,
                background: activeTab === tab.id
                  ? 'linear-gradient(135deg, rgba(232, 180, 90, 0.25) 0%, rgba(92, 214, 232, 0.12) 100%)'
                  : 'rgba(255, 255, 255, 0.02)',
                border: `1px solid ${activeTab === tab.id ? 'var(--gold)' : 'var(--line2)'}`,
                color: activeTab === tab.id ? 'var(--gold)' : 'var(--txt-dim)',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <span>{tab.label}</span>
              {tab.count !== undefined && (
                <span
                  style={{
                    fontSize: '10px',
                    fontFamily: 'var(--font-mono)',
                    padding: '1px 6px',
                    borderRadius: '10px',
                    background: activeTab === tab.id ? 'var(--gold)' : 'rgba(255,255,255,0.08)',
                    color: activeTab === tab.id ? '#0b111e' : '#fff'
                  }}
                >
                  {tab.count}
                </span>
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ----------------------------------------------------------- */}
      {/* TAB 1: COMPOSER (NEW ENTRY WITH AUTO-TAGS) */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'composer' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          
          {/* AI-DRIVEN PROMPT GENERATOR & QUICK STARTERS */}
          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.09) 0%, rgba(92, 214, 232, 0.06) 50%, rgba(180, 140, 232, 0.08) 100%)',
              border: '1.5px solid rgba(232, 180, 90, 0.45)',
              boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px'
            }}
          >
            {/* Header with Main Generate Prompt Button */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span style={{ fontSize: '22px' }}>✨</span>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--gold)', letterSpacing: '0.04em', textTransform: 'uppercase' }}>
                    Квантовый ИИ-Генератор Интроспекции
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                    Создает точечный глубинный вопрос на основе вашего Quantum Alignment Score ({liveAlignment.score}%) и МАК-карт ({attachedCards.length > 0 ? attachedCards.map(c => `«${c.name}»`).join(', ') : 'без карт'})
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  id="btn-voice-stream-modal"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="btn"
                  style={{
                    padding: '10px 16px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '12px',
                    letterSpacing: '0.02em',
                    background: 'rgba(92, 214, 232, 0.15)',
                    color: 'var(--cyan)',
                    border: '1.5px solid var(--cyan)',
                    boxShadow: '0 0 16px rgba(92, 214, 232, 0.25)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                  title="Надиктовать размышления голосом в реальном времени"
                >
                  <Mic size={14} />
                  <span>ГОЛОСОВОЙ ПОТОК (STT)</span>
                </button>

                {/* Primary Action Button */}
                <button
                  type="button"
                  id="btn-generate-ai-prompt"
                  onClick={() => handleGeneratePrompt()}
                  disabled={isGeneratingPrompt}
                  className="btn btn-primary"
                  style={{
                    padding: '10px 18px',
                    borderRadius: '10px',
                    fontWeight: 800,
                    fontSize: '12.5px',
                    letterSpacing: '0.03em',
                    background: isGeneratingPrompt 
                      ? 'rgba(232, 180, 90, 0.3)' 
                      : 'linear-gradient(135deg, #ffd700 0%, #e8b45a 50%, #5cd6e8 100%)',
                    color: '#0b111e',
                    border: 'none',
                    boxShadow: '0 0 20px rgba(232, 180, 90, 0.5)',
                    cursor: isGeneratingPrompt ? 'wait' : 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    transition: 'all 0.25s ease'
                  }}
                >
                  {isGeneratingPrompt ? (
                    <>
                      <span className="spinner" style={{ width: '14px', height: '14px', border: '2px solid #0b111e', borderTopColor: 'transparent', borderRadius: '50%', display: 'inline-block', animation: 'spin 1s linear infinite' }} />
                      <span>Сонастройка поля и генерация...</span>
                    </>
                  ) : (
                    <>
                      <span>✨</span>
                      <span>СГЕНЕРИРОВАТЬ ПРОМПТ (ИИ)</span>
                      <span style={{ fontSize: '10px', background: 'rgba(0,0,0,0.2)', padding: '2px 6px', borderRadius: '10px', fontWeight: 900 }}>
                        {liveAlignment.score}%
                      </span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* SHOWCASE: Generated Introspective Prompt Card */}
            {generatedPrompt && (
              <div
                style={{
                  padding: '16px 18px',
                  borderRadius: '10px',
                  background: 'rgba(6, 14, 26, 0.95)',
                  border: '1.5px solid rgba(92, 214, 232, 0.6)',
                  boxShadow: '0 0 25px rgba(92, 214, 232, 0.2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '12px',
                  animation: 'fadeIn 0.3s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '16px' }}>🔮</span>
                    <span style={{ fontSize: '13px', fontWeight: 800, color: 'var(--cyan)' }}>
                      {generatedPrompt.promptTitle}
                    </span>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span
                      style={{
                        fontSize: '9.5px',
                        padding: '2px 8px',
                        borderRadius: '10px',
                        background: generatedPrompt.isAiGenerated ? 'rgba(92, 214, 232, 0.15)' : 'rgba(232, 180, 90, 0.15)',
                        color: generatedPrompt.isAiGenerated ? 'var(--cyan)' : 'var(--gold)',
                        border: `1px solid ${generatedPrompt.isAiGenerated ? 'rgba(92, 214, 232, 0.4)' : 'rgba(232, 180, 90, 0.4)'}`,
                        fontFamily: 'var(--font-mono)'
                      }}
                    >
                      {generatedPrompt.isAiGenerated ? '✨ Gemini 3.7 Flash' : '⚡ Offline Synthesizer'}
                    </span>
                    <button
                      type="button"
                      onClick={() => setGeneratedPrompt(null)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--txt-dim)', cursor: 'pointer', fontSize: '14px' }}
                      title="Скрыть промпт"
                    >
                      ✕
                    </button>
                  </div>
                </div>

                {/* Core Question Highlight */}
                <div
                  style={{
                    padding: '12px 14px',
                    borderRadius: '8px',
                    background: 'rgba(0,0,0,0.5)',
                    borderLeft: '4px solid var(--gold)',
                    fontSize: '13.5px',
                    fontWeight: 600,
                    color: '#fff',
                    lineHeight: 1.55
                  }}
                >
                  «{generatedPrompt.promptQuestion}»
                </div>

                {/* Contemplation Angles */}
                {generatedPrompt.contemplationAngles && generatedPrompt.contemplationAngles.length > 0 && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                    <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                      Углы созерцания и развертывания мысли:
                    </span>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '6px' }}>
                      {generatedPrompt.contemplationAngles.map((angle, idx) => (
                        <div
                          key={idx}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid rgba(255,255,255,0.06)',
                            fontSize: '11px',
                            color: '#cbd5e0'
                          }}
                        >
                          <span style={{ color: 'var(--gold)', marginRight: '4px' }}>•</span>
                          <span>{angle}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Starter Seed Opener */}
                {generatedPrompt.starterText && (
                  <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', fontStyle: 'italic', background: 'rgba(0,0,0,0.3)', padding: '6px 10px', borderRadius: '6px' }}>
                    <span style={{ color: 'var(--cyan)', fontWeight: 700, fontStyle: 'normal' }}>Зачин для записи: </span>
                    «{generatedPrompt.starterText}»
                  </div>
                )}

                {/* Tags & Action Bar */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', alignItems: 'center' }}>
                    <span style={{ fontSize: '10px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>Теги:</span>
                    {generatedPrompt.suggestedTags?.map(t => (
                      <span key={t} style={{ fontSize: '10px', padding: '1px 6px', borderRadius: '4px', background: 'rgba(255,255,255,0.05)', color: 'var(--cyan)' }}>
                        {t}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <button
                      type="button"
                      onClick={() => {
                        const copyText = `${generatedPrompt.promptTitle}\n\nВопрос: ${generatedPrompt.promptQuestion}\n\nУглы созерцания:\n${generatedPrompt.contemplationAngles.map(a => `• ${a}`).join('\n')}`;
                        navigator.clipboard.writeText(copyText);
                        showToast('📋 Текст промпта скопирован в буфер!');
                      }}
                      className="btn btn-sm"
                      style={{ fontSize: '11px', padding: '4px 10px', background: 'rgba(255,255,255,0.05)', border: '1px solid var(--line2)', color: '#fff' }}
                      title="Скопировать вопрос"
                    >
                      📋 Копировать
                    </button>

                    <button
                      type="button"
                      onClick={() => handleGeneratePrompt()}
                      disabled={isGeneratingPrompt}
                      className="btn btn-sm"
                      style={{ fontSize: '11px', padding: '4px 10px', background: 'rgba(92, 214, 232, 0.1)', border: '1px solid rgba(92, 214, 232, 0.4)', color: 'var(--cyan)' }}
                      title="Сгенерировать другой вариант"
                    >
                      🔄 Другой вариант
                    </button>

                    <button
                      type="button"
                      onClick={() => handleApplyGeneratedPrompt(generatedPrompt)}
                      className="btn btn-sm btn-primary"
                      style={{
                        fontSize: '11.5px',
                        fontWeight: 800,
                        padding: '5px 14px',
                        background: 'linear-gradient(135deg, #ffd700 0%, #e8b45a 100%)',
                        color: '#0b111e',
                        border: 'none',
                        boxShadow: '0 0 12px rgba(232, 180, 90, 0.4)'
                      }}
                      title="Вставить заголовок, вопрос, зачин и теги в форму записи"
                    >
                      🚀 Применить в Дневник
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* Standard Quick Starters Ribbon */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', paddingTop: '4px' }}>
              <div style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 700 }}>
                ⚡ Или выберите готовый классический шаблон:
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '8px' }}>
                {TEMPLATE_PROMPTS.map(tmpl => (
                  <button
                    key={tmpl.id}
                    type="button"
                    onClick={() => handleApplyTemplate(tmpl)}
                    style={{
                      padding: '8px 10px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.02)',
                      border: '1px solid var(--line2)',
                      color: '#fff',
                      textAlign: 'left',
                      cursor: 'pointer',
                      transition: 'all 0.2s ease',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '3px'
                    }}
                  >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontWeight: 700, fontSize: '11.5px', color: 'var(--gold)' }}>
                      <span>{tmpl.icon}</span>
                      <span>{tmpl.title}</span>
                    </div>
                    <div style={{ fontSize: '10px', color: 'var(--txt-dim)', lineHeight: 1.3 }}>
                      {tmpl.presetTitle.split(':')[1]?.trim() || tmpl.presetTitle}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* AUTO-TAGGING STATUS BANNER */}
          <div
            style={{
              padding: '14px 16px',
              borderRadius: '10px',
              background: 'linear-gradient(90deg, rgba(232, 180, 90, 0.08) 0%, rgba(92, 214, 232, 0.05) 50%, rgba(180, 140, 232, 0.08) 100%)',
              border: '1.5px solid rgba(232, 180, 90, 0.4)',
              boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
              display: 'flex',
              flexDirection: 'column',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ fontSize: '18px' }}>🧬</span>
                <span style={{ fontSize: '12px', fontWeight: 800, color: 'var(--gold)', letterSpacing: '0.05em' }}>
                  АВТОМАТИЧЕСКИЙ КВАНТОВЫЙ КОНТЕКСТ ДНЯ
                </span>
              </div>
              <span style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)' }}>
                Срез будет запечатан в летопись
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '12px' }}>
              {/* Snapshot Pillar 1: Alignment Score Gauge */}
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'rgba(0,0,0,0.5)',
                  border: `1px solid ${liveAlignment.tierColor}60`,
                  display: 'flex',
                  alignItems: 'center',
                  gap: '10px'
                }}
              >
                <div
                  style={{
                    width: '42px',
                    height: '42px',
                    borderRadius: '50%',
                    border: `2px solid ${liveAlignment.tierColor}`,
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    fontWeight: 800,
                    fontSize: '13px',
                    color: liveAlignment.tierColor,
                    background: `${liveAlignment.tierColor}15`,
                    flexShrink: 0
                  }}
                >
                  {liveAlignment.score}%
                </div>
                <div>
                  <div style={{ fontSize: '11px', fontWeight: 700, color: '#fff' }}>
                    {liveAlignment.tierName}
                  </div>
                  <div style={{ fontSize: '10px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                    {liveAlignment.resonantHz} Гц · 5 столпов поля
                  </div>
                </div>
              </div>

              {/* Snapshot Pillar 2: Attached MAC Cards */}
              <div
                style={{
                  padding: '10px 12px',
                  borderRadius: '8px',
                  background: 'rgba(0,0,0,0.5)',
                  border: '1px solid var(--line2)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '6px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '11px', fontWeight: 700, color: '#5cd6e8' }}>
                    🎴 Прикрепленные МАК-Карты ({attachedCards.length}):
                  </span>
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={() => setIsMultiSpreadModalOpen(true)}
                      style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.25) 0%, rgba(180, 140, 232, 0.2) 100%)',
                        border: '1px solid var(--gold)',
                        color: 'var(--gold)',
                        fontWeight: 700,
                        cursor: 'pointer'
                      }}
                      title="Выполнить структурированный расклад карт (Триединство, Элементы, Инсайт)"
                    >
                      🔮 Сделать Расклад
                    </button>

                    <button
                      type="button"
                      onClick={() => setIsCardPickerOpen(true)}
                      style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '4px',
                        background: 'rgba(92, 214, 232, 0.15)',
                        border: '1px solid rgba(92, 214, 232, 0.4)',
                        color: 'var(--cyan)',
                        cursor: 'pointer'
                      }}
                    >
                      + Выбрать карту
                    </button>
                  </div>
                </div>

                {attachedCards.length === 0 ? (
                  <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>
                    Нет прикрепленных карт. Нажмите «+ Добавить», чтобы выбрать архетип.
                  </div>
                ) : (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
                    {attachedCards.map(c => (
                      <div
                        key={c.cardId}
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          gap: '6px',
                          padding: '3px 8px',
                          borderRadius: '6px',
                          background: `${c.color}15`,
                          border: `1px solid ${c.color}50`,
                          fontSize: '11px'
                        }}
                      >
                        <span>{c.symbol}</span>
                        <span
                          style={{ color: c.color, fontWeight: 700, cursor: 'pointer' }}
                          onClick={() => setInspectCard(c)}
                          title="Посмотреть подробный разбор карты"
                        >
                          {c.name}
                        </span>
                        <span style={{ fontSize: '9px', color: 'var(--txt-dim)' }}>({c.positionTitle || 'Фокус'})</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachedCard(c.cardId)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: 'var(--txt-dim)',
                            cursor: 'pointer',
                            padding: '0 2px',
                            fontSize: '11px'
                          }}
                          title="Открепить"
                        >
                          ×
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* MAIN REFLECTION FORM */}
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '16px',
              padding: '18px',
              borderRadius: '12px',
              background: 'rgba(6, 14, 26, 0.9)',
              border: '1px solid var(--line2)'
            }}
          >
            {/* Row 1: Title & Category */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', marginBottom: '6px', textTransform: 'uppercase' }}>
                  Название записи:
                </label>
                <input
                  type="text"
                  value={formTitle}
                  onChange={e => setFormTitle(e.target.value)}
                  placeholder="Например: «Квантовый Вектор: Сонастройка с Истиной и Прорыв»"
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.6)',
                    border: '1px solid var(--line)',
                    borderRadius: '8px',
                    color: '#fff',
                    padding: '10px 12px',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', marginBottom: '6px', textTransform: 'uppercase' }}>
                  Категория Летописи:
                </label>
                <select
                  value={formCategory}
                  onChange={e => setFormCategory(e.target.value as any)}
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.6)',
                    border: '1px solid var(--line)',
                    borderRadius: '8px',
                    color: '#fff',
                    padding: '10px 12px',
                    fontSize: '13px',
                    outline: 'none'
                  }}
                >
                  {JOURNAL_CATEGORIES.map(c => (
                    <option key={c.id} value={c.id} style={{ background: '#0b111e', color: '#fff' }}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            {/* Row 2: Mood / Resonance Slider (1 to 10) */}
            <div style={{ padding: '12px 14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                <span style={{ fontSize: '11.5px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', fontWeight: 700 }}>
                  Уровень Резонанса & Когерентности:
                </span>
                <span style={{ fontSize: '12px', color: formMoodResonance >= 8 ? '#ffd700' : formMoodResonance >= 5 ? '#5cd6e8' : '#f2789f', fontWeight: 800 }}>
                  {formMoodResonance} / 10 · {formMoodResonance >= 9 ? '👑 Абсолютная Суперпозиция' : formMoodResonance >= 7 ? '✨ Высокая Когерентность' : formMoodResonance >= 5 ? '⚖️ Нейтральная Стабильность' : '🌧️ Энтропия / Напряжение'}
                </span>
              </div>
              <input
                type="range"
                min="1"
                max="10"
                value={formMoodResonance}
                onChange={e => setFormMoodResonance(parseInt(e.target.value, 10))}
                style={{ width: '100%', accentColor: 'var(--gold)', cursor: 'pointer' }}
              />
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '4px' }}>
                <span>1 (Хаос / Спад)</span>
                <span>5 (Баланс)</span>
                <span>10 (Квантовый Экстаз)</span>
              </div>
            </div>

            {/* Row 3: Main Reflection Content Rich Text Editor */}
            <div>
              <QuantumRichEditor
                value={formContent}
                onChange={setFormContent}
                placeholder="Зафиксируйте ход мыслей, ощущения в теле, прозрения, синхроничности дня или глубинный диалог с архетипом карты..."
                label="Текст Ежедневного Размышления"
                onGenerateAiPrompt={() => handleGeneratePrompt()}
                isGeneratingPrompt={isGeneratingPrompt}
              />
            </div>

            {/* Row 4: Core Realization (Golden Seed) & Action Step */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
              <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(232, 180, 90, 0.05)', border: '1px solid rgba(232, 180, 90, 0.3)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 700 }}>
                  <span>💎</span>
                  <span>Главное Осознание / Афоризм Дня:</span>
                </label>
                <input
                  type="text"
                  value={formRealization}
                  onChange={e => setFormRealization(e.target.value)}
                  placeholder="Ключевая мысль в одно предложение..."
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid var(--line2)',
                    borderRadius: '6px',
                    color: '#fff',
                    padding: '8px 10px',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
              </div>

              <div style={{ padding: '12px', borderRadius: '8px', background: 'rgba(92, 214, 232, 0.05)', border: '1px solid rgba(92, 214, 232, 0.3)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', marginBottom: '6px', textTransform: 'uppercase', fontWeight: 700 }}>
                  <span>🗝️</span>
                  <span>Квантовое Действие на 24 часа:</span>
                </label>
                <input
                  type="text"
                  value={formActionStep}
                  onChange={e => setFormActionStep(e.target.value)}
                  placeholder="Одно точечное физическое действие для закрепления инсайта..."
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid var(--line2)',
                    borderRadius: '6px',
                    color: '#fff',
                    padding: '8px 10px',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />
              </div>
            </div>

            {/* Row 5: Tags Section */}
            <div>
              <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)', marginBottom: '6px' }}>
                ТЕГИ И КЛЮЧЕВЫЕ СЛОВА:
              </label>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', alignItems: 'center' }}>
                {formTags.map(tag => (
                  <span
                    key={tag}
                    style={{
                      fontSize: '11px',
                      padding: '2px 8px',
                      borderRadius: '12px',
                      background: 'rgba(255, 215, 0, 0.1)',
                      border: '1px solid rgba(255, 215, 0, 0.3)',
                      color: 'var(--gold)',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span>{tag}</span>
                    <button
                      type="button"
                      onClick={() => handleRemoveTag(tag)}
                      style={{ background: 'transparent', border: 'none', color: 'var(--txt-dim)', cursor: 'pointer', fontSize: '10px' }}
                    >
                      ×
                    </button>
                  </span>
                ))}

                <div style={{ display: 'flex', gap: '4px' }}>
                  <input
                    type="text"
                    value={tagInput}
                    onChange={e => setTagInput(e.target.value)}
                    onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); handleAddTag(tagInput); } }}
                    placeholder="+ тег (Enter)"
                    style={{
                      background: 'rgba(0,0,0,0.4)',
                      border: '1px solid var(--line2)',
                      borderRadius: '12px',
                      color: '#fff',
                      padding: '2px 8px',
                      fontSize: '11px',
                      outline: 'none',
                      width: '100px'
                    }}
                  />
                  {tagInput && (
                    <button
                      type="button"
                      onClick={() => handleAddTag(tagInput)}
                      style={{ padding: '2px 8px', borderRadius: '12px', background: 'var(--gold)', color: '#000', fontSize: '10px', fontWeight: 700, border: 'none', cursor: 'pointer' }}
                    >
                      +
                    </button>
                  )}
                </div>

                {/* Popular Quick Tags */}
                <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap', marginLeft: '8px' }}>
                  {['#дхарма', '#прорыв', '#синхроничность', '#исцеление', '#изобилие', '#тень'].map(qt => (
                    !formTags.includes(qt) && (
                      <button
                        key={qt}
                        type="button"
                        onClick={() => handleAddTag(qt)}
                        style={{
                          fontSize: '10px',
                          padding: '1px 6px',
                          borderRadius: '8px',
                          background: 'rgba(255,255,255,0.03)',
                          border: '1px solid var(--line2)',
                          color: 'var(--txt-dim)',
                          cursor: 'pointer'
                        }}
                      >
                        {qt}
                      </button>
                    )
                  ))}
                </div>
              </div>
            </div>

            {/* Row 6: Live AI-Driven Sentiment Analysis Widget */}
            {sentimentDraft && (
              <motion.div
                initial={{ opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(10, 20, 36, 0.95) 0%, rgba(6, 12, 22, 0.98) 100%)',
                  border: `1.5px solid ${SENTIMENT_META[sentimentDraft.sentiment]?.color || '#ffd700'}60`,
                  boxShadow: `0 0 20px ${SENTIMENT_META[sentimentDraft.sentiment]?.color || '#ffd700'}20`,
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                {/* Sentiment Header & Quick Overrides */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>{SENTIMENT_META[sentimentDraft.sentiment]?.icon}</span>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)', textTransform: 'uppercase' }}>
                          ИИ-КЛАССИФИКАЦИЯ ТОНАЛЬНОСТИ:
                        </span>
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: 800,
                            color: SENTIMENT_META[sentimentDraft.sentiment]?.color,
                            padding: '2px 8px',
                            borderRadius: '12px',
                            background: `${SENTIMENT_META[sentimentDraft.sentiment]?.color}20`,
                            border: `1px solid ${SENTIMENT_META[sentimentDraft.sentiment]?.color}60`
                          }}
                        >
                          {sentimentDraft.sentiment} ({sentimentDraft.sentimentRu})
                        </span>
                        <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', fontWeight: 700 }}>
                          {Math.round(sentimentDraft.confidence * 100)}%
                        </span>
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                        {sentimentDraft.isAiGenerated ? '✨ Глубокий синтез нейросети Gemini 3.7' : '⚡ Мгновенный семантический анализ'}
                      </div>
                    </div>
                  </div>

                  {/* Quick Sentiment Switcher Pills */}
                  <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                    {(['Reflective', 'Gratitude-Focused', 'Growth-Oriented'] as JournalSentimentType[]).map(key => {
                      const meta = SENTIMENT_META[key];
                      const isSelected = sentimentDraft.sentiment === key;
                      return (
                        <button
                          key={key}
                          type="button"
                          onClick={() => handleSelectSentimentOverride(key)}
                          style={{
                            padding: '4px 8px',
                            borderRadius: '14px',
                            fontSize: '10.5px',
                            fontWeight: isSelected ? 800 : 500,
                            background: isSelected ? `${meta.color}25` : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${isSelected ? meta.color : 'var(--line2)'}`,
                            color: isSelected ? meta.color : 'var(--txt-dim)',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                          title={`Установить тональность: ${meta.labelRu}`}
                        >
                          <span>{meta.icon}</span> <span>{key.split('-')[0]}</span>
                        </button>
                      );
                    })}

                    <button
                      type="button"
                      onClick={handleTriggerAiSentiment}
                      disabled={isAnalyzingSentiment}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '14px',
                        fontSize: '10px',
                        background: 'rgba(180, 140, 232, 0.15)',
                        border: '1px solid rgba(180, 140, 232, 0.4)',
                        color: '#b48ce8',
                        cursor: 'pointer'
                      }}
                      title="Принудительно запросить анализ тональности через Gemini"
                    >
                      {isAnalyzingSentiment ? '⏳' : '🔮 ИИ'}
                    </button>
                  </div>
                </div>

                {/* Energy Vector Spectral Bar */}
                {sentimentDraft.energyVector && (
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)', marginBottom: '4px' }}>
                      <span style={{ color: '#b48ce8' }}>🪞 Reflective: {sentimentDraft.energyVector.reflective}%</span>
                      <span style={{ color: '#46c39d' }}>🙏 Gratitude: {sentimentDraft.energyVector.gratitude}%</span>
                      <span style={{ color: '#ffd700' }}>🌱 Growth: {sentimentDraft.energyVector.growth}%</span>
                    </div>
                    <div style={{ height: '5px', borderRadius: '3px', background: 'rgba(255,255,255,0.08)', display: 'flex', overflow: 'hidden' }}>
                      <div style={{ width: `${sentimentDraft.energyVector.reflective}%`, background: '#b48ce8' }} />
                      <div style={{ width: `${sentimentDraft.energyVector.gratitude}%`, background: '#46c39d' }} />
                      <div style={{ width: `${sentimentDraft.energyVector.growth}%`, background: '#ffd700' }} />
                    </div>
                  </div>
                )}

                {/* Sub-emotions & Rationale */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ fontSize: '11px', color: '#cbd5e0', fontStyle: 'italic', maxWidth: '600px' }}>
                    «{sentimentDraft.rationale}»
                  </div>
                  {sentimentDraft.subEmotions && sentimentDraft.subEmotions.length > 0 && (
                    <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                      {sentimentDraft.subEmotions.map(sub => (
                        <span
                          key={sub}
                          style={{
                            fontSize: '9.5px',
                            padding: '1px 6px',
                            borderRadius: '8px',
                            background: 'rgba(255,255,255,0.05)',
                            color: 'var(--txt-dim)',
                            border: '1px solid var(--line2)'
                          }}
                        >
                          #{sub}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </motion.div>
            )}

            {/* AI Draft Synthesis Display if generated */}
            {aiSynthesisDraft && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(180, 140, 232, 0.12) 0%, rgba(92, 214, 232, 0.08) 100%)',
                  border: '1px solid rgba(180, 140, 232, 0.4)',
                  boxShadow: '0 0 20px rgba(180, 140, 232, 0.2)'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', fontWeight: 800, color: '#b48ce8' }}>
                    <span>🔮</span>
                    <span>КВАНТОВЫЙ ИИ-СИНТЕЗ ХРОНИКИ:</span>
                  </div>
                  <span style={{ fontSize: '10px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                    Gemini 3.7 Flash
                  </span>
                </div>
                <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                  {aiSynthesisDraft}
                </div>
              </motion.div>
            )}

            {/* Form Actions */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginTop: '8px' }}>
              <button
                type="button"
                onClick={handleGenerateAiSynthesis}
                disabled={isAiGenerating || !formContent.trim()}
                className="btn btn-sm"
                style={{
                  borderColor: 'rgba(180, 140, 232, 0.5)',
                  color: '#b48ce8',
                  background: 'rgba(180, 140, 232, 0.1)',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <span>{isAiGenerating ? '⏳ Квантовый анализ...' : '🔮 ИИ-Синтез & Коан'}</span>
              </button>

              <div style={{ display: 'flex', gap: '10px' }}>
                <button
                  type="button"
                  onClick={() => {
                    setFormTitle('');
                    setFormContent('');
                    setFormRealization('');
                    setFormActionStep('');
                    setAiSynthesisDraft(null);
                  }}
                  className="btn btn-sm"
                  style={{ color: 'var(--txt-dim)' }}
                >
                  Очистить
                </button>

                <button
                  type="button"
                  onClick={handleSaveEntry}
                  className="btn gold"
                  style={{
                    padding: '9px 24px',
                    fontSize: '13px',
                    fontWeight: 700,
                    boxShadow: '0 0 20px rgba(255, 215, 0, 0.35)',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>💾 Зафиксировать в Хрониках (+10 ◈)</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 2: TIMELINE / HISTORICAL STREAM */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'timeline' && (
        <div>
          {/* Search, Date Filter, Categories & Export Ribbon */}
          <div
            style={{
              padding: '16px',
              borderRadius: '12px',
              background: 'linear-gradient(180deg, rgba(10, 20, 36, 0.95) 0%, rgba(6, 14, 26, 0.9) 100%)',
              border: '1px solid var(--line2)',
              marginBottom: '20px',
              display: 'flex',
              flexDirection: 'column',
              gap: '14px',
              boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
            }}
          >
            {/* Top Row: Search Input & Export / Voice Controls */}
            <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between' }}>
              <div style={{ flex: '1 1 320px', position: 'relative' }}>
                <Search
                  size={15}
                  style={{
                    position: 'absolute',
                    left: '12px',
                    top: '50%',
                    transform: 'translateY(-50%)',
                    color: searchQuery ? 'var(--gold)' : 'var(--txt-dim)',
                    pointerEvents: 'none'
                  }}
                />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={e => setSearchQuery(e.target.value)}
                  placeholder="🔍 Поиск по ключевым словам, инсайтам, тегам, картам или дате..."
                  style={{
                    width: '100%',
                    background: 'rgba(0, 0, 0, 0.65)',
                    border: searchQuery ? '1px solid rgba(232, 180, 90, 0.6)' : '1px solid var(--line)',
                    borderRadius: '8px',
                    color: '#fff',
                    padding: '9px 34px 9px 34px',
                    fontSize: '12.5px',
                    outline: 'none',
                    transition: 'border-color 0.2s ease, box-shadow 0.2s ease',
                    boxShadow: searchQuery ? '0 0 12px rgba(232, 180, 90, 0.15)' : 'none'
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: '10px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'rgba(255,255,255,0.1)',
                      border: 'none',
                      color: '#fff',
                      width: '18px',
                      height: '18px',
                      borderRadius: '50%',
                      fontSize: '11px',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      cursor: 'pointer'
                    }}
                    title="Очистить поисковый запрос"
                  >
                    ×
                  </button>
                )}
              </div>

              {/* Export / Import & Voice Controls */}
              <div style={{ display: 'flex', gap: '6px', alignItems: 'center', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  id="btn-timeline-voice-stream"
                  onClick={() => setIsVoiceModalOpen(true)}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '6px 12px',
                    background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.25) 0%, rgba(92, 214, 232, 0.2) 100%)',
                    color: 'var(--gold)',
                    border: '1px solid var(--gold)',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '5px'
                  }}
                  title="Создать запись без рук через Web Speech API и получить Quantum Insight"
                >
                  <Mic size={13} />
                  <span>🎙️ Hands-Free Запись</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportJson}
                  className="btn btn-sm"
                  style={{ fontSize: '11px', padding: '6px 10px' }}
                  title="Экспорт резервной копии всех записей в JSON"
                >
                  <span>📥 JSON</span>
                </button>
                <button
                  type="button"
                  onClick={handleExportMarkdown}
                  className="btn btn-sm"
                  style={{ fontSize: '11px', padding: '6px 10px', color: 'var(--cyan)' }}
                  title="Экспорт дневника в красивый Markdown"
                >
                  <span>📄 Markdown</span>
                </button>
                <button
                  type="button"
                  onClick={() => importFileRef.current?.click()}
                  className="btn btn-sm"
                  style={{ fontSize: '11px', padding: '6px 10px' }}
                  title="Импорт записей из JSON"
                >
                  <span>📤 Импорт</span>
                </button>
                <input
                  type="file"
                  ref={importFileRef}
                  onChange={handleImportJson}
                  accept=".json"
                  style={{ display: 'none' }}
                />
              </div>
            </div>

            {/* Quick Popular Keywords & Tags Chips */}
            {popularJournalTags.length > 0 && (
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '4px' }}>
                  <Tag size={11} />
                  <span>Быстрые теги:</span>
                </span>
                {popularJournalTags.map(({ tag, count }) => {
                  const isTagActive = searchQuery.toLowerCase().includes(tag.toLowerCase());
                  return (
                    <button
                      key={tag}
                      type="button"
                      onClick={() => {
                        if (isTagActive) {
                          setSearchQuery('');
                        } else {
                          setSearchQuery(tag);
                        }
                      }}
                      style={{
                        padding: '2px 8px',
                        borderRadius: '12px',
                        fontSize: '10px',
                        fontFamily: 'var(--font-mono)',
                        background: isTagActive ? 'rgba(232, 180, 90, 0.3)' : 'rgba(255, 255, 255, 0.04)',
                        border: `1px solid ${isTagActive ? 'var(--gold)' : 'rgba(255, 255, 255, 0.1)'}`,
                        color: isTagActive ? 'var(--gold)' : '#a0aec0',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '3px'
                      }}
                      title={`Фильтровать по тегу ${tag}`}
                    >
                      <span>{tag}</span>
                      <span style={{ opacity: 0.6 }}>({count})</span>
                    </button>
                  );
                })}
              </div>
            )}

            {/* Date Filtering Bar */}
            <div
              style={{
                display: 'flex',
                flexDirection: 'column',
                gap: '8px',
                paddingTop: '10px',
                borderTop: '1px solid rgba(255,255,255,0.06)'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', display: 'flex', alignItems: 'center', gap: '4px', textTransform: 'uppercase' }}>
                    <CalendarDays size={12} color="var(--cyan)" />
                    <span>Фильтр по дате:</span>
                  </span>

                  {/* Date Mode Presets */}
                  <div style={{ display: 'flex', gap: '4px', flexWrap: 'wrap' }}>
                    {[
                      { id: 'all', label: 'Все даты' },
                      { id: 'today', label: 'Сегодня' },
                      { id: 'yesterday', label: 'Вчера' },
                      { id: '7d', label: '7 дней' },
                      { id: '30d', label: '30 дней' },
                      { id: 'this_month', label: 'Этот месяц' },
                      { id: 'exact', label: '📅 Выбрать день' },
                      { id: 'range', label: '🗓️ Диапазон дат' }
                    ].map(preset => {
                      const isSelected = filterDateMode === preset.id;
                      return (
                        <button
                          key={preset.id}
                          type="button"
                          onClick={() => {
                            setFilterDateMode(preset.id as any);
                            if (preset.id === 'exact' && !filterExactDate) {
                              setFilterExactDate(new Date().toISOString().slice(0, 10));
                            }
                            if (preset.id === 'range') {
                              if (!filterDateFrom) {
                                const d = new Date();
                                d.setDate(d.getDate() - 14);
                                setFilterDateFrom(d.toISOString().slice(0, 10));
                              }
                              if (!filterDateTo) {
                                setFilterDateTo(new Date().toISOString().slice(0, 10));
                              }
                            }
                          }}
                          style={{
                            padding: '3px 8px',
                            borderRadius: '12px',
                            fontSize: '10.5px',
                            fontWeight: isSelected ? 700 : 500,
                            background: isSelected ? 'rgba(92, 214, 232, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                            border: `1px solid ${isSelected ? 'var(--cyan)' : 'var(--line2)'}`,
                            color: isSelected ? 'var(--cyan)' : 'var(--txt-dim)',
                            cursor: 'pointer',
                            transition: 'all 0.15s ease'
                          }}
                        >
                          {preset.label}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Sort selector */}
                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>Сортировка:</span>
                  <select
                    value={sortBy}
                    onChange={e => setSortBy(e.target.value as any)}
                    style={{
                      background: 'rgba(0,0,0,0.6)',
                      border: '1px solid var(--line2)',
                      borderRadius: '6px',
                      color: '#fff',
                      padding: '3px 8px',
                      fontSize: '11px',
                      outline: 'none'
                    }}
                  >
                    <option value="newest">Сначала новые</option>
                    <option value="oldest">Сначала старые</option>
                    <option value="score_desc">По Quantum Score</option>
                    <option value="resonance_desc">По Резонансу</option>
                  </select>
                </div>
              </div>

              {/* Exact Date Picker Input */}
              {filterDateMode === 'exact' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: 'rgba(92, 214, 232, 0.08)',
                    border: '1px solid rgba(92, 214, 232, 0.25)',
                    flexWrap: 'wrap'
                  }}
                >
                  <span style={{ fontSize: '11px', color: 'var(--cyan)', fontWeight: 600 }}>Выберите точную дату:</span>
                  <input
                    type="date"
                    value={filterExactDate}
                    onChange={e => setFilterExactDate(e.target.value)}
                    style={{
                      background: 'rgba(0, 0, 0, 0.7)',
                      border: '1px solid var(--line)',
                      borderRadius: '6px',
                      color: '#fff',
                      padding: '4px 8px',
                      fontSize: '11.5px',
                      outline: 'none'
                    }}
                  />
                  {filterExactDate && (
                    <button
                      type="button"
                      onClick={() => setFilterExactDate('')}
                      style={{
                        padding: '2px 8px',
                        background: 'transparent',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '4px',
                        color: 'var(--txt-dim)',
                        fontSize: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      Очистить дату
                    </button>
                  )}
                </div>
              )}

              {/* Date Range Inputs */}
              {filterDateMode === 'range' && (
                <div
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    padding: '8px 12px',
                    borderRadius: '8px',
                    background: 'rgba(92, 214, 232, 0.08)',
                    border: '1px solid rgba(92, 214, 232, 0.25)',
                    flexWrap: 'wrap'
                  }}
                >
                  <span style={{ fontSize: '11px', color: 'var(--cyan)', fontWeight: 600 }}>Период хроник:</span>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>С:</span>
                    <input
                      type="date"
                      value={filterDateFrom}
                      onChange={e => setFilterDateFrom(e.target.value)}
                      style={{
                        background: 'rgba(0, 0, 0, 0.7)',
                        border: '1px solid var(--line)',
                        borderRadius: '6px',
                        color: '#fff',
                        padding: '4px 8px',
                        fontSize: '11.5px',
                        outline: 'none'
                      }}
                    />
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>По:</span>
                    <input
                      type="date"
                      value={filterDateTo}
                      onChange={e => setFilterDateTo(e.target.value)}
                      style={{
                        background: 'rgba(0, 0, 0, 0.7)',
                        border: '1px solid var(--line)',
                        borderRadius: '6px',
                        color: '#fff',
                        padding: '4px 8px',
                        fontSize: '11.5px',
                        outline: 'none'
                      }}
                    />
                  </div>
                  {(filterDateFrom || filterDateTo) && (
                    <button
                      type="button"
                      onClick={() => {
                        setFilterDateFrom('');
                        setFilterDateTo('');
                      }}
                      style={{
                        padding: '2px 8px',
                        background: 'transparent',
                        border: '1px solid rgba(255,255,255,0.2)',
                        borderRadius: '4px',
                        color: 'var(--txt-dim)',
                        fontSize: '10px',
                        cursor: 'pointer'
                      }}
                    >
                      Сбросить диапазон
                    </button>
                  )}
                </div>
              )}
            </div>

            {/* Bottom Filter Controls: Categories & Auto-sentiment */}
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
              {/* Category selector */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase' }}>
                  Категория:
                </span>
                <button
                  type="button"
                  onClick={() => setFilterCategory('all')}
                  style={{
                    padding: '4px 10px',
                    borderRadius: '16px',
                    fontSize: '11px',
                    fontWeight: filterCategory === 'all' ? 700 : 500,
                    background: filterCategory === 'all' ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                    border: `1px solid ${filterCategory === 'all' ? 'var(--gold)' : 'var(--line2)'}`,
                    color: filterCategory === 'all' ? 'var(--gold)' : 'var(--txt-dim)',
                    cursor: 'pointer'
                  }}
                >
                  Все ({entries.length})
                </button>
                {JOURNAL_CATEGORIES.map(cat => {
                  const cnt = entries.filter(e => e.category === cat.id).length;
                  if (cnt === 0) return null;
                  return (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setFilterCategory(cat.id)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '16px',
                        fontSize: '11px',
                        fontWeight: filterCategory === cat.id ? 700 : 500,
                        background: filterCategory === cat.id ? `${cat.color}25` : 'rgba(255, 255, 255, 0.03)',
                        border: `1px solid ${filterCategory === cat.id ? cat.color : 'var(--line2)'}`,
                        color: filterCategory === cat.id ? cat.color : 'var(--txt-dim)',
                        cursor: 'pointer'
                      }}
                    >
                      {cat.label.split(' ')[0]} {cnt}
                    </button>
                  );
                })}
              </div>

              {/* Sentiment Auto-analysis Button */}
              <button
                type="button"
                onClick={handleBatchAnalyzeSentiments}
                className="btn btn-sm"
                style={{ fontSize: '10.5px', padding: '4px 8px', color: '#b48ce8', background: 'rgba(180, 140, 232, 0.1)', borderColor: 'rgba(180, 140, 232, 0.4)' }}
                title="Автоматически обновить тональность для всех записей"
              >
                <span>✨ Автоанализ тональности</span>
              </button>
            </div>

            {/* Dedicated Sentiment Filter Ribbon */}
            <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center', paddingTop: '8px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
              <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', marginRight: '4px' }}>
                🎭 Тональность:
              </span>
              <button
                type="button"
                onClick={() => setFilterSentiment('all')}
                style={{
                  padding: '3px 8px',
                  borderRadius: '12px',
                  fontSize: '10.5px',
                  fontWeight: filterSentiment === 'all' ? 700 : 500,
                  background: filterSentiment === 'all' ? 'rgba(255, 255, 255, 0.15)' : 'rgba(255, 255, 255, 0.03)',
                  border: `1px solid ${filterSentiment === 'all' ? '#fff' : 'var(--line2)'}`,
                  color: filterSentiment === 'all' ? '#fff' : 'var(--txt-dim)',
                  cursor: 'pointer'
                }}
              >
                Все ({entries.length})
              </button>
              {(['Reflective', 'Gratitude-Focused', 'Growth-Oriented'] as JournalSentimentType[]).map(key => {
                const meta = SENTIMENT_META[key];
                const count = entries.filter(e => {
                  const s = e.sentimentAnalysis?.sentiment || performClientSentimentAnalysis(e.content, e.title).sentiment;
                  return s === key;
                }).length;
                const isSelected = filterSentiment === key;

                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setFilterSentiment(isSelected ? 'all' : key)}
                    style={{
                      padding: '3px 8px',
                      borderRadius: '12px',
                      fontSize: '10.5px',
                      fontWeight: isSelected ? 800 : 500,
                      background: isSelected ? `${meta.color}25` : 'rgba(255, 255, 255, 0.03)',
                      border: `1px solid ${isSelected ? meta.color : 'var(--line2)'}`,
                      color: isSelected ? meta.color : 'var(--txt-dim)',
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '4px'
                    }}
                  >
                    <span>{meta.icon}</span>
                    <span>{meta.id}</span>
                    <span style={{ opacity: 0.7, fontFamily: 'var(--font-mono)' }}>({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Active Filters Bar & Match Counter */}
            {isAnyFilterActive && (
              <div
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'space-between',
                  flexWrap: 'wrap',
                  gap: '8px',
                  padding: '8px 12px',
                  borderRadius: '8px',
                  background: 'rgba(232, 180, 90, 0.08)',
                  border: '1px solid rgba(232, 180, 90, 0.25)'
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontSize: '11.5px', color: 'var(--gold)', fontWeight: 700 }}>
                    🔍 Найдено записей: {filteredEntries.length} из {entries.length}
                  </span>

                  {searchQuery && (
                    <span
                      style={{
                        fontSize: '10.5px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      Ключ: "{searchQuery}"
                      <span
                        onClick={() => setSearchQuery('')}
                        style={{ cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        ×
                      </span>
                    </span>
                  )}

                  {filterDateMode !== 'all' && (
                    <span
                      style={{
                        fontSize: '10.5px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'rgba(92, 214, 232, 0.2)',
                        color: 'var(--cyan)',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      Дата: {filterDateMode === 'today' ? 'Сегодня' : filterDateMode === 'yesterday' ? 'Вчера' : filterDateMode === '7d' ? '7 дней' : filterDateMode === '30d' ? '30 дней' : filterDateMode === 'this_month' ? 'Этот месяц' : filterDateMode === 'exact' ? filterExactDate || 'Выбрана дата' : `${filterDateFrom || '...'} → ${filterDateTo || '...'}`}
                      <span
                        onClick={() => {
                          setFilterDateMode('all');
                          setFilterExactDate('');
                          setFilterDateFrom('');
                          setFilterDateTo('');
                        }}
                        style={{ cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        ×
                      </span>
                    </span>
                  )}

                  {filterCategory !== 'all' && (
                    <span
                      style={{
                        fontSize: '10.5px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      Категория: {JOURNAL_CATEGORIES.find(c => c.id === filterCategory)?.label || filterCategory}
                      <span
                        onClick={() => setFilterCategory('all')}
                        style={{ cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        ×
                      </span>
                    </span>
                  )}

                  {filterSentiment !== 'all' && (
                    <span
                      style={{
                        fontSize: '10.5px',
                        padding: '2px 6px',
                        borderRadius: '4px',
                        background: 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                    >
                      Тональность: {filterSentiment}
                      <span
                        onClick={() => setFilterSentiment('all')}
                        style={{ cursor: 'pointer', fontWeight: 'bold' }}
                      >
                        ×
                      </span>
                    </span>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  style={{
                    padding: '3px 8px',
                    borderRadius: '6px',
                    fontSize: '10.5px',
                    background: 'rgba(255,255,255,0.06)',
                    border: '1px solid rgba(255,255,255,0.15)',
                    color: 'var(--txt-dim)',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                  title="Сбросить все активные фильтры"
                >
                  <RotateCcw size={11} />
                  <span>Сбросить всё</span>
                </button>
              </div>
            )}
          </div>

          {/* Entries Feed Cards */}
          {filteredEntries.length === 0 ? (
            <div
              style={{
                textAlign: 'center',
                padding: '48px 20px',
                borderRadius: '12px',
                background: 'rgba(0,0,0,0.3)',
                border: '1px dashed var(--line2)',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                gap: '10px'
              }}
            >
              <div style={{ fontSize: '36px' }}>🔍</div>
              <div style={{ fontSize: '15px', color: '#fff', fontWeight: 700 }}>
                {isAnyFilterActive ? 'Ничего не найдено по заданному запросу или дате' : 'Летопись пока пуста'}
              </div>
              <div style={{ fontSize: '12px', color: 'var(--txt-dim)', maxWidth: '440px', lineHeight: 1.5 }}>
                {isAnyFilterActive 
                  ? 'Попробуйте изменить ключевое слово, выбрать другой диапазон дат или сбросить активные фильтры.'
                  : 'Перейдите во вкладку «Новая Летопись» или используйте Hands-Free запись для создания первой записи.'}
              </div>
              {isAnyFilterActive && (
                <button
                  type="button"
                  onClick={handleResetAllFilters}
                  className="btn btn-sm gold"
                  style={{
                    marginTop: '6px',
                    fontSize: '11.5px',
                    padding: '6px 16px',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <RotateCcw size={12} />
                  <span>Сбросить фильтры поиска ({entries.length} записей)</span>
                </button>
              )}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
              {filteredEntries.map(entry => {
                const catInfo = JOURNAL_CATEGORIES.find(c => c.id === entry.category) || JOURNAL_CATEGORIES[0];
                return (
                  <motion.div
                    key={entry.id}
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    style={{
                      padding: '18px',
                      borderRadius: '12px',
                      background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.75) 0%, rgba(6, 12, 22, 0.9) 100%)',
                      border: '1px solid var(--line2)',
                      boxShadow: '0 8px 28px rgba(0,0,0,0.4)',
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '14px',
                      position: 'relative'
                    }}
                  >
                    {/* Header: Date, Category & Live Alignment Badge */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                          <span
                            style={{
                              fontSize: '11px',
                              padding: '2px 8px',
                              borderRadius: '12px',
                              background: `${catInfo.color}20`,
                              border: `1px solid ${catInfo.color}50`,
                              color: catInfo.color,
                              fontWeight: 700
                            }}
                          >
                            {catInfo.label}
                          </span>
                          <span style={{ fontSize: '11.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                            {entry.dateFormatted}
                          </span>
                          {entry.cosmicContext && (
                            <span style={{ fontSize: '10.5px', color: '#a0aec0' }}>
                              · {entry.cosmicContext.planetaryDay}
                            </span>
                          )}
                        </div>

                        <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#fff', margin: '8px 0 0 0', lineHeight: 1.3 }}>
                          {entry.title}
                        </h3>
                      </div>

                      {/* Tag Badges: Alignment Score, Resonance & Sentiment Badge */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
                        {/* Sentiment Analysis Badge */}
                        {(() => {
                          const sentObj = entry.sentimentAnalysis || performClientSentimentAnalysis(entry.content, entry.title, entry.coreRealization, entry.intentionActionStep);
                          const meta = SENTIMENT_META[sentObj.sentiment] || SENTIMENT_META['Reflective'];
                          return (
                            <div
                              style={{
                                padding: '4px 10px',
                                borderRadius: '20px',
                                background: `${meta.color}15`,
                                border: `1.5px solid ${meta.color}60`,
                                boxShadow: `0 0 10px ${meta.color}25`,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '6px',
                                fontSize: '11px',
                                fontFamily: 'var(--font-mono)'
                              }}
                              title={`ИИ-Тональность: ${sentObj.sentiment} (${sentObj.sentimentRu}) - Достоверность: ${Math.round(sentObj.confidence * 100)}% | «${sentObj.rationale}»`}
                            >
                              <span>{meta.icon}</span>
                              <span style={{ color: meta.color, fontWeight: 800 }}>
                                {sentObj.sentiment}
                              </span>
                              <span style={{ color: 'var(--txt-dim)', fontSize: '9.5px' }}>
                                {Math.round(sentObj.confidence * 100)}%
                              </span>
                            </div>
                          );
                        })()}

                        {/* Alignment Score Badge */}
                        <div
                          style={{
                            padding: '4px 10px',
                            borderRadius: '20px',
                            background: 'rgba(0,0,0,0.6)',
                            border: `1.5px solid ${entry.alignmentSnapshot.tierColor}`,
                            boxShadow: `0 0 12px ${entry.alignmentSnapshot.tierColor}30`,
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '11px',
                            fontFamily: 'var(--font-mono)'
                          }}
                          title={`Quantum Alignment Score в момент фиксации: ${entry.alignmentSnapshot.tierName}`}
                        >
                          <span>🎯</span>
                          <span style={{ color: entry.alignmentSnapshot.tierColor, fontWeight: 800 }}>
                            {entry.alignmentSnapshot.score}%
                          </span>
                          <span style={{ color: 'var(--txt-dim)', fontSize: '9.5px' }}>
                            {entry.alignmentSnapshot.resonantHz} Гц
                          </span>
                        </div>

                        {/* Mood Resonance Badge */}
                        <div
                          style={{
                            padding: '4px 10px',
                            borderRadius: '20px',
                            background: 'rgba(0,0,0,0.4)',
                            border: '1px solid var(--line2)',
                            fontSize: '11px',
                            fontFamily: 'var(--font-mono)',
                            color: entry.moodResonance >= 8 ? 'var(--gold)' : 'var(--cyan)',
                            fontWeight: 700
                          }}
                        >
                          Резонанс: {entry.moodResonance}/10
                        </div>
                      </div>
                    </div>

                    {/* Sentiment Sub-Emotions and Spectral Vector if available */}
                    {(() => {
                      const sentObj = entry.sentimentAnalysis || performClientSentimentAnalysis(entry.content, entry.title, entry.coreRealization, entry.intentionActionStep);
                      const meta = SENTIMENT_META[sentObj.sentiment] || SENTIMENT_META['Reflective'];
                      return (
                        <div
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            background: 'rgba(0,0,0,0.25)',
                            border: '1px solid rgba(255,255,255,0.04)',
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            flexWrap: 'wrap',
                            gap: '8px',
                            fontSize: '10.5px'
                          }}
                        >
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#cbd5e0' }}>
                            <span style={{ color: meta.color, fontWeight: 700 }}>{meta.icon} {meta.labelRu}:</span>
                            <span style={{ fontStyle: 'italic' }}>«{sentObj.rationale}»</span>
                          </div>
                          {sentObj.subEmotions && sentObj.subEmotions.length > 0 && (
                            <div style={{ display: 'flex', gap: '4px' }}>
                              {sentObj.subEmotions.map(sub => (
                                <span
                                  key={sub}
                                  style={{
                                    fontSize: '9.5px',
                                    padding: '1px 5px',
                                    borderRadius: '6px',
                                    background: `${meta.color}15`,
                                    color: meta.color,
                                    border: `1px solid ${meta.color}30`
                                  }}
                                >
                                  #{sub}
                                </span>
                              ))}
                            </div>
                          )}
                        </div>
                      );
                    })()}

                    {/* Attached MAC Cards Strip */}
                    {entry.attachedMacCards && entry.attachedMacCards.length > 0 && (
                      <div
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: 'rgba(0,0,0,0.4)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}
                      >
                        <div style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', textTransform: 'uppercase' }}>
                          🎴 Прикрепленный архетипический срез МАК:
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                          {entry.attachedMacCards.map(card => (
                            <div
                              key={card.cardId}
                              onClick={() => setInspectCard(card)}
                              style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '8px',
                                padding: '6px 10px',
                                borderRadius: '6px',
                                background: `${card.color}12`,
                                border: `1px solid ${card.color}40`,
                                cursor: 'pointer',
                                transition: 'all 0.2s ease'
                              }}
                              title="Нажмите для изучения карты"
                            >
                              <span style={{ fontSize: '16px' }}>{card.symbol}</span>
                              <div>
                                <div style={{ fontSize: '12px', fontWeight: 800, color: card.color }}>
                                  {card.name} <span style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>({card.sanskritName})</span>
                                </div>
                                <div style={{ fontSize: '10px', color: '#cbd5e0', fontStyle: 'italic' }}>
                                  «{card.metaphor}»
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {/* Main Reflection Content (Rich formatted) */}
                    <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.65 }}>
                      <FormattedReflectionContent content={entry.content} />
                    </div>

                    {/* Core Realization Box */}
                    {entry.coreRealization && (
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: '8px',
                          background: 'rgba(232, 180, 90, 0.08)',
                          borderLeft: '4px solid var(--gold)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px'
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>💎</span>
                        <div>
                          <div style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 700 }}>
                            Ключевое Осознание:
                          </div>
                          <div style={{ fontSize: '12.5px', color: '#fff', fontWeight: 600, marginTop: '2px' }}>
                            {entry.coreRealization}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Action Step Box */}
                    {entry.intentionActionStep && (
                      <div
                        style={{
                          padding: '10px 14px',
                          borderRadius: '8px',
                          background: 'rgba(92, 214, 232, 0.08)',
                          borderLeft: '4px solid var(--cyan)',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '8px'
                        }}
                      >
                        <span style={{ fontSize: '16px' }}>🗝️</span>
                        <div>
                          <div style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', textTransform: 'uppercase', fontWeight: 700 }}>
                            Квантовый Шаг (24 часа):
                          </div>
                          <div style={{ fontSize: '12.5px', color: '#e2e8f0', marginTop: '2px' }}>
                            {entry.intentionActionStep}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* AI Mentor Synthesis if present */}
                    {entry.aiSynthesis && (
                      <div
                        style={{
                          padding: '12px 14px',
                          borderRadius: '8px',
                          background: 'rgba(180, 140, 232, 0.08)',
                          border: '1px solid rgba(180, 140, 232, 0.3)',
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '6px'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                          <span style={{ fontSize: '11px', fontWeight: 800, color: '#b48ce8', display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span>🔮</span>
                            <span>Квантовый ИИ-Синтез Ментора</span>
                          </span>
                          <span style={{ fontSize: '9.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                            {entry.aiSynthesis.model}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#cbd5e0', lineHeight: 1.55, whiteSpace: 'pre-line' }}>
                          {entry.aiSynthesis.text}
                        </div>
                      </div>
                    )}

                    {/* Footer: Tags & Action Buttons */}
                    <div
                      style={{
                        paddingTop: '10px',
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        flexWrap: 'wrap',
                        gap: '10px'
                      }}
                    >
                      {/* Tags */}
                      <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                        {entry.tags.map(tag => (
                          <span
                            key={tag}
                            style={{
                              fontSize: '10.5px',
                              padding: '2px 8px',
                              borderRadius: '10px',
                              background: 'rgba(255,255,255,0.04)',
                              border: '1px solid var(--line2)',
                              color: 'var(--txt-dim)'
                            }}
                          >
                            {tag}
                          </span>
                        ))}
                      </div>

                      {/* Controls */}
                      <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <button
                          type="button"
                          onClick={() => handleSpeakEntry(entry)}
                          style={{
                            background: speakingEntryId === entry.id ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
                            border: `1px solid ${speakingEntryId === entry.id ? 'var(--gold)' : 'var(--line2)'}`,
                            color: speakingEntryId === entry.id ? 'var(--gold)' : 'var(--txt-dim)',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Озвучить запись голосом ИИ"
                        >
                          <span>{speakingEntryId === entry.id ? '⏹️ Стоп' : '🔊 Озвучить'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            engine.playTone(528, 0.2);
                            exportQuantumEntryToPrintablePdf(entry);
                            showToast('🖨️ Открыт документ для печати и сохранения в PDF');
                          }}
                          style={{
                            background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.2) 0%, rgba(92, 214, 232, 0.15) 100%)',
                            border: '1px solid var(--gold)',
                            color: 'var(--gold)',
                            borderRadius: '6px',
                            padding: '4px 9px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Экспортировать запись в чистый, готовый к печати PDF-документ"
                        >
                          <span>📄 Экспорт в PDF</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            downloadJournalEntryHtml(entry);
                            showToast('📥 HTML-архив записи скачан');
                          }}
                          style={{
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--line2)',
                            color: 'var(--txt-dim)',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                          title="Скачать автономный HTML-документ записи"
                        >
                          💾 HTML
                        </button>

                        <button
                          type="button"
                          onClick={() => {
                            downloadObsidianMarkdownFile(entry);
                            showToast('📥 Markdown с YAML для Obsidian/Notion скачан');
                          }}
                          style={{
                            background: 'rgba(92, 214, 232, 0.1)',
                            border: '1px solid rgba(92, 214, 232, 0.3)',
                            color: 'var(--cyan)',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                          title="Скачать структурированный файл .md для Obsidian и Notion с метаданными"
                        >
                          💎 Obsidian
                        </button>

                        <button
                          type="button"
                          onClick={async () => {
                            try {
                              engine.playTone(639, 0.2);
                              const pseudo = localStorage.getItem('qb_comm_pseudonym') || 'Квантовый Летописец';
                              const avatar = localStorage.getItem('qb_comm_avatar') || '🌌';
                              const freq = Number(localStorage.getItem('qb_comm_frequency')) || 528;
                              const contentText = [
                                entry.coreRealization ? `✨ Осознание: ${entry.coreRealization}` : '',
                                entry.content || '',
                                entry.intentionActionStep ? `🎯 Вектор (24ч): ${entry.intentionActionStep}` : ''
                              ].filter(Boolean).join('\n\n');

                              const res = await fetch('/api/community/share', {
                                method: 'POST',
                                headers: { 'Content-Type': 'application/json' },
                                body: JSON.stringify({
                                  type: 'reflection',
                                  authorPseudonym: pseudo,
                                  authorAvatar: avatar,
                                  authorFrequency: freq,
                                  title: entry.title,
                                  content: contentText,
                                  category: 'reflection',
                                  tags: entry.tags || ['#квантовоеосознание'],
                                  alignmentScore: 92
                                })
                              });
                              if (res.ok) {
                                showToast('🌌 Запись успешно растворена в Квантовом Сообществе (+25 ◈)');
                                const el = document.getElementById('quantumCommunitySec');
                                if (el) el.scrollIntoView({ behavior: 'smooth' });
                              } else {
                                showToast('✨ Перейдите в раздел Квантового Сообщества для публикации');
                              }
                            } catch {
                              showToast('🌌 Переход к Квантовому Сообществу...');
                              const el = document.getElementById('quantumCommunitySec');
                              if (el) el.scrollIntoView({ behavior: 'smooth' });
                            }
                          }}
                          style={{
                            background: 'rgba(92, 214, 232, 0.12)',
                            border: '1px solid var(--cyan)',
                            color: 'var(--cyan)',
                            borderRadius: '6px',
                            padding: '4px 9px',
                            fontSize: '11px',
                            fontWeight: 700,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '4px'
                          }}
                          title="Анонимно поделиться инсайтом в Квантовом Сообществе"
                        >
                          <span>🌌 В Сообщество</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => handleCopyMarkdown(entry)}
                          style={{
                            background: 'rgba(255,255,255,0.03)',
                            border: '1px solid var(--line2)',
                            color: 'var(--txt-dim)',
                            borderRadius: '6px',
                            padding: '4px 8px',
                            fontSize: '11px',
                            cursor: 'pointer'
                          }}
                          title="Скопировать в формате Markdown"
                        >
                          📋 Скопировать
                        </button>

                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          style={{
                            background: 'transparent',
                            border: 'none',
                            color: '#e53e3e',
                            fontSize: '12px',
                            cursor: 'pointer',
                            padding: '4px 6px'
                          }}
                          title="Удалить запись"
                        >
                          🗑️
                        </button>
                      </div>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 3: CORRELATION & ANALYTICS CHARTS */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'analytics' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* 365-Day Coherence Activity Heatmap Matrix */}
          <QuantumCoherenceHeatmap
            entries={entries}
            onSelectEntry={(entry) => {
              setFormTitle(entry.title);
              setFormContent(entry.content);
              setFormRealization(entry.coreRealization || '');
              setFormActionStep(entry.intentionActionStep || '');
              setActiveTab('composer');
            }}
          />

          {/* Top KPI Cards */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(0,0,0,0.5)', border: '1px solid var(--line2)' }}>
              <div style={{ fontSize: '11px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>ВСЕГО ЗАПИСЕЙ</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#fff', marginTop: '4px' }}>{analyticsData.totalCount}</div>
              <div style={{ fontSize: '10.5px', color: 'var(--cyan)', marginTop: '2px' }}>Хроники Сознания активны</div>
            </div>

            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(232, 180, 90, 0.4)' }}>
              <div style={{ fontSize: '11px', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>СРЕДНИЙ ALIGNMENT SCORE</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: 'var(--gold)', marginTop: '4px' }}>{analyticsData.avgScore}%</div>
              <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>Уровень когерентности при записях</div>
            </div>

            <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(0,0,0,0.5)', border: '1px solid rgba(92, 214, 232, 0.4)' }}>
              <div style={{ fontSize: '11px', color: '#5cd6e8', fontFamily: 'var(--font-mono)' }}>СРЕДНИЙ РЕЗОНАНС</div>
              <div style={{ fontSize: '24px', fontWeight: 800, color: '#5cd6e8', marginTop: '4px' }}>{analyticsData.avgResonance} / 10</div>
              <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>Индекс субъективной ясности</div>
            </div>
          </div>

          {/* Chart 1: Alignment Score vs Journal Mood Resonance */}
          <div
            style={{
              padding: '18px',
              borderRadius: '12px',
              background: 'rgba(6, 14, 26, 0.9)',
              border: '1px solid var(--line2)'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>📈</span>
                  <span>КОРРЕЛЯЦИЯ: QUANTUM ALIGNMENT (%) VS РЕЗОНАНС ДНЕВНИКА (x10)</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                  Сравнение объективного квантового скора (5 столпов) и вашего субъективного резонанса состояния
                </div>
              </div>
              <div style={{ display: 'flex', gap: '12px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                <span style={{ color: '#ffd700' }}>● Quantum Alignment (%)</span>
                <span style={{ color: '#5cd6e8' }}>● Резонанс Дневника (x10)</span>
              </div>
            </div>

            <div style={{ width: '100%', height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={analyticsData.correlationTrend} margin={{ top: 10, right: 20, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="scoreGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#ffd700" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#ffd700" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="resGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#5cd6e8" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#5cd6e8" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                  <XAxis dataKey="name" stroke="var(--txt-dim)" fontSize={10} />
                  <YAxis domain={[0, 100]} stroke="var(--txt-dim)" fontSize={10} />
                  <Tooltip
                    contentStyle={{
                      background: 'rgba(10, 18, 32, 0.95)',
                      border: '1px solid var(--line2)',
                      borderRadius: '8px',
                      fontSize: '11px'
                    }}
                  />
                  <Area type="monotone" dataKey="alignmentScore" name="Quantum Alignment Score (%)" stroke="#ffd700" fillOpacity={1} fill="url(#scoreGrad)" strokeWidth={2} />
                  <Area type="monotone" dataKey="moodResonanceScaled" name="Резонанс (10-100)" stroke="#5cd6e8" fillOpacity={1} fill="url(#resGrad)" strokeWidth={2} />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Chart 2: Category Distribution & Top MAC Archetypes */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px' }}>
            {/* Category Breakdown */}
            <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(6, 14, 26, 0.9)', border: '1px solid var(--line2)' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--gold)', marginBottom: '12px', fontFamily: 'var(--font-mono)' }}>
                📊 РАСПРЕДЕЛЕНИЕ КАТЕГОРИЙ ЛЕТОПИСИ
              </div>
              <div style={{ width: '100%', height: 180 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={analyticsData.categoryStats} layout="vertical" margin={{ top: 0, right: 20, left: 10, bottom: 0 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.06)" />
                    <XAxis type="number" stroke="var(--txt-dim)" fontSize={10} allowDecimals={false} />
                    <YAxis dataKey="name" type="category" stroke="var(--txt-dim)" fontSize={10} width={90} />
                    <Tooltip contentStyle={{ background: 'rgba(10, 18, 32, 0.95)', border: '1px solid var(--line2)', borderRadius: '8px', fontSize: '11px' }} />
                    <Bar dataKey="count" name="Количество записей" fill="#ffd700" radius={[0, 4, 4, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Top Attached MAC Archetypes */}
            <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(6, 14, 26, 0.9)', border: '1px solid var(--line2)' }}>
              <div style={{ fontSize: '12px', fontWeight: 800, color: 'var(--cyan)', marginBottom: '12px', fontFamily: 'var(--font-mono)' }}>
                🎴 ТОП РЕЗОНИРУЮЩИХ МАК-АРХЕТИПОВ
              </div>
              {analyticsData.topCards.length === 0 ? (
                <div style={{ fontSize: '11px', color: 'var(--txt-dim)', padding: '20px 0', textAlign: 'center' }}>
                  Прикрепляйте МАК-карты к записям для сбора архетипической статистики.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {analyticsData.topCards.map((c, i) => (
                    <div
                      key={c.name}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        padding: '8px 10px',
                        borderRadius: '6px',
                        background: `${c.color}10`,
                        border: `1px solid ${c.color}30`
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <span style={{ fontSize: '14px' }}>{c.symbol}</span>
                        <span style={{ fontSize: '12px', fontWeight: 700, color: c.color }}>{c.name}</span>
                      </div>
                      <span style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)' }}>
                        {c.count} {c.count === 1 ? 'фиксация' : 'фиксации'}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Chart 3: AI Sentiment Distribution & Consciousness Vector Matrix */}
          <div
            style={{
              padding: '18px',
              borderRadius: '12px',
              background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.8) 0%, rgba(6, 12, 22, 0.95) 100%)',
              border: '1.5px solid rgba(180, 140, 232, 0.35)',
              boxShadow: '0 8px 30px rgba(0,0,0,0.5)',
              display: 'flex',
              flexDirection: 'column',
              gap: '16px'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#b48ce8', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span>🎭</span>
                  <span>ИИ-АНАЛИЗ ТОНАЛЬНОСТИ СОЗНАНИЯ (SENTIMENT MATRIX)</span>
                </div>
                <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                  Распределение записей по трем архетипическим состояниям и их влияние на Quantum Alignment
                </div>
              </div>

              {analyticsData.dominantSentiment && (
                <div
                  style={{
                    padding: '4px 12px',
                    borderRadius: '16px',
                    background: `${analyticsData.dominantSentiment.color}18`,
                    border: `1px solid ${analyticsData.dominantSentiment.color}60`,
                    color: analyticsData.dominantSentiment.color,
                    fontSize: '11px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <span>Доминирующий вектор:</span>
                  <span>{analyticsData.dominantSentiment.icon}</span>
                  <span>{analyticsData.dominantSentiment.name} ({analyticsData.dominantSentiment.percentage}%)</span>
                </div>
              )}
            </div>

            {/* 3 Sentiment Pillar Cards */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px' }}>
              {analyticsData.sentimentStats.map(st => (
                <div
                  key={st.key}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    background: 'rgba(0,0,0,0.45)',
                    border: `1.5px solid ${st.color}40`,
                    boxShadow: `0 0 15px ${st.color}15`,
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '8px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                      <span style={{ fontSize: '18px' }}>{st.icon}</span>
                      <div>
                        <div style={{ fontSize: '12px', fontWeight: 800, color: st.color }}>{st.name}</div>
                        <div style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>{st.labelRu}</div>
                      </div>
                    </div>
                    <div style={{ fontSize: '18px', fontWeight: 800, color: '#fff', fontFamily: 'var(--font-mono)' }}>
                      {st.percentage}%
                    </div>
                  </div>

                  <div style={{ height: '4px', borderRadius: '2px', background: 'rgba(255,255,255,0.06)', overflow: 'hidden' }}>
                    <div style={{ width: `${st.percentage}%`, height: '100%', background: st.color }} />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)', paddingTop: '4px', borderTop: '1px solid rgba(255,255,255,0.05)' }}>
                    <span>Записей: <strong style={{ color: '#fff' }}>{st.count}</strong></span>
                    <span>Ср. Скор: <strong style={{ color: 'var(--gold)' }}>{st.avgAlignmentScore}%</strong></span>
                    <span>Резонанс: <strong style={{ color: 'var(--cyan)' }}>{st.avgResonance}</strong></span>
                  </div>
                </div>
              ))}
            </div>

            {/* Qualitative Synthesis Tip */}
            <div
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(0,0,0,0.3)',
                border: '1px solid rgba(255,255,255,0.06)',
                fontSize: '11.5px',
                color: '#cbd5e0',
                lineHeight: 1.55
              }}
            >
              💡 <strong>Квантовая закономерность:</strong> Записи с тональностью <strong>Gratitude-Focused (Благодарность)</strong> активируют сердечный центр (Анахата, 639 Гц) и стабилизируют гармоническое поле, в то время как <strong>Growth-Oriented (Ростовой)</strong> вектор мобилизует прорывную энергию в физических действиях, а <strong>Reflective (Осмысляющий)</strong> углубляет ясность аджны (852 Гц).
            </div>
          </div>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB: KNOWLEDGE GRAPH & ARCHETYPE CONSTELLATION */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'graph' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <QuantumKnowledgeGraph
            entries={entries}
            onSelectEntry={(entry) => {
              setFormTitle(entry.title);
              setFormContent(entry.content);
              setFormRealization(entry.coreRealization || '');
              setFormActionStep(entry.intentionActionStep || '');
              setActiveTab('composer');
            }}
          />
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB: QUANTUM HABITS & STREAK MATRIX */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'habits' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <QuantumHabits />
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB: PRANAYAMA RESONATOR & SACRED GEOMETRY */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'pranayama_geometry' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          <QuantumPranayamaResonator
            onSessionComplete={(session) => {
              showToast(`🫁 Пранаяма завершена: ${session.patternName} (${session.cyclesCompleted} циклов)!`);
            }}
          />

          <SacredGeometryGenerator
            defaultIntention={formTitle || formRealization || ''}
            alignmentScore={liveAlignment.score}
            onAttachToJournal={(mandalaDataUrl, mandalaName) => {
              setFormContent(prev => prev + `\n\n![Сакральная Мандала: ${mandalaName}](${mandalaDataUrl})\n`);
              showToast(`🎨 Мандала «${mandalaName}» прикреплена к летописи!`);
              setActiveTab('composer');
            }}
          />
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 4: AI ORACLE MIRROR */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'ai_mirror' && (
        <div
          style={{
            padding: '20px',
            borderRadius: '12px',
            background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.9) 0%, rgba(6, 12, 22, 0.95) 100%)',
            border: '1.5px solid rgba(180, 140, 232, 0.4)',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '14px' }}>
            <span style={{ fontSize: '24px' }}>🔮</span>
            <div>
              <h3 style={{ fontSize: '16px', fontWeight: 800, color: '#b48ce8', margin: 0 }}>
                КВАНТОВОЕ ИИ-ЗЕРКАЛО ХРОНИК СОЗНАНИЯ
              </h3>
              <p style={{ fontSize: '11.5px', color: 'var(--txt-dim)', margin: '2px 0 0 0' }}>
                Комплексный синтез ваших записей, динамики Alignment Score и повторяющихся МАК-архетипов
              </p>
            </div>
          </div>

          <div style={{ fontSize: '13px', color: '#e2e8f0', lineHeight: 1.65, marginBottom: '20px' }}>
            {entries.length >= 2 ? (
              <div>
                <p>
                  Анализируя ваши <strong>{entries.length} записи(ей)</strong>, система выявила ключевой паттерн: средний квантовый скор
                  находится на отметке <strong>{analyticsData.avgScore}%</strong>, что соответствует стабильному гармоническому резонансу.
                </p>
                <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid rgba(180, 140, 232, 0.3)', marginTop: '12px' }}>
                  <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold)', marginBottom: '4px' }}>
                    🌌 Мета-Коан для текущего этапа:
                  </div>
                  <div style={{ fontStyle: 'italic', color: '#fff' }}>
                    «Вы больше не ищете подтверждения снаружи — поле квантовых возможностей мгновенно организуется вокруг вашей внутренней целостности и чистоты намерения.»
                  </div>
                </div>
              </div>
            ) : (
              <p>
                Зафиксируйте еще 1-2 размышления в дневнике, чтобы активировать глубокий сравнительный мета-синтез трендов когерентности.
              </p>
            )}
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('composer')}
            className="btn gold"
            style={{ fontSize: '12.5px', padding: '8px 18px' }}
          >
            ✍️ Добавить новую запись в Дневник
          </button>
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* TAB 5: RITUALS, COSMIC CALENDAR, TIME CAPSULES & VAULT */}
      {/* ----------------------------------------------------------- */}
      {activeTab === 'rituals_vault' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <QuantumRitualsAndVault
            entries={entries}
            onOpenEntryInEditor={(entry) => {
              setFormTitle(entry.title);
              setFormContent(entry.content);
              setFormRealization(entry.coreRealization || '');
              setFormActionStep(entry.intentionActionStep || '');
              setActiveTab('composer');
            }}
            onRefreshEntries={() => {
              try {
                const stored = localStorage.getItem(JOURNAL_STORAGE_KEY);
                if (stored) setEntries(JSON.parse(stored));
              } catch (e) {}
            }}
          />
        </div>
      )}

      {/* ----------------------------------------------------------- */}
      {/* MODAL 0: ADVANCED MULTI-CARD SPREAD MODAL */}
      {/* ----------------------------------------------------------- */}
      <MultiCardSpreadModal
        isOpen={isMultiSpreadModalOpen}
        onClose={() => setIsMultiSpreadModalOpen(false)}
        onApplySpreadToJournal={(spreadResult) => {
          // Attach drawn cards to composer
          const convertedCards: QuantumJournalCardTag[] = spreadResult.drawnCards.map(item => ({
            cardId: item.card.id,
            name: item.card.name,
            sanskritName: item.card.sanskritName,
            archetype: item.card.archetype,
            deckTitle: item.card.deckTitle,
            metaphor: item.card.metaphor,
            positionTitle: item.position.title,
            resourceGift: item.card.resourceGift,
            shadowAspect: item.card.shadowAspect,
            affirmation: item.card.affirmation,
            color: item.card.color,
            frequencyHz: item.card.frequencyHz,
            symbol: item.card.symbol,
            source: 'active_spread'
          }));

          setAttachedCards(convertedCards);

          // Populate Title & Content with spread structure
          setFormTitle(`Расклад «${spreadResult.spreadConfig.title}»`);
          
          let spreadContent = `> 🔮 **Квантовый Расклад МАК:** *«${spreadResult.spreadConfig.title}»*\n`;
          spreadContent += `> *Фокус запроса:* ${spreadResult.spreadConfig.description}\n\n`;
          
          spreadResult.drawnCards.forEach(item => {
            spreadContent += `### ${item.card.symbol} Позиция: ${item.position.title}\n`;
            spreadContent += `**Карта:** ${item.card.name} (${item.card.deckTitle})\n`;
            spreadContent += `> *Метафора:* «${item.card.metaphor}»\n`;
            spreadContent += `- **Ресурс:** ${item.card.resourceGift}\n`;
            spreadContent += `- **Теневой аспект:** ${item.card.shadowAspect}\n\n`;
          });

          spreadContent += `\nМое глубинное осознание по итогам расклада:\n`;

          setFormContent(spreadContent);
          setFormTags(['#МАКРасклад', `#${spreadResult.spreadConfig.id}`, '#интроспекция']);
          setActiveTab('composer');
          showToast(`✨ Расклад «${spreadResult.spreadConfig.title}» успешно перенесен в форму записи!`);
        }}
      />

      {/* ----------------------------------------------------------- */}
      {/* MODAL: QUANTUM VOICE STREAM STT MODAL */}
      {/* ----------------------------------------------------------- */}
      <QuantumVoiceStreamModal
        isOpen={isVoiceModalOpen}
        onClose={() => setIsVoiceModalOpen(false)}
        liveAlignment={liveAlignment}
        attachedCards={attachedCards}
        onApplyTranscript={(text, isAppend) => {
          if (isAppend) {
            setFormContent(prev => (prev ? prev + ' ' + text : text));
          } else {
            setFormContent(text);
          }
          showToast('🎙️ Голосовой поток успешно расшифрован и перенесен в текст!');
        }}
        onPopulateComposer={(data) => {
          setFormTitle(data.title);
          setFormContent(data.content);
          setFormCategory(data.category);
          if (data.coreRealization) setFormRealization(data.coreRealization);
          if (data.actionStep) setFormActionStep(data.actionStep);
          if (data.tags && data.tags.length > 0) setFormTags(data.tags);
          if (data.moodResonance) setFormMoodResonance(data.moodResonance);
          if (data.aiSynthesisText) setAiSynthesisDraft(data.aiSynthesisText);
          setActiveTab('composer');
          showToast('🎙️✨ Данные голосового потока и Quantum Insight загружены в редактор!');
        }}
        onSaveHandsFreeEntry={(entryData) => {
          const currentLiveScore = computeLiveAlignmentSnapshot();
          const now = new Date();
          const formattedDate = now.toLocaleString('ru-RU', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
          });
          const daysRu = ['Воскресенье (Сурья / Солнце)', 'Понедельник (Чандра / Луна)', 'Вторник (Мангала / Марс)', 'Среда (Будха / Меркурий)', 'Четверг (Гуру / Юпитер)', 'Пятница (Шукра / Венера)', 'Суббота (Шани / Сатурн)'];
          const planetDay = daysRu[now.getDay()];

          const finalSentiment = entryData.sentimentAnalysis || performClientSentimentAnalysis(entryData.content, entryData.title, entryData.coreRealization, entryData.actionStep);

          const newEntry: QuantumJournalEntry = {
            id: `qj_${Date.now()}_${Math.random().toString(36).substr(2, 6)}`,
            timestamp: Date.now(),
            createdAt: now.toISOString(),
            dateFormatted: formattedDate,
            dateOnly: now.toISOString().slice(0, 10),
            title: entryData.title || `🎙️ Hands-Free Летопись ${formattedDate}`,
            content: entryData.content,
            category: entryData.category || 'quantum_insight',
            moodResonance: entryData.moodResonance || 9,
            coreRealization: entryData.coreRealization || undefined,
            intentionActionStep: entryData.actionStep || undefined,
            tags: entryData.tags && entryData.tags.length > 0 ? entryData.tags : ['#голос', '#квантовыйинсайт'],
            sentimentAnalysis: finalSentiment,
            alignmentSnapshot: currentLiveScore,
            attachedMacCards: [...attachedCards],
            cosmicContext: {
              planetaryDay: planetDay,
              cosmicPhase: now.getHours() >= 4 && now.getHours() <= 8 ? 'Брахма-мухурта · Исток' : now.getHours() >= 11 && now.getHours() <= 16 ? 'Зенитная Когерентность' : 'Гармонический Вечер',
              qubitsCount: 4433
            },
            aiSynthesis: entryData.aiSynthesisText ? {
              text: entryData.aiSynthesisText,
              model: 'gemini-3.7-flash',
              generatedAt: Date.now()
            } : undefined
          };

          const updatedList = [newEntry, ...entries];
          persistEntries(updatedList);
          engine.playTone(528, 0.4, 'sine');
          setTimeout(() => engine.playTone(852, 0.35, 'sine'), 160);
          engine.state.quanta = (engine.state.quanta || 0) + 15;
          engine.saveState();
          window.dispatchEvent(new CustomEvent('quantum:journalEntryAdded', { detail: newEntry }));
          setActiveTab('timeline');
          showToast('🎙️✨ Hands-Free запись с Quantum Insight успешно сохранена в Хрониках (+15 ◈)!');
        }}
      />

      {/* ----------------------------------------------------------- */}
      {/* MODAL 1: CARD INSPECT MODAL */}
      {/* ----------------------------------------------------------- */}
      <AnimatePresence>
        {inspectCard && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 99999,
              background: 'rgba(0,0,0,0.8)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setInspectCard(null)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '540px',
                maxHeight: '90vh',
                overflowY: 'auto',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.98) 0%, rgba(6, 12, 22, 0.99) 100%)',
                border: `1.5px solid ${inspectCard.color}`,
                boxShadow: `0 20px 50px rgba(0,0,0,0.8), 0 0 30px ${inspectCard.color}40`,
                padding: '22px',
                color: '#fff',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <span style={{ fontSize: '28px' }}>{inspectCard.symbol}</span>
                  <div>
                    <h3 style={{ fontSize: '18px', fontWeight: 800, margin: 0, color: inspectCard.color }}>
                      {inspectCard.name}
                    </h3>
                    <div style={{ fontSize: '12px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                      {inspectCard.sanskritName} · {inspectCard.deckTitle}
                    </div>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setInspectCard(null)}
                  style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              {/* Metaphor Quote */}
              <div style={{ padding: '10px 14px', borderRadius: '8px', background: `${inspectCard.color}15`, borderLeft: `3px solid ${inspectCard.color}`, fontStyle: 'italic', fontSize: '13px' }}>
                «{inspectCard.metaphor}»
              </div>

              {/* Shadow vs Resource */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(242, 120, 159, 0.08)', border: '1px solid rgba(242, 120, 159, 0.3)' }}>
                  <div style={{ fontSize: '10.5px', color: '#f2789f', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>ТЕНЕВАЯ ЛОВУШКА:</div>
                  <div style={{ fontSize: '11.5px', color: '#fff', marginTop: '4px' }}>{inspectCard.shadowAspect}</div>
                </div>
                <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(70, 195, 157, 0.08)', border: '1px solid rgba(70, 195, 157, 0.3)' }}>
                  <div style={{ fontSize: '10.5px', color: '#46c39d', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>РЕСУРСНЫЙ ДАР:</div>
                  <div style={{ fontSize: '11.5px', color: '#fff', marginTop: '4px' }}>{inspectCard.resourceGift}</div>
                </div>
              </div>

              {/* Affirmation */}
              <div style={{ padding: '10px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--line2)' }}>
                <div style={{ fontSize: '10.5px', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>АФФИРМАЦИЯ СОНАСТРОЙКИ:</div>
                <div style={{ fontSize: '12px', color: '#e2e8f0', marginTop: '2px' }}>«{inspectCard.affirmation}»</div>
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  onClick={() => {
                    const found = VEDIC_MAC_CARDS.find(c => c.id === inspectCard.id);
                    if (found && !attachedCards.some(a => a.cardId === found.id)) {
                      handleAttachCard(found);
                    }
                    setActiveTab('composer');
                    setInspectCard(null);
                    setTimeout(() => {
                      handleGeneratePrompt();
                    }, 150);
                  }}
                  className="btn btn-sm"
                  style={{
                    background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.2) 0%, rgba(92, 214, 232, 0.15) 100%)',
                    border: '1px solid var(--gold)',
                    color: 'var(--gold)',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  ✨ Создать ИИ-Промпт с этой картой
                </button>
                <button
                  type="button"
                  onClick={() => {
                    engine.playTone(inspectCard.frequencyHz || 528, 0.5);
                    showToast(`🔊 Звуковая активация: ${inspectCard.frequencyHz} Гц`);
                  }}
                  className="btn btn-sm"
                  style={{ color: inspectCard.color, borderColor: `${inspectCard.color}60` }}
                >
                  🔊 Активация {inspectCard.frequencyHz} Гц
                </button>
                <button
                  type="button"
                  onClick={() => setInspectCard(null)}
                  className="btn gold"
                  style={{ fontSize: '11.5px', padding: '6px 14px' }}
                >
                  Закрыть
                </button>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* ----------------------------------------------------------- */}
      {/* MODAL 2: CARD PICKER MODAL */}
      {/* ----------------------------------------------------------- */}
      <AnimatePresence>
        {isCardPickerOpen && (
          <div
            style={{
              position: 'fixed',
              top: 0,
              left: 0,
              right: 0,
              bottom: 0,
              zIndex: 99999,
              background: 'rgba(0,0,0,0.85)',
              backdropFilter: 'blur(8px)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '20px'
            }}
            onClick={() => setIsCardPickerOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.92, opacity: 0 }}
              onClick={e => e.stopPropagation()}
              style={{
                width: '100%',
                maxWidth: '720px',
                maxHeight: '85vh',
                display: 'flex',
                flexDirection: 'column',
                borderRadius: '14px',
                background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.98) 0%, rgba(6, 12, 22, 0.99) 100%)',
                border: '1.5px solid var(--gold)',
                boxShadow: '0 20px 60px rgba(0,0,0,0.9), 0 0 30px rgba(232, 180, 90, 0.3)',
                padding: '20px',
                color: '#fff'
              }}
            >
              {/* Picker Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '20px' }}>🎴</span>
                  <span style={{ fontSize: '15px', fontWeight: 800, color: 'var(--gold)' }}>
                    ВЫБОР ВЕДИЧЕСКОЙ МАК КАРТЫ ДЛЯ ПРИКРЕПЛЕНИЯ
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setIsCardPickerOpen(false)}
                  style={{ background: 'transparent', border: 'none', color: '#fff', fontSize: '20px', cursor: 'pointer' }}
                >
                  ✕
                </button>
              </div>

              {/* Search & Deck Filter */}
              <div style={{ display: 'flex', gap: '10px', marginBottom: '14px', flexWrap: 'wrap' }}>
                <input
                  type="text"
                  value={pickerSearch}
                  onChange={e => setPickerSearch(e.target.value)}
                  placeholder="🔍 Поиск карты по названию, архетипу, ключевым словам..."
                  style={{
                    flex: '1 1 200px',
                    background: 'rgba(0,0,0,0.5)',
                    border: '1px solid var(--line)',
                    borderRadius: '6px',
                    color: '#fff',
                    padding: '8px 12px',
                    fontSize: '12px',
                    outline: 'none'
                  }}
                />

                <div style={{ display: 'flex', gap: '4px' }}>
                  {[
                    { id: 'all', label: 'Все (33)' },
                    { id: 'dharma', label: 'Дхарма (11)' },
                    { id: 'lila', label: 'Лила (11)' },
                    { id: 'navagraha', label: 'Наваграха (11)' }
                  ].map(d => (
                    <button
                      key={d.id}
                      type="button"
                      onClick={() => setPickerDeckFilter(d.id as any)}
                      style={{
                        padding: '4px 8px',
                        borderRadius: '6px',
                        fontSize: '11px',
                        fontWeight: pickerDeckFilter === d.id ? 700 : 500,
                        background: pickerDeckFilter === d.id ? 'var(--gold)' : 'rgba(255,255,255,0.04)',
                        color: pickerDeckFilter === d.id ? '#000' : 'var(--txt-dim)',
                        border: 'none',
                        cursor: 'pointer'
                      }}
                    >
                      {d.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Cards Grid List */}
              <div
                style={{
                  flex: 1,
                  overflowY: 'auto',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))',
                  gap: '10px',
                  paddingRight: '6px'
                }}
              >
                {VEDIC_MAC_CARDS
                  .filter(c => pickerDeckFilter === 'all' || c.deck === pickerDeckFilter)
                  .filter(c =>
                    !pickerSearch.trim() ||
                    c.name.toLowerCase().includes(pickerSearch.toLowerCase()) ||
                    c.archetype.toLowerCase().includes(pickerSearch.toLowerCase()) ||
                    c.keywords.some(k => k.toLowerCase().includes(pickerSearch.toLowerCase()))
                  )
                  .map(card => {
                    const isAttached = attachedCards.some(a => a.cardId === card.id);
                    return (
                      <div
                        key={card.id}
                        onClick={() => handleAttachCard(card)}
                        style={{
                          padding: '10px 12px',
                          borderRadius: '8px',
                          background: isAttached ? `${card.color}25` : 'rgba(255,255,255,0.02)',
                          border: `1px solid ${isAttached ? card.color : 'var(--line2)'}`,
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          gap: '6px',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                            <span style={{ fontSize: '18px' }}>{card.symbol}</span>
                            <div>
                              <div style={{ fontSize: '12px', fontWeight: 800, color: card.color }}>
                                {card.name}
                              </div>
                              <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)' }}>
                                {card.deckTitle}
                              </div>
                            </div>
                          </div>
                          {isAttached && (
                            <span style={{ fontSize: '10px', color: 'var(--gold)', fontWeight: 700 }}>✓ Прикреплена</span>
                          )}
                        </div>

                        <div style={{ fontSize: '10.5px', color: '#a0aec0', lineHeight: 1.3, fontStyle: 'italic' }}>
                          «{card.metaphor}»
                        </div>
                      </div>
                    );
                  })}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </section>
  );
};
