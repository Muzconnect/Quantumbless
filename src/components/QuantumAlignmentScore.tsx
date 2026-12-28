import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { engine } from '../quantumbless';
import { AlignmentInsightModal, AlignmentPillarInfo } from './AlignmentInsightModal';
import { 
  getThemeById, 
  getThemeByScore, 
  applyAlignmentThemeToDOM, 
  THEME_STORAGE_KEY, 
  AUTO_SYNC_STORAGE_KEY 
} from './hemisync/quantumThemePresets';

interface AlignmentPillar extends AlignmentPillarInfo {}

export const QuantumAlignmentScore: React.FC = () => {
  // State for triggering re-renders on external engine/storage updates
  const [lastSync, setLastSync] = useState<number>(Date.now());
  const [claimedDailyBonus, setClaimedDailyBonus] = useState<boolean>(() => {
    try {
      const today = new Date().toLocaleDateString('ru-RU');
      return localStorage.getItem(`qb_alignment_bonus_${today}`) === 'true';
    } catch {
      return false;
    }
  });
  const [isAudible, setIsAudible] = useState<boolean>(false);
  const [pulseRays, setPulseRays] = useState<boolean>(false);
  const [isInsightOpen, setIsInsightOpen] = useState<boolean>(false);

  // Dynamic Theme Palette State
  const [activeThemeId, setActiveThemeId] = useState<string>(() => {
    try {
      return localStorage.getItem(THEME_STORAGE_KEY) || 'phase_3_639';
    } catch {
      return 'phase_3_639';
    }
  });
  const [isThemeAutoSync, setIsThemeAutoSync] = useState<boolean>(() => {
    try {
      return localStorage.getItem(AUTO_SYNC_STORAGE_KEY) === 'true';
    } catch {
      return true;
    }
  });

  // Sync listener across windows and quantum engine events
  const refreshScores = useCallback(() => {
    setLastSync(Date.now());
  }, []);

  useEffect(() => {
    const handleStorageOrCustom = () => refreshScores();
    const handleOpenInsight = () => setIsInsightOpen(true);
    const handleThemeChanged = (e: any) => {
      if (e.detail?.theme) {
        setActiveThemeId(e.detail.theme.id);
        setIsThemeAutoSync(Boolean(e.detail.isAutoSync));
      }
    };

    window.addEventListener('storage', handleStorageOrCustom);
    window.addEventListener('quantum:stateChanged', handleStorageOrCustom);
    window.addEventListener('quantum:breathLogAdded', handleStorageOrCustom);
    window.addEventListener('quantum:gratitudeAdded', handleStorageOrCustom);
    window.addEventListener('quantum:openAlignmentInsight', handleOpenInsight);
    window.addEventListener('quantum:alignmentThemeChanged', handleThemeChanged);

    // Periodic quick refresh every 3 seconds to catch live engine mutations
    const interval = window.setInterval(refreshScores, 3000);

    return () => {
      window.removeEventListener('storage', handleStorageOrCustom);
      window.removeEventListener('quantum:stateChanged', handleStorageOrCustom);
      window.removeEventListener('quantum:breathLogAdded', handleStorageOrCustom);
      window.removeEventListener('quantum:gratitudeAdded', handleStorageOrCustom);
      window.removeEventListener('quantum:openAlignmentInsight', handleOpenInsight);
      window.removeEventListener('quantum:alignmentThemeChanged', handleThemeChanged);
      clearInterval(interval);
    };
  }, [refreshScores]);

  // Pillar 1: Quantum Gratitude & Synchronicities
  const gratitudeData = useMemo(() => {
    let count = 0;
    try {
      const raw = localStorage.getItem('qb_quantum_gratitude_log');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          // Count entries from today
          const today = new Date().toLocaleDateString('ru-RU');
          const todayEntries = parsed.filter((item: { date?: string; timestamp?: number }) => {
            if (item.date && item.date.includes(today)) return true;
            if (item.timestamp && Date.now() - item.timestamp < 24 * 3600 * 1000) return true;
            return false;
          });
          count = todayEntries.length > 0 ? todayEntries.length : parsed.length;
        }
      }
      if (count === 0 && engine.state.gratitudes?.length) {
        count = engine.state.gratitudes.length;
      }
    } catch {
      count = 0;
    }

    const progress = Math.min(100, count >= 2 ? 100 : count === 1 ? 50 : 0);
    const score = Math.round((progress / 100) * 20);

    return {
      count,
      progress,
      score,
      completed: progress >= 100,
      statusText: count >= 2 
        ? `Зафиксировано ${count} записей (максимум)` 
        : count === 1 
          ? 'Зафиксирована 1 запись (требуется ещё 1 для 100%)' 
          : 'События дня ещё не зафиксированы'
    };
  }, [lastSync]);

  // Pillar 2: Daily Affirmation & Quantum Inquiry
  const affirmationData = useMemo(() => {
    const today = new Date().toLocaleDateString('ru-RU');
    let isSynced = false;
    let hasInquiry = false;

    try {
      const savedDate = localStorage.getItem('qb_daily_affirmation_synced_date');
      if (savedDate === today) {
        isSynced = true;
      }
      hasInquiry = localStorage.getItem(`qb_inquiry_done_${today}`) === 'true';
    } catch {
      // fallback
    }

    if (!isSynced && engine.state.dailyIntention?.bridgeActivated) {
      isSynced = true;
    }

    const progress = (isSynced ? 50 : 0) + (hasInquiry ? 50 : 0) || (isSynced || hasInquiry ? 100 : 0);
    const score = Math.round((Math.min(100, progress) / 100) * 20);
    const isFull = isSynced && hasInquiry;

    let statusText = 'Требуется сонастройка на частоте дня или квантовое вопрошание';
    if (isFull) {
      statusText = 'Квантовый мост и экзистенциальное вопрошание полностью завершены';
    } else if (isSynced) {
      statusText = 'Мост синхронизирован (+10%). Зафиксируйте квантовое вопрошание для 100%';
    } else if (hasInquiry) {
      statusText = 'Осознание зафиксировано (+10%). Завершите мост синхронизации для 100%';
    }

    return {
      completed: progress >= 100 || isSynced || hasInquiry,
      progress: Math.min(100, progress || (isSynced || hasInquiry ? 100 : 0)),
      score,
      statusText
    };
  }, [lastSync]);

  // Pillar 3: Breathwork & Bio-Coherence
  const breathData = useMemo(() => {
    let count = 0;
    try {
      const raw = localStorage.getItem('quantum_breath_session_logs');
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) {
          count = parsed.length;
        }
      }
      if (count === 0) {
        const simpleLogs = localStorage.getItem('qb_breath_sessions');
        if (simpleLogs) {
          count = parseInt(simpleLogs, 10) || 0;
        }
      }
    } catch {
      count = 0;
    }

    const progress = count > 0 ? 100 : 0;
    const score = count > 0 ? 20 : 0;

    return {
      count,
      completed: count > 0,
      progress,
      score,
      statusText: count > 0 
        ? `Выполнено сессий дыхания: ${count}` 
        : 'Практика дыхания 4-7-8 не выполнена'
    };
  }, [lastSync]);

  // Pillar 4: Daily Focus Bridge & Intention
  const intentionData = useMemo(() => {
    const hasIntention = Boolean(engine.state.dailyIntention && engine.state.dailyIntention.text);
    const isBridgeDone = Boolean(engine.state.dailyIntention?.bridgeActivated);

    const progress = isBridgeDone ? 100 : hasIntention ? 50 : 0;
    const score = Math.round((progress / 100) * 20);

    return {
      completed: isBridgeDone,
      progress,
      score,
      statusText: isBridgeDone 
        ? 'Намерение закреплено и квантовый мост пройден' 
        : hasIntention 
          ? 'Намерение сформулировано, завершите 60-сек мост' 
          : 'Намерение дня ещё не задано'
    };
  }, [lastSync]);

  // Pillar 5: Sacred Deeds & Asceticism
  const deedsData = useMemo(() => {
    const deedsCount = engine.state.deedsCompleted?.length || 0;
    const asceticismCount = engine.state.asceticisms?.length || 0;
    const totalActivity = deedsCount + asceticismCount;

    const progress = Math.min(100, totalActivity >= 1 ? 100 : 0);
    const score = totalActivity >= 1 ? 20 : 0;

    return {
      totalActivity,
      completed: totalActivity >= 1,
      progress,
      score,
      statusText: totalActivity >= 1 
        ? `Совершено деяний/аскез: ${totalActivity}` 
        : 'Совершите благое деяние или возьмите аскезу'
    };
  }, [lastSync]);

  // All 5 Pillars Definition
  const pillars: AlignmentPillar[] = useMemo(() => [
    {
      id: 'gratitude',
      title: 'Квантовая Благодарность & Знаки',
      category: 'Хроника Поля',
      icon: '🌌',
      weight: 20,
      completed: gratitudeData.completed,
      currentProgress: gratitudeData.progress,
      scoreContributed: gratitudeData.score,
      targetLabel: '2 записи в день',
      statusText: gratitudeData.statusText,
      color: '#5cd6e8',
      hz: 741,
      actionHref: '#quantumGratitudeSec',
      actionLabel: 'Зафиксировать'
    },
    {
      id: 'affirmation',
      title: 'Аффирмация & Мост Ноосферы',
      category: 'Ментальный Вектор',
      icon: '🌸',
      weight: 20,
      completed: affirmationData.completed,
      currentProgress: affirmationData.progress,
      scoreContributed: affirmationData.score,
      targetLabel: 'Сонастройка 30с',
      statusText: affirmationData.statusText,
      color: '#f2789f',
      hz: 528,
      actionHref: '#dailyAffirmationSec',
      actionLabel: 'Сонастроиться'
    },
    {
      id: 'breath',
      title: 'Когерентное Дыхание',
      category: 'Био-Резонанс',
      icon: '🫁',
      weight: 20,
      completed: breathData.completed,
      currentProgress: breathData.progress,
      scoreContributed: breathData.score,
      targetLabel: '1 сессия в день',
      statusText: breathData.statusText,
      color: '#46c39d',
      hz: 432,
      actionHref: '#breathSec',
      actionLabel: 'Практиковать'
    },
    {
      id: 'intention',
      title: 'Квантовый Фокус-Мост',
      category: 'Суперпозиция',
      icon: '🎯',
      weight: 20,
      completed: intentionData.completed,
      currentProgress: intentionData.progress,
      scoreContributed: intentionData.score,
      targetLabel: 'Намерение 60с',
      statusText: intentionData.statusText,
      color: '#e8b45a',
      hz: 639,
      actionHref: '#intentionsSec',
      actionLabel: 'Установить'
    },
    {
      id: 'deeds',
      title: 'Добрые Дела & Аскеза',
      category: 'Энергообмен',
      icon: '💛',
      weight: 20,
      completed: deedsData.completed,
      currentProgress: deedsData.progress,
      scoreContributed: deedsData.score,
      targetLabel: '1 вклад в поле',
      statusText: deedsData.statusText,
      color: '#b48ce8',
      hz: 852,
      actionHref: '#deedsSec',
      actionLabel: 'Выполнить'
    }
  ], [gratitudeData, affirmationData, breathData, intentionData, deedsData]);

  // Overall Score Calculation (0 - 100%)
  const totalScore = useMemo(() => {
    return Math.min(100, pillars.reduce((sum, p) => sum + p.scoreContributed, 0));
  }, [pillars]);

  // Resonant Frequency derived from score (432 Hz to 963 Hz)
  const resonantHz = useMemo(() => {
    return Math.round(432 + (totalScore / 100) * 531);
  }, [totalScore]);

  // Status & Tier Classification
  const scoreTier = useMemo(() => {
    if (totalScore >= 95) {
      return {
        name: 'Абсолютная Суперпозиция',
        code: 'TIER·V · SUPREMACY',
        color: '#ffd700',
        textColor: '#fff',
        glow: '0 0 35px rgba(255, 215, 0, 0.65)',
        desc: 'Поле находится в максимальной фазовой когерентности. Вероятность мгновенных манифестаций превышает 99.4%.'
      };
    }
    if (totalScore >= 80) {
      return {
        name: 'Высокая Когерентность',
        code: 'TIER·IV · COHERENT',
        color: '#e8b45a',
        textColor: 'var(--gold2)',
        glow: '0 0 26px rgba(232, 180, 90, 0.5)',
        desc: 'Сознание и тело синхронизированы с планетарной решёткой. Сильное притяжение синхроничностей.'
      };
    }
    if (totalScore >= 60) {
      return {
        name: 'Квантовый Резонанс',
        code: 'TIER·III · RESONANCE',
        color: '#5cd6e8',
        textColor: 'var(--cyan2)',
        glow: '0 0 20px rgba(92, 214, 232, 0.45)',
        desc: 'Устойчивая волновая функция. Большинство практик дня выполнено, продолжайте насыщение поля.'
      };
    }
    if (totalScore >= 35) {
      return {
        name: 'Фазовая Синхронизация',
        code: 'TIER·II · PHASE·SYNC',
        color: '#b48ce8',
        textColor: 'var(--violet)',
        glow: '0 0 16px rgba(180, 140, 232, 0.35)',
        desc: 'Начало сборки поля. Завершите оставшиеся практики для выхода на уровень стабильного резонанса.'
      };
    }
    return {
      name: 'Инициация Поля',
      code: 'TIER·I · INITIATION',
      color: '#5c7ce8',
      textColor: '#8ca6f6',
      glow: '0 0 12px rgba(92, 124, 232, 0.25)',
      desc: 'Вектор состояния в процессе калибровки. Зафиксируйте благодарности и выполните утреннюю сонастройку.'
    };
  }, [totalScore]);

  // SVG Gauge Math
  const gaugeRadius = 88;
  const gaugeCircumference = 2 * Math.PI * gaugeRadius; // ~552.92
  const strokeDashoffset = gaugeCircumference - (totalScore / 100) * gaugeCircumference;

  // Tick generator for SVG circular dial
  const ticks = useMemo(() => {
    const list = [];
    const count = 36;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * 360;
      const rad = (angle - 90) * (Math.PI / 180);
      const isMajor = i % 3 === 0;
      const r1 = isMajor ? 104 : 100;
      const r2 = 112;
      const x1 = 120 + r1 * Math.cos(rad);
      const y1 = 120 + r1 * Math.sin(rad);
      const x2 = 120 + r2 * Math.cos(rad);
      const y2 = 120 + r2 * Math.sin(rad);
      const percentAtAngle = (i / count) * 100;
      const isActive = percentAtAngle <= totalScore;

      list.push({ id: i, x1, y1, x2, y2, isMajor, isActive });
    }
    return list;
  }, [totalScore]);

  // Play Sound Harmonic
  const playHarmonicSound = () => {
    setIsAudible(true);
    setPulseRays(true);
    engine.playTone(resonantHz, 0.8, 'sine');
    setTimeout(() => {
      engine.playTone(resonantHz * 1.5, 0.6, 'sine');
    }, 220);
    setTimeout(() => {
      setIsAudible(false);
      setPulseRays(false);
    }, 1800);
    engine.toast(`🎵 <b>Звуковой аккорд сонастройки</b>: ${resonantHz} Гц (${scoreTier.name})`);
  };

  // Claim 100% daily alignment bonus
  const claimDailyBonus = () => {
    if (claimedDailyBonus) {
      engine.toast('✨ Вы уже забрали суточный квантовый бонус за 100% сонастройку!');
      return;
    }
    const today = new Date().toLocaleDateString('ru-RU');
    try {
      localStorage.setItem(`qb_alignment_bonus_${today}`, 'true');
    } catch {
      // ignore
    }
    setClaimedDailyBonus(true);
    engine.addQuanta(50, 'Суточный триумф: 100% Квантовая Сонастройка');
    engine.triggerQuantumFlash();
    engine.playTone(963, 0.8, 'sine');
    engine.toast('👑 <b>Квантовый Триумф!</b><br>Начислено <b>+50 ◈</b> за абсолютную синхронизацию всех столпов дня!');
  };

  // Sync score to localStorage for cross-module theme manager
  useEffect(() => {
    try {
      localStorage.setItem('qb_quantum_alignment_latest_score', String(totalScore));
    } catch {}
  }, [totalScore]);

  // Theme synchronization handlers
  const handleSelectPhaseTheme = (themeId: string) => {
    const t = getThemeById(themeId);
    setActiveThemeId(t.id);
    setIsThemeAutoSync(false);
    applyAlignmentThemeToDOM(t, false);
    engine.playTone(t.frequency, 0.4, 'sine');
    engine.toast(`🎨 <b>Палитра UI синхронизирована:</b> ${t.name} (${t.frequency} Гц)`);
  };

  const handleToggleAutoTheme = () => {
    const nextAuto = !isThemeAutoSync;
    setIsThemeAutoSync(nextAuto);
    if (nextAuto) {
      const t = getThemeByScore(totalScore);
      setActiveThemeId(t.id);
      applyAlignmentThemeToDOM(t, true);
      engine.toast(`⚡ <b>Авто-резонанс UI включен:</b> палитра привязана к текущей когерентности ${totalScore}% (${t.frequency} Гц)`);
    } else {
      localStorage.setItem(AUTO_SYNC_STORAGE_KEY, 'false');
      engine.toast('🎯 <b>Ручной режим палитры:</b> зафиксирован на текущем значении');
    }
  };

  const handleSyncPillarFrequency = (e: React.MouseEvent, p: AlignmentPillar) => {
    e.stopPropagation();
    let targetTheme = getThemeById(`phase_${p.hz}`);
    if (!targetTheme) {
      if (p.hz === 432) targetTheme = getThemeById('phase_1_432');
      else if (p.hz === 528) targetTheme = getThemeById('phase_2_528');
      else if (p.hz === 639) targetTheme = getThemeById('phase_3_639');
      else if (p.hz === 741) targetTheme = getThemeById('phase_4_741');
      else if (p.hz === 852) targetTheme = getThemeById('pineal_852');
      else targetTheme = getThemeById('phase_3_639');
    }
    setActiveThemeId(targetTheme.id);
    setIsThemeAutoSync(false);
    applyAlignmentThemeToDOM(targetTheme, false);
    engine.playTone(p.hz, 0.5, 'sine');
    engine.toast(`✨ <b>Частота столпа синхронизирована с UI:</b> ${p.title} (${p.hz} Гц)`);
  };

  // Quick mark deed or jump helper
  const handleQuickAction = (e: React.MouseEvent, p: AlignmentPillar) => {
    if (p.completed) {
      e.preventDefault();
      engine.toast(`✅ Столп «${p.title}» уже полностью выполнен! (+${p.scoreContributed}%)`);
      return;
    }
    // smooth scroll to section
    const targetEl = document.querySelector(p.actionHref);
    if (targetEl) {
      e.preventDefault();
      targetEl.scrollIntoView({ behavior: 'smooth' });
      engine.toast(`🔮 Переход к практике: ${p.title}`);
    }
  };

  return (
    <section id="quantumAlignmentSec" className="sec-pad" style={{ position: 'relative', overflow: 'hidden' }}>
      <div className="container" style={{ maxWidth: '1120px', margin: '0 auto' }}>
        
        {/* Section Header */}
        <div className="sec-head" style={{ textAlign: 'center', marginBottom: '28px' }}>
          <div className="sec-tag">✦ REAL-TIME COHERENCE MATRIX ✦</div>
          <h2 className="sec-title" style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(20px, 3.2vw, 30px)', color: '#f1f6fd', textShadow: '0 0 24px rgba(92,214,232,0.4)', justifyContent: 'center', letterSpacing: '0.015em' }}>
            Квантовый Индекс Сонастройки (Alignment Score)
          </h2>
          <p className="sec-sub" style={{ maxWidth: '720px', margin: '0 auto', fontSize: '14px', color: 'var(--txt-dim)', lineHeight: '1.75' }}>
            Интегральный вектор фазовой когерентности вашего сознания с ноосферой, рассчитываемый в реальном времени на основе завершённых практик и благодарностей
          </p>
        </div>

        {/* Top Alignment Master Dashboard Card */}
        <div className="sigil-frame qas-master-card" style={{ padding: 'clamp(18px, 3vw, 32px)', border: `1px solid ${scoreTier.color}40`, boxShadow: `0 24px 60px rgba(0,0,0,0.65), ${scoreTier.glow}`, marginBottom: '24px', width: '100%', boxSizing: 'border-box' }}>
          
          {/* Sacred Corners & Rotating Watermark */}
          <div className="sigil-corners">
            <span className="sigil-corner-tl"></span>
            <span className="sigil-corner-tr"></span>
            <span className="sigil-corner-bl"></span>
            <span className="sigil-corner-br"></span>
          </div>
          <div className="sigil-watermark" style={{ opacity: totalScore >= 80 ? 0.08 : 0.04 }}></div>

          <div className="qas-card-grid" style={{ position: 'relative', zIndex: 1 }}>
            
            {/* LEFT: Circular SVG Gauge */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', position: 'relative', width: '100%' }}>
              
              <div
                style={{
                  position: 'relative',
                  width: 'min(240px, 75vw)',
                  height: 'min(240px, 75vw)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  cursor: 'pointer'
                }}
                onClick={() => setIsInsightOpen(true)}
                title="Нажмите для открытия детального расчёта и аналитики 5 столпов (Alignment Insight)"
                role="button"
                tabIndex={0}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setIsInsightOpen(true);
                  }
                }}
              >
                
                {/* SVG Gauge Graphic */}
                <svg
                  width="100%"
                  height="100%"
                  viewBox="0 0 240 240"
                  style={{
                    filter: `drop-shadow(0 0 16px ${scoreTier.color}50)`,
                    transform: 'rotate(-90deg)',
                    transformOrigin: '50% 50%',
                    maxWidth: '240px',
                    maxHeight: '240px'
                  }}
                >
                  <defs>
                    <linearGradient id="quantumGaugeGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                      <stop offset="0%" stopColor="#5cd6e8" />
                      <stop offset="50%" stopColor="#e8b45a" />
                      <stop offset="100%" stopColor={scoreTier.color} />
                    </linearGradient>

                    <radialGradient id="centerGlow" cx="50%" cy="50%" r="50%">
                      <stop offset="0%" stopColor={scoreTier.color} stopOpacity="0.25" />
                      <stop offset="70%" stopColor={scoreTier.color} stopOpacity="0.05" />
                      <stop offset="100%" stopColor="transparent" stopOpacity="0" />
                    </radialGradient>
                  </defs>

                  {/* Center Ambient Light Disc */}
                  <circle cx="120" cy="120" r="80" fill="url(#centerGlow)" />

                  {/* Degree Ticks around the circle */}
                  {ticks.map((t) => (
                    <line
                      key={t.id}
                      x1={t.x1}
                      y1={t.y1}
                      x2={t.x2}
                      y2={t.y2}
                      stroke={t.isActive ? scoreTier.color : 'rgba(255,255,255,0.12)'}
                      strokeWidth={t.isMajor ? 2 : 1}
                      strokeOpacity={t.isActive ? 0.9 : 0.4}
                      style={{ transition: 'stroke 0.4s ease' }}
                    />
                  ))}

                  {/* Background Track Circle */}
                  <circle
                    cx="120"
                    cy="120"
                    r={gaugeRadius}
                    fill="none"
                    stroke="rgba(255, 255, 255, 0.08)"
                    strokeWidth="10"
                  />

                  {/* Active Progress Glowing Arc */}
                  <circle
                    cx="120"
                    cy="120"
                    r={gaugeRadius}
                    fill="none"
                    stroke="url(#quantumGaugeGrad)"
                    strokeWidth="12"
                    strokeLinecap="round"
                    strokeDasharray={gaugeCircumference}
                    strokeDashoffset={strokeDashoffset}
                    style={{
                      transition: 'stroke-dashoffset 1.2s cubic-bezier(0.34, 1.56, 0.64, 1)',
                      filter: `drop-shadow(0 0 8px ${scoreTier.color})`
                    }}
                  />
                </svg>

                {/* Center Content Overlay (not rotated) */}
                <div
                  style={{
                    position: 'absolute',
                    inset: 0,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'none',
                    textAlign: 'center'
                  }}
                >
                  <div style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', letterSpacing: '0.12em', marginBottom: '2px' }}>
                    Когерентность
                  </div>
                  
                  <div
                    style={{
                      fontFamily: 'var(--font-display)',
                      fontSize: 'clamp(32px, 8vw, 44px)',
                      fontWeight: 800,
                      lineHeight: 1,
                      color: '#ffffff',
                      textShadow: `0 0 20px ${scoreTier.color}`,
                      letterSpacing: '-0.02em'
                    }}
                  >
                    {totalScore}%
                  </div>

                  <div style={{ fontSize: '11px', fontWeight: 700, color: scoreTier.color, fontFamily: 'var(--font-mono)', marginTop: '4px', letterSpacing: '0.04em' }}>
                    {resonantHz} Гц · Резонанс
                  </div>
                </div>

              </div>

              {/* Sound & Particle Activation Buttons */}
              <div style={{ display: 'flex', gap: '8px', marginTop: '14px', flexWrap: 'wrap', justifyContent: 'center' }}>
                <button
                  type="button"
                  onClick={playHarmonicSound}
                  className={`btn btn-sm ${isAudible ? 'active' : ''}`}
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    borderColor: `${scoreTier.color}60`,
                    color: scoreTier.color,
                    background: isAudible ? `${scoreTier.color}30` : 'rgba(0,0,0,0.4)',
                    boxShadow: isAudible ? `0 0 18px ${scoreTier.color}` : 'none',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                  title="Воспроизвести гармонический аккорд текущего уровня"
                >
                  <span>{isAudible ? '🔊 Резонирует' : '🔈 Гармоника частоты'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setIsInsightOpen(true)}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    borderColor: 'rgba(92, 214, 232, 0.4)',
                    color: 'var(--cyan2)',
                    background: 'rgba(92, 214, 232, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer'
                  }}
                  title="Открыть подробный расчёт формулы и прогресс по всем 5 столпам"
                >
                  <span>⚡ Формула расчёта</span>
                </button>

                <button
                  type="button"
                  onClick={() => window.dispatchEvent(new CustomEvent('quantum:openThemeSwitcher'))}
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    borderColor: `${scoreTier.color}80`,
                    color: '#ffffff',
                    background: `linear-gradient(90deg, ${scoreTier.color}35, rgba(0,0,0,0.4))`,
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    boxShadow: `0 0 14px ${scoreTier.color}25`
                  }}
                  title="Синхронизировать цветовую палитру интерфейса с частотой или фазой (Клавиша T)"
                >
                  <span>🎨 Палитра UI ({resonantHz} Гц)</span>
                </button>

                <a
                  href="#quantumAlignment30DayTrendSec"
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    borderColor: 'rgba(92, 214, 232, 0.5)',
                    color: '#5cd6e8',
                    background: 'rgba(92, 214, 232, 0.12)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    textDecoration: 'none'
                  }}
                  title="Перейти к 30-дневному графику тренда когерентности Recharts"
                >
                  <span>📊 30D Тренд Recharts</span>
                </a>

                <a
                  href="#quantumLogsSec"
                  className="btn btn-sm"
                  style={{
                    fontSize: '11px',
                    padding: '5px 12px',
                    borderColor: 'rgba(180, 140, 232, 0.4)',
                    color: '#b48ce8',
                    background: 'rgba(180, 140, 232, 0.08)',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '6px',
                    cursor: 'pointer',
                    textDecoration: 'none'
                  }}
                  title="Перейти к истории срезов, журналу и экспорту в CSV"
                >
                  <span>📜 Журнал & CSV</span>
                </a>
              </div>

            </div>

            {/* RIGHT: Tier Information & Progress Metrics */}
            <div style={{ width: '100%', minWidth: 0, boxSizing: 'border-box' }}>
              
              {/* Badge & Code */}
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px', marginBottom: '12px' }}>
                <div style={{ display: 'flex', alignItems: 'center', flexWrap: 'wrap', gap: '8px' }}>
                  <button
                    type="button"
                    onClick={() => setIsInsightOpen(true)}
                    className="badge"
                    style={{
                      borderColor: `${scoreTier.color}60`,
                      color: scoreTier.color,
                      background: `${scoreTier.color}15`,
                      fontSize: '10.5px',
                      fontFamily: 'var(--font-mono)',
                      padding: '3px 8px',
                      cursor: 'pointer',
                      borderWidth: '1px'
                    }}
                    title="Нажмите для просмотра аналитики уровней"
                  >
                    {scoreTier.code} ↗
                  </button>
                  <span style={{ fontSize: '10.5px', color: 'var(--mut)', fontFamily: 'var(--font-mono)' }}>
                    Синхронизировано: {new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>

                <button
                  type="button"
                  onClick={() => setIsInsightOpen(true)}
                  style={{
                    background: 'transparent',
                    border: 'none',
                    padding: 0,
                    fontSize: '11.5px',
                    color: 'var(--cyan)',
                    fontFamily: 'var(--font-mono)',
                    cursor: 'pointer',
                    textDecoration: 'underline',
                    textUnderlineOffset: '3px'
                  }}
                >
                  Аналитика: <b style={{ color: '#fff' }}>{pillars.filter(p => p.completed).length} / 5 столпов</b>
                </button>
              </div>

              {/* Big Tier Title */}
              <h3 style={{ fontFamily: 'var(--font-display)', fontSize: 'clamp(18px, 3.5vw, 22px)', color: scoreTier.textColor, margin: '0 0 8px 0', textShadow: `0 0 16px ${scoreTier.color}80`, letterSpacing: '0.01em', wordBreak: 'break-word' }}>
                {scoreTier.name}
              </h3>

              {/* Description lead */}
              <p style={{ fontSize: '13px', color: 'var(--txt-dim)', lineHeight: '1.65', margin: '0 0 16px 0', wordBreak: 'break-word' }}>
                {scoreTier.desc}
              </p>

              {/* Progress Bar with 5 Distinct Segments */}
              <div style={{ marginBottom: '16px', width: '100%' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '4px', fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', marginBottom: '6px' }}>
                  <span>Квантовое наполнение матрицы:</span>
                  <span style={{ color: scoreTier.color, fontWeight: 700 }}>{totalScore} / 100 БАЛЛОВ</span>
                </div>

                <div style={{ width: '100%', height: '10px', background: 'rgba(0,0,0,0.5)', borderRadius: '5px', overflow: 'hidden', border: '1px solid rgba(255,255,255,0.1)', display: 'flex', gap: '2px', padding: '1px', boxSizing: 'border-box' }}>
                  {pillars.map((p, idx) => (
                    <div
                      key={p.id}
                      style={{
                        flex: 1,
                        height: '100%',
                        borderRadius: '3px',
                        background: p.completed 
                          ? p.color 
                          : p.currentProgress > 0 
                            ? `linear-gradient(90deg, ${p.color}80 ${p.currentProgress}%, transparent 0%)`
                            : 'rgba(255,255,255,0.05)',
                        boxShadow: p.completed ? `0 0 8px ${p.color}` : 'none',
                        transition: 'all 0.4s ease'
                      }}
                      title={`${p.title}: ${p.scoreContributed} / ${p.weight}%`}
                    />
                  ))}
                </div>
              </div>

              {/* Dynamic Theme Sync Bar */}
              <div 
                style={{ 
                  marginBottom: '16px', 
                  padding: '10px 14px', 
                  background: 'rgba(0,0,0,0.35)', 
                  borderRadius: '10px', 
                  border: `1px solid ${scoreTier.color}35`, 
                  display: 'flex', 
                  flexDirection: 'column', 
                  gap: '8px' 
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '11px', fontFamily: 'var(--font-mono)' }}>
                    <span>🎨</span>
                    <span style={{ fontWeight: 700, color: '#fff' }}>Палитра интерфейса:</span>
                    <span style={{ color: scoreTier.color, fontWeight: 600 }}>
                      {isThemeAutoSync ? '⚡ Авто-резонанс поля' : '🎯 Фиксация частоты'}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: '6px' }}>
                    <button
                      type="button"
                      onClick={handleToggleAutoTheme}
                      className="btn btn-sm"
                      style={{
                        fontSize: '10px',
                        padding: '3px 8px',
                        borderColor: isThemeAutoSync ? scoreTier.color : 'rgba(255,255,255,0.15)',
                        color: isThemeAutoSync ? '#fff' : 'var(--mut)',
                        background: isThemeAutoSync ? `${scoreTier.color}30` : 'transparent',
                        cursor: 'pointer'
                      }}
                      title="Автоматически переключать палитру при изменении суточного индекса когерентности"
                    >
                      {isThemeAutoSync ? '⚡ Авто-резонанс ВКЛ' : 'Включить Авто'}
                    </button>

                    <button
                      type="button"
                      onClick={() => window.dispatchEvent(new CustomEvent('quantum:openThemeSwitcher'))}
                      className="btn btn-sm"
                      style={{
                        fontSize: '10px',
                        padding: '3px 8px',
                        borderColor: 'rgba(92,214,232,0.4)',
                        color: 'var(--cyan2)',
                        background: 'rgba(92,214,232,0.08)',
                        cursor: 'pointer'
                      }}
                      title="Открыть полный селектор частотных палитр [T]"
                    >
                      Все частоты [T] ↗
                    </button>
                  </div>
                </div>

                {/* Quick Phase Chips */}
                <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                  {[
                    { id: 'phase_1_432', label: 'I · 432 Гц', color: '#3a86ff' },
                    { id: 'phase_2_528', label: 'II · 528 Гц', color: '#9d4edd' },
                    { id: 'phase_3_639', label: 'III · 639 Гц', color: '#00f0ff' },
                    { id: 'phase_4_741', label: 'IV · 741 Гц', color: '#f59e0b' },
                    { id: 'phase_5_963', label: 'V · 963 Гц', color: '#ffd700' },
                    { id: 'schumann_7_83', label: 'Гея · 7.83 Гц', color: '#10b981' }
                  ].map(p => {
                    const isSelected = activeThemeId === p.id;
                    return (
                      <button
                        key={p.id}
                        type="button"
                        onClick={() => handleSelectPhaseTheme(p.id)}
                        style={{
                          padding: '3px 8px',
                          borderRadius: '4px',
                          fontSize: '10px',
                          fontFamily: 'var(--font-mono)',
                          fontWeight: 700,
                          cursor: 'pointer',
                          border: `1px solid ${isSelected ? p.color : 'rgba(255,255,255,0.12)'}`,
                          background: isSelected ? `${p.color}25` : 'rgba(0,0,0,0.3)',
                          color: isSelected ? '#ffffff' : p.color,
                          boxShadow: isSelected ? `0 0 10px ${p.color}40` : 'none',
                          display: 'inline-flex',
                          alignItems: 'center',
                          gap: '4px',
                          transition: 'all 0.2s ease'
                        }}
                      >
                        <span style={{ width: '6px', height: '6px', borderRadius: '50%', background: p.color, display: 'inline-block' }} />
                        <span>{p.label}</span>
                        {isSelected && <span>✓</span>}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* 100% Superposition Reward Banner */}
              {totalScore >= 100 ? (
                <div
                  style={{
                    padding: '12px 16px',
                    borderRadius: '8px',
                    border: '1px solid rgba(255,215,0,0.4)',
                    background: 'linear-gradient(90deg, rgba(255,215,0,0.15), rgba(232,180,90,0.08))',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center',
                    flexWrap: 'wrap',
                    gap: '10px'
                  }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                    <span style={{ fontSize: '20px' }}>👑</span>
                    <div>
                      <div style={{ fontSize: '12.5px', fontWeight: 700, color: '#fff' }}>
                        100% Сонастройка достигнута!
                      </div>
                      <div style={{ fontSize: '10.5px', color: 'var(--gold2)' }}>
                        Поле дня полностью сбалансировано и защищено
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={claimDailyBonus}
                    disabled={claimedDailyBonus}
                    className="btn gold"
                    style={{
                      padding: '6px 14px',
                      fontSize: '11px',
                      fontWeight: 700,
                      boxShadow: claimedDailyBonus ? 'none' : '0 0 16px rgba(232,180,90,0.4)',
                      opacity: claimedDailyBonus ? 0.7 : 1,
                      cursor: claimedDailyBonus ? 'default' : 'pointer'
                    }}
                  >
                    {claimedDailyBonus ? '✓ Бонус получен (+50 ◈)' : '✦ Забрать бонус (+50 ◈)'}
                  </button>
                </div>
              ) : (
                <div style={{ fontSize: '11.5px', color: 'var(--mut)', display: 'flex', alignItems: 'flex-start', gap: '8px', background: 'rgba(255,255,255,0.03)', padding: '8px 12px', borderRadius: '6px', border: '1px solid rgba(255,255,255,0.06)' }}>
                  <span style={{ fontSize: '14px', lineHeight: 1 }}>💡</span>
                  <span style={{ flex: 1, lineHeight: '1.45', wordBreak: 'break-word' }}>
                    Выполните оставшиеся практики для разблокировки суточного квантового бонуса (+50 ◈)
                  </span>
                </div>
              )}

            </div>

          </div>

        </div>

        {/* 5 Pillars Detailed Interactive Grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px' }}>
          {pillars.map((p) => {
            return (
              <div
                key={p.id}
                className="sigil-frame"
                style={{
                  padding: '18px 16px',
                  borderTop: `3px solid ${p.color}`,
                  background: p.completed 
                    ? 'linear-gradient(180deg, rgba(14,24,42,0.9) 0%, rgba(8,14,26,0.95) 100%)' 
                    : 'linear-gradient(180deg, rgba(10,18,32,0.7) 0%, rgba(6,10,20,0.85) 100%)',
                  display: 'flex',
                  flexDirection: 'column',
                  justifyContent: 'space-between',
                  gap: '12px',
                  transition: 'transform 0.2s ease, border-color 0.2s ease',
                  boxShadow: p.completed ? `0 8px 24px rgba(0,0,0,0.4), 0 0 14px ${p.color}20` : 'none'
                }}
              >
                <div>
                  {/* Top Icon & Points */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontSize: '20px' }}>{p.icon}</span>
                    <span
                      style={{
                        fontFamily: 'var(--font-mono)',
                        fontSize: '11px',
                        fontWeight: 700,
                        padding: '2px 7px',
                        borderRadius: '4px',
                        border: `1px solid ${p.completed ? p.color : 'rgba(255,255,255,0.1)'}`,
                        color: p.completed ? p.color : 'var(--mut)',
                        background: p.completed ? `${p.color}15` : 'rgba(0,0,0,0.3)'
                      }}
                    >
                      {p.completed ? `+${p.weight}% ✓` : `${p.scoreContributed} / ${p.weight}%`}
                    </span>
                  </div>

                  {/* Title & Category */}
                  <div style={{ fontSize: '10px', color: 'var(--dim)', fontFamily: 'var(--font-mono)', textTransform: 'uppercase', letterSpacing: '0.08em', marginBottom: '3px' }}>
                    {p.category}
                  </div>
                  <h4 style={{ fontFamily: 'var(--font-display)', fontSize: '13.5px', color: p.completed ? '#fff' : 'var(--txt-dim)', margin: '0 0 6px 0', lineHeight: '1.4' }}>
                    {p.title}
                  </h4>

                  {/* Status text */}
                  <div style={{ fontSize: '11.5px', color: p.completed ? 'var(--teal)' : 'var(--mut)', lineHeight: '1.5' }}>
                    {p.statusText}
                  </div>
                </div>

                {/* Bottom Action & Frequency Palette Sync Buttons */}
                <div style={{ borderTop: '1px solid rgba(255,255,255,0.06)', paddingTop: '10px', display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    onClick={(e) => handleSyncPillarFrequency(e, p)}
                    className="btn btn-sm"
                    style={{
                      padding: '5px 8px',
                      fontSize: '10.5px',
                      fontFamily: 'var(--font-mono)',
                      borderColor: `${p.color}40`,
                      color: p.color,
                      background: 'rgba(0,0,0,0.3)',
                      cursor: 'pointer',
                      flexShrink: 0
                    }}
                    title={`Синхронизировать палитру UI с резонансом ${p.hz} Гц`}
                  >
                    🎨 {p.hz} Гц
                  </button>

                  <a
                    href={p.actionHref}
                    onClick={(e) => handleQuickAction(e, p)}
                    className="btn btn-sm"
                    style={{
                      flex: 1,
                      padding: '5px 0',
                      fontSize: '11px',
                      textAlign: 'center',
                      borderColor: p.completed ? `${p.color}40` : 'rgba(255,255,255,0.15)',
                      color: p.completed ? p.color : 'var(--txt-dim)',
                      background: p.completed ? `${p.color}10` : 'transparent',
                      textDecoration: 'none',
                      display: 'block'
                    }}
                  >
                    {p.completed ? '✓ Выполнено' : `→ ${p.actionLabel}`}
                  </a>
                </div>
              </div>
            );
          })}
        </div>

        {/* Alignment Insight Modal Component */}
        <AlignmentInsightModal
          isOpen={isInsightOpen}
          onClose={() => setIsInsightOpen(false)}
          pillars={pillars}
          totalScore={totalScore}
          resonantHz={resonantHz}
          scoreTier={scoreTier}
          onPlayHarmonic={playHarmonicSound}
          isAudible={isAudible}
          onClaimBonus={claimDailyBonus}
          claimedDailyBonus={claimedDailyBonus}
        />

      </div>
    </section>
  );
};
