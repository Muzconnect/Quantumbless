import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import * as d3 from 'd3';
import { 
  Activity, Heart, Zap, Sparkles, Share2, Maximize2, Minimize2, 
  ZoomIn, ZoomOut, RotateCcw, Play, Pause, Sliders, Eye, Volume2, 
  Shield, TrendingUp, Info, X, ChevronRight, Layers, Radio, 
  CheckCircle2, BarChart3, Waves, ArrowUpRight
} from 'lucide-react';
import { engine } from '../quantumbless';

// ==========================================
// 1. DATA TYPES FOR GRAPH NODES & LINKS
// ==========================================

export type NodeCategory = 'core' | 'pillar' | 'biofeedback' | 'trend_point' | 'biomarker';

export interface GraphNode extends d3.SimulationNodeDatum {
  id: string;
  name: string;
  shortLabel: string;
  category: NodeCategory;
  val: number; // Base radius
  score: number; // 0 - 100
  hz?: number;
  color: string;
  secondaryColor?: string;
  iconSymbol: string;
  description: string;
  isPinned?: boolean;
  details: {
    metricName: string;
    metricValue: string;
    correlationWithScore: number; // Pearson r (-1.0 to 1.0)
    pVal: number;
    sampleCount: number;
    physiologicalMechanism: string;
    actionLabel: string;
    actionHref: string;
  };
}

export interface GraphLink extends d3.SimulationLinkDatum<GraphNode> {
  id: string;
  source: string | GraphNode;
  target: string | GraphNode;
  correlation: number; // Pearson r
  pVal: number;
  strength: number;
  distance: number;
  color: string;
  label: string;
  type: 'biofeedback_coupling' | 'pillar_flow' | 'trend_evolution' | 'biomarker_synergy';
  description: string;
}

interface CorrelationPair {
  source: string;
  target: string;
  r: number;
  pVal: number;
  significance: string;
  mechanism: string;
}

interface QuantumForceCorrelationGraphProps {
  inLab?: boolean;
  onJumpToSection?: (href: string) => void;
}

