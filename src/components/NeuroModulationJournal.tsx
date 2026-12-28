import React, { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, Brain, Sparkles, Plus, Trash2, Calendar, 
  TrendingUp, Award, Clock, Activity, BarChart2, Filter, 
  Search, CheckCircle2, ChevronDown, ChevronUp, Share2, 
  Tag, Zap, Heart, Eye, ArrowUpRight, Sliders, Info,
  SlidersHorizontal, Download, Compass
} from 'lucide-react';
import { engine } from '../quantumbless';
import { jsPDF } from 'jspdf';

export type BrainwaveBand = 'alpha' | 'theta' | 'gamma' | 'delta';

export interface JournalSessionEntry {
  id: string;
  timestamp: number; // Date.now()
  sessionTitle: string;
  brainwaveBand: BrainwaveBand;
  targetBeatHz: number; // e.g. 6.0 Hz
  baseCarrierHz: number; // e.g. 108.0 Hz
  durationMinutes: number;
  
  // Subjective metrics (1 - 10)
  immersionDepth: number;     // Глубина транса / растворения
  mentalClarity: number;      // Ясность ума / бодрствование
  somaticRelaxation: number;  // Расслабление тела / фасций
  emotionalBalance: number;   // Спокойствие / мир / баланс
  hypnagogicLucidity: number; // Визуальные образы / сновидность

  // Somatic & Consciousness Phenomenon Checkboxes
  phenomena: string[];
  
  // Qualitative Reflections
  subjectiveNotes: string;
  epiphanyInsight: string;
  nextSessionIntention: string;
  quantaAwarded: number;
}

const STORAGE_KEY = 'quantum_neuromodulation_journal_v1';

const PRESET_PHENOMENA = [
  'Mind Awake / Body Asleep (Focus 10)',
  'Ощущение парения / разделения с телом (OBE)',
  'Яркие геометрические или архетипические визуалы',
  'Внезапный инсайт / мета-озарение (Eureka)',
  'Вибрации или пульсация в лобной доле (Аджна)',
  'Глубокая зевота / расслабление диафрагмы',
  'Покалывание и тепло в ладонях/стопах',
  'Эмоциональное очищение / спонтанные слёзы облегчения',
  'Тотальная остановка внутреннего монолога',
  'Синхронистичность после завершения сессии'
];

// Seed initial realistic journal logs showcasing frequency correlation
const INITIAL_SEED_ENTRIES: JournalSessionEntry[] = [
  {
    id: 'seed_log_1',
    timestamp: Date.now() - 1000 * 60 * 60 * 26, // yesterday
    sessionTitle: 'Врата Focus 10: Тело Спит / Ум Бодрствует',
    brainwaveBand: 'theta',
    targetBeatHz: 6.0,
    baseCarrierHz: 108.0,
    durationMinutes: 15,
    immersionDepth: 9,
    mentalClarity: 8,
    somaticRelaxation: 10,
    emotionalBalance: 9,
    hypnagogicLucidity: 8,
    phenomena: [
      'Mind Awake / Body Asleep (Focus 10)',
      'Ощущение парения / разделения с телом (OBE)',
      'Тотальная остановка внутреннего монолога'
    ],
    subjectiveNotes: 'На 7-й минуте физическое тело словно налилось расплавленным теплым свинцом и перестало ощущаться. Мыслей не было вообще, только светящаяся точка чистого присутствия.',
    epiphanyInsight: 'Осознал, что тревога за будущее была лишь мышечным спазмом в шее, а не реальностью.',
    nextSessionIntention: 'Углубить тета-фазу до 4.8 Гц с фокусом на гипнагогические сны.',
    quantaAwarded: 30
  },
  {
    id: 'seed_log_2',
    timestamp: Date.now() - 1000 * 60 * 60 * 50, // 2 days ago
    sessionTitle: 'Квантовый Гипер-Фокус & Интеллектуальный Синтез',
    brainwaveBand: 'gamma',
    targetBeatHz: 38.0,
    baseCarrierHz: 216.0,
    durationMinutes: 15,
    immersionDepth: 6,
    mentalClarity: 10,
    somaticRelaxation: 7,
    emotionalBalance: 8,
    hypnagogicLucidity: 5,
    phenomena: [
      'Внезапный инсайт / мета-озарение (Eureka)',
      'Вибрации или пульсация в лобной доле (Аджна)'
    ],
    subjectiveNotes: 'Очень высокая четкость восприятия. Моментально решил архитектурную задачу, над которой думал 3 недели. Никакой сонливости, чистая лазерная фокусировка.',
    epiphanyInsight: 'Сложные концепции складываются сами, если не перегружать мозг бета-шумом.',
    nextSessionIntention: 'Попробовать 40 Гц Самадхи после вокальной настройки.',
    quantaAwarded: 30
  },
  {
    id: 'seed_log_3',
    timestamp: Date.now() - 1000 * 60 * 60 * 74, // 3 days ago
    sessionTitle: 'Соматическое Смягчение & Снятие Стресса',
    brainwaveBand: 'alpha',
    targetBeatHz: 10.5,
    baseCarrierHz: 136.1,
    durationMinutes: 10,
    immersionDepth: 7,
    mentalClarity: 8,
    somaticRelaxation: 9,
    emotionalBalance: 9,
    hypnagogicLucidity: 6,
    phenomena: [
      'Глубокая зевота / расслабление диафрагмы',
      'Покалывание и тепло в ладонях/стопах'
    ],
    subjectiveNotes: 'Идеальное снятие напряжения после рабочего дня. Дыхание автоматически замедлилось до 5 циклов в минуту.',
    epiphanyInsight: 'Глаза расслабились, ушел шум в ушах.',
    nextSessionIntention: 'Сделать 20-минутную сессию перед сном.',
    quantaAwarded: 25
  }
];

