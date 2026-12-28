import React, { useState, useEffect, useMemo, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { engine } from '../quantumbless';
import {
  VEDIC_MAC_CARDS,
  VEDIC_SPREADS,
  VEDIC_COACHING_QUESTIONS,
  VedicMacCard,
  VedicSpread,
  MacJournalEntry
} from '../data/vedicMacCardsData';

const MAC_STORAGE_KEY = 'qb_vedic_mac_journal_v1';
const MAC_DAILY_DRAWN_KEY = 'quantum_mac_last_drawn_date';

// Local Vedic psychological interpreter fallback
const generateLocalVedicInterpretation = (
  card: VedicMacCard,
  query?: string,
  pos?: string,
  focus?: string
): string => {
  const qText = query?.trim() ? `«${query.trim()}»` : 'раскрытие квантового потенциала, ясность и внутренний баланс';
  const posText = pos ? `В позиции расклада **«${pos}»** ` : '';
  const focusLabels: Record<string, string> = {
    all: 'комплексный срез ситуации и духовная эволюция',
    purpose: 'поиск призвания, реализация высшей Дхармы',
    money: 'денежный поток, финансовая ёмкость и изобилие',
    relationship: 'гармония союзов, близость и исцеление связей',
    energy: 'жизненный тонус, исцеление и баланс дош',
    decision: 'выбор верного пути и квантовая развилка'
  };
  const focusStr = focusLabels[focus || 'all'] || focus;

  return `🌌 **Срез Квантового Поля**
${posText}архетип **${card.name}** (${card.sanskritName}) проявляется как сакральный маяк для вашего запроса: ${qText}.
В фокусе на *${focusStr}* метафора гласит: *«${card.metaphor}»*. Архетип колоды *${card.deckTitle}* указывает на ключевой переход: от хаоса поверхностных ожиданий — к точке глубокой внутренней опоры.

🪞 **Зеркало Подсознания & Коан**
Вопрос к вашей истинной природе: **${card.subconsciousPrompt}**
Ваше бессознательное сигнализирует, что ответ уже развернут в поле возможностей. Внешние препятствия — это лишь проекция непроявленного потенциала, ожидающего вашего доверия.

⚡ **Трансформация Тени в Ресурс**
- **Теневая ловушка:** ${card.shadowAspect}.
- **Квантовый ресурс:** ${card.resourceGift}.
Не боритесь с теневым состоянием — в момент осознания и искренней благодарности оно мгновенно переплавляется в чистое топливо для вашего роста.

🗝️ **Практический Квантовый Шаг (на 24 часа)**
${card.actionGuidance}

✨ **Медитативная Настройка & Мантра**
Звуковая активация: **${card.bijaMantra}** (${card.frequencyHz} Гц).
Аффирмация дня: *«${card.affirmation}»*.`;
};

export const VedicMacCards: React.FC = () => {
  // Tabs & Navigation
  const [activeTab, setActiveTab] = useState<'spreads' | 'deck_browse' | 'journal'>('spreads');
  const [selectedDeckFilter, setSelectedDeckFilter] = useState<'all' | 'dharma' | 'lila' | 'navagraha'>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Daily Card Status
  const [isCardDrawnToday, setIsCardDrawnToday] = useState<boolean>(false);

  // Spread Selector & Active State
  const [selectedSpread, setSelectedSpread] = useState<VedicSpread>(VEDIC_SPREADS[0]);
  const [spreadFilterCategory, setSpreadFilterCategory] = useState<'all' | 'express' | 'timeline' | 'cross_sacred' | 'decision' | 'deep_body'>('all');
  const [spreadLayoutViewMode, setSpreadLayoutViewMode] = useState<'geometric' | 'grid'>('geometric');
  const [userQuery, setUserQuery] = useState<string>('');
  const [spreadCards, setSpreadCards] = useState<{ positionTitle: string; card: VedicMacCard; isRevealed: boolean }[]>([]);
  const [isDealing, setIsDealing] = useState<boolean>(false);

  // Card Inspection & AI Interpretation State
  const [inspectCard, setInspectCard] = useState<VedicMacCard | null>(null);
  const [inspectPositionTitle, setInspectPositionTitle] = useState<string>('');
  const [aiInterpretation, setAiInterpretation] = useState<string | null>(null);
  const [isAiGenerating, setIsAiGenerating] = useState<boolean>(false);
  const [aiFocusArea, setAiFocusArea] = useState<string>('all');
  const [aiUserContext, setAiUserContext] = useState<string>('');
  const [isSpeakingAi, setIsSpeakingAi] = useState<boolean>(false);
  const [isCopiedAi, setIsCopiedAi] = useState<boolean>(false);
  const [cachedAiInterpretations, setCachedAiInterpretations] = useState<Record<string, string>>({});
  const [aiModelUsed, setAiModelUsed] = useState<string>('gemini-3.7-flash');

  // Journaling Form in Spread
  const [journalInsight, setJournalInsight] = useState<string>('');
  const [journalAction, setJournalAction] = useState<string>('');
  const [resonanceScore, setResonanceScore] = useState<number>(9);
  const [savedEntries, setSavedEntries] = useState<MacJournalEntry[]>([]);
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  // Audio tone synth ref
  const audioCtxRef = useRef<AudioContext | null>(null);

  // Load Saved Journal Entries and check daily drawn status
  useEffect(() => {
    try {
      const stored = localStorage.getItem(MAC_STORAGE_KEY);
      if (stored) {
        setSavedEntries(JSON.parse(stored));
      }
    } catch (e) {
      console.error('Failed to load MAC journal:', e);
    }

    const checkDaily = () => {
      try {
        const todayStr = new Date().toISOString().slice(0, 10);
        const lastDrawn = localStorage.getItem(MAC_DAILY_DRAWN_KEY);
        setIsCardDrawnToday(lastDrawn === todayStr);
      } catch {
        setIsCardDrawnToday(false);
      }
    };

    checkDaily();

    const handleMacDrawn = () => {
      setIsCardDrawnToday(true);
    };

    window.addEventListener('quantum:macDrawn', handleMacDrawn);
    window.addEventListener('storage', checkDaily);

    return () => {
      window.removeEventListener('quantum:macDrawn', handleMacDrawn);
      window.removeEventListener('storage', checkDaily);
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  const markDrawnToday = () => {
    try {
      const todayStr = new Date().toISOString().slice(0, 10);
      localStorage.setItem(MAC_DAILY_DRAWN_KEY, todayStr);
      setIsCardDrawnToday(true);
      window.dispatchEvent(new CustomEvent('quantum:macDrawn', { detail: { date: todayStr } }));
    } catch (err) {
      console.warn('Failed to save daily drawn status:', err);
    }
  };

  const showToast = (msg: string) => {
    setToastMessage(msg);
    setTimeout(() => setToastMessage(null), 3500);
  };

  // Open Card Modal and setup contextual state
  const openCardModal = (card: VedicMacCard, positionTitle?: string) => {
    setInspectCard(card);
    setInspectPositionTitle(positionTitle || '');
    setAiUserContext(userQuery || '');
    setIsSpeakingAi(false);
    engine.stopSpeaking();

    // Check cache
    const cacheKey = `${card.id}_${aiFocusArea}_${positionTitle || ''}`;
    if (cachedAiInterpretations[cacheKey]) {
      setAiInterpretation(cachedAiInterpretations[cacheKey]);
    } else {
      setAiInterpretation(null);
    }
  };

  // Generate AI text interpretation for the selected card
  const handleGenerateAiInterpretation = async (cardToUse?: VedicMacCard, focusToUse?: string, queryToUse?: string) => {
    const card = cardToUse || inspectCard;
    if (!card) return;

    const focus = focusToUse || aiFocusArea;
    const query = queryToUse !== undefined ? queryToUse : (aiUserContext || userQuery);
    const cacheKey = `${card.id}_${focus}_${inspectPositionTitle || ''}`;

    setIsAiGenerating(true);
    playSacredFrequency(card.frequencyHz);

    try {
      const res = await fetch('/api/mac/interpret', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          card,
          userQuery: query,
          spreadPosition: inspectPositionTitle,
          focusArea: focus
        })
      });

      if (!res.ok) {
        throw new Error(`Server status ${res.status}`);
      }

      const data = await res.json();
      const text = data.interpretation || generateLocalVedicInterpretation(card, query, inspectPositionTitle, focus);
      setAiInterpretation(text);
      setAiModelUsed(data.model || (data.isAiGenerated ? 'gemini-3.7-flash' : 'quantum-offline-engine'));
      setCachedAiInterpretations(prev => ({ ...prev, [cacheKey]: text }));
      showToast('🔮 ИИ-интерпретация карты успешно сформирована!');
    } catch (e) {
      console.warn('Fallback to local Vedic interpretation engine:', e);
      const fallback = generateLocalVedicInterpretation(card, query, inspectPositionTitle, focus);
      setAiInterpretation(fallback);
      setAiModelUsed('quantum-offline-engine');
      setCachedAiInterpretations(prev => ({ ...prev, [cacheKey]: fallback }));
      showToast('🔮 Квантовая интерпретация карты сформирована!');
    } finally {
      setIsAiGenerating(false);
    }
  };

  // Text-To-Speech for AI card interpretation
  const handleToggleAiSpeech = () => {
    if (!aiInterpretation) return;
    if (isSpeakingAi) {
      engine.stopSpeaking();
      setIsSpeakingAi(false);
      return;
    }

    setIsSpeakingAi(true);
    engine.initAudio();
    if (inspectCard) {
      playSacredFrequency(inspectCard.frequencyHz);
    }

    // Strip markdown formatting symbols for natural voice synthesis
    const speechText = aiInterpretation
      .replace(/[#*_`~]/g, '')
      .replace(/🌌|🪞|⚡|🗝️|✨/g, '');

    engine.speak(speechText, () => {
      setIsSpeakingAi(false);
    });
  };

  // Copy interpretation text
  const handleCopyAiInterpretation = () => {
    if (!aiInterpretation) return;
    navigator.clipboard.writeText(aiInterpretation);
    setIsCopiedAi(true);
    showToast('📋 Текст интерпретации скопирован!');
    setTimeout(() => setIsCopiedAi(false), 2500);
  };

  // Append AI interpretation to current spread insights journal
  const handleApplyToJournal = () => {
    if (!aiInterpretation || !inspectCard) return;
    const cardTitle = inspectCard.name.split('—')[0];
    const snippet = `[ИИ-разбор ${cardTitle}${inspectPositionTitle ? ` (${inspectPositionTitle})` : ''}]: ${aiInterpretation.slice(0, 200)}...`;
    setJournalInsight(prev => (prev ? `${prev}\n\n${snippet}` : snippet));
    showToast('✨ Интерпретация перенесена в поле инсайтов расклада!');
  };

  // Play sacred harmonic frequency
  const playSacredFrequency = (freq: number) => {
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!AudioCtx) return;

      if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
        audioCtxRef.current = new AudioCtx();
      }

      if (audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume();
      }

      const ctx = audioCtxRef.current;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      // Smooth bell envelope
      gain.gain.setValueAtTime(0.001, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.18, ctx.currentTime + 0.1);
      gain.gain.exponentialRampToValueAtTime(0.0001, ctx.currentTime + 2.2);

      osc.connect(gain);
      gain.connect(ctx.destination);

      osc.start();
      osc.stop(ctx.currentTime + 2.3);
    } catch (err) {
      console.warn('Audio feedback error:', err);
    }
  };

  // Draw Spread Logic
  const handleDealSpread = () => {
    setIsDealing(true);
    setSpreadCards([]);
    setJournalInsight('');
    setJournalAction('');

    // Mark daily draw complete
    markDrawnToday();

    // Play initial bell
    playSacredFrequency(528);

    setTimeout(() => {
      // Shuffle cards pool
      const pool = [...VEDIC_MAC_CARDS];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      const dealt = selectedSpread.positions.map((pos, idx) => ({
        positionTitle: pos.title,
        card: pool[idx % pool.length],
        isRevealed: false
      }));

      setSpreadCards(dealt);
      setIsDealing(false);

      // Auto-reveal first card with slight delay
      setTimeout(() => {
        setSpreadCards((prev) =>
          prev.map((c, i) => (i === 0 ? { ...c, isRevealed: true } : c))
        );
        if (dealt[0]) {
          playSacredFrequency(dealt[0].card.frequencyHz);
        }
      }, 400);
    }, 600);
  };

  // Quick 1-click draw of daily card
  const handleDrawDailyCard = () => {
    const singleSpread = VEDIC_SPREADS.find((s) => s.cardCount === 1) || VEDIC_SPREADS[0];
    setSelectedSpread(singleSpread);
    setActiveTab('spreads');
    setUserQuery('Сакральная Карта Дня — архетипический фокус и импульс');

    setIsDealing(true);
    setSpreadCards([]);
    setJournalInsight('');
    setJournalAction('');

    // Mark daily draw complete
    markDrawnToday();

    playSacredFrequency(528);

    setTimeout(() => {
      const pool = [...VEDIC_MAC_CARDS];
      for (let i = pool.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [pool[i], pool[j]] = [pool[j], pool[i]];
      }

      const dealt = [{
        positionTitle: 'Фокус & Дар Дня',
        card: pool[0],
        isRevealed: false
      }];

      setSpreadCards(dealt);
      setIsDealing(false);

      setTimeout(() => {
        setSpreadCards([{ ...dealt[0], isRevealed: true }]);
        playSacredFrequency(pool[0].frequencyHz);
        showToast(`✨ Карта Дня активирована: ${pool[0].name} (${pool[0].sanskritName})`);
      }, 400);
    }, 600);
  };

  const handleToggleReveal = (index: number) => {
    markDrawnToday();
    setSpreadCards((prev) => {
      const next = [...prev];
      const target = next[index];
      if (target) {
        const willReveal = !target.isRevealed;
        next[index] = { ...target, isRevealed: willReveal };
        if (willReveal) {
          playSacredFrequency(target.card.frequencyHz);
        }
      }
      return next;
    });
  };

  const handleRevealAll = () => {
    markDrawnToday();
    setSpreadCards((prev) =>
      prev.map((c) => ({ ...c, isRevealed: true }))
    );
    playSacredFrequency(741);
  };

  // Save current spread reflection to Journal
  const handleSaveToJournal = () => {
    if (spreadCards.length === 0) return;

    const unrevealedCount = spreadCards.filter((c) => !c.isRevealed).length;
    if (unrevealedCount > 0) {
      handleRevealAll();
    }

    const newEntry: MacJournalEntry = {
      id: `mac_entry_${Date.now()}`,
      date: new Date().toLocaleDateString('ru-RU', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      }),
      spreadTitle: selectedSpread.title,
      userQuery: userQuery.trim() || 'Свободный срез квантового поля',
      cards: spreadCards.map((c) => ({
        positionTitle: c.positionTitle,
        card: c.card
      })),
      userInsights: journalInsight.trim() || 'Инсайт сохранен в поле осознанности.',
      actionStep: journalAction.trim() || 'Практиковать состояние открытого сердца.',
      resonanceRating: resonanceScore
    };

    const updated = [newEntry, ...savedEntries];
    setSavedEntries(updated);
    localStorage.setItem(MAC_STORAGE_KEY, JSON.stringify(updated));

    showToast('✨ Расклад и откровения успешно сохранены в Дневник!');
  };

  // Delete journal entry
  const handleDeleteEntry = (id: string) => {
    const filtered = savedEntries.filter((e) => e.id !== id);
    setSavedEntries(filtered);
    localStorage.setItem(MAC_STORAGE_KEY, JSON.stringify(filtered));
    showToast('Запись удалена из дневника');
  };

  // Filtered Cards for Encyclopedia Tab
  const filteredCards = useMemo(() => {
    return VEDIC_MAC_CARDS.filter((c) => {
      const matchDeck = selectedDeckFilter === 'all' || c.deck === selectedDeckFilter;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        c.name.toLowerCase().includes(q) ||
        c.sanskritName.toLowerCase().includes(q) ||
        c.archetype.toLowerCase().includes(q) ||
        c.keywords.some((k) => k.toLowerCase().includes(q)) ||
        c.element.toLowerCase().includes(q);
      return matchDeck && matchQuery;
    });
  }, [selectedDeckFilter, searchQuery]);

  return (
    <section
      id="vedicMacSec"
      className="act reveal in"
      style={{
        marginTop: '28px',
        marginBottom: '28px',
        position: 'relative'
      }}
    >
      <div className="act-h" style={{ position: 'relative', display: 'flex', flexDirection: 'column', gap: '8px' }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px', filter: 'drop-shadow(0 0 10px rgba(232,180,90,0.8))' }}>🎴</span>
            <div>
              <h2 style={{ margin: 0, fontSize: '20px', fontFamily: 'var(--font-display)', color: '#fff' }}>
                Ведические МАК Карты & Оракул Поля
              </h2>
              <div style={{ fontSize: '11.5px', color: 'var(--gold)', fontFamily: 'var(--font-mono)', letterSpacing: '0.08em' }}>
                METAPHORICAL ASSOCIATIVE CARDS · АРХЕТИПЫ, КАРМИЧЕСКИЕ КЛЮЧИ & РЕЗОНАНС
              </div>
            </div>
          </div>

          {/* Daily Card Status Indicator Badge */}
          {!isCardDrawnToday ? (
            <motion.div
              animate={{
                scale: [1, 1.04, 1],
                boxShadow: [
                  '0 0 8px rgba(255,215,0,0.35)',
                  '0 0 20px rgba(255,215,0,0.75)',
                  '0 0 8px rgba(255,215,0,0.35)'
                ]
              }}
              transition={{ repeat: Infinity, duration: 2.2, ease: 'easeInOut' }}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: 'linear-gradient(90deg, rgba(255, 215, 0, 0.25), rgba(242, 120, 159, 0.2))',
                border: '1px solid #ffd700',
                color: '#ffd700',
                fontSize: '11px',
                fontWeight: 800,
                letterSpacing: '0.04em'
              }}
            >
              <span style={{ width: '7px', height: '7px', borderRadius: '50%', background: '#ffd700', boxShadow: '0 0 10px #ffd700' }} />
              <span>🌟 КАРТА ДНЯ НЕ ВЫТЯНУТА</span>
            </motion.div>
          ) : (
            <div
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                padding: '4px 12px',
                borderRadius: '20px',
                background: 'rgba(70, 195, 157, 0.15)',
                border: '1px solid #46c39d',
                color: '#46c39d',
                fontSize: '11px',
                fontWeight: 600
              }}
            >
              <span>✓</span>
              <span>КАРТА ДНЯ АКТИВИРОВАНА</span>
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', marginTop: '4px' }}>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'spreads' ? 'gold' : ''}`}
            onClick={() => setActiveTab('spreads')}
            style={{ fontSize: '11px', padding: '5px 12px' }}
          >
            <span>🔮 Расклады & Диалог</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'deck_browse' ? 'gold' : ''}`}
            onClick={() => setActiveTab('deck_browse')}
            style={{ fontSize: '11px', padding: '5px 12px' }}
          >
            <span>📖 Галерея Архетипов ({VEDIC_MAC_CARDS.length})</span>
          </button>
          <button
            type="button"
            className={`btn btn-sm ${activeTab === 'journal' ? 'gold' : ''}`}
            onClick={() => setActiveTab('journal')}
            style={{ fontSize: '11px', padding: '5px 12px' }}
          >
            <span>📜 Расклады ({savedEntries.length})</span>
          </button>
          <a
            href="#quantumJournalSec"
            className="btn btn-sm"
            style={{ fontSize: '11px', padding: '5px 12px', borderColor: 'var(--gold)', color: 'var(--gold)', textDecoration: 'none', display: 'inline-flex', alignItems: 'center', gap: '4px' }}
          >
            <span>📖 Квантовый Дневник (Летопись)</span>
          </a>
        </div>
      </div>

      <div
        className="panel"
        style={{
          padding: '20px',
          marginTop: '12px',
          border: !isCardDrawnToday ? '1.5px solid rgba(255, 215, 0, 0.65)' : undefined,
          boxShadow: !isCardDrawnToday
            ? '0 0 35px rgba(255, 215, 0, 0.22), inset 0 0 15px rgba(255, 215, 0, 0.05)'
            : undefined,
          transition: 'all 0.4s ease'
        }}
      >
        {/* Daily MAC Card Prompt Banner if not drawn yet and in spreads tab */}
        {!isCardDrawnToday && activeTab === 'spreads' && spreadCards.length === 0 && (
          <div
            style={{
              marginBottom: '16px',
              padding: '12px 16px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(255, 215, 0, 0.14) 0%, rgba(180, 140, 232, 0.09) 100%)',
              border: '1px solid rgba(255, 215, 0, 0.45)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              flexWrap: 'wrap',
              gap: '12px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <span style={{ fontSize: '26px', filter: 'drop-shadow(0 0 10px #ffd700)' }}>🎴</span>
              <div>
                <div style={{ fontSize: '13px', fontWeight: 800, color: '#ffd700', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span>Ежедневная Сакральная Сонастройка</span>
                  <span style={{ fontSize: '9.5px', padding: '1px 6px', borderRadius: '8px', background: '#ffd700', color: '#0b111e', fontWeight: 800 }}>
                    ФОКУС ДНЯ
                  </span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                  Вытяните персональную Карту Дня для синхронизации намерений с квантовым полем
                </div>
              </div>
            </div>
            <button
              type="button"
              className="btn gold"
              onClick={handleDrawDailyCard}
              style={{
                padding: '7px 16px',
                fontSize: '12px',
                fontWeight: 700,
                boxShadow: '0 0 16px rgba(255, 215, 0, 0.35)',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                cursor: 'pointer'
              }}
            >
              <span>✨ Вытянуть Карту Дня (1 клик)</span>
            </button>
          </div>
        )}

        {/* Toast Alert */}
        {toastMessage && (
          <div
            style={{
              padding: '10px 16px',
              borderRadius: '6px',
              background: 'linear-gradient(90deg, rgba(232, 180, 90, 0.25), rgba(92, 214, 232, 0.2))',
              border: '1px solid var(--gold)',
              color: '#fff',
              fontSize: '12px',
              fontFamily: 'var(--font-mono)',
              marginBottom: '16px',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              animation: 'fadeIn 0.3s ease'
            }}
          >
            <span>{toastMessage}</span>
            <button
              type="button"
              onClick={() => setToastMessage(null)}
              style={{ background: 'none', border: 'none', color: '#fff', cursor: 'pointer' }}
            >
              ✕
            </button>
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* TAB 1: SPREADS & INTERACTIVE MAC ORACLE */}
        {/* ----------------------------------------------------------- */}
        {activeTab === 'spreads' && (
          <div>
            {/* SPREAD SELECTOR COMPONENT */}
            <div
              style={{
                marginBottom: '22px',
                padding: '16px',
                borderRadius: '12px',
                background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.9) 0%, rgba(6, 12, 22, 0.95) 100%)',
                border: '1px solid var(--line2)',
                boxShadow: '0 8px 30px rgba(0,0,0,0.4)'
              }}
            >
              {/* Selector Header & Category Filter Bar */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '14px' }}>
                <div>
                  <div style={{ fontSize: '13px', fontWeight: 800, color: 'var(--gold)', letterSpacing: '0.06em', display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span>🎴 САКРАЛЬНЫЙ SPREAD SELECTOR</span>
                    <span style={{ fontSize: '10px', padding: '2px 8px', borderRadius: '12px', background: 'rgba(232, 180, 90, 0.15)', border: '1px solid rgba(232, 180, 90, 0.4)', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
                      {VEDIC_SPREADS.length} ПАТТЕРНОВ
                    </span>
                  </div>
                  <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                    Выберите конфигурацию расклада для точечного исследования кармических траекторий
                  </div>
                </div>

                {/* Filter Categories */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {[
                    { id: 'all', label: 'Все расклады', count: VEDIC_SPREADS.length },
                    { id: 'express', label: '⚡ Экспресс (1)', count: VEDIC_SPREADS.filter(s => s.category === 'express').length },
                    { id: 'timeline', label: '⏳ Линейные (3)', count: VEDIC_SPREADS.filter(s => s.category === 'timeline').length },
                    { id: 'cross_sacred', label: '✝️ Кресты & Мандалы', count: VEDIC_SPREADS.filter(s => s.category === 'cross_sacred').length },
                    { id: 'decision', label: '⚖️ Выбор Пути', count: VEDIC_SPREADS.filter(s => s.category === 'decision').length },
                    { id: 'deep_body', label: '🌈 Чакры & Доши', count: VEDIC_SPREADS.filter(s => s.category === 'deep_body').length }
                  ].map(cat => (
                    <button
                      key={cat.id}
                      type="button"
                      onClick={() => setSpreadFilterCategory(cat.id as any)}
                      style={{
                        padding: '4px 10px',
                        borderRadius: '20px',
                        fontSize: '11px',
                        fontWeight: spreadFilterCategory === cat.id ? 700 : 500,
                        background: spreadFilterCategory === cat.id ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255, 255, 255, 0.03)',
                        border: `1px solid ${spreadFilterCategory === cat.id ? 'var(--gold)' : 'var(--line2)'}`,
                        color: spreadFilterCategory === cat.id ? 'var(--gold)' : 'var(--txt-dim)',
                        cursor: 'pointer',
                        transition: 'all 0.2s ease'
                      }}
                    >
                      {cat.label}
                    </button>
                  ))}
                </div>
              </div>

              {/* Spread Options Carousel / Grid */}
              <div
                style={{
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                  gap: '12px',
                  marginBottom: '16px'
                }}
              >
                {VEDIC_SPREADS
                  .filter(sp => spreadFilterCategory === 'all' || sp.category === spreadFilterCategory)
                  .map((sp) => {
                    const isSel = sp.id === selectedSpread.id;
                    return (
                      <motion.div
                        key={sp.id}
                        whileHover={{ scale: 1.015, y: -2 }}
                        whileTap={{ scale: 0.985 }}
                        onClick={() => {
                          setSelectedSpread(sp);
                          setSpreadCards([]);
                        }}
                        style={{
                          padding: '12px 14px',
                          borderRadius: '10px',
                          border: `1.5px solid ${isSel ? 'var(--gold)' : 'var(--line2)'}`,
                          background: isSel
                            ? 'linear-gradient(135deg, rgba(232, 180, 90, 0.16) 0%, rgba(92, 214, 232, 0.08) 100%)'
                            : 'rgba(255, 255, 255, 0.02)',
                          boxShadow: isSel ? '0 0 20px rgba(232, 180, 90, 0.25)' : 'none',
                          cursor: 'pointer',
                          display: 'flex',
                          flexDirection: 'column',
                          justifyContent: 'space-between',
                          position: 'relative',
                          overflow: 'hidden',
                          transition: 'border 0.2s ease, box-shadow 0.2s ease'
                        }}
                      >
                        {/* Top Row: Icon, Title & Card Count */}
                        <div>
                          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                              <span style={{ fontSize: '20px' }}>{sp.icon}</span>
                              <div>
                                <div style={{ fontWeight: 800, fontSize: '13px', color: isSel ? 'var(--gold)' : '#fff' }}>
                                  {sp.title}
                                </div>
                                <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', lineHeight: 1.3, marginTop: '2px' }}>
                                  {sp.subtitle}
                                </div>
                              </div>
                            </div>
                            <span
                              style={{
                                fontSize: '10px',
                                fontFamily: 'var(--font-mono)',
                                padding: '2px 8px',
                                borderRadius: '12px',
                                background: isSel ? 'rgba(232, 180, 90, 0.25)' : 'rgba(92, 214, 232, 0.12)',
                                color: isSel ? 'var(--gold)' : 'var(--cyan)',
                                fontWeight: 700,
                                whiteSpace: 'nowrap'
                              }}
                            >
                              {sp.cardCount} {sp.cardCount === 1 ? 'карта' : sp.cardCount < 5 ? 'карты' : 'карт'}
                            </span>
                          </div>

                          {/* Pattern Description */}
                          <div style={{ fontSize: '11px', color: '#a0aec0', marginTop: '8px', lineHeight: 1.4 }}>
                            {sp.description}
                          </div>
                        </div>

                        {/* Bottom: Mini Schematic Layout Blueprint */}
                        <div
                          style={{
                            marginTop: '10px',
                            paddingTop: '8px',
                            borderTop: '1px solid rgba(255,255,255,0.06)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between'
                          }}
                        >
                          {/* Mini Layout Graphic */}
                          <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                            {sp.layoutPattern === 'single' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                                <span style={{ width: '16px', height: '22px', borderRadius: '3px', border: '1.5px solid #ffd700', background: 'rgba(255,215,0,0.3)', display: 'inline-block' }} />
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: 'var(--gold)' }}>Одиночный фокус</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'three_linear' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '3px' }}>
                                <span style={{ width: '10px', height: '14px', borderRadius: '2px', background: '#5cd6e8', display: 'inline-block' }} />
                                <span style={{ color: 'var(--txt-dim)', fontSize: '8px' }}>➔</span>
                                <span style={{ width: '10px', height: '14px', borderRadius: '2px', background: '#ffd700', display: 'inline-block' }} />
                                <span style={{ color: 'var(--txt-dim)', fontSize: '8px' }}>➔</span>
                                <span style={{ width: '10px', height: '14px', borderRadius: '2px', background: '#b48ce8', display: 'inline-block' }} />
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#ffd700', marginLeft: '3px' }}>Линейный хронотоп</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'vedic_cross_5' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 8px)', gridTemplateRows: 'repeat(3, 8px)', gap: '1px', alignItems: 'center', justifyItems: 'center' }}>
                                  <div />
                                  <div style={{ width: '6px', height: '6px', borderRadius: '1px', background: '#5cd6e8' }} />
                                  <div />
                                  <div style={{ width: '6px', height: '6px', borderRadius: '1px', background: '#f2789f' }} />
                                  <div style={{ width: '8px', height: '8px', borderRadius: '2px', background: '#ffd700', border: '1px solid #fff' }} />
                                  <div style={{ width: '6px', height: '6px', borderRadius: '1px', background: '#b48ce8' }} />
                                  <div />
                                  <div style={{ width: '6px', height: '6px', borderRadius: '1px', background: '#46c39d' }} />
                                  <div />
                                </div>
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#ffd700' }}>360° Мандалический Крест</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'cross_4' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 8px)', gap: '2px' }}>
                                  <div style={{ width: '7px', height: '9px', borderRadius: '1px', background: '#5cd6e8' }} />
                                  <div style={{ width: '7px', height: '9px', borderRadius: '1px', background: '#f2789f' }} />
                                  <div style={{ width: '7px', height: '9px', borderRadius: '1px', background: '#46c39d' }} />
                                  <div style={{ width: '7px', height: '9px', borderRadius: '1px', background: '#ffd700' }} />
                                </div>
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#5cd6e8' }}>Квадрант Ресурса</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'four_pillars' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ display: 'flex', gap: '3px' }}>
                                  <div style={{ width: '4px', height: '14px', borderRadius: '1px', background: '#5cd6e8' }} />
                                  <div style={{ width: '4px', height: '14px', borderRadius: '1px', background: '#ffd700' }} />
                                  <div style={{ width: '4px', height: '14px', borderRadius: '1px', background: '#f2789f' }} />
                                  <div style={{ width: '4px', height: '14px', borderRadius: '1px', background: '#b48ce8' }} />
                                </div>
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#ffd700' }}>4 Столпа Дхармы</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'fork_5' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ fontSize: '11px', color: '#ffd700' }}>🔱</span>
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#ffd700' }}>Векторная вилка (2 ветви)</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'tridosha_triangle' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <span style={{ fontSize: '11px', color: '#ff6f61' }}>🔺</span>
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#ff6f61' }}>Триада стихий</span>
                              </div>
                            )}
                            {sp.layoutPattern === 'chakra_column' && (
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '1px' }}>
                                  <span style={{ width: '12px', height: '2px', background: '#b48ce8' }} />
                                  <span style={{ width: '12px', height: '2px', background: '#5cd6e8' }} />
                                  <span style={{ width: '12px', height: '2px', background: '#ffd700' }} />
                                  <span style={{ width: '12px', height: '2px', background: '#ff4d4d' }} />
                                </div>
                                <span style={{ fontSize: '9.5px', fontFamily: 'var(--font-mono)', color: '#b48ce8' }}>7-Чакровый Столп</span>
                              </div>
                            )}
                          </div>

                          <span style={{ fontSize: '11px', color: isSel ? 'var(--gold)' : 'var(--txt-dim)' }}>
                            {isSel ? '✓ Выбран' : 'Выбрать →'}
                          </span>
                        </div>
                      </motion.div>
                    );
                  })}
              </div>

              {/* Spread Query & Activation Control Bar */}
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'rgba(6, 14, 26, 0.8)',
                  border: '1px solid var(--line2)',
                  display: 'grid',
                  gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))',
                  gap: '16px',
                  alignItems: 'center'
                }}
              >
                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <label style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Запрос / Фокус Намерения:
                    </label>
                    <span style={{ fontSize: '10.5px', color: 'var(--cyan)' }}>
                      Паттерн: {selectedSpread.title}
                    </span>
                  </div>
                  <input
                    type="text"
                    value={userQuery}
                    onChange={(e) => setUserQuery(e.target.value)}
                    placeholder="Например: «Какой скрытый урок несёт ситуация?», «Куда направить энергию сегодня?»..."
                    style={{
                      width: '100%',
                      background: 'rgba(0,0,0,0.5)',
                      border: '1px solid var(--line)',
                      borderRadius: '6px',
                      color: '#fff',
                      padding: '9px 12px',
                      fontSize: '12.5px',
                      outline: 'none'
                    }}
                  />
                </div>

                <div style={{ display: 'flex', gap: '10px', alignItems: 'center', justifyContent: 'flex-end', flexWrap: 'wrap' }}>
                  {/* Layout View Toggle */}
                  <div style={{ display: 'flex', borderRadius: '6px', background: 'rgba(0,0,0,0.4)', padding: '2px', border: '1px solid var(--line2)' }}>
                    <button
                      type="button"
                      onClick={() => setSpreadLayoutViewMode('geometric')}
                      style={{
                        padding: '6px 10px',
                        fontSize: '11px',
                        borderRadius: '4px',
                        border: 'none',
                        background: spreadLayoutViewMode === 'geometric' ? 'rgba(232, 180, 90, 0.25)' : 'transparent',
                        color: spreadLayoutViewMode === 'geometric' ? 'var(--gold)' : 'var(--txt-dim)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Сакральная геометрия расклада"
                    >
                      <span>🔯 Паттерн</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setSpreadLayoutViewMode('grid')}
                      style={{
                        padding: '6px 10px',
                        fontSize: '11px',
                        borderRadius: '4px',
                        border: 'none',
                        background: spreadLayoutViewMode === 'grid' ? 'rgba(92, 214, 232, 0.25)' : 'transparent',
                        color: spreadLayoutViewMode === 'grid' ? 'var(--cyan)' : 'var(--txt-dim)',
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px'
                      }}
                      title="Компактная сетка"
                    >
                      <span>▦ Сетка</span>
                    </button>
                  </div>

                  <button
                    type="button"
                    className="btn gold"
                    onClick={handleDealSpread}
                    disabled={isDealing}
                    style={{
                      padding: '9px 20px',
                      fontSize: '13px',
                      fontWeight: 700,
                      boxShadow: '0 0 16px rgba(255, 215, 0, 0.35)',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px'
                    }}
                  >
                    <span>{isDealing ? '⏳ Сонастройка поля...' : `🎴 Разложить «${selectedSpread.title.split('(')[0].trim()}»`}</span>
                  </button>

                  {spreadCards.length > 0 && (
                    <button
                      type="button"
                      className="btn btn-sm"
                      onClick={handleRevealAll}
                      style={{ fontSize: '11px', padding: '8px 12px' }}
                      title="Перевернуть все закрытые карты"
                    >
                      <span>👁️ Открыть все</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            {/* ACTIVE SPREAD STAGE */}
            {spreadCards.length === 0 ? (
              <div
                style={{
                  padding: '40px 20px',
                  textAlign: 'center',
                  background: 'radial-gradient(circle, rgba(232,180,90,0.06) 0%, rgba(0,0,0,0.3) 100%)',
                  borderRadius: '12px',
                  border: '1px dashed var(--line2)'
                }}
              >
                <div style={{ fontSize: '42px', marginBottom: '8px' }}>{selectedSpread.icon}</div>
                <div style={{ fontSize: '15px', color: '#fff', fontWeight: 700 }}>
                  Расклад «{selectedSpread.title}» готов к активации
                </div>
                <div style={{ fontSize: '12px', color: 'var(--txt-dim)', maxWidth: '520px', margin: '6px auto 0', lineHeight: 1.5 }}>
                  {selectedSpread.description} Сделайте глубокий вдох, сформулируйте намерение и нажмите кнопку «Разложить карты».
                </div>

                {/* Position Guide Pill List */}
                <div style={{ display: 'flex', justifyContent: 'center', flexWrap: 'wrap', gap: '6px', marginTop: '16px', maxWidth: '650px', marginInline: 'auto' }}>
                  {selectedSpread.positions.map((p, pi) => (
                    <span
                      key={pi}
                      style={{
                        fontSize: '10.5px',
                        padding: '3px 9px',
                        borderRadius: '12px',
                        background: 'rgba(0,0,0,0.4)',
                        border: `1px solid ${p.color}40`,
                        color: p.color
                      }}
                    >
                      {p.roleBadge ? `${p.roleBadge}: ` : ''}{p.title}
                    </span>
                  ))}
                </div>
              </div>
            ) : (
              <div>
                {/* Stage Header Info */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', flexWrap: 'wrap', gap: '8px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>{selectedSpread.icon}</span>
                    <span style={{ fontSize: '13px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 700 }}>
                      Поле Расклада: «{selectedSpread.title}»
                    </span>
                    <span style={{ fontSize: '11px', padding: '2px 8px', borderRadius: '10px', background: 'rgba(92, 214, 232, 0.15)', color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>
                      Паттерн: {spreadLayoutViewMode === 'geometric' ? 'Священная Геометрия' : 'Компактная Сетка'}
                    </span>
                  </div>
                  <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)' }}>
                    Нажмите на карту для переворота / глубокого ИИ-разбора
                  </div>
                </div>

                {/* DYNAMIC SPATIAL GEOMETRIC & GRID LAYOUT ENGINE */}
                {(() => {
                  // Render Single Card Item Helper
                  const renderCard = (item: { positionTitle: string; card: VedicMacCard; isRevealed: boolean }, idx: number, customWidth?: string) => {
                    const posInfo = selectedSpread.positions[idx] || { color: 'var(--cyan)', description: '', roleBadge: '', direction: '' };
                    return (
                      <div
                        key={idx}
                        style={{
                          display: 'flex',
                          flexDirection: 'column',
                          gap: '8px',
                          width: customWidth || '100%',
                          maxWidth: customWidth ? undefined : '100%'
                        }}
                      >
                        {/* Position Badge with Direction & Role */}
                        <div
                          style={{
                            fontSize: '11px',
                            fontFamily: 'var(--font-mono)',
                            color: posInfo.color,
                            fontWeight: 700,
                            padding: '4px 10px',
                            background: 'rgba(0,0,0,0.6)',
                            borderRadius: '6px',
                            borderLeft: `3px solid ${posInfo.color}`,
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center'
                          }}
                        >
                          <span>{item.positionTitle}</span>
                          {posInfo.direction && (
                            <span style={{ fontSize: '9.5px', color: 'var(--txt-dim)', padding: '1px 5px', borderRadius: '4px', background: 'rgba(255,255,255,0.06)' }}>
                              {posInfo.direction}
                            </span>
                          )}
                        </div>

                        {/* Card Container with 3D Flip */}
                        <motion.div
                          onClick={() => handleToggleReveal(idx)}
                          whileHover={{ scale: 1.02 }}
                          whileTap={{ scale: 0.98 }}
                          animate={{
                            rotateY: item.isRevealed ? 0 : 180,
                          }}
                          transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                          style={{
                            minHeight: '330px',
                            borderRadius: '12px',
                            border: `1px solid ${item.isRevealed ? item.card.color : 'var(--line2)'}`,
                            background: item.isRevealed
                              ? `linear-gradient(160deg, rgba(15, 28, 50, 0.95) 0%, rgba(6, 12, 24, 0.98) 100%)`
                              : `radial-gradient(circle at center, rgba(232, 180, 90, 0.15) 0%, rgba(10, 18, 32, 0.98) 100%)`,
                            boxShadow: item.isRevealed
                              ? `0 8px 24px rgba(0,0,0,0.6), 0 0 18px ${item.card.color}35`
                              : `0 8px 20px rgba(0,0,0,0.5)`,
                            cursor: 'pointer',
                            padding: '16px',
                            display: 'flex',
                            flexDirection: 'column',
                            justifyContent: 'space-between',
                            position: 'relative',
                            overflow: 'hidden',
                            transformStyle: 'preserve-3d'
                          }}
                        >
                          {!item.isRevealed ? (
                            /* Card Back Pattern */
                            <div
                              style={{
                                height: '100%',
                                display: 'flex',
                                flexDirection: 'column',
                                alignItems: 'center',
                                justifyContent: 'center',
                                textAlign: 'center',
                                transform: 'rotateY(180deg)'
                              }}
                            >
                              <motion.div
                                animate={{ scale: [1, 1.08, 1], rotate: [0, 5, -5, 0] }}
                                transition={{ duration: 4, repeat: Infinity, ease: 'easeInOut' }}
                                style={{
                                  width: '70px',
                                  height: '70px',
                                  borderRadius: '50%',
                                  border: '2px solid var(--gold)',
                                  display: 'flex',
                                  alignItems: 'center',
                                  justifyContent: 'center',
                                  fontSize: '28px',
                                  boxShadow: '0 0 20px rgba(232, 180, 90, 0.3)',
                                  marginBottom: '14px',
                                  background: 'rgba(0,0,0,0.5)'
                                }}
                              >
                                🕉️
                              </motion.div>
                              <div style={{ color: 'var(--gold)', fontFamily: 'var(--font-sacred)', fontSize: '13px', letterSpacing: '0.1em' }}>
                                МАК ОРАКУЛ
                              </div>
                              <div style={{ color: 'var(--txt-dim)', fontSize: '10.5px', marginTop: '6px' }}>
                                [ Нажмите, чтобы открыть ]
                              </div>
                            </div>
                          ) : (
                            /* Card Front Revealed */
                            <>
                              <div>
                                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid rgba(255,255,255,0.08)', paddingBottom: '6px', marginBottom: '8px' }}>
                                  <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)' }}>
                                    {item.card.deckTitle}
                                  </span>
                                  <span style={{ fontSize: '10px', color: item.card.color, fontWeight: 700 }}>
                                    {item.card.frequencyHz} Гц
                                  </span>
                                </div>

                                <div style={{ textAlign: 'center', margin: '10px 0' }}>
                                  <div style={{ fontSize: '38px', filter: `drop-shadow(0 0 10px ${item.card.color})` }}>
                                    {item.card.symbol}
                                  </div>
                                  <div style={{ fontSize: '14px', fontWeight: 800, color: '#fff', marginTop: '6px' }}>
                                    {item.card.name}
                                  </div>
                                  <div style={{ fontSize: '11px', color: item.card.color, fontFamily: 'var(--font-quote)', fontStyle: 'italic' }}>
                                    {item.card.sanskritName}
                                  </div>
                                </div>

                                <div
                                  style={{
                                    fontSize: '11px',
                                    color: '#e2e8f0',
                                    lineHeight: 1.45,
                                    background: 'rgba(0,0,0,0.25)',
                                    padding: '8px 10px',
                                    borderRadius: '6px',
                                    border: '1px solid rgba(255,255,255,0.05)',
                                    marginTop: '8px'
                                  }}
                                >
                                  {item.card.metaphor}
                                </div>
                              </div>

                              <div style={{ marginTop: '10px' }}>
                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginBottom: '8px' }}>
                                  {item.card.keywords.slice(0, 3).map((kw, ki) => (
                                    <span
                                      key={ki}
                                      style={{
                                        fontSize: '9.5px',
                                        padding: '2px 6px',
                                        borderRadius: '3px',
                                        background: 'rgba(255,255,255,0.06)',
                                        color: 'var(--txt-dim)'
                                      }}
                                    >
                                      #{kw}
                                    </span>
                                  ))}
                                </div>

                                <button
                                  type="button"
                                  className="btn btn-sm"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    openCardModal(item.card, item.positionTitle);
                                    playSacredFrequency(item.card.frequencyHz);
                                  }}
                                  style={{
                                    width: '100%',
                                    fontSize: '11px',
                                    padding: '6px',
                                    borderColor: `${item.card.color}60`,
                                    color: item.card.color,
                                    background: 'rgba(0,0,0,0.4)',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    gap: '4px'
                                  }}
                                >
                                  <span>🔍 Глубокий разбор & ИИ-Коан</span>
                                </button>
                              </div>
                            </>
                          )}
                        </motion.div>
                      </div>
                    );
                  };

                  // Fallback Grid View Mode
                  if (spreadLayoutViewMode === 'grid') {
                    return (
                      <div
                        style={{
                          display: 'grid',
                          gridTemplateColumns: `repeat(auto-fit, minmax(${selectedSpread.cardCount === 1 ? '320px' : '230px'}, 1fr))`,
                          gap: '16px',
                          marginBottom: '24px'
                        }}
                      >
                        {spreadCards.map((item, idx) => renderCard(item, idx))}
                      </div>
                    );
                  }

                  // 1. SINGLE CARD HERO STAGE
                  if (selectedSpread.layoutPattern === 'single') {
                    return (
                      <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '24px' }}>
                        <div style={{ width: '100%', maxWidth: '380px' }}>
                          {renderCard(spreadCards[0], 0)}
                        </div>
                      </div>
                    );
                  }

                  // 2. THREE-CARD TIMELINE PATTERN (PAST - PRESENT - FUTURE)
                  if (selectedSpread.layoutPattern === 'three_linear') {
                    return (
                      <div style={{ marginBottom: '24px' }}>
                        {/* Timeline Flow Bar */}
                        <div
                          style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            padding: '8px 16px',
                            background: 'linear-gradient(90deg, rgba(92,214,232,0.15) 0%, rgba(255,215,0,0.2) 50%, rgba(180,140,232,0.15) 100%)',
                            borderRadius: '8px',
                            border: '1px solid var(--line2)',
                            marginBottom: '14px',
                            fontSize: '11px',
                            fontFamily: 'var(--font-mono)'
                          }}
                        >
                          <span style={{ color: '#5cd6e8', fontWeight: 700 }}>← ПРОШЛОЕ / ИСТОК</span>
                          <span style={{ color: 'var(--txt-dim)' }}>═════ ➔ ═════</span>
                          <span style={{ color: '#ffd700', fontWeight: 700 }}>● НАСТОЯЩЕЕ / СЕЙЧАС</span>
                          <span style={{ color: 'var(--txt-dim)' }}>═════ ➔ ═════</span>
                          <span style={{ color: '#b48ce8', fontWeight: 700 }}>→ БУДУЩЕЕ / ВЕКТОР</span>
                        </div>

                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))',
                            gap: '16px'
                          }}
                        >
                          {spreadCards.map((item, idx) => renderCard(item, idx))}
                        </div>
                      </div>
                    );
                  }

                  // 3. VEDIC SACRED CROSS 5 PATTERN (360° COMPASS CROSS)
                  if (selectedSpread.layoutPattern === 'vedic_cross_5' && spreadCards.length >= 5) {
                    return (
                      <div
                        style={{
                          marginBottom: '24px',
                          display: 'flex',
                          flexDirection: 'column',
                          alignItems: 'center',
                          gap: '16px',
                          padding: '16px',
                          background: 'radial-gradient(circle at center, rgba(232, 180, 90, 0.05) 0%, transparent 70%)',
                          borderRadius: '16px'
                        }}
                      >
                        {/* Top: North Card (Высший Разум / Дхарма) */}
                        <div style={{ width: '100%', maxWidth: '300px' }}>
                          {renderCard(spreadCards[1], 1)}
                        </div>

                        {/* Middle Row: West (Left), Center (Core), East (Right) */}
                        <div
                          style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))',
                            gap: '16px',
                            width: '100%',
                            alignItems: 'center'
                          }}
                        >
                          {/* West (Left) - Теневой Барьер */}
                          <div>
                            {renderCard(spreadCards[3], 3)}
                          </div>

                          {/* Center (Core) - Ядро Запроса */}
                          <div style={{ border: '2px solid rgba(255, 215, 0, 0.4)', borderRadius: '14px', padding: '6px', background: 'rgba(255, 215, 0, 0.03)' }}>
                            {renderCard(spreadCards[0], 0)}
                          </div>

                          {/* East (Right) - Квантовый Прорыв */}
                          <div>
                            {renderCard(spreadCards[4], 4)}
                          </div>
                        </div>

                        {/* Bottom: South Card (Заземление / Корневая Опора) */}
                        <div style={{ width: '100%', maxWidth: '300px' }}>
                          {renderCard(spreadCards[2], 2)}
                        </div>
                      </div>
                    );
                  }

                  // 4. DECISION FORK 5 PATTERN (TWO PATHS)
                  if (selectedSpread.layoutPattern === 'fork_5' && spreadCards.length >= 5) {
                    return (
                      <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', gap: '16px' }}>
                        {/* Root Decision Point (Card 1) */}
                        <div style={{ display: 'flex', justifyContent: 'center' }}>
                          <div style={{ width: '100%', maxWidth: '340px' }}>
                            {renderCard(spreadCards[0], 0)}
                          </div>
                        </div>

                        {/* Branching Tree Diagram Bar */}
                        <div style={{ textAlign: 'center', color: 'var(--gold)', fontSize: '16px', letterSpacing: '0.4em' }}>
                          ↙ ──────── ⚖️ ──────── ↘
                        </div>

                        {/* Two Columns: Branch A vs Branch B */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
                          {/* Branch A Column */}
                          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(92, 214, 232, 0.04)', border: '1px solid rgba(92, 214, 232, 0.3)' }}>
                            <div style={{ fontSize: '12px', fontWeight: 800, color: '#5cd6e8', marginBottom: '10px', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                              ПУТЬ «А» (ВЫБОР 1)
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {renderCard(spreadCards[1], 1)}
                              {renderCard(spreadCards[2], 2)}
                            </div>
                          </div>

                          {/* Branch B Column */}
                          <div style={{ padding: '14px', borderRadius: '10px', background: 'rgba(242, 120, 159, 0.04)', border: '1px solid rgba(242, 120, 159, 0.3)' }}>
                            <div style={{ fontSize: '12px', fontWeight: 800, color: '#f2789f', marginBottom: '10px', textAlign: 'center', fontFamily: 'var(--font-mono)' }}>
                              ПУТЬ «Б» (ВЫБОР 2)
                            </div>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                              {renderCard(spreadCards[3], 3)}
                              {renderCard(spreadCards[4], 4)}
                            </div>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // 5. TRIDOSHA TRIANGLE
                  if (selectedSpread.layoutPattern === 'tridosha_triangle' && spreadCards.length >= 3) {
                    return (
                      <div style={{ marginBottom: '24px', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '16px' }}>
                        {/* Pitta (Fire/Action) Apex Top */}
                        <div style={{ width: '100%', maxWidth: '320px' }}>
                          {renderCard(spreadCards[1], 1)}
                        </div>

                        {/* Vata (Air) Left & Kapha (Earth) Right */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '16px', width: '100%' }}>
                          <div>{renderCard(spreadCards[0], 0)}</div>
                          <div>{renderCard(spreadCards[2], 2)}</div>
                        </div>
                      </div>
                    );
                  }

                  // 6. DEFAULT 2x2 QUADRANTS / FOUR PILLARS / CHAKRA COLUMN / GENERIC
                  return (
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: `repeat(auto-fit, minmax(${selectedSpread.cardCount <= 4 ? '260px' : '220px'}, 1fr))`,
                        gap: '16px',
                        marginBottom: '24px'
                      }}
                    >
                      {spreadCards.map((item, idx) => renderCard(item, idx))}
                    </div>
                  );
                })()}

                {/* Reflection & Insight Diary Box */}
                <div
                  style={{
                    padding: '16px 18px',
                    borderRadius: '10px',
                    background: 'rgba(6, 14, 26, 0.9)',
                    border: '1px solid var(--line2)'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px' }}>
                    <span style={{ fontSize: '16px' }}>✍️</span>
                    <span style={{ fontSize: '13px', fontWeight: 700, color: '#fff' }}>
                      Дневник интеграции: Зафиксировать инсайты расклада
                    </span>
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '12px' }}>
                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: 'var(--txt-dim)', marginBottom: '4px' }}>
                        Ваш отклик & осознания (что открыли для себя):
                      </label>
                      <textarea
                        rows={2}
                        value={journalInsight}
                        onChange={(e) => setJournalInsight(e.target.value)}
                        placeholder="Какой образ отозвался сильнее всего? О чём предупреждает тень?.."
                        style={{
                          width: '100%',
                          background: 'rgba(0,0,0,0.4)',
                          border: '1px solid var(--line)',
                          borderRadius: '6px',
                          color: '#fff',
                          padding: '8px 10px',
                          fontSize: '12px',
                          outline: 'none'
                        }}
                      />
                    </div>

                    <div>
                      <label style={{ display: 'block', fontSize: '11px', color: 'var(--txt-dim)', marginBottom: '4px' }}>
                        Одно конкретное действие / практика на сегодня:
                      </label>
                      <textarea
                        rows={2}
                        value={journalAction}
                        onChange={(e) => setJournalAction(e.target.value)}
                        placeholder="Например: провести 10 минут в тишине без телефона, искренне поблагодарить партнёра..."
                        style={{
                          width: '100%',
                          background: 'rgba(0,0,0,0.4)',
                          border: '1px solid var(--line)',
                          borderRadius: '6px',
                          color: '#fff',
                          padding: '8px 10px',
                          fontSize: '12px',
                          outline: 'none'
                        }}
                      />
                    </div>
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', flexWrap: 'wrap', gap: '10px' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                        Шкала внутреннего резонанса:
                      </span>
                      <div style={{ display: 'flex', gap: '4px' }}>
                        {[6, 7, 8, 9, 10].map((num) => (
                          <button
                            key={num}
                            type="button"
                            onClick={() => setResonanceScore(num)}
                            style={{
                              padding: '2px 8px',
                              borderRadius: '4px',
                              border: `1px solid ${resonanceScore === num ? 'var(--gold)' : 'rgba(255,255,255,0.1)'}`,
                              background: resonanceScore === num ? 'rgba(232, 180, 90, 0.2)' : 'transparent',
                              color: resonanceScore === num ? 'var(--gold)' : 'var(--txt-dim)',
                              fontSize: '11px',
                              cursor: 'pointer'
                            }}
                          >
                            {num}/10
                          </button>
                        ))}
                      </div>
                    </div>

                    <button
                      type="button"
                      className="btn gold btn-sm"
                      onClick={handleSaveToJournal}
                      style={{ fontSize: '11.5px', padding: '6px 16px', fontWeight: 700 }}
                    >
                      <span>💾 Сохранить в Дневник Откровений</span>
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* TAB 2: DECK ENCYCLOPEDIA & ARTIFACTS GALLERY */}
        {/* ----------------------------------------------------------- */}
        {activeTab === 'deck_browse' && (
          <div>
            {/* Search & Deck Filter Bar */}
            <div
              style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                flexWrap: 'wrap',
                gap: '12px',
                marginBottom: '16px',
                paddingBottom: '12px',
                borderBottom: '1px solid var(--line)'
              }}
            >
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                <button
                  type="button"
                  className={`btn btn-sm ${selectedDeckFilter === 'all' ? 'gold' : ''}`}
                  onClick={() => setSelectedDeckFilter('all')}
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                >
                  Все ({VEDIC_MAC_CARDS.length})
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${selectedDeckFilter === 'dharma' ? 'gold' : ''}`}
                  onClick={() => setSelectedDeckFilter('dharma')}
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                >
                  🌸 Дхарма & Саттва
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${selectedDeckFilter === 'lila' ? 'gold' : ''}`}
                  onClick={() => setSelectedDeckFilter('lila')}
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                >
                  🎭 Лила & Кармические Ключи
                </button>
                <button
                  type="button"
                  className={`btn btn-sm ${selectedDeckFilter === 'navagraha' ? 'gold' : ''}`}
                  onClick={() => setSelectedDeckFilter('navagraha')}
                  style={{ fontSize: '11px', padding: '4px 10px' }}
                >
                  🌌 Наваграха & Стихии
                </button>
              </div>

              <div style={{ position: 'relative', minWidth: '220px' }}>
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по архетипу, стихии..."
                  style={{
                    width: '100%',
                    background: 'rgba(0,0,0,0.3)',
                    border: '1px solid var(--line2)',
                    borderRadius: '6px',
                    padding: '6px 28px 6px 10px',
                    color: '#fff',
                    fontSize: '11.5px',
                    outline: 'none'
                  }}
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery('')}
                    style={{
                      position: 'absolute',
                      right: '8px',
                      top: '50%',
                      transform: 'translateY(-50%)',
                      background: 'none',
                      border: 'none',
                      color: 'var(--txt-dim)',
                      cursor: 'pointer',
                      fontSize: '12px'
                    }}
                  >
                    ✕
                  </button>
                )}
              </div>
            </div>

            {/* Cards Library Grid */}
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(auto-fill, minmax(200px, 1fr))',
                gap: '14px'
              }}
            >
              {filteredCards.map((card) => (
                <motion.div
                  key={card.id}
                  onClick={() => openCardModal(card)}
                  whileHover={{ y: -4, scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                  transition={{ duration: 0.2 }}
                  style={{
                    padding: '14px',
                    borderRadius: '10px',
                    border: `1px solid rgba(255,255,255,0.08)`,
                    background: 'rgba(255,255,255,0.02)',
                    cursor: 'pointer',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    minHeight: '200px'
                  }}
                  onMouseEnter={(e) => {
                    e.currentTarget.style.borderColor = card.color;
                    e.currentTarget.style.boxShadow = `0 8px 24px ${card.color}30`;
                  }}
                  onMouseLeave={(e) => {
                    e.currentTarget.style.borderColor = 'rgba(255,255,255,0.08)';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                      <span style={{ fontSize: '26px', filter: `drop-shadow(0 0 6px ${card.color}60)` }}>{card.symbol}</span>
                      <span style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: card.color }}>
                        {card.frequencyHz} Гц
                      </span>
                    </div>

                    <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '2px' }}>
                      {card.name.split('—')[0]}
                    </div>
                    <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)', marginBottom: '8px' }}>
                      {card.archetype}
                    </div>
                  </div>

                  <div>
                    <div style={{ fontSize: '10px', color: 'var(--mut)', marginBottom: '6px' }}>
                      Стихия: <span style={{ color: '#fff' }}>{card.element}</span>
                    </div>
                    <div
                      style={{
                        fontSize: '10.5px',
                        color: card.color,
                        fontWeight: 600,
                        textAlign: 'right'
                      }}
                    >
                      Исследовать & ИИ →
                    </div>
                  </div>
                </motion.div>
              ))}
            </div>
          </div>
        )}

        {/* ----------------------------------------------------------- */}
        {/* TAB 3: SAVED MAC REFLECTION JOURNAL */}
        {/* ----------------------------------------------------------- */}
        {activeTab === 'journal' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <span style={{ fontSize: '12px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', textTransform: 'uppercase' }}>
                Хроника раскладов и озарений ({savedEntries.length})
              </span>
              {savedEntries.length > 0 && (
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    if (window.confirm('Очистить историю всех записей МАК карт?')) {
                      setSavedEntries([]);
                      localStorage.removeItem(MAC_STORAGE_KEY);
                      showToast('Журнал МАК карт очищен');
                    }
                  }}
                  style={{ fontSize: '11px', color: '#f2789f', borderColor: 'rgba(242,120,159,0.3)' }}
                >
                  Очистить журнал
                </button>
              )}
            </div>

            {savedEntries.length === 0 ? (
              <div
                style={{
                  padding: '36px 20px',
                  textAlign: 'center',
                  background: 'rgba(0,0,0,0.2)',
                  borderRadius: '10px',
                  border: '1px dashed var(--line2)'
                }}
              >
                <div style={{ fontSize: '32px', marginBottom: '8px' }}>📜</div>
                <div style={{ color: '#fff', fontSize: '13px', fontWeight: 600 }}>
                  Дневник откровений пока пуст
                </div>
                <div style={{ color: 'var(--txt-dim)', fontSize: '11.5px', marginTop: '4px' }}>
                  Сделайте расклад во вкладке «Расклады & Диалог» и зафиксируйте свои мысли, чтобы сохранить их здесь.
                </div>
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                {savedEntries.map((entry) => (
                  <div
                    key={entry.id}
                    style={{
                      padding: '16px',
                      borderRadius: '8px',
                      border: '1px solid var(--line2)',
                      background: 'rgba(0,0,0,0.35)'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                      <div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                          <span style={{ fontWeight: 700, fontSize: '13px', color: 'var(--gold)' }}>
                            {entry.spreadTitle}
                          </span>
                          <span style={{ fontSize: '10.5px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                            {entry.date}
                          </span>
                        </div>
                        <div style={{ fontSize: '12px', color: '#fff', marginTop: '2px', fontStyle: 'italic' }}>
                          «{entry.userQuery}»
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => handleDeleteEntry(entry.id)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--txt-dim)',
                          cursor: 'pointer',
                          fontSize: '14px'
                        }}
                        title="Удалить запись"
                      >
                        ✕
                      </button>
                    </div>

                    {/* Cards Drawn in Entry */}
                    <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                      {entry.cards.map((c, ci) => (
                        <div
                          key={ci}
                          onClick={() => openCardModal(c.card, c.positionTitle)}
                          style={{
                            padding: '6px 10px',
                            borderRadius: '6px',
                            background: 'rgba(255,255,255,0.04)',
                            border: `1px solid ${c.card.color}40`,
                            cursor: 'pointer',
                            display: 'flex',
                            alignItems: 'center',
                            gap: '6px',
                            fontSize: '11px'
                          }}
                        >
                          <span>{c.card.symbol}</span>
                          <span style={{ color: '#fff', fontWeight: 600 }}>{c.card.name.split('—')[0]}</span>
                          <span style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>({c.positionTitle})</span>
                        </div>
                      ))}
                    </div>

                    <div style={{ background: 'rgba(0,0,0,0.25)', padding: '10px 12px', borderRadius: '6px', fontSize: '12px', color: 'var(--txt-dim)' }}>
                      <div style={{ marginBottom: '6px' }}>
                        <span style={{ color: 'var(--cyan)', fontWeight: 600 }}>Инсайт:</span> {entry.userInsights}
                      </div>
                      <div>
                        <span style={{ color: 'var(--teal)', fontWeight: 600 }}>Действие:</span> {entry.actionStep}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* ----------------------------------------------------------- */}
      {/* CARD INSPECTION / DEEP DIVE & AI INTERPRETATION MODAL */}
      {/* ----------------------------------------------------------- */}
      <AnimatePresence>
        {inspectCard && (
          <motion.div
            key="mac-card-modal-backdrop"
            className="modal-backdrop"
            role="dialog"
            aria-modal="true"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            style={{ display: 'flex', zIndex: 1200, perspective: '1200px' }}
            onClick={(e) => {
              if (e.target === e.currentTarget) {
                setInspectCard(null);
                engine.stopSpeaking();
                setIsSpeakingAi(false);
              }
            }}
          >
            <motion.div
              className="modal-panel sigil-frame"
              initial={{ opacity: 0, scale: 0.88, y: 30, rotateX: 10 }}
              animate={{ opacity: 1, scale: 1, y: 0, rotateX: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20, rotateX: -8 }}
              transition={{ type: 'spring', damping: 26, stiffness: 320 }}
              style={{
                maxWidth: '640px',
                width: '95%',
                border: `1px solid ${inspectCard.color}`,
                boxShadow: `0 24px 60px rgba(0,0,0,0.95), 0 0 35px ${inspectCard.color}35`,
                maxHeight: '92vh',
                overflowY: 'auto',
                padding: '20px',
                transformStyle: 'preserve-3d'
              }}
            >
              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px', borderBottom: '1px solid var(--line2)', paddingBottom: '10px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <motion.span
                    initial={{ scale: 0.7, rotate: -20 }}
                    animate={{ scale: 1, rotate: 0 }}
                    transition={{ type: 'spring', damping: 15 }}
                    style={{ fontSize: '28px', filter: `drop-shadow(0 0 10px ${inspectCard.color})` }}
                  >
                    {inspectCard.symbol}
                  </motion.span>
                  <div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <h3 style={{ margin: 0, fontSize: '16px', color: '#fff', fontFamily: 'var(--font-display)' }}>
                        {inspectCard.name}
                      </h3>
                      {inspectPositionTitle && (
                        <span
                          style={{
                            fontSize: '10px',
                            padding: '2px 7px',
                            borderRadius: '10px',
                            background: 'rgba(232, 180, 90, 0.15)',
                            border: '1px solid rgba(232, 180, 90, 0.4)',
                            color: 'var(--gold)'
                          }}
                        >
                          {inspectPositionTitle}
                        </span>
                      )}
                    </div>
                    <div style={{ fontSize: '11px', color: inspectCard.color, fontFamily: 'var(--font-quote)', fontStyle: 'italic' }}>
                      {inspectCard.sanskritName} · {inspectCard.deckTitle}
                    </div>
                  </div>
                </div>

                <button
                  type="button"
                  className="iconbtn"
                  onClick={() => {
                    setInspectCard(null);
                    engine.stopSpeaking();
                    setIsSpeakingAi(false);
                  }}
                  style={{ fontSize: '16px' }}
                >
                  ✕
                </button>
              </div>

              {/* -------------------------------------------------------- */}
              {/* SACRED CARD ARTWORK VISUAL CONTAINER WITH 3D FLIP ENTRY */}
              {/* -------------------------------------------------------- */}
              <AnimatePresence mode="wait">
                <motion.div
                  key={inspectCard.id}
                  initial={{ rotateY: -85, scale: 0.88, opacity: 0, filter: 'blur(4px)' }}
                  animate={{ rotateY: 0, scale: 1, opacity: 1, filter: 'blur(0px)' }}
                  exit={{ rotateY: 85, scale: 0.88, opacity: 0, filter: 'blur(4px)' }}
                  transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
                  style={{
                    position: 'relative',
                    borderRadius: '14px',
                    padding: '22px 18px',
                    marginBottom: '16px',
                    border: `1.5px solid ${inspectCard.color}80`,
                    background: `radial-gradient(ellipse at 50% 30%, ${inspectCard.color}25 0%, rgba(10, 16, 28, 0.95) 75%)`,
                    boxShadow: `inset 0 0 40px ${inspectCard.color}20, 0 10px 30px rgba(0,0,0,0.6)`,
                    overflow: 'hidden',
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    textAlign: 'center',
                    transformStyle: 'preserve-3d'
                  }}
                >
                  {/* Background Sacred Geometric Yantra SVG */}
                  <motion.svg
                    animate={{ rotate: 360 }}
                    transition={{ duration: 90, repeat: Infinity, ease: 'linear' }}
                    style={{
                      position: 'absolute',
                      top: '50%',
                      left: '50%',
                      transform: 'translate(-50%, -50%)',
                      width: '260px',
                      height: '260px',
                      opacity: 0.15,
                      pointerEvents: 'none'
                    }}
                    viewBox="0 0 200 200"
                  >
                    <circle cx="100" cy="100" r="90" fill="none" stroke={inspectCard.color} strokeWidth="1.5" strokeDasharray="3,3" />
                    <circle cx="100" cy="100" r="70" fill="none" stroke="#fff" strokeWidth="1" />
                    <polygon points="100,15 175,145 25,145" fill="none" stroke={inspectCard.color} strokeWidth="1" />
                    <polygon points="100,185 175,55 25,55" fill="none" stroke="#fff" strokeWidth="1" />
                    <circle cx="100" cy="100" r="40" fill="none" stroke={inspectCard.color} strokeWidth="1.5" />
                  </motion.svg>

                  {/* Card Top Pills */}
                  <div
                    style={{
                      width: '100%',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '14px',
                      position: 'relative',
                      zIndex: 2
                    }}
                  >
                    <span
                      style={{
                        fontSize: '10px',
                        padding: '3px 8px',
                        borderRadius: '20px',
                        background: 'rgba(0,0,0,0.5)',
                        border: '1px solid rgba(255,255,255,0.1)',
                        color: '#e2e8f0',
                        letterSpacing: '0.04em'
                      }}
                    >
                      {inspectCard.deckTitle}
                    </span>

                    <button
                      type="button"
                      onClick={() => playSacredFrequency(inspectCard.frequencyHz)}
                      style={{
                        fontSize: '10.5px',
                        padding: '3px 10px',
                        borderRadius: '20px',
                        background: 'rgba(0,0,0,0.6)',
                        border: `1px solid ${inspectCard.color}`,
                        color: inspectCard.color,
                        cursor: 'pointer',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '4px',
                        fontWeight: 600
                      }}
                      title="Сонастроиться со звуковой частотой карты"
                    >
                      <span>🔊 {inspectCard.frequencyHz} Гц</span>
                    </button>
                  </div>

                  {/* Large Central Glyphic Symbol & Pulsing Aura */}
                  <div
                    style={{
                      position: 'relative',
                      margin: '8px 0 12px',
                      zIndex: 2
                    }}
                  >
                    <motion.div
                      animate={{
                        scale: [1, 1.06, 1],
                        filter: [
                          `drop-shadow(0 0 18px ${inspectCard.color}) drop-shadow(0 0 35px ${inspectCard.color}50)`,
                          `drop-shadow(0 0 28px ${inspectCard.color}) drop-shadow(0 0 50px ${inspectCard.color}75)`,
                          `drop-shadow(0 0 18px ${inspectCard.color}) drop-shadow(0 0 35px ${inspectCard.color}50)`
                        ]
                      }}
                      transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
                      style={{
                        fontSize: '56px',
                        lineHeight: 1
                      }}
                    >
                      {inspectCard.symbol}
                    </motion.div>
                  </div>

                  {/* Sanskrit Archetype Name Display */}
                  <div style={{ position: 'relative', zIndex: 2 }}>
                    <div
                      style={{
                        fontSize: '18px',
                        fontWeight: 800,
                        color: '#ffffff',
                        letterSpacing: '0.06em',
                        textShadow: '0 2px 10px rgba(0,0,0,0.9)'
                      }}
                    >
                      {inspectCard.name}
                    </div>
                    <div
                      style={{
                        fontSize: '13px',
                        color: inspectCard.color,
                        fontFamily: 'var(--font-display)',
                        letterSpacing: '0.12em',
                        marginTop: '2px'
                      }}
                    >
                      {inspectCard.sanskritName}
                    </div>
                    <div
                      style={{
                        fontSize: '11px',
                        color: 'var(--txt-dim)',
                        marginTop: '4px',
                        maxWidth: '420px'
                      }}
                    >
                      {inspectCard.archetype}
                    </div>
                  </div>

                  {/* Card Footer Badges */}
                  <div
                    style={{
                      display: 'flex',
                      flexWrap: 'wrap',
                      justifyContent: 'center',
                      gap: '6px',
                      marginTop: '14px',
                      position: 'relative',
                      zIndex: 2
                    }}
                  >
                    <span
                      style={{
                        fontSize: '10px',
                        padding: '2px 8px',
                        borderRadius: '12px',
                        background: 'rgba(255,255,255,0.08)',
                        color: '#fff'
                      }}
                    >
                      Стихия: {inspectCard.element}
                    </span>
                    {inspectCard.keywords.map((kw, i) => (
                      <span
                        key={i}
                        style={{
                          fontSize: '10px',
                          padding: '2px 8px',
                          borderRadius: '12px',
                          background: 'rgba(0,0,0,0.4)',
                          border: '1px solid rgba(255,255,255,0.06)',
                          color: 'var(--txt-dim)'
                        }}
                      >
                        #{kw}
                      </span>
                    ))}
                  </div>
                </motion.div>
              </AnimatePresence>

              {/* -------------------------------------------------------- */}
              {/* AI INTERPRETATION SECTION (ИИ-ИНТЕРПРЕТАЦИЯ КАРТЫ) */}
              {/* -------------------------------------------------------- */}
              <div
                style={{
                  borderRadius: '12px',
                  padding: '16px',
                  marginBottom: '16px',
                  background: 'linear-gradient(145deg, rgba(14, 22, 38, 0.95), rgba(7, 12, 22, 0.98))',
                  border: '1.5px solid rgba(180, 140, 232, 0.35)',
                  boxShadow: '0 8px 24px rgba(0,0,0,0.45)'
                }}
              >
                {/* AI Block Header */}
                <div
                  style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '8px',
                    marginBottom: '12px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '18px' }}>🔮</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#fff', letterSpacing: '0.02em' }}>
                        ИИ-Интерпретация Карты & Квантовый Ченнелинг
                      </div>
                      <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>
                        Глубокий психологический разбор бессознательных паттернов и ресурсов
                      </div>
                    </div>
                  </div>

                  <div
                    style={{
                      fontSize: '10px',
                      padding: '2px 8px',
                      borderRadius: '20px',
                      background: 'rgba(180, 140, 232, 0.15)',
                      border: '1px solid rgba(180, 140, 232, 0.4)',
                      color: '#b48ce8',
                      fontFamily: 'var(--font-mono)'
                    }}
                  >
                    ✨ {aiModelUsed}
                  </div>
                </div>

                {/* Sphere of Life / Focus Area Selector */}
                <div style={{ marginBottom: '10px' }}>
                  <div style={{ fontSize: '10.5px', color: 'var(--gold)', fontWeight: 600, marginBottom: '6px' }}>
                    Фокус рассмотрения карты:
                  </div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '5px' }}>
                    {[
                      { key: 'all', label: '💎 Общий срез' },
                      { key: 'money', label: '💰 Деньги & Поток' },
                      { key: 'relationship', label: '❤️ Отношения & Союз' },
                      { key: 'purpose', label: '🧘 Дхарма & Путь' },
                      { key: 'decision', label: '⚖️ Принятие Решения' },
                      { key: 'energy', label: '⚡ Энергия & Исцеление' }
                    ].map((f) => (
                      <button
                        key={f.key}
                        type="button"
                        onClick={() => {
                          setAiFocusArea(f.key);
                          if (aiInterpretation) {
                            // Auto trigger with new focus
                            handleGenerateAiInterpretation(inspectCard, f.key, aiUserContext);
                          }
                        }}
                        style={{
                          fontSize: '10.5px',
                          padding: '4px 9px',
                          borderRadius: '6px',
                          cursor: 'pointer',
                          background: aiFocusArea === f.key ? 'rgba(180, 140, 232, 0.25)' : 'rgba(255,255,255,0.04)',
                          border: aiFocusArea === f.key ? '1px solid #b48ce8' : '1px solid rgba(255,255,255,0.08)',
                          color: aiFocusArea === f.key ? '#fff' : 'var(--txt-dim)',
                          transition: 'all 0.15s ease'
                        }}
                      >
                        {f.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* User Context Input Field */}
                <div style={{ marginBottom: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                    <label style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>
                      Контекст запроса или жизненная ситуация:
                    </label>
                    {userQuery && (
                      <button
                        type="button"
                        onClick={() => setAiUserContext(userQuery)}
                        style={{
                          background: 'none',
                          border: 'none',
                          color: 'var(--cyan)',
                          fontSize: '10px',
                          cursor: 'pointer',
                          textDecoration: 'underline'
                        }}
                      >
                        Использовать запрос расклада
                      </button>
                    )}
                  </div>
                  <input
                    type="text"
                    value={aiUserContext}
                    onChange={(e) => setAiUserContext(e.target.value)}
                    placeholder="Например: как мне поступить с новым проектом? или в чём причина застоя?.."
                    style={{
                      width: '100%',
                      background: 'rgba(0,0,0,0.4)',
                      border: '1px solid var(--line2)',
                      borderRadius: '6px',
                      color: '#fff',
                      padding: '7px 10px',
                      fontSize: '12px',
                      outline: 'none'
                    }}
                  />
                </div>

                {/* Generate Trigger Button (if not generated yet or regeneration) */}
                <div style={{ display: 'flex', gap: '8px', marginBottom: aiInterpretation ? '12px' : '0' }}>
                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => handleGenerateAiInterpretation(inspectCard, aiFocusArea, aiUserContext)}
                    disabled={isAiGenerating}
                    style={{
                      flex: 1,
                      padding: '8px 14px',
                      fontSize: '12px',
                      fontWeight: 700,
                      background: 'linear-gradient(135deg, rgba(180, 140, 232, 0.3), rgba(92, 214, 232, 0.25))',
                      border: '1px solid #b48ce8',
                      color: '#ffffff',
                      boxShadow: '0 4px 14px rgba(180, 140, 232, 0.25)',
                      display: 'flex',
                      justifyContent: 'center',
                      alignItems: 'center',
                      gap: '8px'
                    }}
                  >
                    {isAiGenerating ? (
                      <>
                        <span className="quantum-spinner" style={{ display: 'inline-block', width: '12px', height: '12px', border: '2px solid #fff', borderTopColor: 'transparent', borderRadius: '50%', animation: 'spin 1s linear infinite' }} />
                        <span>Сонастройка с ведическим полем архетипа...</span>
                      </>
                    ) : (
                      <>
                        <span>✨</span>
                        <span>{aiInterpretation ? 'Перегенерировать разбор' : 'Сгенерировать ИИ-интерпретацию карты'}</span>
                      </>
                    )}
                  </button>
                </div>

                {/* Generating Animation State & Interpretation Result with Animated Transitions */}
                <AnimatePresence mode="wait">
                  {isAiGenerating && (
                    <motion.div
                      key="ai-generating-loading"
                      initial={{ opacity: 0, scale: 0.95, y: 8 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: -8 }}
                      transition={{ duration: 0.25 }}
                      style={{
                        padding: '24px 16px',
                        textAlign: 'center',
                        background: 'rgba(0,0,0,0.3)',
                        borderRadius: '8px',
                        marginTop: '10px',
                        border: '1px dashed rgba(180, 140, 232, 0.4)'
                      }}
                    >
                      <motion.div
                        animate={{ scale: [1, 1.15, 1], rotate: [0, 10, -10, 0] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        style={{ fontSize: '34px', marginBottom: '8px', filter: 'drop-shadow(0 0 14px #b48ce8)' }}
                      >
                        🔮
                      </motion.div>
                      <div style={{ color: '#fff', fontSize: '12.5px', fontWeight: 600 }}>
                        Квантовый процессор Gemini расшифровывает архетипические проекции...
                      </div>
                      <div style={{ color: 'var(--txt-dim)', fontSize: '11px', marginTop: '4px' }}>
                        Синтез ведической метафоры, ресурса подсознания и практического квантового шага
                      </div>
                    </motion.div>
                  )}

                  {!isAiGenerating && aiInterpretation && (
                    <motion.div
                      key={`ai-interpretation-content-${inspectCard.id}-${aiFocusArea}`}
                      initial={{ opacity: 0, y: 16, filter: 'blur(4px)' }}
                      animate={{ opacity: 1, y: 0, filter: 'blur(0px)' }}
                      exit={{ opacity: 0, y: -12, filter: 'blur(4px)' }}
                      transition={{ duration: 0.42, ease: [0.22, 1, 0.36, 1] }}
                      style={{
                        background: 'rgba(0, 0, 0, 0.45)',
                        border: '1px solid rgba(180, 140, 232, 0.35)',
                        borderRadius: '8px',
                        padding: '14px',
                        fontSize: '12px',
                        lineHeight: 1.6,
                        color: '#e2e8f0',
                        marginTop: '10px',
                        boxShadow: '0 4px 20px rgba(180, 140, 232, 0.15)'
                      }}
                    >
                      {/* Markdown styled text representation with staggered block animations */}
                      <div style={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                        {aiInterpretation.split('\n\n').map((paragraph, pIdx) => {
                          const isHeading = paragraph.startsWith('🌌') || paragraph.startsWith('🪞') || paragraph.startsWith('⚡') || paragraph.startsWith('🗝️') || paragraph.startsWith('✨');
                          return (
                            <motion.div
                              key={pIdx}
                              initial={{ opacity: 0, x: -8 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: pIdx * 0.06, duration: 0.3 }}
                              style={{
                                marginBottom: '10px',
                                background: isHeading ? 'rgba(255,255,255,0.02)' : 'transparent',
                                padding: isHeading ? '8px 10px' : '0',
                                borderRadius: isHeading ? '6px' : '0',
                                borderLeft: isHeading ? '2.5px solid #b48ce8' : 'none'
                              }}
                            >
                              {paragraph.split('\n').map((line, lIdx) => (
                                <div key={lIdx} style={{ margin: '2px 0' }}>
                                  {line.split(/(\*\*.*?\*\*|\*.*?\*)/g).map((chunk, cIdx) => {
                                    if (chunk.startsWith('**') && chunk.endsWith('**')) {
                                      return (
                                        <strong key={cIdx} style={{ color: '#fff', fontWeight: 700 }}>
                                          {chunk.slice(2, -2)}
                                        </strong>
                                      );
                                    }
                                    if (chunk.startsWith('*') && chunk.endsWith('*')) {
                                      return (
                                        <em key={cIdx} style={{ color: 'var(--gold2)', fontStyle: 'italic' }}>
                                          {chunk.slice(1, -1)}
                                        </em>
                                      );
                                    }
                                    return chunk;
                                  })}
                                </div>
                              ))}
                            </motion.div>
                          );
                        })}
                      </div>

                      {/* Actions Toolbar Under Interpretation */}
                      <div
                        style={{
                          display: 'flex',
                          flexWrap: 'wrap',
                          gap: '6px',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          marginTop: '14px',
                          paddingTop: '10px',
                          borderTop: '1px solid rgba(255,255,255,0.08)'
                        }}
                      >
                        <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={handleToggleAiSpeech}
                            style={{
                              fontSize: '11px',
                              padding: '4px 10px',
                              background: isSpeakingAi ? 'rgba(242, 120, 159, 0.2)' : 'rgba(255,255,255,0.06)',
                              borderColor: isSpeakingAi ? '#f2789f' : 'var(--line2)',
                              color: isSpeakingAi ? '#f2789f' : '#fff'
                            }}
                          >
                            {isSpeakingAi ? '⏹️ Остановить голос' : '🔊 Озвучить Наставником'}
                          </button>

                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={handleCopyAiInterpretation}
                            style={{
                              fontSize: '11px',
                              padding: '4px 10px',
                              background: 'rgba(255,255,255,0.06)',
                              borderColor: 'var(--line2)',
                              color: isCopiedAi ? 'var(--teal)' : '#fff'
                            }}
                          >
                            {isCopiedAi ? '✓ Скопировано' : '📋 Скопировать'}
                          </button>
                        </div>

                        {activeTab === 'spreads' && spreadCards.length > 0 && (
                          <button
                            type="button"
                            className="btn btn-sm"
                            onClick={handleApplyToJournal}
                            style={{
                              fontSize: '11px',
                              padding: '4px 10px',
                              borderColor: 'rgba(92, 214, 232, 0.4)',
                              color: 'var(--cyan)',
                              background: 'rgba(92, 214, 232, 0.1)'
                            }}
                          >
                            ✍️ В заметки расклада
                          </button>
                        )}
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>

              {/* -------------------------------------------------------- */}
              {/* STRUCTURED CLASSICAL VEDIC CARD REFERENCE DATA */}
              {/* -------------------------------------------------------- */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', fontSize: '12px' }}>
                {/* Metaphor Quote */}
                <div
                  style={{
                    padding: '10px 14px',
                    borderRadius: '8px',
                    background: `linear-gradient(90deg, ${inspectCard.color}15, transparent)`,
                    borderLeft: `4px solid ${inspectCard.color}`,
                    fontSize: '12px',
                    color: '#fff',
                    fontFamily: 'var(--font-quote)',
                    fontStyle: 'italic',
                    lineHeight: 1.5
                  }}
                >
                  «{inspectCard.metaphor}»
                </div>

                {/* Question to Subconscious */}
                <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <div style={{ fontSize: '10px', color: 'var(--gold)', fontWeight: 700, textTransform: 'uppercase', marginBottom: '3px', fontFamily: 'var(--font-mono)' }}>
                    🔮 Вопрос к подсознанию (Коан):
                  </div>
                  <div style={{ color: '#fff', lineHeight: 1.4 }}>
                    {inspectCard.subconsciousPrompt}
                  </div>
                </div>

                {/* Resource Gift vs Shadow Aspect */}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
                  <div style={{ background: 'rgba(70, 195, 157, 0.08)', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(70, 195, 157, 0.3)' }}>
                    <div style={{ fontSize: '10px', color: '#46c39d', fontWeight: 700, textTransform: 'uppercase', marginBottom: '3px', fontFamily: 'var(--font-mono)' }}>
                      ✨ Ресурсный Дар:
                    </div>
                    <div style={{ color: 'var(--txt-dim)', fontSize: '11px', lineHeight: 1.4 }}>
                      {inspectCard.resourceGift}
                    </div>
                  </div>

                  <div style={{ background: 'rgba(242, 120, 159, 0.08)', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(242, 120, 159, 0.3)' }}>
                    <div style={{ fontSize: '10px', color: '#f2789f', fontWeight: 700, textTransform: 'uppercase', marginBottom: '3px', fontFamily: 'var(--font-mono)' }}>
                      🌑 Теневой Аспект:
                    </div>
                    <div style={{ color: 'var(--txt-dim)', fontSize: '11px', lineHeight: 1.4 }}>
                      {inspectCard.shadowAspect}
                    </div>
                  </div>
                </div>

                {/* Action Guidance */}
                <div style={{ background: 'rgba(92, 214, 232, 0.08)', padding: '10px 12px', borderRadius: '6px', border: '1px solid rgba(92, 214, 232, 0.3)' }}>
                  <div style={{ fontSize: '10.5px', color: '#5cd6e8', fontWeight: 700, textTransform: 'uppercase', marginBottom: '3px', fontFamily: 'var(--font-mono)' }}>
                    ⚡ Квантовое Действие:
                  </div>
                  <div style={{ color: '#fff', fontSize: '11.5px' }}>
                    {inspectCard.actionGuidance}
                  </div>
                </div>

                {/* Sacred Bija Mantra */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', background: 'rgba(0,0,0,0.4)', padding: '10px 12px', borderRadius: '6px' }}>
                  <div>
                    <div style={{ fontSize: '10px', color: 'var(--txt-dim)', textTransform: 'uppercase' }}>
                      Сакральная Мантра & Частота:
                    </div>
                    <div style={{ color: inspectCard.color, fontWeight: 700, fontSize: '12px', fontFamily: 'var(--font-mono)', marginTop: '2px' }}>
                      {inspectCard.bijaMantra}
                    </div>
                  </div>

                  <button
                    type="button"
                    className="btn btn-sm"
                    onClick={() => playSacredFrequency(inspectCard.frequencyHz)}
                    style={{ fontSize: '11px', padding: '4px 10px', borderColor: inspectCard.color, color: inspectCard.color }}
                    title="Воспроизвести частоту резонанса"
                  >
                    🔊 {inspectCard.frequencyHz} Гц
                  </button>
                </div>

                {/* Affirmation */}
                <div style={{ textAlign: 'center', padding: '6px', color: 'var(--gold2)', fontStyle: 'italic', fontSize: '12px' }}>
                  «{inspectCard.affirmation}»
                </div>
              </div>

              {/* Modal Bottom Close */}
              <div style={{ marginTop: '16px', textAlign: 'right' }}>
                <button
                  type="button"
                  className="btn btn-sm"
                  onClick={() => {
                    setInspectCard(null);
                    engine.stopSpeaking();
                    setIsSpeakingAi(false);
                  }}
                  style={{ fontSize: '11.5px', padding: '5px 14px' }}
                >
                  Закрыть разбор
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
};