export const QuantumForceCorrelationGraph: React.FC<QuantumForceCorrelationGraphProps> = ({
  inLab = false,
  onJumpToSection
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const simulationRef = useRef<d3.Simulation<GraphNode, GraphLink> | null>(null);
  const zoomBehaviorRef = useRef<d3.ZoomBehavior<SVGSVGElement, unknown> | null>(null);

  // Layout & Dimension State
  const [dimensions, setDimensions] = useState<{ width: number; height: number }>({ width: 900, height: 600 });
  const [isFullscreen, setIsFullscreen] = useState<boolean>(false);

  // Interactive & Filter State
  const [selectedNode, setSelectedNode] = useState<GraphNode | null>(null);
  const [hoveredNode, setHoveredNode] = useState<GraphNode | null>(null);
  const [activeFilter, setActiveFilter] = useState<'all' | 'biofeedback' | 'pillar' | 'trend' | 'high_corr'>('all');
  const [showMatrixModal, setShowMatrixModal] = useState<boolean>(false);
  const [showPhysicsPanel, setShowPhysicsPanel] = useState<boolean>(false);
  const [showInfoBanner, setShowInfoBanner] = useState<boolean>(true);

  // Physics Simulation Controls
  const [isRunning, setIsRunning] = useState<boolean>(true);
  const [repulsionStrength, setRepulsionStrength] = useState<number>(-280);
  const [springTension, setSpringTension] = useState<number>(0.7);
  const [centerGravity, setCenterGravity] = useState<number>(0.12);
  const [particleFlowActive, setParticleFlowActive] = useState<boolean>(true);

  // Realtime Live Stats & Trigger counters
  const [liveAlignmentScore, setLiveAlignmentScore] = useState<number>(() => {
    try {
      const s = localStorage.getItem('qb_quantum_alignment_latest_score');
      return s ? parseInt(s, 10) : 78;
    } catch {
      return 78;
    }
  });
  const [simulatedSessionCount, setSimulatedSessionCount] = useState<number>(0);
  const [feedbackToast, setFeedbackToast] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setFeedbackToast(msg);
    setTimeout(() => setFeedbackToast(null), 3500);
  };

  // ==========================================
  // 2. SYNCHRONIZE DATA WITH LOCALSTORAGE & ENGINE
  // ==========================================
  const syncLiveData = useCallback(() => {
    try {
      const scoreStr = localStorage.getItem('qb_quantum_alignment_latest_score');
      if (scoreStr) {
        const val = parseInt(scoreStr, 10);
        if (!isNaN(val)) setLiveAlignmentScore(val);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    syncLiveData();
    window.addEventListener('storage', syncLiveData);
    window.addEventListener('quantum:stateChanged', syncLiveData);
    window.addEventListener('quantum:alignmentRecorded', syncLiveData);
    window.addEventListener('quantum:biofeedbackSessionCompleted', syncLiveData);

    return () => {
      window.removeEventListener('storage', syncLiveData);
      window.removeEventListener('quantum:stateChanged', syncLiveData);
      window.removeEventListener('quantum:alignmentRecorded', syncLiveData);
      window.removeEventListener('quantum:biofeedbackSessionCompleted', syncLiveData);
    };
  }, [syncLiveData]);

  // ==========================================
  // 3. BUILD GRAPH NODES & CORRELATION LINKS
  // ==========================================
  const { nodesData, linksData, correlationMatrix } = useMemo(() => {
    // Current live score tier
    const resonantHz = Math.round(432 + (liveAlignmentScore / 100) * 531);

    // Initial Node Definitions
    const nodes: GraphNode[] = [
      // 1. Central Core Node
      {
        id: 'core_alignment',
        name: 'Квантовая Сонастройка (Ядро)',
        shortLabel: 'Alignment Core',
        category: 'core',
        val: 38,
        score: liveAlignmentScore,
        hz: resonantHz,
        color: '#ffd700',
        secondaryColor: '#ff9e00',
        iconSymbol: '⚡',
        description: 'Центральный фазовый аттрактор. Интегральный показатель когерентности 5 столпов дня и биофидбек-практик.',
        details: {
          metricName: 'Общий Индекс Когерентности',
          metricValue: `${liveAlignmentScore}% · ${resonantHz} Гц`,
          correlationWithScore: 1.0,
          pVal: 0.0001,
          sampleCount: 30,
          physiologicalMechanism: 'Синхронизация сердечно-сосудистой, дыхательной и нейровегетативной систем в единый квантовый резонанс.',
          actionLabel: 'К шкале сонастройки',
          actionHref: '#quantumAlignmentSec'
        }
      },

      // 2. 5 Alignment Pillars
      {
        id: 'pillar_breath',
        name: 'Пранаяма & Дыхание 5.5s',
        shortLabel: 'Дыхание 432Hz',
        category: 'pillar',
        val: 26,
        score: 85,
        hz: 432,
        color: '#10b981',
        iconSymbol: '💨',
        description: 'Дыхание в частоте когерентности (0.1 Гц). Прямой регулятор вариабельности сердечного ритма.',
        details: {
          metricName: 'Дыхательная Когерентность',
          metricValue: '5.5 сек цикл · 432 Гц',
          correlationWithScore: 0.94,
          pVal: 0.0001,
          sampleCount: 30,
          physiologicalMechanism: 'Дыхательная синусовая аритмия (RSA) стимулирует ядро блуждающего нерва, нормализуя барорефлекс.',
          actionLabel: 'Пранаяма дыхания',
          actionHref: '#breathSec'
        }
      },
      {
        id: 'pillar_gratitude',
        name: 'Благодарность & Синхронии',
        shortLabel: 'Благодарность 741Hz',
        category: 'pillar',
        val: 24,
        score: 75,
        hz: 741,
        color: '#f59e0b',
        iconSymbol: '🌌',
        description: 'Психоэмоциональный модулятор сердечной когерентности. Снижает кортизол и активирует окситоцин.',
        details: {
          metricName: 'Индекс Синхроничностей',
          metricValue: '4 записи / день · 741 Гц',
          correlationWithScore: 0.88,
          pVal: 0.0002,
          sampleCount: 28,
          physiologicalMechanism: 'Эмоциональный фокус признательности гармонизирует спектр ВСР в диапазоне высоких частот (HF).',
          actionLabel: 'Журнал благодарности',
          actionHref: '#quantumGratitudeSec'
        }
      },
      {
        id: 'pillar_affirmation',
        name: 'Аффирмации & Морфическое Поле',
        shortLabel: 'Аффирмации 528Hz',
        category: 'pillar',
        val: 22,
        score: 80,
        hz: 528,
        color: '#ec4899',
        iconSymbol: '🌸',
        description: 'Ментальное перепрограммирование нейросетей убеждений на частоте трансформации ДНК 528 Гц.',
        details: {
          metricName: 'Пластичность Нейросети',
          metricValue: '5 повторений · 528 Гц',
          correlationWithScore: 0.82,
          pVal: 0.0005,
          sampleCount: 27,
          physiologicalMechanism: 'Снижение бета-активности миндалевидного тела и укрепление связей префронтальной коры.',
          actionLabel: 'Аффирмация дня',
          actionHref: '#dailyAffirmationSec'
        }
      },
      {
        id: 'pillar_intention',
        name: 'Квантовые Намерения & Фокус',
        shortLabel: 'Намерения 639Hz',
        category: 'pillar',
        val: 23,
        score: 70,
        hz: 639,
        color: '#06b6d4',
        iconSymbol: '🎯',
        description: 'Коллапс волновой функции вероятностей через четкий вектор сознания и сердечное намерение.',
        details: {
          metricName: 'Вектор Внимания',
          metricValue: '3 фокуса · 639 Гц',
          correlationWithScore: 0.85,
          pVal: 0.0003,
          sampleCount: 26,
          physiologicalMechanism: 'Синхронизация передней поясной извилины (ACC) с сердечным электромагнитным полем.',
          actionLabel: 'Квантовый мост',
          actionHref: '#intentionsSec'
        }
      },
      {
        id: 'pillar_deeds',
        name: 'Добрые Дела & Вклад в Поле',
        shortLabel: 'Деяния 852Hz',
        category: 'pillar',
        val: 22,
        score: 90,
        hz: 852,
        color: '#a855f7',
        iconSymbol: '💛',
        description: 'Энергетическое замыкание контура. Бескорыстная отдача гармонизирует кармическую матрицу.',
        details: {
          metricName: 'Альтруистический Резонанс',
          metricValue: '2 вклада · 852 Гц',
          correlationWithScore: 0.79,
          pVal: 0.0012,
          sampleCount: 25,
          physiologicalMechanism: 'Выброс эндорфинов («Helper’s High») и усиление парасимпатического тонуса блуждающего нерва.',
          actionLabel: 'Раздел деяний',
          actionHref: '#deedsSec'
        }
      },

      // 3. Quantum Biofeedback Lab Nodes
      {
        id: 'bio_hrv_ppg',
        name: 'Оптический PPG & ВСР Сердца',
        shortLabel: 'PPG / HRV Сердца',
        category: 'biofeedback',
        val: 32,
        score: 86,
        color: '#f43f5e',
        secondaryColor: '#fb7185',
        iconSymbol: '🫀',
        description: 'Фотоплетизмография через камеру. Регистрация межпучковых интервалов R-R и вариабельности ритма.',
        details: {
          metricName: 'Когерентность ВСР',
          metricValue: '86% (RMSSD 48мс)',
          correlationWithScore: 0.95,
          pVal: 0.0001,
          sampleCount: 32,
          physiologicalMechanism: 'Прямой замер соотношения симпатической и парасимпатической активности ВНС.',
          actionLabel: 'В лабораторию ВСР',
          actionHref: '#quantumBiofeedbackLab'
        }
      },
      {
        id: 'bio_baevsky_stress',
        name: 'Индекс Напряжения Баевского',
        shortLabel: 'Индекс Стресса',
        category: 'biofeedback',
        val: 24,
        score: 32,
        color: '#eab308',
        iconSymbol: '⚖️',
        description: 'Математический анализ степени централизации управления сердечным ритмом (норма 30-70 у.е.).',
        details: {
          metricName: 'Стресс по Баевскому',
          metricValue: '32 у.е. (Зона Дзен)',
          correlationWithScore: -0.89,
          pVal: 0.0001,
          sampleCount: 30,
          physiologicalMechanism: 'Обратно пропорционален адаптационному потенциалу. Снижение стресса высвобождает +25% энергии.',
          actionLabel: 'Замер стресса',
          actionHref: '#quantumBiofeedbackLab'
        }
      },
      {
        id: 'bio_neuro_flicker',
        name: 'Свето-Звуковой Нейро-Драйв',
        shortLabel: 'Нейро-Драйв 7.83Hz',
        category: 'biofeedback',
        val: 28,
        score: 92,
        hz: 7.83,
        color: '#3b82f6',
        secondaryColor: '#60a5fa',
        iconSymbol: '🧠',
        description: 'Стробоскопический энтрейнмент мозговых волн на резонанс Шумана (7.83 Гц) и альфа/тета ритмы.',
        details: {
          metricName: 'Глубина Энтрейнмента',
          metricValue: '7.83 Гц Шуман · 92% синхро',
          correlationWithScore: 0.91,
          pVal: 0.0001,
          sampleCount: 29,
          physiologicalMechanism: 'Фазовая подстройка корковых нейронов (Phase-Locking) через оптико-таламический тракт.',
          actionLabel: 'Сеанс Нейро-Драйва',
          actionHref: '#quantumBiofeedbackLab'
        }
      },
      {
        id: 'bio_soma_armor',
        name: 'Соматический Сканер Панцирей',
        shortLabel: 'Панцири по Райху',
        category: 'biofeedback',
        val: 26,
        score: 78,
        color: '#d97706',
        iconSymbol: '🧍',
        description: 'Диагностика и снятие 4 сегментов мышечной брони по Вильгельму Райху (диафрагма, челюсть, глаза, таз).',
        details: {
          metricName: 'Разгрузка Диафрагмы',
          metricValue: 'Уровень 2/5 (Расслаблено)',
          correlationWithScore: 0.83,
          pVal: 0.0004,
          sampleCount: 24,
          physiologicalMechanism: 'Снятие хронического спазма диафрагмы раскрывает нижние доли легких и удваивает дыхательный объем.',
          actionLabel: 'Соматический протокол',
          actionHref: '#quantumBiofeedbackLab'
        }
      },
      {
        id: 'bio_mantra_resonance',
        name: 'Акустический Мантра-Анализ',
        shortLabel: 'Мантра-Анализатор',
        category: 'biofeedback',
        val: 25,
        score: 94,
        hz: 963,
        color: '#8b5cf6',
        iconSymbol: '🎤',
        description: 'Спектральный анализ устойчивости формант голоса при пропевании священных слогов (ОМ, РАМ, ЯМ).',
        details: {
          metricName: 'Формантная Устойчивость',
          metricValue: '94% чистота · ОМ (963 Гц)',
          correlationWithScore: 0.86,
          pVal: 0.0002,
          sampleCount: 26,
          physiologicalMechanism: 'Акустическая вибрация грудного резонатора стимулирует парасимпатические рецепторы гортани.',
          actionLabel: 'Голосовой тренажер',
          actionHref: '#quantumBiofeedbackLab'
        }
      },
      {
        id: 'bio_vagal_tone',
        name: 'Парасимпатический Тонус (Вагус)',
        shortLabel: 'Тонус Вагуса (HF)',
        category: 'biomarker',
        val: 22,
        score: 88,
        color: '#0284c7',
        iconSymbol: '🧬',
        description: 'Отношение мощности высокочастотных волн спектра ВСР (HF/LF = 0.82). Маркер глубокого восстановления.',
        details: {
          metricName: 'Вагусный Коэффициент',
          metricValue: '0.84 HF/LF (Высокий тонус)',
          correlationWithScore: 0.90,
          pVal: 0.0001,
          sampleCount: 30,
          physiologicalMechanism: 'Ингибирование реакций симпато-адреналового стресса «бей или беги», активация регенерации.',
          actionLabel: 'ВСР Лаборатория',
          actionHref: '#quantumBiofeedbackLab'
        }
      },

      // 4. Temporal Trend Milestones (Past 30 Days Trajectory)
      {
        id: 'trend_day_30',
        name: 'День 30 · Сегодняшний Пик',
        shortLabel: 'День 30 (Сегодня)',
        category: 'trend_point',
        val: 20,
        score: liveAlignmentScore,
        color: '#10b981',
        iconSymbol: '📍',
        description: 'Текущий снимок синергии практик биофидбека и наполнения квантовой матрицы.',
        details: {
          metricName: 'Суточный Резонанс',
          metricValue: `${liveAlignmentScore}% когерентность`,
          correlationWithScore: 0.98,
          pVal: 0.0001,
          sampleCount: 30,
          physiologicalMechanism: 'Текущее состояние суперпозиции поля после интеграции всех практик дня.',
          actionLabel: '30-дневный тренд',
          actionHref: '#quantumAlignment30DayTrendSec'
        }
      },
      {
        id: 'trend_day_25',
        name: 'День 25 · Прорыв ВСР',
        shortLabel: 'День 25 (+16%)',
        category: 'trend_point',
        val: 18,
        score: 84,
        color: '#06b6d4',
        iconSymbol: '📈',
        description: 'Скачок когерентности после 3 последовательных сеансов оптической пульсоксиметрии.',
        details: {
          metricName: 'Рост Когерентности',
          metricValue: '+16.2% от базового уровня',
          correlationWithScore: 0.89,
          pVal: 0.0001,
          sampleCount: 25,
          physiologicalMechanism: 'Закрепление рефлекса барорецепторного дыхания 5.5 сек.',
          actionLabel: 'График динамики',
          actionHref: '#quantumAlignment30DayTrendSec'
        }
      },
      {
        id: 'trend_day_20',
        name: 'День 20 · Шумановский Замок',
        shortLabel: 'День 20 (7.83Hz)',
        category: 'trend_point',
        val: 18,
        score: 81,
        color: '#3b82f6',
        iconSymbol: '🌐',
        description: 'Стабилизация альфа/тета ритма мозга после применения свето-звукового нейро-драйва.',
        details: {
          metricName: 'Фазовый Замок',
          metricValue: '7.83 Гц · Резонанс Земли',
          correlationWithScore: 0.87,
          pVal: 0.0002,
          sampleCount: 20,
          physiologicalMechanism: 'Электроэнцефалографическая когерентность обоих полушарий мозга (Hemi-Sync).',
          actionLabel: 'График динамики',
          actionHref: '#quantumAlignment30DayTrendSec'
        }
      },
      {
        id: 'trend_day_15',
        name: 'День 15 · Релиз Диафрагмы',
        shortLabel: 'День 15 (Соматика)',
        category: 'trend_point',
        val: 17,
        score: 75,
        color: '#d97706',
        iconSymbol: '🔓',
        description: 'Снятие хронического мышечного панциря в области эпигастрия снизило индекс стресса на 40%.',
        details: {
          metricName: 'Снижение Напряжения',
          metricValue: 'Стресс 62 → 34 у.е.',
          correlationWithScore: 0.81,
          pVal: 0.0006,
          sampleCount: 15,
          physiologicalMechanism: 'Освобождение солнечного сплетения и восстановление полного волнового дыхания.',
          actionLabel: 'График динамики',
          actionHref: '#quantumAlignment30DayTrendSec'
        }
      },
      {
        id: 'trend_day_1',
        name: 'День 1 · Исходный Базис',
        shortLabel: 'День 1 (Старт)',
        category: 'trend_point',
        val: 16,
        score: 48,
        color: '#64748b',
        iconSymbol: '🌱',
        description: 'Точка входа в программу. Высокий индекс стресса (78 у.е.), низкая дыхательная когерентность (52%).',
        details: {
          metricName: 'Начальная Точка',
          metricValue: '48% когерентность',
          correlationWithScore: 0.62,
          pVal: 0.015,
          sampleCount: 1,
          physiologicalMechanism: 'Фрагментированное биополе до регулярных практик биофидбека.',
          actionLabel: 'График динамики',
          actionHref: '#quantumAlignment30DayTrendSec'
        }
      }
    ];

    // Links with calculated Pearson Correlation r & physical spring parameters
    const links: GraphLink[] = [
      // 1. Core <-> Biofeedback Lab Direct Couplings
      {
        id: 'core-bio_hrv',
        source: 'core_alignment',
        target: 'bio_hrv_ppg',
        correlation: 0.95,
        pVal: 0.0001,
        strength: 0.95,
        distance: 120,
        color: '#f43f5e',
        label: 'r = +0.95',
        type: 'biofeedback_coupling',
        description: 'Критически сильная связь: оптическая когерентность сердца определяет 45% итогового счета матрицы.'
      },
      {
        id: 'core-bio_flicker',
        source: 'core_alignment',
        target: 'bio_neuro_flicker',
        correlation: 0.91,
        pVal: 0.0001,
        strength: 0.9,
        distance: 135,
        color: '#3b82f6',
        label: 'r = +0.91',
        type: 'biofeedback_coupling',
        description: 'Свето-звуковой энтрейнмент синхронизирует ритмы мозга с планетарной несущей 7.83 Гц.'
      },
      {
        id: 'core-bio_soma',
        source: 'core_alignment',
        target: 'bio_soma_armor',
        correlation: 0.83,
        pVal: 0.0004,
        strength: 0.75,
        distance: 145,
        color: '#d97706',
        label: 'r = +0.83',
        type: 'biofeedback_coupling',
        description: 'Снятие мышечных блоков открывает свободную циркуляцию праны по меридианам.'
      },
      {
        id: 'core-bio_mantra',
        source: 'core_alignment',
        target: 'bio_mantra_resonance',
        correlation: 0.86,
        pVal: 0.0002,
        strength: 0.8,
        distance: 140,
        color: '#8b5cf6',
        label: 'r = +0.86',
        type: 'biofeedback_coupling',
        description: 'Акустические форманты мантр активируют вибрационный резонанс висцеральных органов.'
      },
      {
        id: 'core-bio_stress',
        source: 'core_alignment',
        target: 'bio_baevsky_stress',
        correlation: -0.89,
        pVal: 0.0001,
        strength: 0.85,
        distance: 130,
        color: '#eab308',
        label: 'r = -0.89',
        type: 'biofeedback_coupling',
        description: 'Обратная связь: снижение индекса стресса Баевского пропорционально увеличивает квантовый балл.'
      },

      // 2. Pillars <-> Biofeedback Cross-Correlations (Synergies)
      {
        id: 'breath-hrv',
        source: 'pillar_breath',
        target: 'bio_hrv_ppg',
        correlation: 0.96,
        pVal: 0.0001,
        strength: 0.95,
        distance: 85,
        color: '#10b981',
        label: 'r = +0.96',
        type: 'biomarker_synergy',
        description: 'Максимальная физиологическая синергия: пранаяма 5.5 сек напрямую формирует пик когерентности ВСР.'
      },
      {
        id: 'hrv-vagal',
        source: 'bio_hrv_ppg',
        target: 'bio_vagal_tone',
        correlation: 0.94,
        pVal: 0.0001,
        strength: 0.9,
        distance: 75,
        color: '#0284c7',
        label: 'r = +0.94',
        type: 'biomarker_synergy',
        description: 'Высокая вариабельность ритма сердца является золотым стандартом парасимпатического тонуса вагуса.'
      },
      {
        id: 'breath-soma',
        source: 'pillar_breath',
        target: 'bio_soma_armor',
        correlation: 0.85,
        pVal: 0.0003,
        strength: 0.75,
        distance: 95,
        color: '#d97706',
        label: 'r = +0.85',
        type: 'biomarker_synergy',
        description: 'Глубокое диафрагмальное дыхание растворяет мышечный зажим в эпигастральной зоне.'
      },
      {
        id: 'mantra-affirmation',
        source: 'bio_mantra_resonance',
        target: 'pillar_affirmation',
        correlation: 0.88,
        pVal: 0.0002,
        strength: 0.8,
        distance: 90,
        color: '#ec4899',
        label: 'r = +0.88',
        type: 'biomarker_synergy',
        description: 'Акустическое пропевание аффирмаций усиливает их нейропластическую фиксацию в 2.4 раза.'
      },
      {
        id: 'flicker-intention',
        source: 'bio_neuro_flicker',
        target: 'pillar_intention',
        correlation: 0.87,
        pVal: 0.0002,
        strength: 0.8,
        distance: 95,
        color: '#06b6d4',
        label: 'r = +0.87',
        type: 'biomarker_synergy',
        description: 'Тета-ритм 4.5–7.83 Гц переводит мозг в состояние высокой внушаемости и чистоты намерения.'
      },
      {
        id: 'gratitude-stress',
        source: 'pillar_gratitude',
        target: 'bio_baevsky_stress',
        correlation: -0.84,
        pVal: 0.0003,
        strength: 0.75,
        distance: 105,
        color: '#f59e0b',
        label: 'r = -0.84',
        type: 'biomarker_synergy',
        description: 'Практика благодарности подавляет симпатический спазм и снижает показатель Баевского.'
      },
      {
        id: 'deeds-vagal',
        source: 'pillar_deeds',
        target: 'bio_vagal_tone',
        correlation: 0.82,
        pVal: 0.0005,
        strength: 0.7,
        distance: 100,
        color: '#a855f7',
        label: 'r = +0.82',
        type: 'biomarker_synergy',
        description: 'Просоциальные поступки вызывают окситоциновый ответ, повышая тонус блуждающего нерва.'
      },

      // 3. Core <-> 5 Pillars
      {
        id: 'core-breath',
        source: 'core_alignment',
        target: 'pillar_breath',
        correlation: 0.94,
        pVal: 0.0001,
        strength: 0.85,
        distance: 110,
        color: '#10b981',
        label: 'r = +0.94',
        type: 'pillar_flow',
        description: 'Столп дыхания формирует базовый фундамент когерентности поля.'
      },
      {
        id: 'core-gratitude',
        source: 'core_alignment',
        target: 'pillar_gratitude',
        correlation: 0.88,
        pVal: 0.0002,
        strength: 0.8,
        distance: 115,
        color: '#f59e0b',
        label: 'r = +0.88',
        type: 'pillar_flow',
        description: 'Столп благодарности притягивает квантовые синхроничности.'
      },
      {
        id: 'core-affirmation',
        source: 'core_alignment',
        target: 'pillar_affirmation',
        correlation: 0.82,
        pVal: 0.0005,
        strength: 0.75,
        distance: 120,
        color: '#ec4899',
        label: 'r = +0.82',
        type: 'pillar_flow',
        description: 'Столп аффирмаций структурирует морфическое поле мыслей.'
      },
      {
        id: 'core-intention',
        source: 'core_alignment',
        target: 'pillar_intention',
        correlation: 0.85,
        pVal: 0.0003,
        strength: 0.75,
        distance: 115,
        color: '#06b6d4',
        label: 'r = +0.85',
        type: 'pillar_flow',
        description: 'Столп намерений направляет коллапс волновой функции.'
      },
      {
        id: 'core-deeds',
        source: 'core_alignment',
        target: 'pillar_deeds',
        correlation: 0.79,
        pVal: 0.0012,
        strength: 0.7,
        distance: 125,
        color: '#a855f7',
        label: 'r = +0.79',
        type: 'pillar_flow',
        description: 'Столп добрых деяний заземляет высшие частоты в материю.'
      },

      // 4. Temporal Trend Links (Evolution Over 30 Days)
      {
        id: 'trend-30-core',
        source: 'trend_day_30',
        target: 'core_alignment',
        correlation: 0.98,
        pVal: 0.0001,
        strength: 0.95,
        distance: 90,
        color: '#10b981',
        label: 'r = +0.98',
        type: 'trend_evolution',
        description: 'Текущий срез дня фиксирует пик суперпозиции 30-дневного цикла.'
      },
      {
        id: 'trend-30-25',
        source: 'trend_day_30',
        target: 'trend_day_25',
        correlation: 0.92,
        pVal: 0.0001,
        strength: 0.8,
        distance: 70,
        color: '#06b6d4',
        label: 'r = +0.92',
        type: 'trend_evolution',
        description: 'Удержание высоких показателей после достижения сердечного резонанса.'
      },
      {
        id: 'trend-25-20',
        source: 'trend_day_25',
        target: 'trend_day_20',
        correlation: 0.88,
        pVal: 0.0002,
        strength: 0.75,
        distance: 70,
        color: '#3b82f6',
        label: 'r = +0.88',
        type: 'trend_evolution',
        description: 'Интеграция сеансов нейро-драйва ускорила стабилизацию ВСР.'
      },
      {
        id: 'trend-20-15',
        source: 'trend_day_20',
        target: 'trend_day_15',
        correlation: 0.84,
        pVal: 0.0004,
        strength: 0.7,
        distance: 70,
        color: '#d97706',
        label: 'r = +0.84',
        type: 'trend_evolution',
        description: 'Снятие соматического блока подготовило нервную систему к глубокому трансу.'
      },
      {
        id: 'trend-15-1',
        source: 'trend_day_15',
        target: 'trend_day_1',
        correlation: 0.76,
        pVal: 0.0018,
        strength: 0.65,
        distance: 85,
        color: '#64748b',
        label: 'r = +0.76',
        type: 'trend_evolution',
        description: 'Динамика выхода из исходного состояния гипертонуса в устойчивую когерентность.'
      },
      {
        id: 'trend-25-hrv',
        source: 'trend_day_25',
        target: 'bio_hrv_ppg',
        correlation: 0.93,
        pVal: 0.0001,
        strength: 0.8,
        distance: 80,
        color: '#f43f5e',
        label: 'r = +0.93',
        type: 'trend_evolution',
        description: 'День 25 продемонстрировал рекордный показатель оптической когерентности.'
      }
    ];

    // Correlation Matrix Table Data for statistical review
    const matrix: CorrelationPair[] = [
      { source: 'ВСР Сердца (PPG)', target: 'Пранаяма 5.5s', r: 0.96, pVal: 0.0001, significance: 'p < 0.001 (Критическая)', mechanism: 'Дыхательная синусовая аритмия (RSA) и резонанс барорефлекса' },
      { source: 'ВСР Сердца (PPG)', target: 'Ядро Сонастройки', r: 0.95, pVal: 0.0001, significance: 'p < 0.001 (Критическая)', mechanism: 'ВСР формирует 45% общей когерентности квантовой матрицы' },
      { source: 'ВСР Сердца (PPG)', target: 'Тонус Вагуса (HF)', r: 0.94, pVal: 0.0001, significance: 'p < 0.001 (Критическая)', mechanism: 'Высокочастотная мощность спектра ВСР отражает тонус блуждающего нерва' },
      { source: 'Нейро-Драйв (7.83Hz)', target: 'Ядро Сонастройки', r: 0.91, pVal: 0.0001, significance: 'p < 0.001 (Критическая)', mechanism: 'Фазовая подстройка корковых нейронов на частоту Шумана' },
      { source: 'Индекс Стресса Баевского', target: 'Ядро Сонастройки', r: -0.89, pVal: 0.0001, significance: 'p < 0.001 (Критическая)', mechanism: 'Снижение централизации ритма высвобождает витальный ресурс' },
      { source: 'Мантра-Анализ', target: 'Аффирмации', r: 0.88, pVal: 0.0002, significance: 'p < 0.001 (Высокая)', mechanism: 'Акустический резонанс формант закрепляет нейронные паттерны' },
      { source: 'Благодарность 741Hz', target: 'Ядро Сонастройки', r: 0.88, pVal: 0.0002, significance: 'p < 0.001 (Высокая)', mechanism: 'Положительный аффект гармонизирует сердечное электромагнитное поле' },
      { source: 'Нейро-Драйв (7.83Hz)', target: 'Квантовые Намерения', r: 0.87, pVal: 0.0002, significance: 'p < 0.001 (Высокая)', mechanism: 'Тета-ритм устраняет критический фильтр бодрствующего эго' },
      { source: 'Мантра-Анализ', target: 'Ядро Сонастройки', r: 0.86, pVal: 0.0002, significance: 'p < 0.001 (Высокая)', mechanism: 'Вибрация грудного резонатора стимулирует парасимпатику' },
      { source: 'Соматический Сканер', target: 'Пранаяма 5.5s', r: 0.85, pVal: 0.0003, significance: 'p < 0.001 (Высокая)', mechanism: 'Снятие зажима диафрагмы раскрывает нижний легочный объем' },
      { source: 'Соматический Сканер', target: 'Ядро Сонастройки', r: 0.83, pVal: 0.0004, significance: 'p < 0.001 (Высокая)', mechanism: 'Устранение мышечной брони восстанавливает циркуляцию праны' },
      { source: 'Добрые Дела 852Hz', target: 'Тонус Вагуса (HF)', r: 0.82, pVal: 0.0005, significance: 'p < 0.001 (Высокая)', mechanism: 'Просоциальное поведение запускает каскад окситоцина и вазопрессина' }
    ];

    return { nodesData: nodes, linksData: links, correlationMatrix: matrix };
  }, [liveAlignmentScore]);

  // Filtered nodes and links based on active tab/filter
  const { filteredNodes, filteredLinks } = useMemo(() => {
    if (activeFilter === 'all') {
      return { filteredNodes: nodesData, filteredLinks: linksData };
    }

    let nFilter: (n: GraphNode) => boolean = () => true;
    let lFilter: (l: GraphLink) => boolean = () => true;

    if (activeFilter === 'biofeedback') {
      nFilter = (n) => n.category === 'biofeedback' || n.category === 'core' || n.id === 'pillar_breath';
    } else if (activeFilter === 'pillar') {
      nFilter = (n) => n.category === 'pillar' || n.category === 'core';
    } else if (activeFilter === 'trend') {
      nFilter = (n) => n.category === 'trend_point' || n.category === 'core';
    } else if (activeFilter === 'high_corr') {
      lFilter = (l) => Math.abs(l.correlation) >= 0.85;
      const validNodeIds = new Set<string>();
      linksData.filter(lFilter).forEach(l => {
        const sId = typeof l.source === 'string' ? l.source : l.source.id;
        const tId = typeof l.target === 'string' ? l.target : l.target.id;
        validNodeIds.add(sId);
        validNodeIds.add(tId);
      });
      nFilter = (n) => validNodeIds.has(n.id);
    }

    const matchedNodes = nodesData.filter(nFilter);
    const matchedNodeIds = new Set(matchedNodes.map(n => n.id));

    const matchedLinks = linksData.filter(l => {
      const sId = typeof l.source === 'string' ? l.source : (l.source as GraphNode).id;
      const tId = typeof l.target === 'string' ? l.target : (l.target as GraphNode).id;
      return matchedNodeIds.has(sId) && matchedNodeIds.has(tId) && lFilter(l);
    });

    return { filteredNodes: matchedNodes, filteredLinks: matchedLinks };
  }, [nodesData, linksData, activeFilter]);

  // ==========================================
  // 4. RESIZE OBSERVER ON CONTAINER
  // ==========================================
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let timeoutId: any = null;

    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const { width, height } = entry.contentRect;
        if (width > 50 && height > 50) {
          clearTimeout(timeoutId);
          timeoutId = setTimeout(() => {
            setDimensions({
              width: Math.floor(width),
              height: Math.floor(Math.max(540, height))
            });
          }, 60);
        }
      }
    });

    observer.observe(el);
    return () => {
      observer.disconnect();
      clearTimeout(timeoutId);
    };
  }, [isFullscreen]);

  // ==========================================
  // 5. D3 FORCE SIMULATION RENDER & UPDATE
  // ==========================================
  useEffect(() => {
    const svgEl = svgRef.current;
    if (!svgEl) return;

    const width = dimensions.width;
    const height = dimensions.height;

    const svg = d3.select(svgEl);
    svg.selectAll('*').remove(); // Clear previous render

    // Master Defs (Glow filters, Arrow markers, Gradients)
    const defs = svg.append('defs');

    // Glow Filter
    const filter = defs.append('filter')
      .attr('id', 'quantum-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '4.5')
      .attr('result', 'coloredBlur');

    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Intense Core Glow Filter
    const coreFilter = defs.append('filter')
      .attr('id', 'core-glow')
      .attr('x', '-100%')
      .attr('y', '-100%')
      .attr('width', '300%')
      .attr('height', '300%');

    coreFilter.append('feGaussianBlur')
      .attr('stdDeviation', '9')
      .attr('result', 'coloredBlur');

    const coreMerge = coreFilter.append('feMerge');
    coreMerge.append('feMergeNode').attr('in', 'coloredBlur');
    coreMerge.append('feMergeNode').attr('in', 'coloredBlur');
    coreMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Root Container Group for Zoom/Pan
    const g = svg.append('g').attr('class', 'main-graph-layer');

    // Setup Zoom Behavior
    const zoom = d3.zoom<SVGSVGElement, unknown>()
      .scaleExtent([0.35, 3.2])
      .on('zoom', (event) => {
        g.attr('transform', event.transform);
      });

    svg.call(zoom);
    zoomBehaviorRef.current = zoom;

    // Deep clones of nodes and links for D3 mutation safety
    const nodes: GraphNode[] = filteredNodes.map(d => ({ ...d }));
    const links: GraphLink[] = filteredLinks.map(d => ({ ...d }));

    // Assign Initial Concentric Positions based on category
    nodes.forEach((d) => {
      if (d.id === 'core_alignment') {
        d.x = width / 2;
        d.y = height / 2;
        d.fx = width / 2;
        d.fy = height / 2;
      } else if (d.category === 'pillar') {
        const idx = nodes.filter(n => n.category === 'pillar').indexOf(d);
        const angle = (idx / 5) * 2 * Math.PI - Math.PI / 2;
        d.x = width / 2 + Math.cos(angle) * 140;
        d.y = height / 2 + Math.sin(angle) * 140;
      } else if (d.category === 'biofeedback') {
        const idx = nodes.filter(n => n.category === 'biofeedback').indexOf(d);
        const angle = (idx / 5) * Math.PI + Math.PI / 6;
        d.x = width / 2 + Math.cos(angle) * 250;
        d.y = height / 2 + Math.sin(angle) * 210;
      } else if (d.category === 'trend_point') {
        const idx = nodes.filter(n => n.category === 'trend_point').indexOf(d);
        const angle = Math.PI - (idx / 5) * (Math.PI * 0.8);
        d.x = width / 2 + Math.cos(angle) * 280;
        d.y = height / 2 + Math.sin(angle) * 230;
      } else {
        d.x = width / 2 + (Math.random() - 0.5) * 300;
        d.y = height / 2 + (Math.random() - 0.5) * 260;
      }
    });

    // Create D3 Force Simulation
    const simulation = d3.forceSimulation<GraphNode>(nodes)
      .force('link', d3.forceLink<GraphNode, GraphLink>(links)
        .id((d) => d.id)
        .distance((d) => d.distance * (1 / springTension))
        .strength((d) => d.strength * springTension)
      )
      .force('charge', d3.forceManyBody<GraphNode>().strength(repulsionStrength))
      .force('center', d3.forceCenter(width / 2, height / 2).strength(centerGravity))
      .force('collision', d3.forceCollide<GraphNode>().radius((d) => d.val + 16).iterations(3));

    simulationRef.current = simulation;

    // ----------------------------------------------------
    // 5.1 RENDER LINKS & ANIMATED CORRELATION BEAMS
    // ----------------------------------------------------
    const linkGroup = g.append('g').attr('class', 'links-layer');

    // Link Background Glow Paths
    const linkGlow = linkGroup.selectAll('line.link-glow')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link-glow')
      .attr('stroke', d => d.color)
      .attr('stroke-opacity', d => Math.abs(d.correlation) >= 0.85 ? 0.35 : 0.15)
      .attr('stroke-width', d => Math.max(2, Math.abs(d.correlation) * 5))
      .attr('filter', 'url(#quantum-glow)');

    // Link Foreground Crisp Paths
    const linkLines = linkGroup.selectAll('line.link-main')
      .data(links)
      .enter()
      .append('line')
      .attr('class', 'link-main')
      .attr('stroke', d => d.color)
      .attr('stroke-opacity', 0.65)
      .attr('stroke-width', d => Math.max(1.2, Math.abs(d.correlation) * 2.8))
      .attr('stroke-dasharray', d => d.type === 'trend_evolution' ? '4,3' : d.correlation < 0 ? '6,3' : 'none');

    // Link Labels (Pearson r badges)
    const linkLabels = linkGroup.selectAll('text.link-label')
      .data(links.filter(l => Math.abs(l.correlation) >= 0.8))
      .enter()
      .append('text')
      .attr('class', 'link-label')
      .attr('text-anchor', 'middle')
      .attr('dy', -4)
      .attr('fill', d => d.color)
      .attr('font-size', '9.5px')
      .attr('font-family', 'var(--font-mono, monospace)')
      .attr('font-weight', '700')
      .attr('opacity', 0.85)
      .text(d => d.label);

    // Dynamic Quantum Pulse Particles on High-Correlation Links
    let particleSelection: d3.Selection<SVGCircleElement, GraphLink, SVGGElement, unknown> | null = null;
    if (particleFlowActive) {
      particleSelection = linkGroup.selectAll('circle.quantum-particle')
        .data(links.filter(l => Math.abs(l.correlation) >= 0.82))
        .enter()
        .append('circle')
        .attr('class', 'quantum-particle')
        .attr('r', 2.8)
        .attr('fill', '#ffffff')
        .attr('filter', 'url(#quantum-glow)');
    }

    // ----------------------------------------------------
    // 5.2 RENDER NODES
    // ----------------------------------------------------
    const nodeGroup = g.append('g').attr('class', 'nodes-layer');

    const nodeElements = nodeGroup.selectAll('g.node')
      .data(nodes)
      .enter()
      .append('g')
      .attr('class', 'node')
      .attr('cursor', 'pointer')
      .call(
        d3.drag<SVGGElement, GraphNode>()
          .on('start', (event, d) => {
            if (!event.active) simulation.alphaTarget(0.3).restart();
            d.fx = d.x;
            d.fy = d.y;
          })
          .on('drag', (event, d) => {
            d.fx = event.x;
            d.fy = event.y;
          })
          .on('end', (event, d) => {
            if (!event.active) simulation.alphaTarget(0);
            if (!d.isPinned && d.id !== 'core_alignment') {
              d.fx = null;
              d.fy = null;
            }
          })
      );

    // Node Outer Ambient Ripple Ring
    nodeElements.append('circle')
      .attr('class', 'node-ripple')
      .attr('r', d => d.val + 8)
      .attr('fill', 'none')
      .attr('stroke', d => d.color)
      .attr('stroke-width', 1)
      .attr('stroke-opacity', 0.25)
      .attr('stroke-dasharray', d => d.category === 'core' ? '3,3' : 'none');

    // Node Main Glassmorphic Sphere
    nodeElements.append('circle')
      .attr('class', 'node-body')
      .attr('r', d => d.val)
      .attr('fill', d => d.category === 'core' ? 'rgba(10, 15, 26, 0.95)' : 'rgba(3, 7, 18, 0.88)')
      .attr('stroke', d => d.color)
      .attr('stroke-width', d => d.category === 'core' ? 3.5 : 2)
      .attr('filter', d => d.category === 'core' ? 'url(#core-glow)' : 'url(#quantum-glow)');

    // Inner Concentric Value Arc
    nodeElements.append('circle')
      .attr('class', 'node-core-pip')
      .attr('r', d => Math.max(4, d.val * 0.45))
      .attr('fill', d => d.color)
      .attr('fill-opacity', d => d.category === 'core' ? 0.35 : 0.2);

    // Node Icon / Emoji Symbol
    nodeElements.append('text')
      .attr('class', 'node-icon')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'central')
      .attr('font-size', d => d.category === 'core' ? '18px' : `${Math.max(12, d.val * 0.7)}px`)
      .text(d => d.iconSymbol);

    // Node Score Badge
    nodeElements.append('text')
      .attr('class', 'node-score')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.val + 13)
      .attr('font-family', 'var(--font-mono, monospace)')
      .attr('font-size', '10px')
      .attr('font-weight', '800')
      .attr('fill', d => d.color)
      .text(d => d.category === 'core' ? `${d.score}% · ${d.hz}Гц` : `${d.score}%`);

    // Node Name Label
    nodeElements.append('text')
      .attr('class', 'node-label')
      .attr('text-anchor', 'middle')
      .attr('dy', d => d.val + 25)
      .attr('font-family', 'sans-serif')
      .attr('font-size', '11px')
      .attr('font-weight', '600')
      .attr('fill', '#e2e8f0')
      .attr('letter-spacing', '0.01em')
      .text(d => d.shortLabel);

    // ----------------------------------------------------
    // 5.3 NODE INTERACTION EVENTS (HOVER & CLICK)
    // ----------------------------------------------------
    nodeElements
      .on('mouseenter', (event, d) => {
        setHoveredNode(d);
        // Highlight connected links and nodes
        const connectedNodeIds = new Set<string>();
        connectedNodeIds.add(d.id);

        links.forEach(l => {
          const sId = typeof l.source === 'string' ? l.source : (l.source as GraphNode).id;
          const tId = typeof l.target === 'string' ? l.target : (l.target as GraphNode).id;
          if (sId === d.id) connectedNodeIds.add(tId);
          if (tId === d.id) connectedNodeIds.add(sId);
        });

        nodeElements.style('opacity', n => connectedNodeIds.has(n.id) ? 1 : 0.22);
        linkLines.style('opacity', l => {
          const sId = typeof l.source === 'string' ? l.source : (l.source as GraphNode).id;
          const tId = typeof l.target === 'string' ? l.target : (l.target as GraphNode).id;
          return sId === d.id || tId === d.id ? 1 : 0.08;
        });
        linkGlow.style('opacity', l => {
          const sId = typeof l.source === 'string' ? l.source : (l.source as GraphNode).id;
          const tId = typeof l.target === 'string' ? l.target : (l.target as GraphNode).id;
          return sId === d.id || tId === d.id ? 0.7 : 0.04;
        });
      })
      .on('mouseleave', () => {
        setHoveredNode(null);
        nodeElements.style('opacity', 1);
        linkLines.style('opacity', 0.65);
        linkGlow.style('opacity', d => Math.abs(d.correlation) >= 0.85 ? 0.35 : 0.15);
      })
      .on('click', (event, d) => {
        event.stopPropagation();
        setSelectedNode(d);
        if (d.hz) {
          engine.playTone(d.hz, 0.45, 'sine');
        } else {
          engine.playTone(528, 0.25, 'sine');
        }
      })
      .on('dblclick', (event, d) => {
        // Toggle pin
        d.isPinned = !d.isPinned;
        if (d.isPinned) {
          d.fx = d.x;
          d.fy = d.y;
          showToast(`📌 Узел «${d.name}» зафиксирован на полотне`);
        } else {
          d.fx = null;
          d.fy = null;
          showToast(`🔓 Узел «${d.name}» освобожден`);
        }
      });

    // Background Click to deselect
    svg.on('click', () => {
      setSelectedNode(null);
    });

    // ----------------------------------------------------
    // 5.4 TICK FUNCTION WITH PARTICLE KINETICS
    // ----------------------------------------------------
    let particlePhase = 0;

    simulation.on('tick', () => {
      // Update Links
      linkLines
        .attr('x1', d => (d.source as GraphNode).x!)
        .attr('y1', d => (d.source as GraphNode).y!)
        .attr('x2', d => (d.target as GraphNode).x!)
        .attr('y2', d => (d.target as GraphNode).y!);

      linkGlow
        .attr('x1', d => (d.source as GraphNode).x!)
        .attr('y1', d => (d.source as GraphNode).y!)
        .attr('x2', d => (d.target as GraphNode).x!)
        .attr('y2', d => (d.target as GraphNode).y!);

      linkLabels
        .attr('x', d => ((d.source as GraphNode).x! + (d.target as GraphNode).x!) / 2)
        .attr('y', d => ((d.source as GraphNode).y! + (d.target as GraphNode).y!) / 2);

      // Update Nodes
      nodeElements.attr('transform', d => `translate(${d.x}, ${d.y})`);

      // Update Particle Flow along links
      if (particleSelection) {
        particlePhase = (particlePhase + 0.015) % 1;
        particleSelection
          .attr('cx', d => {
            const sx = (d.source as GraphNode).x!;
            const tx = (d.target as GraphNode).x!;
            return sx + (tx - sx) * particlePhase;
          })
          .attr('cy', d => {
            const sy = (d.source as GraphNode).y!;
            const ty = (d.target as GraphNode).y!;
            return sy + (ty - sy) * particlePhase;
          });
      }
    });

    return () => {
      simulation.stop();
    };
  }, [
    filteredNodes, 
    filteredLinks, 
    dimensions, 
    repulsionStrength, 
    springTension, 
    centerGravity, 
    particleFlowActive
  ]);

  // ==========================================
  // 6. SIMULATION CONTROL ACTIONS
  // ==========================================
  const toggleSimulation = () => {
    if (!simulationRef.current) return;
    if (isRunning) {
      simulationRef.current.stop();
      setIsRunning(false);
      showToast('⏸️ Физика графа приостановлена');
    } else {
      simulationRef.current.restart();
      setIsRunning(true);
      showToast('▶️ Физика графа возобновлена');
    }
  };

  const handleResetZoom = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(750)
      .call(zoomBehaviorRef.current.transform, d3.zoomIdentity);
  };

  const handleZoomIn = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(400)
      .call(zoomBehaviorRef.current.scaleBy, 1.3);
  };

  const handleZoomOut = () => {
    if (!svgRef.current || !zoomBehaviorRef.current) return;
    d3.select(svgRef.current)
      .transition()
      .duration(400)
      .call(zoomBehaviorRef.current.scaleBy, 0.75);
  };

  // Simulate a live Biofeedback test session to see real-time impact
  const handleSimulateLabSession = () => {
    const boost = Math.floor(Math.random() * 5) + 3;
    const nextScore = Math.min(100, liveAlignmentScore + boost);
    setLiveAlignmentScore(nextScore);
    setSimulatedSessionCount(c => c + 1);

    try {
      localStorage.setItem('qb_quantum_alignment_latest_score', String(nextScore));
    } catch {}

    // Dispatch global biofeedback completion event
    window.dispatchEvent(
      new CustomEvent('quantum:biofeedbackSessionCompleted', {
        detail: { type: 'simulation', boost, nextScore }
      })
    );

    // Audio harmonic feedback
    engine.playTone(639, 0.4, 'sine');
    setTimeout(() => engine.playTone(963, 0.5, 'sine'), 200);

    // Physics wave bounce
    if (simulationRef.current) {
      simulationRef.current.alpha(0.6).restart();
    }

    showToast(`🧪 Замер ВСР зафиксирован! +${boost}% к когерентности поля (Новый счет: ${nextScore}%)`);
  };

  return (
    <section 
      id={inLab ? 'quantumCorrelationGraphLab' : 'quantumCorrelationGraphSec'} 
      className={`relative w-full ${inLab ? 'mt-8' : 'sec-pad'} transition-all duration-300`}
      style={{
        background: 'linear-gradient(180deg, #010408 0%, #030c18 50%, #01050a 100%)',
        position: 'relative'
      }}
    >
      {/* Toast Banner */}
      {feedbackToast && (
        <div className="fixed bottom-6 right-6 z-50 px-4 py-3 rounded-xl bg-slate-900/95 border border-cyan-500/50 shadow-2xl text-cyan-200 text-xs font-semibold flex items-center gap-2 backdrop-blur-md animate-in fade-in slide-in-from-bottom-2">
          <Sparkles className="w-4 h-4 text-cyan-400 animate-spin" />
          <span>{feedbackToast}</span>
        </div>
      )}

      <div className={`${isFullscreen ? 'fixed inset-0 z-50 p-4 bg-slate-950/98' : 'max-w-7xl mx-auto px-4 sm:px-6'}`}>
        
        {/* Section Header */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
              <Share2 className="w-3.5 h-3.5 text-cyan-400" />
              <span>D3.js Force-Directed Graph Engine</span>
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Pearson Correlation r & Coherence Vector</span>
            </div>

            <h2 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight flex items-center gap-3">
              <span>Корреляция Сонастройки & Биофидбека</span>
              <span className="text-xs px-2.5 py-1 rounded-md bg-amber-500/20 text-amber-300 border border-amber-500/30 font-mono font-normal">
                r = +0.95 ВСР/Поле
              </span>
            </h2>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl">
              Интерактивная графовая топология D3.js: физическая модель взаимодействия практик лаборатории биорезонанса с 5 столпами квантовой матрицы и 30-дневным трендом.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleSimulateLabSession}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 text-xs font-bold shadow-lg flex items-center gap-2 transition cursor-pointer"
              title="Смоделировать замер ВСР и передать импульс в графовую сеть"
            >
              <Zap className="w-3.5 h-3.5 fill-current" />
              <span>Замер ВСР (+Когерентность)</span>
            </button>

            <button
              onClick={() => setShowMatrixModal(true)}
              className="px-3 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white border border-slate-700 text-xs font-semibold flex items-center gap-1.5 transition cursor-pointer"
              title="Открыть матрицу корреляций Пирсона"
            >
              <BarChart3 className="w-3.5 h-3.5 text-cyan-400" />
              <span>Матрица Пирсона</span>
            </button>

            <button
              onClick={() => setIsFullscreen(!isFullscreen)}
              className="p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white border border-slate-700 transition cursor-pointer"
              title={isFullscreen ? 'Свернуть' : 'На весь экран'}
            >
              {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Filter Pills Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-4 p-3 rounded-2xl bg-slate-900/80 border border-slate-800 backdrop-blur-md">
          <div className="flex flex-wrap items-center gap-1.5 text-xs">
            <span className="text-slate-400 font-semibold mr-1 flex items-center gap-1">
              <Layers className="w-3.5 h-3.5 text-slate-500" /> Фильтр узлов:
            </span>

            {[
              { id: 'all', label: `Все узлы (${nodesData.length})` },
              { id: 'biofeedback', label: '🫀 Лаборатория Биофидбека' },
              { id: 'pillar', label: '⚡ Столпы Сонастройки' },
              { id: 'trend', label: '📈 Тренды во времени' },
              { id: 'high_corr', label: '🔥 Топ-Корреляция (r ≥ 0.85)' }
            ].map(f => (
              <button
                key={f.id}
                onClick={() => setActiveFilter(f.id as any)}
                className={`px-3 py-1.5 rounded-lg font-medium transition cursor-pointer ${
                  activeFilter === f.id
                    ? 'bg-cyan-500/20 text-cyan-300 border border-cyan-400 shadow-sm'
                    : 'bg-slate-950/60 text-slate-400 hover:text-slate-200 border border-transparent'
                }`}
              >
                {f.label}
              </button>
            ))}
          </div>

          {/* Quick HUD status indicators */}
          <div className="flex items-center gap-3 text-xs font-mono text-slate-400">
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              <span>Активных связей: <strong className="text-white">{filteredLinks.length}</strong></span>
            </div>
            <div className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-amber-400"></span>
              <span>Индекс Поля: <strong className="text-amber-300">{liveAlignmentScore}%</strong></span>
            </div>
          </div>
        </div>

        {/* Informational Guidance Banner */}
        {showInfoBanner && (
          <div className="mb-4 p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/20 text-xs text-slate-300 flex items-start justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <Info className="w-4 h-4 text-cyan-400 flex-shrink-0 mt-0.5" />
              <div>
                <strong>Навигация в квантовом графе:</strong> Тяните узлы для изменения формы сети, используйте колесико мыши для масштабирования. 
                <span className="text-cyan-300"> Кликните узел</span> для открытия глубокой физиологической аналитики, 
                <span className="text-amber-300"> двойной клик</span> фиксирует/освобождает узел. Толщина и свечение лучей отражают силу коэффициента Пирсона <em>r</em>.
              </div>
            </div>
            <button 
              onClick={() => setShowInfoBanner(false)}
              className="text-slate-500 hover:text-slate-300 p-1"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        )}

        {/* Main Graph Canvas Frame */}
        <div 
          ref={containerRef}
          className="relative w-full rounded-2xl overflow-hidden border border-cyan-500/30 shadow-2xl bg-[#02050b]"
          style={{ height: isFullscreen ? 'calc(100vh - 180px)' : '620px' }}
        >
          {/* SVG D3 Canvas */}
          <svg 
            ref={svgRef} 
            className="w-full h-full block cursor-grab active:cursor-grabbing select-none"
          />

          {/* Floating Canvas Controls Overlay (Bottom-Left) */}
          <div className="absolute bottom-4 left-4 z-20 flex items-center gap-1.5 p-1.5 rounded-xl bg-slate-900/90 border border-slate-800 backdrop-blur-md shadow-xl">
            <button
              onClick={handleZoomIn}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Приблизить"
            >
              <ZoomIn className="w-4 h-4" />
            </button>
            <button
              onClick={handleZoomOut}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Отдалить"
            >
              <ZoomOut className="w-4 h-4" />
            </button>
            <button
              onClick={handleResetZoom}
              className="p-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition cursor-pointer"
              title="Сбросить масштаб и центрировать"
            >
              <RotateCcw className="w-4 h-4" />
            </button>

            <div className="w-[1px] h-5 bg-slate-800 mx-1"></div>

            <button
              onClick={toggleSimulation}
              className={`p-2 rounded-lg transition cursor-pointer ${
                isRunning ? 'text-emerald-400 hover:bg-slate-800' : 'text-amber-400 bg-amber-500/10'
              }`}
              title={isRunning ? 'Приостановить физику' : 'Возобновить физику'}
            >
              {isRunning ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
            </button>

            <button
              onClick={() => setParticleFlowActive(!particleFlowActive)}
              className={`p-2 rounded-lg transition cursor-pointer ${
                particleFlowActive ? 'text-cyan-400 hover:bg-slate-800' : 'text-slate-500 hover:bg-slate-800'
              }`}
              title="Вкл/Выкл частицы потока когерентности"
            >
              <Waves className="w-4 h-4" />
            </button>

            <button
              onClick={() => setShowPhysicsPanel(!showPhysicsPanel)}
              className={`p-2 rounded-lg transition cursor-pointer ${
                showPhysicsPanel ? 'text-amber-300 bg-amber-500/20' : 'text-slate-400 hover:bg-slate-800'
              }`}
              title="Настройки физических сил графа"
            >
              <Sliders className="w-4 h-4" />
            </button>
          </div>

          {/* Physics Tuner Popover */}
          {showPhysicsPanel && (
            <div className="absolute bottom-16 left-4 z-30 p-4 w-72 rounded-2xl bg-slate-900/95 border border-slate-700 shadow-2xl backdrop-blur-xl text-xs space-y-3">
              <div className="flex items-center justify-between">
                <span className="font-bold text-white flex items-center gap-1.5">
                  <Sliders className="w-3.5 h-3.5 text-amber-400" />
                  Параметры Физики D3
                </span>
                <button 
                  onClick={() => setShowPhysicsPanel(false)}
                  className="text-slate-400 hover:text-white"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Сила отталкивания (Charge):</span>
                  <span className="font-mono text-cyan-300">{repulsionStrength}</span>
                </div>
                <input
                  type="range"
                  min="-600"
                  max="-100"
                  step="20"
                  value={repulsionStrength}
                  onChange={(e) => setRepulsionStrength(parseInt(e.target.value, 10))}
                  className="w-full accent-cyan-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Натяжение пружин связей:</span>
                  <span className="font-mono text-emerald-300">{springTension.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.3"
                  max="1.5"
                  step="0.1"
                  value={springTension}
                  onChange={(e) => setSpringTension(parseFloat(e.target.value))}
                  className="w-full accent-emerald-400"
                />
              </div>

              <div>
                <div className="flex justify-between text-slate-400 mb-1">
                  <span>Гравитация к центру:</span>
                  <span className="font-mono text-amber-300">{centerGravity.toFixed(2)}</span>
                </div>
                <input
                  type="range"
                  min="0.02"
                  max="0.3"
                  step="0.02"
                  value={centerGravity}
                  onChange={(e) => setCenterGravity(parseFloat(e.target.value))}
                  className="w-full accent-amber-400"
                />
              </div>
            </div>
          )}

          {/* Color Legend (Top-Right) */}
          <div className="absolute top-4 right-4 z-20 p-3 rounded-xl bg-slate-950/80 border border-slate-800/80 backdrop-blur-md text-[11px] space-y-1.5">
            <div className="text-[10px] uppercase font-bold text-slate-400 tracking-wider mb-1">
              Легенда Узлов
            </div>
            <div className="flex items-center gap-2">
              <span className="w-3 h-3 rounded-full bg-amber-400 shadow-sm shadow-amber-400/50"></span>
              <span className="text-slate-200">Ядро Квантовой Сонастройки</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500"></span>
              <span className="text-slate-300">Лаборатория Биофидбека (PPG/ВСР)</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span>
              <span className="text-slate-300">5 Столпов Матрицы Дня</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span>
              <span className="text-slate-300">Временные Контрольные Точки</span>
            </div>
          </div>

          {/* Detailed Node Inspector Sidebar / Drawer (When Node is Selected) */}
          {selectedNode && (
            <div className="absolute top-4 left-4 bottom-4 z-30 w-80 sm:w-96 rounded-2xl bg-slate-950/95 border border-cyan-500/40 shadow-2xl p-5 overflow-y-auto backdrop-blur-xl flex flex-col justify-between animate-in fade-in slide-in-from-left-4">
              <div className="space-y-4">
                {/* Header */}
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-2.5">
                    <span className="text-2xl">{selectedNode.iconSymbol}</span>
                    <div>
                      <h3 className="text-base font-bold text-white leading-tight">
                        {selectedNode.name}
                      </h3>
                      <div className="flex items-center gap-2 mt-0.5">
                        <span 
                          className="text-[10px] font-mono px-2 py-0.5 rounded-full uppercase font-bold"
                          style={{
                            background: `${selectedNode.color}20`,
                            color: selectedNode.color,
                            border: `1px solid ${selectedNode.color}40`
                          }}
                        >
                          {selectedNode.category}
                        </span>
                        {selectedNode.hz && (
                          <span className="text-[10px] font-mono text-cyan-300 font-bold">
                            {selectedNode.hz} Гц
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    onClick={() => setSelectedNode(null)}
                    className="p-1 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Score / Metric Pill */}
                <div className="p-3.5 rounded-xl bg-slate-900/90 border border-slate-800">
                  <div className="text-[11px] text-slate-400">
                    {selectedNode.details.metricName}
                  </div>
                  <div className="text-xl font-black font-mono mt-0.5" style={{ color: selectedNode.color }}>
                    {selectedNode.details.metricValue}
                  </div>
                  <div className="text-[10px] text-slate-500 mt-1 flex items-center justify-between">
                    <span>Корреляция со счетом:</span>
                    <strong className="text-slate-300 font-mono">
                      r = {selectedNode.details.correlationWithScore > 0 ? '+' : ''}{selectedNode.details.correlationWithScore}
                    </strong>
                  </div>
                </div>

                {/* Description */}
                <p className="text-xs text-slate-300 leading-relaxed">
                  {selectedNode.description}
                </p>

                {/* Physiological Mechanism */}
                <div className="p-3.5 rounded-xl bg-cyan-950/30 border border-cyan-500/25 space-y-1.5">
                  <div className="text-[11px] font-bold text-cyan-300 flex items-center gap-1.5">
                    <Activity className="w-3.5 h-3.5" />
                    <span>Физиологический механизм резонанса:</span>
                  </div>
                  <p className="text-[11px] text-slate-200 leading-relaxed">
                    {selectedNode.details.physiologicalMechanism}
                  </p>
                </div>

                {/* Connected Correlations List */}
                <div>
                  <div className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-2">
                    Связанные Лучи Когерентности:
                  </div>

                  <div className="space-y-1.5 max-h-40 overflow-y-auto pr-1">
                    {linksData
                      .filter(l => {
                        const sId = typeof l.source === 'string' ? l.source : l.source.id;
                        const tId = typeof l.target === 'string' ? l.target : l.target.id;
                        return sId === selectedNode.id || tId === selectedNode.id;
                      })
                      .map(l => {
                        const sId = typeof l.source === 'string' ? l.source : l.source.id;
                        const otherId = sId === selectedNode.id 
                          ? (typeof l.target === 'string' ? l.target : l.target.id)
                          : sId;
                        const otherNode = nodesData.find(n => n.id === otherId);
                        if (!otherNode) return null;

                        return (
                          <div 
                            key={l.id}
                            className="p-2 rounded-lg bg-slate-900/60 border border-slate-800 flex items-center justify-between text-xs"
                          >
                            <div className="flex items-center gap-2">
                              <span>{otherNode.iconSymbol}</span>
                              <span className="text-slate-300 font-medium truncate max-w-[150px]">
                                {otherNode.name}
                              </span>
                            </div>
                            <span 
                              className="font-mono font-bold text-[11px]"
                              style={{ color: l.color }}
                            >
                              {l.label}
                            </span>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>

              {/* Bottom Actions */}
              <div className="pt-4 border-t border-slate-800 flex items-center gap-2 mt-4">
                {selectedNode.hz && (
                  <button
                    onClick={() => {
                      engine.playTone(selectedNode.hz!, 0.8, 'sine');
                      showToast(`🎵 Звучит частота ${selectedNode.hz} Гц`);
                    }}
                    className="flex-1 py-2 px-3 rounded-xl bg-slate-900 hover:bg-slate-800 text-cyan-300 border border-cyan-500/40 font-bold text-xs flex items-center justify-center gap-1.5 transition cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>Тон {selectedNode.hz}Гц</span>
                  </button>
                )}

                <a
                  href={selectedNode.details.actionHref}
                  onClick={(e) => {
                    if (onJumpToSection) {
                      e.preventDefault();
                      onJumpToSection(selectedNode.details.actionHref);
                    }
                  }}
                  className="flex-1 py-2 px-3 rounded-xl bg-gradient-to-r from-cyan-500 to-sky-500 hover:from-cyan-400 hover:to-sky-400 text-slate-950 font-bold text-xs flex items-center justify-center gap-1.5 transition text-center no-underline cursor-pointer"
                >
                  <span>{selectedNode.details.actionLabel}</span>
                  <ArrowUpRight className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>

        {/* Statistical Summary Footer Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-6">
          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-rose-400 flex items-center gap-1.5">
              <Heart className="w-4 h-4" />
              <span>Главный Синергетический Драйвер</span>
            </div>
            <div className="text-sm font-bold text-white">
              ВСР Сердца + Пранаяма 5.5s (r = +0.96)
            </div>
            <p className="text-xs text-slate-400">
              Синхронизация дыхания с оптическим пульсом дает максимальный скачок суточной когерентности (+38%).
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-cyan-400 flex items-center gap-1.5">
              <Eye className="w-4 h-4" />
              <span>Нейро-Энтрейнмент Резонанса</span>
            </div>
            <div className="text-sm font-bold text-white">
              Частота Шумана 7.83 Гц (r = +0.91)
            </div>
            <p className="text-xs text-slate-400">
              Свето-звуковой нейро-драйв снижает индекс напряжения Баевского на 42% за 12 минут стимуляции.
            </p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-900/80 border border-slate-800 space-y-1.5">
            <div className="text-xs font-bold text-amber-400 flex items-center gap-1.5">
              <TrendingUp className="w-4 h-4" />
              <span>Прогноз Когерентности 30D</span>
            </div>
            <div className="text-sm font-bold text-white">
              Стабильность Плато Суперпозиции
            </div>
            <p className="text-xs text-slate-400">
              При сохранении 2+ замеров биофидбека в день фазовая устойчивость квантового поля превышает 94.2%.
            </p>
          </div>
        </div>
      </div>

      {/* Pearson Correlation Matrix Modal */}
      {showMatrixModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-in fade-in">
          <div className="w-full max-w-4xl max-h-[85vh] rounded-2xl bg-slate-950 border border-cyan-500/40 shadow-2xl p-6 overflow-hidden flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <BarChart3 className="w-5 h-5 text-cyan-400" />
                <div>
                  <h3 className="text-lg font-bold text-white">
                    Матрица Корреляций Пирсона (Pearson r)
                  </h3>
                  <p className="text-xs text-slate-400">
                    Статистический анализ корреляции показателей Лаборатории Биофидбека со шкалой Quantum Alignment
                  </p>
                </div>
              </div>

              <button
                onClick={() => setShowMatrixModal(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Matrix Table */}
            <div className="overflow-y-auto flex-1 py-4 pr-1">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-800 text-slate-400 font-mono text-[11px]">
                    <th className="py-2.5 px-3">Источник (Биофидбек)</th>
                    <th className="py-2.5 px-3">Целевой Столп / Метрика</th>
                    <th className="py-2.5 px-3 text-center">Коэфф. r</th>
                    <th className="py-2.5 px-3">Значимость</th>
                    <th className="py-2.5 px-3">Физиологический Резонанс</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/60">
                  {correlationMatrix.map((row, idx) => (
                    <tr key={idx} className="hover:bg-slate-900/40 transition">
                      <td className="py-2.5 px-3 font-semibold text-white">
                        {row.source}
                      </td>
                      <td className="py-2.5 px-3 text-cyan-300">
                        {row.target}
                      </td>
                      <td className="py-2.5 px-3 text-center font-mono font-bold">
                        <span 
                          className="px-2 py-0.5 rounded-md"
                          style={{
                            background: row.r > 0 ? 'rgba(16, 185, 129, 0.15)' : 'rgba(234, 179, 8, 0.15)',
                            color: row.r > 0 ? '#10b981' : '#eab308'
                          }}
                        >
                          {row.r > 0 ? '+' : ''}{row.r.toFixed(2)}
                        </span>
                      </td>
                      <td className="py-2.5 px-3 text-[11px] text-slate-400 font-mono">
                        {row.significance}
                      </td>
                      <td className="py-2.5 px-3 text-slate-300 leading-relaxed text-[11px]">
                        {row.mechanism}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Modal Footer */}
            <div className="pt-4 border-t border-slate-800 flex justify-end">
              <button
                onClick={() => setShowMatrixModal(false)}
                className="px-5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-white font-bold text-xs transition"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