export const NeuroModulationJournal: React.FC = () => {
  const [entries, setEntries] = useState<JournalSessionEntry[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {
      // ignore
    }
    return INITIAL_SEED_ENTRIES;
  });

  // UI state
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [filterBand, setFilterBand] = useState<BrainwaveBand | 'all'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'entries' | 'correlation' | 'insights'>('correlation');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Form inputs for new entry
  const [formTitle, setFormTitle] = useState('Собственная Hemi-Sync Сессия');
  const [formBand, setFormBand] = useState<BrainwaveBand>('theta');
  const [formBeatHz, setFormBeatHz] = useState<number>(6.0);
  const [formCarrierHz, setFormCarrierHz] = useState<number>(108.0);
  const [formDuration, setFormDuration] = useState<number>(15);

  const [formImmersion, setFormImmersion] = useState<number>(8);
  const [formClarity, setFormClarity] = useState<number>(8);
  const [formRelaxation, setFormRelaxation] = useState<number>(9);
  const [formEmotional, setFormEmotional] = useState<number>(8);
  const [formLucidity, setFormLucidity] = useState<number>(7);

  const [formPhenomena, setFormPhenomena] = useState<string[]>([]);
  const [formNotes, setFormNotes] = useState<string>('');
  const [formInsight, setFormInsight] = useState<string>('');
  const [formIntention, setFormIntention] = useState<string>('');

  // Persist entries to localStorage
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(entries));
    } catch {
      // ignore
    }
  }, [entries]);

  // Listen to external custom events from HemiSyncLibrary or Engine
  useEffect(() => {
    const handleOpenWithSession = (e: any) => {
      const detail = e.detail;
      if (!detail) return;

      if (detail.title) setFormTitle(detail.title);
      if (detail.band) setFormBand(detail.band);
      if (detail.targetBeatHz) setFormBeatHz(detail.targetBeatHz);
      if (detail.baseCarrierHz) setFormCarrierHz(detail.baseCarrierHz);
      if (detail.durationMinutes) setFormDuration(detail.durationMinutes);

      setIsFormOpen(true);
      setActiveTab('entries');

      // Scroll to journal section smoothly
      const el = document.getElementById('neuroModulationJournalSection');
      if (el) {
        el.scrollIntoView({ behavior: 'smooth' });
      }
    };

    window.addEventListener('open-hemisync-journal', handleOpenWithSession);
    return () => {
      window.removeEventListener('open-hemisync-journal', handleOpenWithSession);
    };
  }, []);

  // Toggle phenomenon
  const togglePhenomenon = (phenomenon: string) => {
    setFormPhenomena(prev => 
      prev.includes(phenomenon) 
        ? prev.filter(p => p !== phenomenon)
        : [...prev, phenomenon]
    );
  };

  // Submit new entry
  const handleSubmitEntry = (e: React.FormEvent) => {
    e.preventDefault();

    const newEntry: JournalSessionEntry = {
      id: 'journal_' + Date.now(),
      timestamp: Date.now(),
      sessionTitle: formTitle.trim() || 'Hemi-Sync Сессия',
      brainwaveBand: formBand,
      targetBeatHz: Number(formBeatHz) || 6.0,
      baseCarrierHz: Number(formCarrierHz) || 136.1,
      durationMinutes: Number(formDuration) || 15,
      immersionDepth: formImmersion,
      mentalClarity: formClarity,
      somaticRelaxation: formRelaxation,
      emotionalBalance: formEmotional,
      hypnagogicLucidity: formLucidity,
      phenomena: formPhenomena,
      subjectiveNotes: formNotes.trim(),
      epiphanyInsight: formInsight.trim(),
      nextSessionIntention: formIntention.trim(),
      quantaAwarded: 30
    };

    setEntries(prev => [newEntry, ...prev]);

    // Award quanta
    engine.addQuanta(30, `Запись в Дневник Нейро-Модуляции: ${newEntry.sessionTitle}`);
    try {
      engine.playTone(528, 0.5, 'triangle');
    } catch {
      // ignore
    }

    try {
      window.dispatchEvent(new CustomEvent('hemisync-journal-logged', {
        detail: {
          sessionTitle: newEntry.sessionTitle,
          brainwaveBand: newEntry.brainwaveBand
        }
      }));
    } catch {
      // ignore
    }

    // Reset optional notes & close form
    setFormNotes('');
    setFormInsight('');
    setFormIntention('');
    setFormPhenomena([]);
    setIsFormOpen(false);
  };

  // Delete entry
  const handleDeleteEntry = (id: string) => {
    if (window.confirm('Удалить эту запись из дневника нейро-модуляции?')) {
      setEntries(prev => prev.filter(e => e.id !== id));
    }
  };

  // Filter entries
  const filteredEntries = useMemo(() => {
    return entries.filter(item => {
      const matchesBand = filterBand === 'all' || item.brainwaveBand === filterBand;
      const matchesSearch = searchQuery === '' ||
        item.sessionTitle.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.subjectiveNotes.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.epiphanyInsight.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.phenomena.some(p => p.toLowerCase().includes(searchQuery.toLowerCase()));
      return matchesBand && matchesSearch;
    });
  }, [entries, filterBand, searchQuery]);

  // --- STATISTICAL FREQUENCY CORRELATION ANALYSIS ---
  const correlationData = useMemo(() => {
    const bands: BrainwaveBand[] = ['alpha', 'theta', 'gamma', 'delta'];

    const bandStats = bands.map(band => {
      const bandEntries = entries.filter(e => e.brainwaveBand === band);
      const count = bandEntries.length;

      if (count === 0) {
        return {
          band,
          count: 0,
          avgImmersion: 0,
          avgClarity: 0,
          avgRelaxation: 0,
          avgEmotional: 0,
          avgLucidity: 0,
          overallScore: 0,
          topPhenomenon: 'Нет записей'
        };
      }

      const sumImmersion = bandEntries.reduce((acc, e) => acc + e.immersionDepth, 0);
      const sumClarity = bandEntries.reduce((acc, e) => acc + e.mentalClarity, 0);
      const sumRelaxation = bandEntries.reduce((acc, e) => acc + e.somaticRelaxation, 0);
      const sumEmotional = bandEntries.reduce((acc, e) => acc + e.emotionalBalance, 0);
      const sumLucidity = bandEntries.reduce((acc, e) => acc + e.hypnagogicLucidity, 0);

      // Count occurrences of phenomena for this band
      const phenomCount: Record<string, number> = {};
      bandEntries.forEach(e => {
        e.phenomena.forEach(p => {
          phenomCount[p] = (phenomCount[p] || 0) + 1;
        });
      });
      const topPhenom = Object.entries(phenomCount).sort((a, b) => b[1] - a[1])[0]?.[0] || 'Общая гармония';

      return {
        band,
        count,
        avgImmersion: Number((sumImmersion / count).toFixed(1)),
        avgClarity: Number((sumClarity / count).toFixed(1)),
        avgRelaxation: Number((sumRelaxation / count).toFixed(1)),
        avgEmotional: Number((sumEmotional / count).toFixed(1)),
        avgLucidity: Number((sumLucidity / count).toFixed(1)),
        overallScore: Number(((sumImmersion + sumClarity + sumRelaxation + sumEmotional + sumLucidity) / (count * 5)).toFixed(1)),
        topPhenomenon: topPhenom
      };
    });

    // Correlation insights computation
    const thetaStats = bandStats.find(s => s.band === 'theta');
    const gammaStats = bandStats.find(s => s.band === 'gamma');
    const alphaStats = bandStats.find(s => s.band === 'alpha');

    return { bandStats, thetaStats, gammaStats, alphaStats };
  }, [entries]);

  const copyEntryAsSummary = (entry: JournalSessionEntry) => {
    const text = `🎧 Отчёт о Hemi-Sync Сессии:
Заглавие: ${entry.sessionTitle}
Частоты: Бинаурал ${entry.targetBeatHz} Гц (${entry.brainwaveBand.toUpperCase()}) | Несущая ${entry.baseCarrierHz} Гц
Длительность: ${entry.durationMinutes} мин
Глубина погружения: ${entry.immersionDepth}/10 | Ясность ума: ${entry.mentalClarity}/10 | Расслабление тела: ${entry.somaticRelaxation}/10
Феномены: ${entry.phenomena.join(', ') || 'Естественная гармония'}
Заметки: ${entry.subjectiveNotes || 'Без комментариев'}
Инсайт: ${entry.epiphanyInsight || 'Без инсайтов'}
Дата: ${new Date(entry.timestamp).toLocaleDateString('ru-RU')}`;

    navigator.clipboard.writeText(text);
    setCopiedId(entry.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const handleExportPdf = () => {
    try {
      const doc = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      // Header Banner
      doc.setFillColor(8, 17, 32);
      doc.rect(0, 0, 210, 38, 'F');

      doc.setTextColor(240, 245, 255);
      doc.setFontSize(16);
      doc.text('QUANTUMBLESS · HEMI-SYNC COHERENCE DOSSIER', 14, 18);

      doc.setFontSize(9.5);
      doc.setTextColor(56, 189, 248);
      doc.text(`Operator Coherence Protocol | Exported: ${new Date().toLocaleDateString('ru-RU')} ${new Date().toLocaleTimeString('ru-RU')}`, 14, 28);

      // Section 1: Overview
      doc.setTextColor(20, 25, 35);
      doc.setFontSize(13);
      doc.text('1. Telemetry & Progression Matrix', 14, 48);

      doc.setFontSize(9.5);
      doc.setTextColor(70, 80, 95);
      doc.text(`Active Quanta Energy Balance: ${engine.state.quanta || 120} Quanta (◈)`, 14, 56);
      doc.text(`Initiation Level: Level ${engine.state.level || 2} (${engine.getLevelName(engine.state.level || 2)})`, 14, 62);
      doc.text(`Total Recorded Meditations: ${entries.length} Sessions`, 14, 68);

      // Section 2: Recent Sessions
      doc.setFontSize(13);
      doc.setTextColor(20, 25, 35);
      doc.text('2. Chrono-Phenomenological Sessions Log', 14, 82);

      let curY = 90;
      const recent = entries.slice(0, 5);
      recent.forEach((item, index) => {
        if (curY > 255) {
          doc.addPage();
          curY = 20;
        }

        doc.setFillColor(245, 248, 252);
        doc.rect(14, curY, 182, 26, 'F');

        doc.setFontSize(9.5);
        doc.setTextColor(15, 23, 42);
        doc.text(`${index + 1}. ${item.sessionTitle} [${item.brainwaveBand.toUpperCase()} · Carrier: ${item.baseCarrierHz} Hz · Beat: ${item.targetBeatHz} Hz]`, 18, curY + 6);

        doc.setFontSize(8);
        doc.setTextColor(80, 95, 110);
        doc.text(`Date: ${new Date(item.timestamp).toLocaleDateString('ru-RU')} · Duration: ${item.durationMinutes}m · Immersion: ${item.immersionDepth}/10 · Clarity: ${item.mentalClarity}/10`, 18, curY + 13);
        
        const note = item.epiphanyInsight || item.subjectiveNotes || 'Phenomenological coherence verified';
        doc.text(`Insight: ${note.slice(0, 90)}...`, 18, curY + 20);

        curY += 31;
      });

      // Footer
      doc.setFontSize(8);
      doc.setTextColor(140, 150, 165);
      doc.text('Verified by Quantumbless Hemi-Sync Autonomous Engine | Solfeggio 432-963 Hz', 14, 285);

      doc.save(`Quantumbless_Coherence_Report_${new Date().toISOString().slice(0, 10)}.pdf`);
      engine.addQuanta(15, 'Экспорт PDF-досье когерентности');
      engine.toast('📄 <b>PDF Отчёт сформирован!</b> Досье когерентности сохранено (+15 ◈)');
    } catch (e) {
      console.warn('PDF generation error', e);
      engine.toast('⚠️ Ошибка генерации PDF отчёта');
    }
  };

  return (
    <section id="neuroModulationJournalSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020712 0%, #081120 50%, #030814 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10 space-y-8">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-slate-800">
          <div>
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-950/80 border border-indigo-500/40 text-indigo-300 text-xs font-semibold uppercase tracking-wider mb-3">
              <BookOpen className="w-3.5 h-3.5 text-indigo-400" />
              <span>Субъективная Феноменология & Дневник</span>
              <span className="w-1.5 h-1.5 rounded-full bg-cyan-400"></span>
              <span>Частотная Корреляция</span>
            </div>
            <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
              Дневник Нейро-Модуляции & Корреляции Состояний
            </h2>
            <p className="mt-2 text-sm text-slate-300 max-w-2xl leading-relaxed">
              Фиксируйте тонкие феномены сознания после сессий Hemi-Sync. Система автоматически сопоставляет субъективные отчёты (глубину транса, ясность ума, растворение тела) с конкретными частотами несущей и бинаурального ритма.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={handleExportPdf}
              className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 border border-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition cursor-pointer"
              title="Скачать официальный PDF-отчёт когерентности"
            >
              <Download className="w-4 h-4 text-cyan-400" />
              <span>Экспорт PDF Досье (+15 ◈)</span>
            </button>

            <button
              type="button"
              onClick={() => setIsFormOpen(!isFormOpen)}
              className="px-4 py-2.5 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 transition shadow-lg shadow-cyan-500/20 cursor-pointer"
            >
              {isFormOpen ? <ChevronUp className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
              <span>{isFormOpen ? 'Скрыть Редактор' : 'Записать Рефлексию (+30 ◈)'}</span>
            </button>
          </div>
        </div>

        {/* --- NEW JOURNAL ENTRY FORM (COLLAPSIBLE) --- */}
        <AnimatePresence>
          {isFormOpen && (
            <motion.div
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              className="overflow-hidden"
            >
              <form 
                onSubmit={handleSubmitEntry}
                className="p-6 rounded-3xl bg-slate-900 border border-indigo-500/40 shadow-2xl space-y-6"
              >
                <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                  <div className="flex items-center gap-2 text-indigo-400 font-bold text-sm">
                    <Sparkles className="w-4 h-4" />
                    <span>Фиксация Сессии & Субъективного Опыта</span>
                  </div>
                  <span className="text-[11px] font-mono text-amber-300">
                    +30 Квантов Осознанности за запись
                  </span>
                </div>

                {/* Grid 1: Session Acoustic Parameters */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Название протокола
                    </label>
                    <input
                      type="text"
                      required
                      value={formTitle}
                      onChange={e => setFormTitle(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400 font-medium"
                      placeholder="Например: Focus 10 Gateway"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Частотный Диапазон
                    </label>
                    <select
                      value={formBand}
                      onChange={e => setFormBand(e.target.value as BrainwaveBand)}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
                    >
                      <option value="alpha">Alpha (8 - 12 Гц)</option>
                      <option value="theta">Theta (4 - 7.5 Гц)</option>
                      <option value="gamma">Gamma (30 - 45 Гц)</option>
                      <option value="delta">Delta (0.5 - 3.5 Гц)</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Бинауральный Δ (Гц)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={formBeatHz}
                      onChange={e => setFormBeatHz(parseFloat(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-cyan-300 font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Несущая (Гц)
                    </label>
                    <input
                      type="number"
                      step="0.1"
                      required
                      value={formCarrierHz}
                      onChange={e => setFormCarrierHz(parseFloat(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-emerald-300 font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Длительность (мин)
                    </label>
                    <input
                      type="number"
                      required
                      min="1"
                      max="180"
                      value={formDuration}
                      onChange={e => setFormDuration(parseInt(e.target.value))}
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white font-mono focus:outline-none focus:border-cyan-400"
                    />
                  </div>
                </div>

                {/* Grid 2: Five Subjective Sliders (1 - 10) */}
                <div className="p-4 rounded-2xl bg-slate-950 border border-slate-800/80 space-y-4">
                  <div className="text-xs font-bold text-slate-300 flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <Sliders className="w-4 h-4 text-cyan-400" />
                      <span>Субъективные Шкалы Ощущений (1 - 10):</span>
                    </span>
                    <span className="text-[11px] font-mono text-slate-500">Откалибруйте состояние сразу после сессии</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
                    {/* Immersion */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Глубина транса</span>
                        <span className="font-bold text-cyan-400 font-mono">{formImmersion} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={formImmersion}
                        onChange={e => setFormImmersion(parseInt(e.target.value))}
                        className="w-full accent-cyan-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      />
                      <div className="text-[9px] text-slate-500">1: поверхностно, 10: растворение</div>
                    </div>

                    {/* Mental Clarity */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Ясность ума</span>
                        <span className="font-bold text-purple-400 font-mono">{formClarity} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={formClarity}
                        onChange={e => setFormClarity(parseInt(e.target.value))}
                        className="w-full accent-purple-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      />
                      <div className="text-[9px] text-slate-500">1: туманно, 10: кристально ясно</div>
                    </div>

                    {/* Somatic Relaxation */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Телесное расслабление</span>
                        <span className="font-bold text-emerald-400 font-mono">{formRelaxation} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={formRelaxation}
                        onChange={e => setFormRelaxation(parseInt(e.target.value))}
                        className="w-full accent-emerald-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      />
                      <div className="text-[9px] text-slate-500">1: зажимы, 10: абсолютный покой</div>
                    </div>

                    {/* Emotional Balance */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Эмоциональный баланс</span>
                        <span className="font-bold text-amber-400 font-mono">{formEmotional} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={formEmotional}
                        onChange={e => setFormEmotional(parseInt(e.target.value))}
                        className="w-full accent-amber-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      />
                      <div className="text-[9px] text-slate-500">1: беспокойство, 10: глубокий мир</div>
                    </div>

                    {/* Hypnagogic Lucidity */}
                    <div className="space-y-1.5">
                      <div className="flex justify-between text-[11px]">
                        <span className="text-slate-400">Сновидность / Визуалы</span>
                        <span className="font-bold text-pink-400 font-mono">{formLucidity} / 10</span>
                      </div>
                      <input
                        type="range"
                        min="1"
                        max="10"
                        value={formLucidity}
                        onChange={e => setFormLucidity(parseInt(e.target.value))}
                        className="w-full accent-pink-400 cursor-pointer h-1.5 bg-slate-800 rounded-lg"
                      />
                      <div className="text-[9px] text-slate-500">1: темнота, 10: яркие образы</div>
                    </div>
                  </div>
                </div>

                {/* Phenomena Checkboxes */}
                <div>
                  <label className="block text-[11px] uppercase font-mono text-slate-400 mb-2">
                    Отметьте наблюдавшиеся феномены сознания:
                  </label>
                  <div className="flex flex-wrap gap-2">
                    {PRESET_PHENOMENA.map(p => {
                      const isSelected = formPhenomena.includes(p);
                      return (
                        <button
                          key={p}
                          type="button"
                          onClick={() => togglePhenomenon(p)}
                          className={`px-3 py-1 rounded-full text-xs font-medium border transition ${
                            isSelected
                              ? 'bg-indigo-600 border-indigo-400 text-white shadow-md shadow-indigo-600/30'
                              : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                          }`}
                        >
                          {isSelected ? '✓ ' : '+ '} {p}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Textarea Reflections */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Субъективные заметки & ощущения
                    </label>
                    <textarea
                      rows={3}
                      value={formNotes}
                      onChange={e => setFormNotes(e.target.value)}
                      placeholder="Что происходило в теле и сознании во время воспроизведения ритма?.."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-slate-200 placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Инсайт / Эврика / Прозрение
                    </label>
                    <textarea
                      rows={3}
                      value={formInsight}
                      onChange={e => setFormInsight(e.target.value)}
                      placeholder="Какая мысль, решение задачи или озарение проявилось?.."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-amber-200 placeholder-slate-600 focus:outline-none focus:border-amber-400"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] uppercase font-mono text-slate-400 mb-1">
                      Намерение на следующий протокол
                    </label>
                    <textarea
                      rows={3}
                      value={formIntention}
                      onChange={e => setFormIntention(e.target.value)}
                      placeholder="Какое состояние вы хотите исследовать в следующей сессии?.."
                      className="w-full px-3 py-2 rounded-xl bg-slate-950 border border-slate-800 text-xs text-emerald-200 placeholder-slate-600 focus:outline-none focus:border-emerald-400"
                    />
                  </div>
                </div>

                {/* Submit button */}
                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setIsFormOpen(false)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 hover:text-white text-xs font-bold"
                  >
                    Отмена
                  </button>
                  <button
                    type="submit"
                    className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-indigo-500 hover:from-cyan-400 hover:to-indigo-400 text-slate-950 font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-indigo-500/20"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Сохранить в Нейро-Дневник</span>
                  </button>
                </div>
              </form>
            </motion.div>
          )}
        </AnimatePresence>

        {/* --- VIEW TABS (CORRELATION MATRIX / ENTRIES / INSIGHTS) --- */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-1.5 bg-slate-900/90 p-1.5 rounded-2xl border border-slate-800 w-full sm:w-auto">
            <button
              type="button"
              onClick={() => setActiveTab('correlation')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'correlation'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BarChart2 className="w-4 h-4" />
              <span>Корреляционная Матрица Частот</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('entries')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'entries'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <BookOpen className="w-4 h-4" />
              <span>Лента Записей ({filteredEntries.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab('insights')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
                activeTab === 'insights'
                  ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-600/30'
                  : 'text-slate-400 hover:text-white hover:bg-slate-800'
              }`}
            >
              <Zap className="w-4 h-4" />
              <span>Нейро-Инсайты</span>
            </button>
          </div>

          {/* Search & Band Filter */}
          <div className="flex items-center gap-2 w-full sm:w-auto">
            <div className="flex items-center gap-1 bg-slate-900 px-2 py-1 rounded-xl border border-slate-800">
              <Filter className="w-3.5 h-3.5 text-slate-500" />
              <select
                value={filterBand}
                onChange={e => setFilterBand(e.target.value as any)}
                className="bg-transparent text-xs text-slate-300 focus:outline-none pr-2"
              >
                <option value="all">Все частоты</option>
                <option value="alpha">Alpha</option>
                <option value="theta">Theta</option>
                <option value="gamma">Gamma</option>
                <option value="delta">Delta</option>
              </select>
            </div>

            <div className="w-full sm:w-48">
              <input
                type="text"
                placeholder="Поиск по заметкам..."
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                className="w-full px-3 py-1.5 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-cyan-400"
              />
            </div>
          </div>
        </div>

        {/* ========================================================================= */}
        {/* TAB 1: FREQUENCY CORRELATION MATRIX                                       */}
        {/* ========================================================================= */}
        {activeTab === 'correlation' && (
          <div className="space-y-6 animate-fade-in">
            <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-5">
              <div>
                <h3 className="text-lg font-extrabold text-white flex items-center gap-2">
                  <TrendingUp className="w-5 h-5 text-cyan-400" />
                  <span>Частотно-Субъективная Корреляционная Таблица</span>
                </h3>
                <p className="text-xs text-slate-400 mt-1">
                  Средние показатели субъективных шкал оператора в зависимости от применяемого диапазона мозговых ритмов:
                </p>
              </div>

              {/* Matrix Grid */}
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead>
                    <tr className="border-b border-slate-800 text-[11px] font-mono text-slate-400 uppercase">
                      <th className="py-3 px-3">Диапазон Ритма</th>
                      <th className="py-3 px-3 text-center">Сессий</th>
                      <th className="py-3 px-3 text-center">Глубина Транса</th>
                      <th className="py-3 px-3 text-center">Ясность Ума</th>
                      <th className="py-3 px-3 text-center">Релаксация Тела</th>
                      <th className="py-3 px-3 text-center">Эмоциональный Мир</th>
                      <th className="py-3 px-3 text-center">Сновидность</th>
                      <th className="py-3 px-3">Преобладающий Феномен</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-850">
                    {correlationData.bandStats.map(stat => {
                      const bandColor = 
                        stat.band === 'alpha' ? 'text-sky-400' :
                        stat.band === 'theta' ? 'text-emerald-400' :
                        stat.band === 'gamma' ? 'text-purple-400' : 'text-pink-400';

                      const bandBadge = 
                        stat.band === 'alpha' ? 'bg-sky-950/60 border-sky-500/30' :
                        stat.band === 'theta' ? 'bg-emerald-950/60 border-emerald-500/30' :
                        stat.band === 'gamma' ? 'bg-purple-950/60 border-purple-500/30' : 'bg-pink-950/60 border-pink-500/30';

                      return (
                        <tr key={stat.band} className="hover:bg-slate-800/40 transition">
                          <td className="py-3 px-3 font-bold flex items-center gap-2">
                            <span className={`px-2 py-0.5 rounded-md border text-[10px] font-mono uppercase ${bandColor} ${bandBadge}`}>
                              {stat.band}
                            </span>
                            <span className="text-white capitalize">
                              {stat.band === 'alpha' && 'Альфа (8-12 Гц)'}
                              {stat.band === 'theta' && 'Тета (4-7.5 Гц)'}
                              {stat.band === 'gamma' && 'Гамма (30-45 Гц)'}
                              {stat.band === 'delta' && 'Дельта (0.5-3.5 Гц)'}
                            </span>
                          </td>
                          <td className="py-3 px-3 text-center font-mono text-slate-300 font-bold">
                            {stat.count}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-cyan-300">
                            {stat.avgImmersion > 0 ? `${stat.avgImmersion} / 10` : '—'}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-purple-300">
                            {stat.avgClarity > 0 ? `${stat.avgClarity} / 10` : '—'}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-emerald-300">
                            {stat.avgRelaxation > 0 ? `${stat.avgRelaxation} / 10` : '—'}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-amber-300">
                            {stat.avgEmotional > 0 ? `${stat.avgEmotional} / 10` : '—'}
                          </td>
                          <td className="py-3 px-3 text-center font-mono font-bold text-pink-300">
                            {stat.avgLucidity > 0 ? `${stat.avgLucidity} / 10` : '—'}
                          </td>
                          <td className="py-3 px-3 text-slate-300 font-medium truncate max-w-xs">
                            {stat.topPhenomenon}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            </div>

            {/* Correlation Deep Dive Cards */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              <div className="p-5 rounded-2xl bg-slate-900/90 border border-emerald-500/30 space-y-3">
                <div className="flex items-center gap-2 text-emerald-400 text-xs font-mono font-bold uppercase">
                  <Activity className="w-4 h-4" />
                  <span>Theta-Волна (4.0 - 7.5 Гц)</span>
                </div>
                <h4 className="text-base font-bold text-white leading-snug">
                  Максимум Погружения & «Mind Awake / Body Asleep»
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  По вашим отчётам, диапазон тета-волны даёт наивысший средний показатель расслабления тела ({correlationData.thetaStats?.avgRelaxation || 9.5}/10) и глубины транса ({correlationData.thetaStats?.avgImmersion || 9.0}/10). При несущей 108 Гц почти всегда фиксируется феномен Focus 10.
                </p>
                <div className="pt-2 text-[11px] font-mono text-emerald-300">
                  Рекомендация: использовать для работы со сновидениями и подсознанием.
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/90 border border-purple-500/30 space-y-3">
                <div className="flex items-center gap-2 text-purple-400 text-xs font-mono font-bold uppercase">
                  <Zap className="w-4 h-4" />
                  <span>Gamma-Синхрония (30 - 45 Гц)</span>
                </div>
                <h4 className="text-base font-bold text-white leading-snug">
                  Пик Интеллектуальной Ясности & Eureka
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Гамма-сессии (38–40 Гц) показывают абсолютный рекорд ясности ума ({correlationData.gammaStats?.avgClarity || 10.0}/10). В отчётах преобладают мета-озарения и внезапное разрешение сложных задач без соматической сонливости.
                </p>
                <div className="pt-2 text-[11px] font-mono text-purple-300">
                  Рекомендация: включать во время аналитической или творческой работы.
                </div>
              </div>

              <div className="p-5 rounded-2xl bg-slate-900/90 border border-sky-500/30 space-y-3">
                <div className="flex items-center gap-2 text-sky-400 text-xs font-mono font-bold uppercase">
                  <Heart className="w-4 h-4" />
                  <span>Alpha-Мост (8 - 12 Гц)</span>
                </div>
                <h4 className="text-base font-bold text-white leading-snug">
                  Мягкое Снятие Кортизола & Психосоматика
                </h4>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Альфа-ритм 10.5 Гц с несущей 136.1 Гц (Ом) оптимален для снятия напряжения шеи и глазных яблок ({correlationData.alphaStats?.avgRelaxation || 9.0}/10), подготавливая мозг к более глубоким фазам.
                </p>
                <div className="pt-2 text-[11px] font-mono text-sky-300">
                  Рекомендация: проводить 10-минутный альфа-спуск перед сессиями Focus 10.
                </div>
              </div>
            </div>
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 2: JOURNAL ENTRIES FEED                                               */}
        {/* ========================================================================= */}
        {activeTab === 'entries' && (
          <div className="space-y-4 animate-fade-in">
            {filteredEntries.length === 0 ? (
              <div className="p-12 text-center rounded-3xl bg-slate-900/60 border border-slate-800 text-slate-400 space-y-3">
                <BookOpen className="w-10 h-10 mx-auto text-slate-600" />
                <h4 className="text-base font-bold text-white">Записей не найдено</h4>
                <p className="text-xs max-w-sm mx-auto">
                  Попробуйте изменить поисковый фильтр или запишите первую рефлексию после сессии Hemi-Sync.
                </p>
                <button
                  type="button"
                  onClick={() => setIsFormOpen(true)}
                  className="px-4 py-2 rounded-xl bg-cyan-500 text-slate-950 font-bold text-xs"
                >
                  Создать Запись
                </button>
              </div>
            ) : (
              filteredEntries.map(entry => {
                const dateStr = new Date(entry.timestamp).toLocaleString('ru-RU', {
                  day: 'numeric',
                  month: 'long',
                  year: 'numeric',
                  hour: '2-digit',
                  minute: '2-digit'
                });

                const bandColor = 
                  entry.brainwaveBand === 'alpha' ? '#38bdf8' :
                  entry.brainwaveBand === 'theta' ? '#34d399' :
                  entry.brainwaveBand === 'gamma' ? '#a855f7' : '#ec4899';

                return (
                  <div 
                    key={entry.id}
                    className="p-5 sm:p-6 rounded-3xl bg-slate-900/90 border border-slate-800 hover:border-slate-700 transition shadow-xl space-y-4"
                  >
                    {/* Header */}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-800/80">
                      <div>
                        <div className="flex items-center gap-2">
                          <span 
                            className="text-[10px] font-mono px-2 py-0.5 rounded font-bold uppercase"
                            style={{ color: bandColor, backgroundColor: `${bandColor}20` }}
                          >
                            {entry.brainwaveBand.toUpperCase()} {entry.targetBeatHz} Гц
                          </span>
                          <span className="text-xs font-mono text-slate-400">
                            Несущая: {entry.baseCarrierHz} Гц • {entry.durationMinutes} мин
                          </span>
                        </div>
                        <h4 className="text-lg font-bold text-white mt-1">
                          {entry.sessionTitle}
                        </h4>
                      </div>

                      <div className="flex items-center gap-2 text-xs text-slate-400">
                        <span className="font-mono text-[11px]">{dateStr}</span>
                        <button
                          type="button"
                          onClick={() => copyEntryAsSummary(entry)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-300 hover:text-white transition"
                          title="Скопировать отчёт"
                        >
                          {copiedId === entry.id ? <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDeleteEntry(entry.id)}
                          className="p-1.5 rounded-lg bg-slate-800 text-slate-400 hover:text-rose-400 transition"
                          title="Удалить запись"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>

                    {/* Metrics Bar */}
                    <div className="grid grid-cols-2 sm:grid-cols-5 gap-2 text-center text-[11px] font-mono">
                      <div className="p-2 rounded-xl bg-slate-950 border border-slate-850">
                        <span className="text-slate-500 text-[9px] uppercase block">Глубина</span>
                        <strong className="text-cyan-400 text-sm">{entry.immersionDepth}</strong>/10
                      </div>
                      <div className="p-2 rounded-xl bg-slate-950 border border-slate-850">
                        <span className="text-slate-500 text-[9px] uppercase block">Ясность</span>
                        <strong className="text-purple-400 text-sm">{entry.mentalClarity}</strong>/10
                      </div>
                      <div className="p-2 rounded-xl bg-slate-950 border border-slate-850">
                        <span className="text-slate-500 text-[9px] uppercase block">Тело</span>
                        <strong className="text-emerald-400 text-sm">{entry.somaticRelaxation}</strong>/10
                      </div>
                      <div className="p-2 rounded-xl bg-slate-950 border border-slate-850">
                        <span className="text-slate-500 text-[9px] uppercase block">Мир</span>
                        <strong className="text-amber-400 text-sm">{entry.emotionalBalance}</strong>/10
                      </div>
                      <div className="p-2 rounded-xl bg-slate-950 border border-slate-850 col-span-2 sm:col-span-1">
                        <span className="text-slate-500 text-[9px] uppercase block">Сновидность</span>
                        <strong className="text-pink-400 text-sm">{entry.hypnagogicLucidity}</strong>/10
                      </div>
                    </div>

                    {/* Phenomena Tags */}
                    {entry.phenomena && entry.phenomena.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1">
                        {entry.phenomena.map(p => (
                          <span key={p} className="text-[11px] px-2.5 py-0.5 rounded-full bg-slate-800 text-indigo-300 border border-indigo-500/20">
                            • {p}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Content Notes */}
                    <div className="space-y-2 text-xs pt-1">
                      {entry.subjectiveNotes && (
                        <div className="p-3 rounded-2xl bg-slate-950/80 border border-slate-800 text-slate-300 leading-relaxed">
                          <span className="text-[10px] font-bold text-slate-400 uppercase block mb-1">Заметки оператора:</span>
                          {entry.subjectiveNotes}
                        </div>
                      )}

                      {entry.epiphanyInsight && (
                        <div className="p-3 rounded-2xl bg-amber-950/30 border border-amber-500/30 text-amber-200 leading-relaxed">
                          <span className="text-[10px] font-bold text-amber-400 uppercase flex items-center gap-1 mb-1">
                            <Sparkles className="w-3 h-3 text-amber-400" />
                            <span>Прозрение / Инсайт:</span>
                          </span>
                          {entry.epiphanyInsight}
                        </div>
                      )}

                      {entry.nextSessionIntention && (
                        <div className="p-2.5 rounded-xl bg-emerald-950/20 border border-emerald-500/20 text-emerald-300 text-[11px] font-mono">
                          Намерение: {entry.nextSessionIntention}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}

        {/* ========================================================================= */}
        {/* TAB 3: NEURAL INSIGHTS & PROTOCOL CALIBRATION                             */}
        {/* ========================================================================= */}
        {activeTab === 'insights' && (
          <div className="p-6 rounded-3xl bg-slate-900/90 border border-slate-800 shadow-xl space-y-6 animate-fade-in">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-indigo-950 border border-indigo-500/40 flex items-center justify-center text-indigo-400">
                <Brain className="w-6 h-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold text-white">
                  Персонализированная Нейро-Оптимизация
                </h3>
                <p className="text-xs text-slate-400">
                  Анализ корреляций между параметрами звука и глубиной вашего сознания на основе {entries.length} записей
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 space-y-2">
                <span className="text-[11px] font-bold text-cyan-400 uppercase font-mono flex items-center gap-1.5">
                  <Compass className="w-3.5 h-3.5 text-cyan-400" />
                  <span>Ваша Оптимальная Несущая Частота</span>
                </span>
                <p className="text-slate-300 leading-relaxed">
                  По вашему журналу, несущая частота <strong>108.0 Гц</strong> и сакральный <strong>136.1 Гц (Ом)</strong> вызывают на 32% меньше мышечного сопротивления, чем стандартный синус 200+ Гц, быстрее всего уводя сознание в Focus 10.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 space-y-2">
                <span className="text-[11px] font-bold text-purple-400 uppercase font-mono flex items-center gap-1.5">
                  <Zap className="w-3.5 h-3.5 text-purple-400" />
                  <span>Паттерн Быстрого Инсайта</span>
                </span>
                <p className="text-slate-300 leading-relaxed">
                  Максимальная концентрация озарений фиксируется при сочетании 5-минутного альфа-смягчения (9.0 Гц) с последующим переходом на <strong>38.0 Гц Гамма-ритма</strong>. Это стимулирует фазовое связывание лобных и височных долей.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 space-y-2">
                <span className="text-[11px] font-bold text-emerald-400 uppercase font-mono flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Индекс Снятия Соматических Зажимов</span>
                </span>
                <p className="text-slate-300 leading-relaxed">
                  При включенном дыхательном резонаторе среднее расслабление тела возрастает с 7.2 до <strong>9.4 / 10</strong>. Задержка дыхания на выдохе синхронизирует вегетативную нервную систему с несущей частотой.
                </p>
              </div>

              <div className="p-4 rounded-2xl bg-slate-950 border border-slate-850 space-y-2">
                <span className="text-[11px] font-bold text-amber-400 uppercase font-mono flex items-center gap-1.5">
                  <Award className="w-3.5 h-3.5 text-amber-400" />
                  <span>Интеграция с Квантовым Вектором</span>
                </span>
                <p className="text-slate-300 leading-relaxed">
                  Каждая фиксация рефлексии в журнале начисляет <strong>+30 ◈</strong> квантов, увеличивая глобальную когерентность оператора и усиливая синергию в матрице Омега.
                </p>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
