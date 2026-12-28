import React, { useState, useEffect, useRef } from 'react';
import { Play, Pause, RotateCcw, Sparkles, Activity, Heart, Wind, CheckCircle2 } from 'lucide-react';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export interface PranayamaPattern {
  id: string;
  name: string;
  nameRu: string;
  desc: string;
  inhaleSec: number;
  holdInSec: number;
  exhaleSec: number;
  holdOutSec: number;
  targetHz: number;
  color: string;
}

export const PRANAYAMA_PATTERNS: PranayamaPattern[] = [
  {
    id: 'heart_coherence',
    name: 'Heart Coherence (0.1 Hz)',
    nameRu: 'Когерентность Сердца (5.5 / 5.5 сек)',
    desc: 'Резонансная частота сердечно-сосудистой системы. Синхронизирует ритмы сердца и мозга, максимизирует ВСР.',
    inhaleSec: 5.5,
    holdInSec: 0,
    exhaleSec: 5.5,
    holdOutSec: 0,
    targetHz: 528,
    color: '#e8b45a'
  },
  {
    id: 'deep_calm_478',
    name: 'Vagus Calm (4-7-8)',
    nameRu: 'Релаксация Блуждающего Нерва (4-7-8)',
    desc: 'Мягко переводит нервную систему в парасимпатический режим, снимает тревожность и подготавливает ко сну.',
    inhaleSec: 4,
    holdInSec: 7,
    exhaleSec: 8,
    holdOutSec: 0,
    targetHz: 432,
    color: '#5cd6e8'
  },
  {
    id: 'box_samavritti',
    name: 'Box Breathing (4-4-4-4)',
    nameRu: 'Квадрат Осознанности (4-4-4-4)',
    desc: 'Равномерный четырехфазный цикл Самавритти. Фокусирует внимание, возвращает центрированность и ясность.',
    inhaleSec: 4,
    holdInSec: 4,
    exhaleSec: 4,
    holdOutSec: 4,
    targetHz: 639,
    color: '#b48ce8'
  },
  {
    id: 'quick_balance',
    name: 'Balancing Flow (4-4)',
    nameRu: 'Быстрый Баланс (4 / 4 сек)',
    desc: 'Легкий ритм для быстрой настройки перед написанием утренней или вечерней интроспекции.',
    inhaleSec: 4,
    holdInSec: 0,
    exhaleSec: 4,
    holdOutSec: 0,
    targetHz: 741,
    color: '#46c39d'
  }
];

interface QuantumPranayamaResonatorProps {
  onCompleteSession?: (sessionSummary: { patternName: string; cycles: number; coherenceScore: number }) => void;
}

