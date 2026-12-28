import React, { useState, useEffect, useMemo, useRef } from 'react';
import { 
  Shield, Download, Printer, Share2, Award, Heart, 
  Activity, Sparkles, CheckCircle2, Copy, FileText, 
  RefreshCw, TrendingUp, Calendar, Zap, Compass, Moon, Sun
} from 'lucide-react';
import { engine } from '../quantumbless';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

interface BalanceDimension {
  key: string;
  name: string;
  nameEn: string;
  score: number; // 0 to 100
  color: string;
  icon: string;
  description: string;
}

export const QuantumHealthPassport: React.FC = () => {
  const [dimensions, setDimensions] = useState<BalanceDimension[]>([
    { key: 'prana', name: 'Прана & Дыхание', nameEn: 'Prana & Breath', score: 88, color: '#5cd6e8', icon: '🫁', description: 'Регулярность осознанного дыхания и пранаямы' },
    { key: 'coherence', name: 'Сердечная Когерентность', nameEn: 'Heart Coherence', score: 92, color: '#4fd1c5', icon: '💚', description: 'Гармония сердечного ритма (HRV) и баланс нервной системы' },
    { key: 'mind', name: 'Ясность Разума & Фокус', nameEn: 'Mind & Focus', score: 84, color: '#63b3ed', icon: '🧠', description: 'Способность удерживать внимание и чистый вектор' },
    { key: 'body', name: 'Тело & Тонус', nameEn: 'Vital Energy', score: 79, color: '#ed8936', icon: '⚡', description: 'Физическая витальность, режим сна и активность' },
    { key: 'rituals', name: 'Квантовые Ритуалы', nameEn: 'Sacred Rituals', score: 85, color: '#9f7aea', icon: '🔮', description: 'Утренние и вечерние настройки поля' },
    { key: 'dreams', name: 'Сны & Подсознание', nameEn: 'Dreams & Subconscious', score: 80, color: '#b794f4', icon: '🌙', description: 'Осознанность сновидений и интеграция символов' },
    { key: 'gratitude', name: 'Благодарность & Сердце', nameEn: 'Gratitude & Joy', score: 95, color: '#e8b45a', icon: '✨', description: 'Регулярная фиксация даров дня и открытость миру' },
    { key: 'habits', name: 'Синхроничность & Привычки', nameEn: 'Habit Mastery', score: 86, color: '#48bb78', icon: '🎯', description: 'Выполнение цепочек привычек и устойчивость стрика' }
  ]);

  const [activeTab, setActiveTab] = useState<'passport' | 'balance_wheel' | 'export_archive'>('passport');
  const [isEditingWheel, setIsEditingWheel] = useState(false);
  const [copiedNotification, setCopiedNotification] = useState(false);
  const [quantaTotal, setQuantaTotal] = useState(750);
  const [mindfulMinutes, setMindfulMinutes] = useState(45);
  const [currentStreak, setCurrentStreak] = useState(5);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  // Sync with real app state on mount
  useEffect(() => {
    try {
      if (engine?.state?.quanta !== undefined) {
        setQuantaTotal(engine.state.quanta);
      }
    } catch (_) {}

    // Calculate breath logs from localStorage
    try {
      const breathLogs = localStorage.getItem('quantum_breath_session_logs');
      if (breathLogs) {
        const parsed = JSON.parse(breathLogs);
        const totalSec = parsed.reduce((acc: number, item: any) => acc + (item.durationSec || 0), 0);
        setMindfulMinutes(Math.max(10, Math.round(totalSec / 60)));
      }
    } catch (_) {}

    // Calculate habit streak
    try {
      const habitData = localStorage.getItem('quantum_habits_data');
      if (habitData) {
        const parsed = JSON.parse(habitData);
        if (parsed.streak) setCurrentStreak(parsed.streak);
      }
    } catch (_) {}
  }, []);

  // Compute Overall Quantum Health Index
  const overallIndex = useMemo(() => {
    const sum = dimensions.reduce((acc, d) => acc + d.score, 0);
    return Math.round(sum / dimensions.length);
  }, [dimensions]);

  // Render 8-Axis Radar Canvas Chart
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const width = canvas.width;
    const height = canvas.height;
    const centerX = width / 2;
    const centerY = height / 2;
    const maxRadius = Math.min(centerX, centerY) - 35;
    const count = dimensions.length;

    ctx.clearRect(0, 0, width, height);

    // Draw concentric polygon grid circles (25%, 50%, 75%, 100%)
    [0.25, 0.5, 0.75, 1.0].forEach((ratio, gridIdx) => {
      ctx.beginPath();
      for (let i = 0; i < count; i++) {
        const angle = (Math.PI * 2 / count) * i - Math.PI / 2;
        const r = maxRadius * ratio;
        const x = centerX + Math.cos(angle) * r;
        const y = centerY + Math.sin(angle) * r;
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.closePath();
      ctx.strokeStyle = gridIdx === 3 ? 'rgba(92, 214, 232, 0.4)' : 'rgba(255, 255, 255, 0.08)';
      ctx.lineWidth = gridIdx === 3 ? 1.5 : 1;
      ctx.stroke();
    });

    // Draw axis lines from center
    dimensions.forEach((dim, i) => {
      const angle = (Math.PI * 2 / count) * i - Math.PI / 2;
      const x = centerX + Math.cos(angle) * maxRadius;
      const y = centerY + Math.sin(angle) * maxRadius;

      ctx.beginPath();
      ctx.moveTo(centerX, centerY);
      ctx.lineTo(x, y);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
      ctx.lineWidth = 1;
      ctx.stroke();

      // Axis labels with icon
      const labelRadius = maxRadius + 22;
      const lx = centerX + Math.cos(angle) * labelRadius;
      const ly = centerY + Math.sin(angle) * labelRadius;

      ctx.font = '11px sans-serif';
      ctx.fillStyle = dim.color;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${dim.icon} ${dim.name.split(' ')[0]}`, lx, ly);
    });

    // Draw Data Polygon with glowing fill
    ctx.beginPath();
    dimensions.forEach((dim, i) => {
      const angle = (Math.PI * 2 / count) * i - Math.PI / 2;
      const r = (dim.score / 100) * maxRadius;
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();

    // Fill gradient
    const polyGrad = ctx.createRadialGradient(centerX, centerY, 10, centerX, centerY, maxRadius);
    polyGrad.addColorStop(0, 'rgba(92, 214, 232, 0.45)');
    polyGrad.addColorStop(0.7, 'rgba(232, 180, 90, 0.3)');
    polyGrad.addColorStop(1, 'rgba(155, 81, 224, 0.15)');
    ctx.fillStyle = polyGrad;
    ctx.fill();

    ctx.strokeStyle = '#5cd6e8';
    ctx.lineWidth = 2.5;
    ctx.shadowColor = '#5cd6e8';
    ctx.shadowBlur = 12;
    ctx.stroke();
    ctx.shadowBlur = 0;

    // Draw point nodes
    dimensions.forEach((dim, i) => {
      const angle = (Math.PI * 2 / count) * i - Math.PI / 2;
      const r = (dim.score / 100) * maxRadius;
      const x = centerX + Math.cos(angle) * r;
      const y = centerY + Math.sin(angle) * r;

      ctx.beginPath();
      ctx.arc(x, y, 4.5, 0, Math.PI * 2);
      ctx.fillStyle = '#fff';
      ctx.fill();
      ctx.strokeStyle = dim.color;
      ctx.lineWidth = 2;
      ctx.stroke();
    });

    // Center Quantum Core Node
    ctx.beginPath();
    ctx.arc(centerX, centerY, 5, 0, Math.PI * 2);
    ctx.fillStyle = 'var(--gold)';
    ctx.fill();
  }, [dimensions]);

  const handleScoreChange = (index: number, newScore: number) => {
    setDimensions(prev => prev.map((d, i) => i === index ? { ...d, score: newScore } : d));
  };

  const handlePrintCertificate = () => {
    bioacousticEngine.playInsightChime(963);
    const printWindow = window.open('', '_blank');
    if (!printWindow) return;

    const dateStr = new Date().toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' });
    const passportHtml = `
      <!DOCTYPE html>
      <html>
      <head>
        <title>Quantum Health & State Passport - QuantumBless</title>
        <style>
          body {
            background-color: #060a14;
            color: #e2e8f0;
            font-family: 'Segoe UI', system-ui, -apple-system, sans-serif;
            margin: 0;
            padding: 40px;
            display: flex;
            justify-content: center;
          }
          .certificate {
            width: 750px;
            background: linear-gradient(135deg, #0d1527 0%, #060a14 100%);
            border: 2px solid #e8b45a;
            border-radius: 16px;
            padding: 40px;
            box-shadow: 0 0 40px rgba(232, 180, 90, 0.2);
            position: relative;
            box-sizing: border-box;
          }
          .header {
            text-align: center;
            border-bottom: 1px solid rgba(232, 180, 90, 0.3);
            padding-bottom: 20px;
            margin-bottom: 24px;
          }
          .title {
            color: #e8b45a;
            font-size: 24px;
            letter-spacing: 2px;
            text-transform: uppercase;
            margin: 0 0 6px;
          }
          .subtitle {
            color: #5cd6e8;
            font-size: 13px;
            margin: 0;
          }
          .grid {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 20px;
            margin-bottom: 24px;
          }
          .stat-card {
            background: rgba(255,255,255,0.03);
            border: 1px solid rgba(92, 214, 232, 0.2);
            border-radius: 10px;
            padding: 16px;
          }
          .stat-val {
            font-size: 26px;
            font-weight: bold;
            color: #e8b45a;
            font-family: monospace;
          }
          .stat-lbl {
            font-size: 11px;
            color: #94a3b8;
            text-transform: uppercase;
          }
          .dimensions {
            display: grid;
            grid-template-columns: 1fr 1fr;
            gap: 8px;
            margin-bottom: 24px;
          }
          .dim-row {
            display: flex;
            justify-content: space-between;
            background: rgba(255,255,255,0.02);
            padding: 8px 12px;
            border-radius: 6px;
            font-size: 12px;
          }
          .footer {
            display: flex;
            justify-content: space-between;
            align-items: center;
            border-top: 1px solid rgba(255,255,255,0.1);
            padding-top: 16px;
            font-size: 11px;
            color: #94a3b8;
          }
          @media print {
            body { background: none; padding: 0; }
            .certificate { border: 2px solid #000; color: #000; box-shadow: none; }
          }
        </style>
      </head>
      <body>
        <div class="certificate">
          <div class="header">
            <h1 class="title">✨ Квантовый Паспорт Состояния</h1>
            <p class="subtitle">QUANTUMBLESS · СЕРТИФИКАТ БИОКОГЕРЕНТНОСТИ И ЦЕЛОСТНОСТИ ПОЛЯ</p>
          </div>

          <div class="grid">
            <div class="stat-card">
              <div class="stat-lbl">Интегральный Индекс Когерентности</div>
              <div class="stat-val">${overallIndex}%</div>
              <div style="font-size: 11px; color: #48bb78; margin-top: 4px;">● Оптимальный Квантовый Резонанс</div>
            </div>
            <div class="stat-card">
              <div class="stat-lbl">Осознанное Дыхание & Пранаяма</div>
              <div class="stat-val">${mindfulMinutes} мин</div>
              <div style="font-size: 11px; color: #5cd6e8; margin-top: 4px;">● Стрик практики: ${currentStreak} дн.</div>
            </div>
          </div>

          <h3 style="font-size: 13px; color: #e8b45a; text-transform: uppercase; margin-bottom: 12px;">8 Измерений Колеса Баланса:</h3>
          <div class="dimensions">
            ${dimensions.map(d => `
              <div class="dim-row">
                <span>${d.icon} ${d.name}</span>
                <strong style="color: ${d.color}; font-family: monospace;">${d.score}%</strong>
              </div>
            `).join('')}
          </div>

          <div class="footer">
            <div>
              <strong>ID:</strong> QB-ALPHA-777-DELTA<br>
              <strong>Дата фиксации:</strong> ${dateStr}
            </div>
            <div style="text-align: right;">
              <strong>Квантовый статус:</strong> Архитектор Реальности<br>
              <strong>Баланс Квантов:</strong> ${quantaTotal} ⚡
            </div>
          </div>
        </div>
        <script>
          window.onload = function() { window.print(); }
        </script>
      </body>
      </html>
    `;
    printWindow.document.write(passportHtml);
    printWindow.document.close();
  };

  const handleExportJson = () => {
    const exportData = {
      exportDate: new Date().toISOString(),
      overallCoherenceIndex: overallIndex,
      mindfulMinutes,
      streakDays: currentStreak,
      quantaBalance: quantaTotal,
      balanceDimensions: dimensions,
      storedData: {
        breathLogs: JSON.parse(localStorage.getItem('quantum_breath_session_logs') || '[]'),
        dreamLogs: JSON.parse(localStorage.getItem('quantum_dream_logs') || '[]'),
        gratitudes: JSON.parse(localStorage.getItem('quantum_gratitudes') || '[]'),
        habits: JSON.parse(localStorage.getItem('quantum_habits_data') || '{}'),
        oracleReadings: JSON.parse(localStorage.getItem('quantum_oracle_synchronicity_readings_v1') || '[]')
      }
    };

    const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(exportData, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute("href", dataStr);
    downloadAnchor.setAttribute("download", `QuantumPassport_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();

    bioacousticEngine.playInsightChime(528);
  };

  return (
    <div 
      id="quantumHealthPassportSection"
      className="panel"
      style={{
        borderRadius: '16px',
        border: '1px solid rgba(232, 180, 90, 0.3)',
        background: 'linear-gradient(180deg, rgba(16, 22, 38, 0.95) 0%, rgba(8, 12, 22, 0.98) 100%)',
        padding: '24px',
        boxShadow: '0 8px 32px rgba(0, 0, 0, 0.45)',
        marginTop: '24px'
      }}
    >
      {/* Header Banner */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '16px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
            <span style={{ fontSize: '22px' }}>📊</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 600, color: 'var(--txt)' }}>
              Квантовый Паспорт Здоровья & Колесо Баланса 360°
            </h3>
            <span style={{ 
              fontSize: '10px', 
              fontFamily: 'var(--font-mono)', 
              background: 'rgba(232, 180, 90, 0.15)', 
              color: 'var(--gold)', 
              padding: '2px 8px', 
              borderRadius: '6px',
              border: '1px solid rgba(232, 180, 90, 0.3)'
            }}>
              8-AXIS QUANTUM RADAR
            </span>
          </div>
          <p style={{ margin: '4px 0 0', fontSize: '13px', color: 'var(--txt-dim)' }}>
            Единая сводка биометрии, стриков осознанности, когерентности и экспорт официального отчёта
          </p>
        </div>

        {/* Action Controls */}
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={handlePrintCertificate}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid var(--gold)',
              background: 'rgba(232, 180, 90, 0.15)',
              color: 'var(--gold)',
              fontWeight: 600,
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer',
              boxShadow: '0 0 12px rgba(232, 180, 90, 0.25)'
            }}
          >
            <Printer size={14} />
            <span>Печать Паспорта (PDF)</span>
          </button>

          <button
            type="button"
            onClick={handleExportJson}
            style={{
              padding: '8px 14px',
              borderRadius: '8px',
              border: '1px solid var(--cyan)',
              background: 'rgba(92, 214, 232, 0.15)',
              color: 'var(--cyan)',
              fontWeight: 600,
              fontSize: '12px',
              display: 'flex',
              alignItems: 'center',
              gap: '6px',
              cursor: 'pointer'
            }}
          >
            <Download size={14} />
            <span>Экспорт JSON Архива</span>
          </button>
        </div>
      </div>

      {/* Main KPI Stat Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line2)' }}>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', textTransform: 'uppercase', marginBottom: '4px' }}>
            Общий Индекс Когерентности
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
            {overallIndex}%
          </div>
          <div style={{ fontSize: '11px', color: '#48bb78', marginTop: '2px', display: 'flex', alignItems: 'center', gap: '4px' }}>
            <Activity size={12} />
            <span>Высшая гармония поля</span>
          </div>
        </div>

        <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line2)' }}>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', textTransform: 'uppercase', marginBottom: '4px' }}>
            Минуты Осознанного Дыхания
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: 'var(--cyan)', fontFamily: 'var(--font-mono)' }}>
            {mindfulMinutes} мин
          </div>
          <div style={{ fontSize: '11px', color: 'var(--cyan)', marginTop: '2px' }}>
            🎯 Цель дня: 15 минут
          </div>
        </div>

        <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line2)' }}>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', textTransform: 'uppercase', marginBottom: '4px' }}>
            Стрик Практик Без Пропусков
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#f6ad55', fontFamily: 'var(--font-mono)' }}>
            {currentStreak} дн.
          </div>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
            🔥 Множитель Quanta x1.4
          </div>
        </div>

        <div style={{ padding: '16px', borderRadius: '12px', background: 'rgba(255,255,255,0.03)', border: '1px solid var(--line2)' }}>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', textTransform: 'uppercase', marginBottom: '4px' }}>
            Энерго-Баланс Квантов
          </div>
          <div style={{ fontSize: '28px', fontWeight: 700, color: '#b794f4', fontFamily: 'var(--font-mono)' }}>
            {quantaTotal} ⚡
          </div>
          <div style={{ fontSize: '11px', color: '#b794f4', marginTop: '2px' }}>
            Ранг: Квантовый Алхимик
          </div>
        </div>
      </div>

      {/* 8-Axis Radar Chart & Dimension Sliders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(320px, 1fr))', gap: '24px', alignItems: 'center' }}>
        {/* Radar Canvas */}
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <canvas
            ref={canvasRef}
            width={380}
            height={360}
            style={{ width: '100%', maxWidth: '380px', height: 'auto', display: 'block' }}
          />
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', textAlign: 'center', marginTop: '8px' }}>
            Интерактивный радар баланса 8 квантовых векторов
          </div>
        </div>

        {/* Dimensions List & Sliders */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '4px' }}>
            <span style={{ fontSize: '12px', fontWeight: 600, color: 'var(--txt)' }}>
              Калибровка 8 Осей Состояния:
            </span>
            <button
              type="button"
              onClick={() => setIsEditingWheel(!isEditingWheel)}
              style={{
                fontSize: '11px',
                padding: '3px 8px',
                borderRadius: '6px',
                border: '1px solid var(--line2)',
                background: isEditingWheel ? 'rgba(92, 214, 232, 0.2)' : 'transparent',
                color: isEditingWheel ? 'var(--cyan)' : 'var(--txt-dim)',
                cursor: 'pointer'
              }}
            >
              {isEditingWheel ? 'Готово' : '✏️ Калибровать Вручную'}
            </button>
          </div>

          {dimensions.map((dim, idx) => (
            <div
              key={dim.key}
              style={{
                padding: '8px 12px',
                borderRadius: '8px',
                background: 'rgba(255,255,255,0.02)',
                border: '1px solid var(--line2)'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: isEditingWheel ? '4px' : '0' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '15px' }}>{dim.icon}</span>
                  <span style={{ fontSize: '12px', fontWeight: 500, color: '#fff' }}>{dim.name}</span>
                </div>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '12px', fontWeight: 600, color: dim.color }}>
                  {dim.score}%
                </span>
              </div>

              {isEditingWheel && (
                <input
                  type="range"
                  min="20"
                  max="100"
                  value={dim.score}
                  onChange={e => handleScoreChange(idx, parseInt(e.target.value))}
                  style={{ width: '100%', accentColor: dim.color, cursor: 'pointer' }}
                />
              )}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
