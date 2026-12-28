import React, { useState, useEffect, useRef } from 'react';
import { Activity, Heart, Zap, Shield, Sparkles, RefreshCw, Info } from 'lucide-react';
import { BreathLogEntry } from './BreathingHistory';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export const BreathingAutonomicBalance: React.FC<{
  logs?: BreathLogEntry[];
}> = ({ logs = [] }) => {
  const [tapTimes, setTapTimes] = useState<number[]>([]);
  const [tapBpm, setTapBpm] = useState<number | null>(null);
  const [tapHrv, setTapHrv] = useState<number | null>(null);
  const [tapCoherence, setTapCoherence] = useState<number | null>(null);
  const [isTapping, setIsTapping] = useState<boolean>(false);

  // Compute aggregate autonomic balance from historic logs
  let avgCoherence = 85;
  let totalSessions = logs.length;
  let estimatedParasympathetic = 60; // default healthy baseline %
  let estimatedSympathetic = 40;
  let stressIndex = 'Низкий (Оптимальный баланс)';
  let stressColor = '#4fd1c5';

  if (logs.length > 0) {
    const scores = logs.filter(l => typeof l.coherenceScore === 'number').map(l => l.coherenceScore as number);
    if (scores.length > 0) {
      avgCoherence = Math.round(scores.reduce((a, b) => a + b, 0) / scores.length);
    }
    estimatedParasympathetic = Math.min(95, Math.max(20, Math.round(avgCoherence * 0.85 + (totalSessions > 5 ? 10 : 0))));
    estimatedSympathetic = 100 - estimatedParasympathetic;

    if (estimatedParasympathetic >= 70) {
      stressIndex = 'Глубокое восстановление (Ваготония)';
      stressColor = '#9f7aea';
    } else if (estimatedParasympathetic >= 50) {
      stressIndex = 'Оптимальный эустресс (Нормотония)';
      stressColor = '#4fd1c5';
    } else {
      stressIndex = 'Симпатическое напряжение (Стресс)';
      stressColor = '#ed8936';
    }
  }

  // Tap Heart Rhythm Estimator logic
  const handlePulseTap = () => {
    const now = Date.now();
    const newTaps = [...tapTimes, now].slice(-12);
    setTapTimes(newTaps);
    setIsTapping(true);

    bioacousticEngine.playInsightChime(528);

    if (newTaps.length >= 3) {
      const intervals: number[] = [];
      for (let i = 1; i < newTaps.length; i++) {
        intervals.push(newTaps[i] - newTaps[i - 1]);
      }
      const avgInterval = intervals.reduce((a, b) => a + b, 0) / intervals.length;
      const bpm = Math.round(60000 / avgInterval);

      // Simple RMSSD estimator from successive differences
      let diffSum = 0;
      for (let i = 1; i < intervals.length; i++) {
        diffSum += Math.pow(intervals[i] - intervals[i - 1], 2);
      }
      const rmssd = intervals.length > 1 ? Math.round(Math.sqrt(diffSum / (intervals.length - 1))) : 45;
      const coherence = Math.min(100, Math.max(30, Math.round(100 - Math.abs(bpm - 60) * 1.2 + Math.min(30, rmssd * 0.4))));

      setTapBpm(bpm);
      setTapHrv(rmssd);
      setTapCoherence(coherence);
    }
  };

  const handleResetTap = () => {
    setTapTimes([]);
    setTapBpm(null);
    setTapHrv(null);
    setTapCoherence(null);
    setIsTapping(false);
  };

  return (
    <div 
      style={{
        background: 'linear-gradient(135deg, rgba(14, 24, 40, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
        border: '1px solid rgba(159, 122, 234, 0.3)',
        borderRadius: '16px',
        padding: '24px',
        marginTop: '24px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>⚖️</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--gold2)' }}>
              Индекс Вегетативного Баланса & Оптический Тап-Датчик Ритма
            </h3>
          </div>
          <div style={{ fontSize: '12.5px', color: '#a0aec0', marginTop: '4px' }}>
            Оценка симпатического тонуса (действие/стресс) и парасимпатической регенерации (блуждающий нерв / покой).
          </div>
        </div>
      </div>

      {/* Balance Visual Bars & Tap Estimator */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {/* AUTONOMIC GAUGES */}
        <div style={{ background: 'rgba(10, 20, 35, 0.8)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '14px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Shield size={16} style={{ color: '#4fd1c5' }} />
            <span>Вегетативный Профиль Оператора</span>
          </div>

          {/* Status Pill */}
          <div style={{ background: 'rgba(255,255,255,0.05)', padding: '10px 14px', borderRadius: '8px', border: `1px solid ${stressColor}`, marginBottom: '16px' }}>
            <div style={{ fontSize: '11px', color: '#a0aec0' }}>СОСТОЯНИЕ НЕРВНОЙ СИСТЕМЫ:</div>
            <div style={{ fontSize: '14px', fontWeight: 700, color: stressColor, marginTop: '2px' }}>
              {stressIndex}
            </div>
          </div>

          {/* Parasympathetic Bar */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span style={{ color: '#9f7aea' }}>🧘 Парасимпатика (Покой / Регенерация):</span>
              <span style={{ fontWeight: 700, color: '#9f7aea' }}>{estimatedParasympathetic}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${estimatedParasympathetic}%`, height: '100%', background: '#9f7aea' }} />
            </div>
          </div>

          {/* Sympathetic Bar */}
          <div style={{ marginBottom: '14px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', marginBottom: '6px' }}>
              <span style={{ color: '#ed8936' }}>⚡ Симпатика (Фокус / Тонус / Драйв):</span>
              <span style={{ fontWeight: 700, color: '#ed8936' }}>{estimatedSympathetic}%</span>
            </div>
            <div style={{ width: '100%', height: '8px', background: 'rgba(255,255,255,0.1)', borderRadius: '4px', overflow: 'hidden' }}>
              <div style={{ width: `${estimatedSympathetic}%`, height: '100%', background: '#ed8936' }} />
            </div>
          </div>

          <div style={{ fontSize: '11.5px', color: '#a0aec0', marginTop: '10px', fontStyle: 'italic' }}>
            * Рассчитано на основе {totalSessions} дыхательных сессий и средней когерентности {avgCoherence}%.
          </div>
        </div>

        {/* TAP HEART RHYTHM ESTIMATOR */}
        <div style={{ background: 'rgba(10, 20, 35, 0.8)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(232, 180, 90, 0.25)', display: 'flex', flexDirection: 'column', alignItems: 'center', textAlign: 'center' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gold2)', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Heart size={16} style={{ color: '#e53e3e' }} />
            <span>Тап-Замер Пульса & Вариабельности</span>
          </div>

          <div style={{ fontSize: '11.5px', color: '#cbd5e0', marginBottom: '16px' }}>
            Приложите палец к сонной артерии или запястью и нажимайте на кнопку в такт каждому удару сердца.
          </div>

          {/* Big Tap Button */}
          <button
            type="button"
            onClick={handlePulseTap}
            style={{
              width: '110px',
              height: '110px',
              borderRadius: '50%',
              background: 'radial-gradient(circle, #e53e3e 0%, #9b2c2c 100%)',
              border: '4px solid rgba(255,255,255,0.3)',
              boxShadow: '0 0 25px rgba(229, 62, 62, 0.5)',
              color: '#fff',
              fontSize: '32px',
              cursor: 'pointer',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              userSelect: 'none',
              transition: 'transform 0.1s ease',
              marginBottom: '14px'
            }}
            onMouseDown={(e) => e.currentTarget.style.transform = 'scale(0.92)'}
            onMouseUp={(e) => e.currentTarget.style.transform = 'scale(1)'}
          >
            <span>❤️</span>
            <span style={{ fontSize: '11px', fontWeight: 800, textTransform: 'uppercase' }}>ТАП</span>
          </button>

          {/* Tap Results */}
          {tapBpm ? (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', width: '100%' }}>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '8px' }}>
                <div style={{ fontSize: '10px', color: '#a0aec0' }}>ПУЛЬС</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#e53e3e' }}>{tapBpm} уд</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '8px' }}>
                <div style={{ fontSize: '10px', color: '#a0aec0' }}>ВСР (RMSSD)</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#4fd1c5' }}>{tapHrv} мс</div>
              </div>
              <div style={{ background: 'rgba(0,0,0,0.3)', padding: '8px', borderRadius: '8px' }}>
                <div style={{ fontSize: '10px', color: '#a0aec0' }}>КОГЕРЕНТНОСТЬ</div>
                <div style={{ fontSize: '15px', fontWeight: 800, color: '#ecc94b' }}>{tapCoherence}%</div>
              </div>
            </div>
          ) : (
            <div style={{ fontSize: '11px', color: '#718096' }}>
              Сделайте 4-6 нажатий в такт пульсу для расчёта...
            </div>
          )}

          {isTapping && (
            <button
              type="button"
              onClick={handleResetTap}
              style={{ background: 'transparent', border: 'none', color: '#a0aec0', fontSize: '11px', marginTop: '10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '4px' }}
            >
              <RefreshCw size={11} />
              <span>Сбросить замер</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