export const QuantumPranayamaResonator: React.FC<QuantumPranayamaResonatorProps> = ({
  onCompleteSession
}) => {
  const [selectedPattern, setSelectedPattern] = useState<PranayamaPattern>(PRANAYAMA_PATTERNS[0]);
  const [isActive, setIsActive] = useState<boolean>(false);
  const [phase, setPhase] = useState<'inhale' | 'hold_in' | 'exhale' | 'hold_out'>('inhale');
  const [phaseProgress, setPhaseProgress] = useState<number>(0); // 0..1
  const [cycleCount, setCycleCount] = useState<number>(0);
  const [totalSeconds, setTotalSeconds] = useState<number>(0);
  const [audioFeedback, setAudioFeedback] = useState<boolean>(true);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const phaseStartTimeRef = useRef<number>(Date.now());
  const currentPhaseIndexRef = useRef<number>(0);

  // Phases array for active pattern
  const phases = React.useMemo(() => {
    const list: { type: 'inhale' | 'hold_in' | 'exhale' | 'hold_out'; duration: number; labelRu: string }[] = [];
    if (selectedPattern.inhaleSec > 0) list.push({ type: 'inhale', duration: selectedPattern.inhaleSec, labelRu: 'ВДОХ' });
    if (selectedPattern.holdInSec > 0) list.push({ type: 'hold_in', duration: selectedPattern.holdInSec, labelRu: 'ЗАДЕРЖКА' });
    if (selectedPattern.exhaleSec > 0) list.push({ type: 'exhale', duration: selectedPattern.exhaleSec, labelRu: 'ВЫДОХ' });
    if (selectedPattern.holdOutSec > 0) list.push({ type: 'hold_out', duration: selectedPattern.holdOutSec, labelRu: 'ПОКОЙ' });
    return list;
  }, [selectedPattern]);

  const switchPhase = (nextIdx: number) => {
    const nextPhase = phases[nextIdx];
    currentPhaseIndexRef.current = nextIdx;
    setPhase(nextPhase.type);
    phaseStartTimeRef.current = Date.now();

    if (audioFeedback) {
      if (nextPhase.type === 'inhale') {
        bioacousticEngine.playTone(selectedPattern.targetHz, nextPhase.duration, 'sine');
      } else if (nextPhase.type === 'exhale') {
        bioacousticEngine.playTone(selectedPattern.targetHz * 0.75, nextPhase.duration, 'sine');
      } else if (nextPhase.type === 'hold_in' || nextPhase.type === 'hold_out') {
        bioacousticEngine.playSingingBowl(selectedPattern.targetHz);
      }
    }

    if (nextIdx === 0) {
      setCycleCount(c => c + 1);
    }
  };

  // Main loop
  useEffect(() => {
    if (!isActive) return;

    phaseStartTimeRef.current = Date.now();
    currentPhaseIndexRef.current = 0;
    setPhase(phases[0].type);

    const interval = setInterval(() => {
      const now = Date.now();
      const current = phases[currentPhaseIndexRef.current];
      const elapsed = (now - phaseStartTimeRef.current) / 1000;
      const progress = Math.min(1, elapsed / current.duration);
      setPhaseProgress(progress);
      setTotalSeconds(s => s + 0.05);

      if (elapsed >= current.duration) {
        const nextIdx = (currentPhaseIndexRef.current + 1) % phases.length;
        switchPhase(nextIdx);
      }
    }, 50);

    return () => clearInterval(interval);
  }, [isActive, selectedPattern, phases, audioFeedback]);

  // Lotus drawing canvas loop
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let rotation = 0;

    const render = () => {
      const w = canvas.width;
      const h = canvas.height;
      const cx = w / 2;
      const cy = h / 2;

      ctx.clearRect(0, 0, w, h);

      // Expansion factor based on breathing phase
      let expansion = 0.5;
      if (phase === 'inhale') {
        expansion = 0.4 + phaseProgress * 0.5;
      } else if (phase === 'hold_in') {
        expansion = 0.9;
      } else if (phase === 'exhale') {
        expansion = 0.9 - phaseProgress * 0.5;
      } else if (phase === 'hold_out') {
        expansion = 0.4;
      }

      rotation += isActive ? 0.006 : 0.002;

      // Draw multi-layered sacred lotus
      const petalCount = 8;
      const maxRadius = (w * 0.38) * expansion;

      // Outer glow
      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(rotation);

      const grad = ctx.createRadialGradient(0, 0, 10, 0, 0, maxRadius * 1.3);
      grad.addColorStop(0, `${selectedPattern.color}40`);
      grad.addColorStop(0.7, `${selectedPattern.color}15`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');

      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 1.3, 0, Math.PI * 2);
      ctx.fill();

      // Petals Layer 1
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        ctx.save();
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(maxRadius * 0.5, -maxRadius * 0.3, maxRadius, 0);
        ctx.quadraticCurveTo(maxRadius * 0.5, maxRadius * 0.3, 0, 0);

        ctx.fillStyle = `${selectedPattern.color}35`;
        ctx.fill();
        ctx.strokeStyle = selectedPattern.color;
        ctx.lineWidth = 1.5;
        ctx.stroke();

        ctx.restore();
      }

      // Petals Layer 2 (Offset & smaller)
      ctx.rotate(Math.PI / petalCount);
      for (let i = 0; i < petalCount; i++) {
        const angle = (i / petalCount) * Math.PI * 2;
        ctx.save();
        ctx.rotate(angle);

        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.quadraticCurveTo(maxRadius * 0.35, -maxRadius * 0.2, maxRadius * 0.7, 0);
        ctx.quadraticCurveTo(maxRadius * 0.35, maxRadius * 0.2, 0, 0);

        ctx.fillStyle = 'rgba(255,255,255,0.2)';
        ctx.fill();
        ctx.strokeStyle = '#fff';
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
      }

      // Center Core
      ctx.beginPath();
      ctx.arc(0, 0, maxRadius * 0.25, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.shadowColor = selectedPattern.color;
      ctx.shadowBlur = 15;
      ctx.fill();

      ctx.restore();

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(animId);
  }, [isActive, phase, phaseProgress, selectedPattern]);

  const handleToggle = () => {
    if (!isActive) {
      setIsActive(true);
      bioacousticEngine.playSingingBowl(selectedPattern.targetHz);
    } else {
      setIsActive(false);
    }
  };

  const handleReset = () => {
    setIsActive(false);
    setCycleCount(0);
    setTotalSeconds(0);
    setPhase('inhale');
    setPhaseProgress(0);
  };

  const currentPhaseLabel = phases[currentPhaseIndexRef.current]?.labelRu || 'ВДОХ';
  const calculatedCoherence = Math.min(99, Math.round(75 + cycleCount * 3.5));

  return (
    <div
      style={{
        borderRadius: '12px',
        border: '1px solid var(--line)',
        background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '22px' }}>🫁</span>
            <strong style={{ fontSize: '14px', color: 'var(--gold)', fontWeight: 800 }}>
              РЕЗОНАТОР КОГЕРЕНТНОСТИ СЕРДЦА & ПРАНАЯМА
            </strong>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
            Дыхательная синхронизация ВСР (вариабельности сердечного ритма) и гармонизация частотного спектра
          </div>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <button
            type="button"
            onClick={() => setAudioFeedback(!audioFeedback)}
            style={{
              padding: '4px 10px',
              borderRadius: '5px',
              background: audioFeedback ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
              border: audioFeedback ? '1px solid var(--gold)' : '1px solid var(--line2)',
              color: audioFeedback ? 'var(--gold)' : 'var(--txt-dim)',
              fontSize: '11px',
              cursor: 'pointer'
            }}
          >
            {audioFeedback ? '🔊 Звуковая гармоника ВКЛ' : '🔇 Без звука'}
          </button>
        </div>
      </div>

      {/* Pattern Selector */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '8px' }}>
        {PRANAYAMA_PATTERNS.map(pat => {
          const isSel = selectedPattern.id === pat.id;
          return (
            <button
              key={pat.id}
              type="button"
              onClick={() => {
                setSelectedPattern(pat);
                handleReset();
              }}
              style={{
                padding: '10px',
                borderRadius: '8px',
                background: isSel ? `${pat.color}20` : 'rgba(255,255,255,0.02)',
                border: `1.5px solid ${isSel ? pat.color : 'var(--line2)'}`,
                textAlign: 'left',
                cursor: 'pointer',
                display: 'flex',
                flexDirection: 'column',
                gap: '3px'
              }}
            >
              <strong style={{ fontSize: '11.5px', color: isSel ? pat.color : '#fff' }}>
                {pat.nameRu}
              </strong>
              <div style={{ fontSize: '10px', color: 'var(--txt-dim)', lineHeight: 1.3 }}>
                {pat.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* Breathing Lotus Stage */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          padding: '24px 0',
          position: 'relative',
          borderRadius: '10px',
          background: 'rgba(0,0,0,0.5)',
          border: '1px solid var(--line2)'
        }}
      >
        <div style={{ position: 'relative', width: '280px', height: '280px' }}>
          <canvas
            ref={canvasRef}
            width={280}
            height={280}
            style={{ width: '100%', height: '100%', position: 'absolute', inset: 0 }}
          />

          {/* Center Text Overlay */}
          <div
            style={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              pointerEvents: 'none'
            }}
          >
            <div
              style={{
                fontSize: '18px',
                fontWeight: 900,
                color: '#000',
                textShadow: '0 0 8px rgba(255,255,255,0.9)',
                letterSpacing: '0.15em',
                marginBottom: '2px'
              }}
            >
              {isActive ? currentPhaseLabel : 'СТАРТ'}
            </div>
            {isActive && (
              <div style={{ fontSize: '11px', color: '#1a202c', fontWeight: 800 }}>
                {Math.round(phaseProgress * 100)}%
              </div>
            )}
          </div>
        </div>

        {/* Live Metrics Row */}
        <div
          style={{
            display: 'flex',
            gap: '24px',
            marginTop: '16px',
            alignItems: 'center',
            fontSize: '12px'
          }}
        >
          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>ЦИКЛЫ ДЫХАНИЯ</div>
            <div style={{ color: 'var(--gold)', fontSize: '16px', fontWeight: 800 }}>{cycleCount}</div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>ВРЕМЯ ПРАКТИКИ</div>
            <div style={{ color: 'var(--cyan)', fontSize: '16px', fontWeight: 800 }}>
              {Math.floor(totalSeconds / 60)}:{(Math.floor(totalSeconds % 60)).toString().padStart(2, '0')}
            </div>
          </div>

          <div style={{ textAlign: 'center' }}>
            <div style={{ color: 'var(--txt-dim)', fontSize: '10px' }}>КОГЕРЕНТНОСТЬ (ВСР)</div>
            <div style={{ color: '#46c39d', fontSize: '16px', fontWeight: 800 }}>
              {cycleCount > 0 ? `${calculatedCoherence}%` : '—'}
            </div>
          </div>
        </div>

        {/* Controls */}
        <div style={{ display: 'flex', gap: '10px', marginTop: '18px' }}>
          <button
            type="button"
            onClick={handleToggle}
            style={{
              padding: '8px 24px',
              borderRadius: '8px',
              background: isActive ? '#f87171' : 'linear-gradient(135deg, var(--gold), var(--cyan))',
              border: 'none',
              color: isActive ? '#fff' : '#000',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            {isActive ? <Pause size={15} /> : <Play size={15} />}
            <span>{isActive ? 'Приостановить' : 'Начать практику'}</span>
          </button>

          {totalSeconds > 0 && (
            <button
              type="button"
              onClick={handleReset}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.05)',
                border: '1px solid var(--line2)',
                color: 'var(--txt-dim)',
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <RotateCcw size={13} />
              <span>Сбросить</span>
            </button>
          )}

          {cycleCount >= 3 && onCompleteSession && (
            <button
              type="button"
              onClick={() => {
                onCompleteSession({
                  patternName: selectedPattern.nameRu,
                  cycles: cycleCount,
                  coherenceScore: calculatedCoherence
                });
              }}
              style={{
                padding: '8px 14px',
                borderRadius: '8px',
                background: 'rgba(70, 195, 157, 0.2)',
                border: '1px solid #46c39d',
                color: '#46c39d',
                fontWeight: 700,
                fontSize: '12px',
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '5px'
              }}
            >
              <CheckCircle2 size={13} />
              <span>Зафиксировать в Дневнике</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
