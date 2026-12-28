import React, { useState, useEffect, useRef } from 'react';
import { Timer, Play, Square, Award, TrendingUp, CheckCircle, Info, RotateCcw } from 'lucide-react';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export interface BoltTestRecord {
  id: string;
  timestamp: string;
  type: 'bolt' | 'shtange' | 'genchi';
  seconds: number;
  scoreLevelRu: string;
  color: string;
  co2ToleranceRating: string;
}

const STORAGE_BOLT_HISTORY_KEY = 'qb_bolt_tests_history';

export const BreathingBoltTest: React.FC = () => {
  const [testType, setTestType] = useState<'bolt' | 'shtange' | 'genchi'>('bolt');
  const [isRunning, setIsRunning] = useState<boolean>(false);
  const [elapsed, setElapsed] = useState<number>(0);
  const [history, setHistory] = useState<BoltTestRecord[]>([]);
  const [lastResult, setLastResult] = useState<BoltTestRecord | null>(null);

  const timerRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_BOLT_HISTORY_KEY);
      if (raw) setHistory(JSON.parse(raw));
    } catch (_) {}
  }, []);

  const startTest = () => {
    setIsRunning(true);
    setElapsed(0);
    setLastResult(null);
    startTimeRef.current = Date.now();

    bioacousticEngine.playInsightChime(528);

    timerRef.current = window.setInterval(() => {
      const now = Date.now();
      setElapsed(Math.round(((now - startTimeRef.current) / 1000) * 10) / 10);
    }, 100);
  };

  const stopTest = () => {
    if (timerRef.current) clearInterval(timerRef.current);
    setIsRunning(false);

    const seconds = elapsed;
    let scoreLevelRu = 'Базовый';
    let color = '#ecc94b';
    let co2ToleranceRating = 'Средняя';

    if (testType === 'bolt') {
      if (seconds >= 40) {
        scoreLevelRu = 'Высший Мастер Праны';
        color = '#5cd6e8';
        co2ToleranceRating = 'Идеальная (ткани получают 100% O2)';
      } else if (seconds >= 30) {
        scoreLevelRu = 'Отличная Выносливость';
        color = '#4fd1c5';
        co2ToleranceRating = 'Высокая (эффект Бора активен)';
      } else if (seconds >= 20) {
        scoreLevelRu = 'Нормальный Баланс';
        color = '#38a169';
        co2ToleranceRating = 'Удовлетворительная';
      } else if (seconds >= 10) {
        scoreLevelRu = 'Умеренный Дефицит CO2';
        color = '#dd6b20';
        co2ToleranceRating = 'Пониженная (склонность к стрессу)';
      } else {
        scoreLevelRu = 'Хроническая Гипервентиляция';
        color = '#e53e3e';
        co2ToleranceRating = 'Критически низкая';
      }
    } else {
      if (seconds >= 60) {
        scoreLevelRu = 'Мастерская Емкость';
        color = '#5cd6e8';
        co2ToleranceRating = 'Высочайшая';
      } else if (seconds >= 40) {
        scoreLevelRu = 'Хороший Тонус';
        color = '#4fd1c5';
        co2ToleranceRating = 'Высокая';
      } else {
        scoreLevelRu = 'Базовый';
        color = '#ecc94b';
        co2ToleranceRating = 'Средняя';
      }
    }

    const record: BoltTestRecord = {
      id: `bolt_${Date.now()}`,
      timestamp: new Date().toISOString(),
      type: testType,
      seconds,
      scoreLevelRu,
      color,
      co2ToleranceRating
    };

    const updated = [record, ...history].slice(0, 15);
    setHistory(updated);
    setLastResult(record);
    localStorage.setItem(STORAGE_BOLT_HISTORY_KEY, JSON.stringify(updated));

    bioacousticEngine.playSingingBowl(seconds >= 30 ? 741 : 432);
  };

  return (
    <div 
      style={{
        background: 'linear-gradient(135deg, rgba(16, 26, 42, 0.95) 0%, rgba(8, 14, 26, 0.98) 100%)',
        border: '1px solid rgba(92, 214, 232, 0.3)',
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
            <span style={{ fontSize: '24px' }}>⏱️</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--gold2)' }}>
              Тест Углекислотной Устойчивости (BOLT Score & Проба Генчи)
            </h3>
          </div>
          <div style={{ fontSize: '12.5px', color: '#a0aec0', marginTop: '4px' }}>
            Замер контрольной паузы: объективный биомаркер оксигенации клеток и тонуса вегетативной системы.
          </div>
        </div>

        {/* Test Type Selector */}
        <div style={{ display: 'flex', gap: '6px', background: 'rgba(0,0,0,0.3)', padding: '4px', borderRadius: '8px' }}>
          <button
            type="button"
            onClick={() => setTestType('bolt')}
            className={`btn btn-sm ${testType === 'bolt' ? 'gold' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            BOLT (Бутейко)
          </button>
          <button
            type="button"
            onClick={() => setTestType('genchi')}
            className={`btn btn-sm ${testType === 'genchi' ? 'gold' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            Проба Генчи (Выдох)
          </button>
          <button
            type="button"
            onClick={() => setTestType('shtange')}
            className={`btn btn-sm ${testType === 'shtange' ? 'gold' : ''}`}
            style={{ fontSize: '11px', padding: '4px 10px' }}
          >
            Проба Штанге (Вдох)
          </button>
        </div>
      </div>

      {/* Instruction Card */}
      <div style={{ background: 'rgba(15, 30, 48, 0.6)', padding: '12px 16px', borderRadius: '10px', border: '1px solid rgba(255,255,255,0.08)', marginBottom: '20px', fontSize: '12.5px', color: '#cbd5e0', lineHeight: 1.5 }}>
        <b>Инструкция:</b> Сделайте 2-3 спокойных цикла дыхания. Сделайте обычный мягкий выдох, зажмите нос пальцами и нажмите <b>«Старт»</b>. Отпустите и остановите таймер при <i>первом отчетливом желании вдохнуть</i> (не доводя до кислородного голодания).
      </div>

      {/* Grid: Stopwatch & Live Scale */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {/* TIMER STOPWATCH */}
        <div 
          style={{
            background: 'rgba(10, 20, 35, 0.9)',
            border: '2px solid rgba(232, 180, 90, 0.3)',
            borderRadius: '14px',
            padding: '24px',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            textAlign: 'center'
          }}
        >
          <div style={{ fontSize: '12px', color: '#a0aec0', textTransform: 'uppercase', letterSpacing: '1px', marginBottom: '8px' }}>
            {isRunning ? 'Дыхание задержано...' : 'Контрольная пауза'}
          </div>

          <div 
            style={{
              fontSize: '56px',
              fontWeight: 900,
              fontFamily: 'monospace',
              color: isRunning ? '#5cd6e8' : '#fff',
              textShadow: isRunning ? '0 0 20px rgba(92, 214, 232, 0.6)' : 'none',
              marginBottom: '16px'
            }}
          >
            {elapsed.toFixed(1)} <span style={{ fontSize: '20px', color: '#a0aec0' }}>сек</span>
          </div>

          {!isRunning ? (
            <button
              type="button"
              onClick={startTest}
              className="btn gold"
              style={{ padding: '12px 28px', fontSize: '14px', fontWeight: 700, display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Play size={16} />
              <span>Начать замер BOLT</span>
            </button>
          ) : (
            <button
              type="button"
              onClick={stopTest}
              className="btn"
              style={{ padding: '12px 28px', fontSize: '14px', fontWeight: 700, borderColor: '#e53e3e', color: '#e53e3e', background: 'rgba(229, 62, 62, 0.15)', display: 'flex', alignItems: 'center', gap: '8px' }}
            >
              <Square size={16} />
              <span>Стоп / Первый вдох</span>
            </button>
          )}

          {lastResult && (
            <div style={{ marginTop: '16px', padding: '10px 14px', borderRadius: '8px', background: 'rgba(255,255,255,0.05)', border: `1px solid ${lastResult.color}`, width: '100%' }}>
              <div style={{ fontSize: '13px', fontWeight: 700, color: lastResult.color }}>
                {lastResult.scoreLevelRu} ({lastResult.seconds}с)
              </div>
              <div style={{ fontSize: '11px', color: '#cbd5e0', marginTop: '2px' }}>
                Толерантность к CO2: <b>{lastResult.co2ToleranceRating}</b>
              </div>
            </div>
          )}
        </div>

        {/* SCALE & RECENT HISTORY */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          {/* Target scale */}
          <div style={{ background: 'rgba(10, 20, 35, 0.6)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
            <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--gold2)', marginBottom: '8px' }}>
              📊 Шкала BOLT (эффект Бора & оксигенация):
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', fontSize: '11.5px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#5cd6e8' }}>
                <span>40+ сек</span>
                <b>Высшая выносливость & мастерство</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#4fd1c5' }}>
                <span>30–40 сек</span>
                <b>Отличный газообмен, глубокий покой</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#38a169' }}>
                <span>20–30 сек</span>
                <b>Здоровая норма</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#dd6b20' }}>
                <span>10–20 сек</span>
                <b>Умеренный скрытый стресс</b>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', color: '#e53e3e' }}>
                <span>&lt; 10 сек</span>
                <b>Хроническая гипервентиляция</b>
              </div>
            </div>
          </div>

          {/* History */}
          {history.length > 0 && (
            <div style={{ background: 'rgba(10, 20, 35, 0.6)', padding: '14px', borderRadius: '12px', border: '1px solid rgba(255,255,255,0.08)' }}>
              <div style={{ fontSize: '12px', fontWeight: 700, color: 'var(--teal)', marginBottom: '8px' }}>
                📈 Динамика последних замеров:
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px', maxHeight: '120px', overflowY: 'auto' }}>
                {history.slice(0, 5).map((h) => (
                  <div key={h.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11.5px', color: '#cbd5e0', padding: '4px 0', borderBottom: '1px solid rgba(255,255,255,0.05)' }}>
                    <span>{new Date(h.timestamp).toLocaleDateString('ru-RU')} ({h.type.toUpperCase()})</span>
                    <span style={{ fontWeight: 700, color: h.color }}>{h.seconds}с — {h.scoreLevelRu}</span>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
