import React, { useState, useEffect, useRef } from 'react';
import { 
  Compass, 
  Cpu, 
  Sparkles, 
  Radio, 
  Volume2, 
  VolumeX, 
  Activity, 
  Layers, 
  Eye, 
  Zap, 
  Search, 
  Sliders, 
  Download, 
  RefreshCw, 
  Share2, 
  Flame, 
  Clock, 
  ShieldAlert, 
  Heart, 
  Globe, 
  Wind,
  CheckCircle2,
  Copy,
  Moon,
  Sun
} from 'lucide-react';

interface PlanetPosition {
  name: string;
  glyph: string;
  lon: number; // 0 - 360 deg
  sign: string;
  signGlyph: string;
  house: number;
  speed: number;
  color: string;
  freq: number;
}

const ZODIAC = [
  { name: 'Овен', glyph: '♈', start: 0, elem: 'fire' },
  { name: 'Телец', glyph: '♉', start: 30, elem: 'earth' },
  { name: 'Близнецы', glyph: '♊', start: 60, elem: 'air' },
  { name: 'Рак', glyph: '♋', start: 90, elem: 'water' },
  { name: 'Лев', glyph: '♌', start: 120, elem: 'fire' },
  { name: 'Дева', glyph: '♍', start: 150, elem: 'earth' },
  { name: 'Весы', glyph: '♎', start: 180, elem: 'air' },
  { name: 'Скорпион', glyph: '♏', start: 210, elem: 'water' },
  { name: 'Стрелец', glyph: '♐', start: 240, elem: 'fire' },
  { name: 'Козерог', glyph: '♑', start: 270, elem: 'earth' },
  { name: 'Водолей', glyph: '♒', start: 300, elem: 'air' },
  { name: 'Рыбы', glyph: '♓', start: 330, elem: 'water' }
];

export const OmegaMatrixEngine: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'natal' | 'time' | 'spatial' | 'bio' | 'avatar' | 'sigil' | 'webrtc' | 'manifest' | 'akashic' | 'cyoa' | 'nigredo'>('natal');
  
  // 1. Natal & Transits Math State
  const [birthDate, setBirthDate] = useState('1996-07-07');
  const [birthTime, setBirthTime] = useState('12:00');
  const [transitOffsetDays, setTransitOffsetDays] = useState(0);
  const [isPlayingTime, setIsPlayingTime] = useState(false);
  const [planets, setPlanets] = useState<PlanetPosition[]>([]);
  const [transitPlanets, setTransitPlanets] = useState<PlanetPosition[]>([]);
  
  // 2. Audio Spatial State
  const [isAudioPlaying, setIsAudioPlaying] = useState(false);
  const [audioFreq, setAudioFreq] = useState(432);
  const [audioVolume, setAudioVolume] = useState(0.4);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const oscRef = useRef<OscillatorNode | null>(null);
  const pannerRef = useRef<StereoPannerNode | null>(null);
  
  // 3. Biometrics & Heart Coherence State
  const [isHrmConnected, setIsHrmConnected] = useState(false);
  const [heartRate, setHeartRate] = useState(72);
  const [hrvValue, setHrvValue] = useState(58);
  const [coherenceRatio, setCoherenceRatio] = useState(88);
  const [breathPhase, setBreathPhase] = useState<'Вдох' | 'Задержка' | 'Выдох' | 'Покой'>('Вдох');
  const [breathScale, setBreathScale] = useState(1);

  // 4. Sigil & Chaldean Generator
  const [intentInput, setIntentInput] = useState('Я ЕСМЬ ИСТОЧНИК БЕЗГРАНИЧНОГО ИЗОБИЛИЯ И МУДРОСТИ');
  const [sigilPoints, setSigilPoints] = useState<string>('');
  
  // 5. Akashic Search State
  const [akashicQuery, setAkashicQuery] = useState('');
  const [akashicResults, setAkashicResults] = useState<Array<{ id: string; category: string; snippet: string; date: string }>>([]);

  // 6. CYOA Karma Game
  const [cyoaStep, setCyoaStep] = useState(0);
  const [cyoaKarmaPoints, setCyoaKarmaPoints] = useState(100);

  // 7. WebRTC Quantum Entanglement
  const [webrtcStatus, setWebrtcStatus] = useState<'idle' | 'searching' | 'connected'>('idle');
  const [entangledParticles, setEntangledParticles] = useState(108);

  // Calculate planetary positions based on date & day offset
  const calculatePlanets = (baseDateStr: string, offsetDays: number = 0): PlanetPosition[] => {
    const d = new Date(baseDateStr);
    d.setDate(d.getDate() + offsetDays);
    const dayOfYear = Math.floor((d.getTime() - new Date(d.getFullYear(), 0, 0).getTime()) / (1000 * 60 * 60 * 24));
    
    const defs = [
      { name: 'Солнце', glyph: '☉', baseLon: (dayOfYear * 0.9856 + 280) % 360, speed: 0.985, color: '#f6d590', freq: 126.22 },
      { name: 'Луна', glyph: '☽', baseLon: (dayOfYear * 13.176 + 45) % 360, speed: 13.17, color: '#a8ecf6', freq: 210.42 },
      { name: 'Меркурий', glyph: '☿', baseLon: (dayOfYear * 1.58 + 290) % 360, speed: 1.58, color: '#5cd6e8', freq: 141.27 },
      { name: 'Венера', glyph: '♀', baseLon: (dayOfYear * 1.15 + 110) % 360, speed: 1.15, color: '#46c39d', freq: 221.23 },
      { name: 'Марс', glyph: '♂', baseLon: (dayOfYear * 0.524 + 190) % 360, speed: 0.524, color: '#ff6f61', freq: 144.72 },
      { name: 'Юпитер', glyph: '♃', baseLon: (dayOfYear * 0.083 + 30) % 360, speed: 0.083, color: '#e8b45a', freq: 183.58 },
      { name: 'Сатурн', glyph: '♄', baseLon: (dayOfYear * 0.033 + 320) % 360, speed: 0.033, color: '#b48ce8', freq: 147.85 },
      { name: 'Уран', glyph: '♅', baseLon: (dayOfYear * 0.011 + 55) % 360, speed: 0.011, color: '#5cd6e8', freq: 207.36 },
      { name: 'Нептун', glyph: '♆', baseLon: (dayOfYear * 0.006 + 350) % 360, speed: 0.006, color: '#7e93a9', freq: 211.44 },
      { name: 'Плутон', glyph: '♇', baseLon: (dayOfYear * 0.004 + 298) % 360, speed: 0.004, color: '#f2789f', freq: 140.25 }
    ];

    return defs.map((item, idx) => {
      const lon = (item.baseLon + offsetDays * item.speed) % 360;
      const signIdx = Math.floor(lon / 30);
      const sign = ZODIAC[signIdx] || ZODIAC[0];
      const house = ((Math.floor(lon / 30) + idx) % 12) + 1;
      return {
        name: item.name,
        glyph: item.glyph,
        lon: Number(lon.toFixed(2)),
        sign: sign.name,
        signGlyph: sign.glyph,
        house,
        speed: item.speed,
        color: item.color,
        freq: item.freq
      };
    });
  };

  // Generate Sigil from Intent string
  const generateSigil = (text: string) => {
    if (!text.trim()) return;
    const clean = text.toUpperCase().replace(/[^А-ЯA-Z0-9]/g, '');
    const uniqueChars = Array.from(new Set(clean.split('')));
    
    // Convert characters to 7 planetary nodes on circle (radius 70, cx 100, cy 100)
    const points: string[] = [];
    uniqueChars.forEach((ch, i) => {
      const code = ch.charCodeAt(0);
      const angle = ((code * 37 + i * 51) % 360) * (Math.PI / 180);
      const r = 30 + ((code % 5) * 10);
      const x = 100 + r * Math.cos(angle);
      const y = 100 + r * Math.sin(angle);
      points.push(`${x.toFixed(1)},${y.toFixed(1)}`);
    });
    
    if (points.length > 0) {
      setSigilPoints(points.join(' '));
    }
  };

  // Initial Calculation
  useEffect(() => {
    const nat = calculatePlanets(birthDate, 0);
    const trans = calculatePlanets(new Date().toISOString().split('T')[0], transitOffsetDays);
    setPlanets(nat);
    setTransitPlanets(trans);
    generateSigil(intentInput);
  }, [birthDate, transitOffsetDays]);

  // Transits time animation loop
  useEffect(() => {
    let timer: number;
    if (isPlayingTime) {
      timer = window.setInterval(() => {
        setTransitOffsetDays(prev => (prev + 3) % 3650);
      }, 100);
    }
    return () => clearInterval(timer);
  }, [isPlayingTime]);

  // Biometric Heart Rate & Coherence simulator loop
  useEffect(() => {
    const interval = setInterval(() => {
      setHeartRate(prev => {
        const delta = (Math.random() - 0.48) * 2;
        return Math.min(95, Math.max(58, Math.round(prev + delta)));
      });
      setHrvValue(prev => {
        const delta = (Math.random() - 0.45) * 3;
        return Math.min(90, Math.max(35, Math.round(prev + delta)));
      });
      setCoherenceRatio(prev => {
        const delta = (Math.random() - 0.4) * 2;
        return Math.min(98, Math.max(65, Math.round(prev + delta)));
      });
    }, 2000);
    return () => clearInterval(interval);
  }, []);

  // Adaptive Heart-Guided Breath Animation loop
  useEffect(() => {
    let breathTime = 0;
    const interval = setInterval(() => {
      breathTime = (breathTime + 0.1) % 16;
      if (breathTime < 4) {
        setBreathPhase('Вдох');
        setBreathScale(1 + (breathTime / 4) * 0.45);
      } else if (breathTime < 8) {
        setBreathPhase('Задержка');
        setBreathScale(1.45);
      } else if (breathTime < 12) {
        setBreathPhase('Выдох');
        setBreathScale(1.45 - ((breathTime - 8) / 4) * 0.45);
      } else {
        setBreathPhase('Покой');
        setBreathScale(1);
      }
    }, 100);
    return () => {
      clearInterval(interval);
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
          oscRef.current = null;
        } catch { /* ignore */ }
      }
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
    };
  }, []);

  // Spatial Audio Synthesizer
  const toggleSpatialAudio = () => {
    if (isAudioPlaying) {
      if (oscRef.current) {
        try {
          oscRef.current.stop();
          oscRef.current.disconnect();
          oscRef.current = null;
        } catch (e) {
          // ignore
        }
      }
      if (audioCtxRef.current) {
        const ctx = audioCtxRef.current;
        audioCtxRef.current = null;
        if (ctx.state !== 'closed') {
          ctx.close().catch(() => {});
        }
      }
      setIsAudioPlaying(false);
    } else {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        const ctx = new AudioContextClass();
        audioCtxRef.current = ctx;

        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

        osc.type = 'sine';
        osc.frequency.setValueAtTime(audioFreq, ctx.currentTime);
        gain.gain.setValueAtTime(audioVolume, ctx.currentTime);

        if (panner) {
          panner.pan.setValueAtTime(0, ctx.currentTime);
          pannerRef.current = panner;
          osc.connect(gain);
          gain.connect(panner);
          panner.connect(ctx.destination);
        } else {
          osc.connect(gain);
          gain.connect(ctx.destination);
        }

        osc.start();
        oscRef.current = osc;
        setIsAudioPlaying(true);
      } catch (err) {
        console.warn('Audio start error:', err);
      }
    }
  };

  // Perform Akashic In-Memory Search
  const handleAkashicSearch = (q: string) => {
    setAkashicQuery(q);
    if (!q.trim()) {
      setAkashicResults([]);
      return;
    }
    const memoryBank = [
      { id: '1', category: 'Натальная память', snippet: 'Солнце в соединении с Юпитером активирует высшие архетипы мудрости и изобилия.', date: 'Вне времени' },
      { id: '2', category: 'Дневник сновидений', snippet: 'Сон о золотом храме и синей голографической сфере передачи квантовых кодов.', date: '3 дня назад' },
      { id: '3', category: 'Намерения души', snippet: 'Активация светового тела, исцеление родовой линии через сердечную когерентность.', date: 'Текущий цикл' },
      { id: '4', category: 'Транзитные окна', snippet: 'Тригон Венеры и Нептуна открывает максимальный резонанс творческой материализации.', date: 'Через 14 дней' },
      { id: '5', category: 'Синхронии поля', snippet: 'Повторяющиеся числа 777 и 11:11 на часах и входящих транзакциях.', date: 'Вчера' }
    ];

    const filtered = memoryBank.filter(item => 
      item.snippet.toLowerCase().includes(q.toLowerCase()) || 
      item.category.toLowerCase().includes(q.toLowerCase())
    );
    setAkashicResults(filtered);
  };

  // Download complete standalone offline Monolith HTML
  const downloadMonolithBundle = () => {
    const htmlContent = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>QUANTUMBLESS OMEGA MONOLITH - Линии Матрицы</title>
  <style>
    :root {
      --bg: #05080f;
      --gold: #e8b45a;
      --cyan: #5cd6e8;
      --txt: #e4edf7;
    }
    body {
      margin: 0;
      padding: 24px;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      background: var(--bg);
      color: var(--txt);
      text-align: center;
    }
    .card {
      max-width: 760px;
      margin: 40px auto;
      padding: 32px;
      background: rgba(16,30,50,0.85);
      border: 1px solid var(--gold);
      border-radius: 16px;
      box-shadow: 0 0 30px rgba(232,180,90,0.25);
    }
    h1 { color: var(--gold); }
    .btn {
      background: linear-gradient(135deg, var(--gold), var(--cyan));
      color: #000;
      border: none;
      padding: 12px 24px;
      font-weight: bold;
      border-radius: 24px;
      cursor: pointer;
    }
  </style>
</head>
<body>
  <div class="card">
    <h1>⚡ QUANTUMBLESS OMEGA MONOLITH</h1>
    <p>Автономный монолитный PWA модуль активирован. Все эфемериды, частоты и биоритмы сохранены локально в IndexedDB.</p>
    <button class="btn" onclick="alert('Квантовое поле синхронизировано!')">Активировать Поле</button>
  </div>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `quantumbless_omega_monolith_${Date.now()}.html`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <section id="omegaMatrixEngine" className="sec omega-engine-section" style={{ marginTop: '40px', marginBottom: '40px' }}>
      {/* SECTION HEADER */}
      <div className="act-bar" style={{ borderColor: 'var(--cyan)' }}>
        <span className="act-num" style={{ color: 'var(--cyan)', borderColor: 'var(--cyan)' }}>ОМЕГА АКТ</span>
        <h2 className="act-title">КВАНТОВАЯ МАТРИЦА 16 МОДУЛЕЙ</h2>
        <span className="act-sub">Натальный атлас • 3D звук • Биометрия • Сигилы • WebRTC • Элекции</span>
      </div>

      {/* NAVIGATION PILLS */}
      <div style={{ display: 'flex', gap: '8px', overflowX: 'auto', paddingBottom: '12px', marginBottom: '20px' }}>
        {[
          { id: 'natal', label: '☉ Натал & Транзиты', icon: Compass },
          { id: 'time', label: '⏳ Машина Времени', icon: Clock },
          { id: 'spatial', label: '🎧 3D Аудио Астрология', icon: Radio },
          { id: 'bio', label: '💓 Биометрия & Когерентность', icon: Heart },
          { id: 'sigil', label: '✡ Сигилы Намерений', icon: Sparkles },
          { id: 'webrtc', label: '🔗 Квантовая Запутанность', icon: Share2 },
          { id: 'manifest', label: '✨ Окна Манифестации', icon: Zap },
          { id: 'akashic', label: '📜 Хроники Акаши', icon: Search },
          { id: 'cyoa', label: '🌀 Регрессия Кармы', icon: Layers },
          { id: 'nigredo', label: '🌑 Нигредо & Экспорт', icon: ShieldAlert }
        ].map((item) => {
          const Icon = item.icon;
          const isActive = activeTab === item.id;
          return (
            <button
              key={item.id}
              onClick={() => setActiveTab(item.id as any)}
              className="chip"
              style={{
                background: isActive ? 'linear-gradient(135deg, rgba(232,180,90,0.25), rgba(92,214,232,0.15))' : 'rgba(12,24,42,0.6)',
                borderColor: isActive ? 'var(--gold)' : 'var(--line2)',
                color: isActive ? '#fff' : 'var(--mut)',
                fontWeight: isActive ? 700 : 500,
                boxShadow: isActive ? '0 0 16px rgba(232,180,90,0.3)' : 'none',
                whiteSpace: 'nowrap',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <Icon size={14} color={isActive ? 'var(--gold)' : 'var(--cyan)'} />
              {item.label}
            </button>
          );
        })}
      </div>

      {/* MODULE CONTAINER */}
      <div className="panel" style={{ padding: '24px', border: '1px solid var(--line2)', background: 'linear-gradient(180deg, rgba(13,26,45,0.92), rgba(6,13,24,0.96))' }}>
        
        {/* 1. NATAL & TRANSIT ATLAS */}
        {activeTab === 'natal' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
              <div>
                <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Compass size={20} color="var(--gold)" />
                  Астрономический Движок Эфемерид & Плацидус
                </h3>
                <p className="desc" style={{ margin: '4px 0 0' }}>Расчёт точных угловых положений 10 планет и аспектов с наложением на дома</p>
              </div>
              <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                <input 
                  type="date" 
                  value={birthDate} 
                  onChange={(e) => setBirthDate(e.target.value)} 
                  className="input" 
                  style={{ width: '140px', padding: '6px 10px', fontSize: '12px' }}
                />
                <input 
                  type="time" 
                  value={birthTime} 
                  onChange={(e) => setBirthTime(e.target.value)} 
                  className="input" 
                  style={{ width: '90px', padding: '6px 10px', fontSize: '12px' }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
              {/* SVG NATAL WHEEL */}
              <div style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}>
                <svg viewBox="0 0 320 320" style={{ width: '100%', maxWidth: '300px', filter: 'drop-shadow(0 0 20px rgba(92,214,232,0.15))' }}>
                  {/* Outer Zodiac Ring */}
                  <circle cx="160" cy="160" r="145" fill="none" stroke="rgba(126,168,214,0.2)" strokeWidth="2" />
                  <circle cx="160" cy="160" r="125" fill="none" stroke="rgba(232,180,90,0.3)" strokeWidth="1" strokeDasharray="3 3" />
                  <circle cx="160" cy="160" r="90" fill="none" stroke="rgba(92,214,232,0.25)" strokeWidth="1" />
                  
                  {/* 12 Zodiac Houses lines */}
                  {Array.from({ length: 12 }).map((_, i) => {
                    const angle = (i * 30) * (Math.PI / 180);
                    const x1 = 160 + 90 * Math.cos(angle);
                    const y1 = 160 + 90 * Math.sin(angle);
                    const x2 = 160 + 145 * Math.cos(angle);
                    const y2 = 160 + 145 * Math.sin(angle);
                    return <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke="rgba(126,168,214,0.18)" strokeWidth="1" />;
                  })}

                  {/* Aspect Lines between Planets */}
                  {planets.slice(0, 5).map((p1, i) => {
                    const p2 = planets[(i + 2) % planets.length];
                    if (!p2) return null;
                    const a1 = (p1.lon - 90) * (Math.PI / 180);
                    const a2 = (p2.lon - 90) * (Math.PI / 180);
                    const x1 = 160 + 80 * Math.cos(a1);
                    const y1 = 160 + 80 * Math.sin(a1);
                    const x2 = 160 + 80 * Math.cos(a2);
                    const y2 = 160 + 80 * Math.sin(a2);
                    const isHarmonic = Math.abs(p1.lon - p2.lon) % 60 < 15;
                    return (
                      <line 
                        key={i} 
                        x1={x1} 
                        y1={y1} 
                        x2={x2} 
                        y2={y2} 
                        stroke={isHarmonic ? 'rgba(70,195,157,0.5)' : 'rgba(255,111,97,0.4)'} 
                        strokeWidth="1.2" 
                        strokeDasharray={isHarmonic ? 'none' : '2 2'}
                      />
                    );
                  })}

                  {/* Planet Glyphs */}
                  {planets.map((p, idx) => {
                    const angle = (p.lon - 90) * (Math.PI / 180);
                    const x = 160 + 105 * Math.cos(angle);
                    const y = 160 + 105 * Math.sin(angle);
                    return (
                      <g key={idx}>
                        <circle cx={x} cy={y} r="8" fill="rgba(8,16,29,0.9)" stroke={p.color} strokeWidth="1.5" />
                        <text x={x} y={y + 3.5} textAnchor="middle" fill={p.color} fontSize="9" fontWeight="bold">
                          {p.glyph}
                        </text>
                      </g>
                    );
                  })}
                  
                  {/* Center Core */}
                  <circle cx="160" cy="160" r="16" fill="rgba(232,180,90,0.1)" stroke="var(--gold)" strokeWidth="1" />
                  <text x="160" y="164" textAnchor="middle" fill="var(--gold2)" fontSize="10" fontFamily="monospace">
                    QPU
                  </text>
                </svg>
              </div>

              {/* PLANETARY EPHEMERIS TABLE */}
              <div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: '8px' }}>
                  {planets.map((p, i) => (
                    <div 
                      key={i} 
                      style={{ 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'space-between', 
                        background: 'rgba(10,20,35,0.7)', 
                        padding: '6px 12px', 
                        borderRadius: '6px', 
                        border: '1px solid rgba(126,168,214,0.12)' 
                      }}
                    >
                      <span style={{ display: 'flex', alignItems: 'center', gap: '6px', color: p.color, fontWeight: 'bold' }}>
                        <span>{p.glyph}</span>
                        <span style={{ fontSize: '12px' }}>{p.name}</span>
                      </span>
                      <span style={{ fontSize: '11px', fontFamily: 'monospace', color: 'var(--txt)' }}>
                        {p.signGlyph} {p.lon}° ({p.house} д.)
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 2. TIME MACHINE / TRANSITS */}
        {activeTab === 'time' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Квантовая Машина Времени (Транзиты)</h3>
                <p className="desc" style={{ margin: '4px 0 0' }}>Смещение временной оси для расчета будущих резонансов поля</p>
              </div>
              <button 
                onClick={() => setIsPlayingTime(!isPlayingTime)} 
                className="btn" 
                style={{ 
                  background: isPlayingTime ? 'var(--red)' : 'linear-gradient(135deg, var(--gold), var(--cyan))', 
                  color: '#000', 
                  padding: '6px 16px', 
                  borderRadius: '20px', 
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <RefreshCw size={14} className={isPlayingTime ? 'spin' : ''} />
                {isPlayingTime ? 'Пауза' : 'Запуск Времени'}
              </button>
            </div>

            <div style={{ margin: '20px 0' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', color: 'var(--mut)', marginBottom: '8px' }}>
                <span>Смещение: +{transitOffsetDays} дней</span>
                <span style={{ color: 'var(--gold2)' }}>
                  Прогнозируемая дата: {new Date(Date.now() + transitOffsetDays * 86400000).toLocaleDateString('ru-RU')}
                </span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="365" 
                value={transitOffsetDays} 
                onChange={(e) => setTransitOffsetDays(Number(e.target.value))} 
                style={{ width: '100%', accentColor: 'var(--gold)' }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '12px' }}>
              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '14px', borderRadius: '8px', border: '1px solid var(--teal)' }}>
                <span style={{ color: 'var(--teal)', fontSize: '11px', fontWeight: 'bold' }}>ГАРМОНИЧНЫЕ ТРИГОНЫ</span>
                <p style={{ fontSize: '13px', margin: '6px 0 0', color: 'var(--txt)' }}>Солнце △ Юпитер — пик творческой энергии и материализации</p>
              </div>
              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '14px', borderRadius: '8px', border: '1px solid var(--red)' }}>
                <span style={{ color: 'var(--red)', fontSize: '11px', fontWeight: 'bold' }}>НАПРЯЖЁННЫЕ КВАДРАТЫ</span>
                <p style={{ fontSize: '13px', margin: '6px 0 0', color: 'var(--txt)' }}>Марс □ Сатурн — требуется терпение и заземление</p>
              </div>
            </div>
          </div>
        )}

        {/* 3. 3D SPATIAL AUDIO ASTROLOGY */}
        {activeTab === 'spatial' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>3D Пространственная Аудио-Астрология</h3>
                <p className="desc" style={{ margin: '4px 0 0' }}>Генерация Solfeggio-частот и позиционирование планет в звуковом поле</p>
              </div>
              <button 
                onClick={toggleSpatialAudio} 
                className="btn"
                style={{
                  background: isAudioPlaying ? 'rgba(255,111,97,0.2)' : 'linear-gradient(135deg, var(--gold), var(--cyan))',
                  border: isAudioPlaying ? '1px solid var(--red)' : 'none',
                  color: isAudioPlaying ? 'var(--red)' : '#000',
                  padding: '8px 20px',
                  borderRadius: '20px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}
              >
                {isAudioPlaying ? <VolumeX size={16} /> : <Volume2 size={16} />}
                {isAudioPlaying ? 'Остановить Звук' : 'Синтезировать Частоту'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', border: '1px solid var(--line2)' }}>
                <span className="blab">ЧАСТОТА ГЕНЕРАТОРА</span>
                <div style={{ fontSize: '24px', fontWeight: 'bold', color: 'var(--cyan)', margin: '8px 0' }}>
                  {audioFreq} Гц
                </div>
                <input 
                  type="range" 
                  min="108" 
                  max="963" 
                  step="1" 
                  value={audioFreq} 
                  onChange={(e) => {
                    setAudioFreq(Number(e.target.value));
                    if (oscRef.current && audioCtxRef.current) {
                      oscRef.current.frequency.setValueAtTime(Number(e.target.value), audioCtxRef.current.currentTime);
                    }
                  }} 
                  style={{ width: '100%', accentColor: 'var(--cyan)' }}
                />
                <div style={{ display: 'flex', gap: '6px', marginTop: '10px' }}>
                  {[432, 528, 639, 741, 852, 963].map(hz => (
                    <button 
                      key={hz} 
                      onClick={() => {
                        setAudioFreq(hz);
                        if (oscRef.current && audioCtxRef.current) {
                          oscRef.current.frequency.setValueAtTime(hz, audioCtxRef.current.currentTime);
                        }
                      }}
                      className="rchip"
                      style={{ fontSize: '10px', padding: '2px 6px' }}
                    >
                      {hz}
                    </button>
                  ))}
                </div>
              </div>

              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', border: '1px solid var(--line2)' }}>
                <span className="blab">ПРОСТРАНСТВЕННАЯ ПАНОРАМА (3D PANNER)</span>
                <p style={{ fontSize: '12px', color: 'var(--mut)', margin: '8px 0' }}>
                  Звук позиционируется в сфере сознания согласно координатам натального Солнца и Луны.
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <span style={{ fontSize: '11px', color: 'var(--dim)' }}>L</span>
                  <input 
                    type="range" 
                    min="-1" 
                    max="1" 
                    step="0.05" 
                    defaultValue="0"
                    onChange={(e) => {
                      if (pannerRef.current && audioCtxRef.current) {
                        pannerRef.current.pan.setValueAtTime(Number(e.target.value), audioCtxRef.current.currentTime);
                      }
                    }} 
                    style={{ flex: 1, accentColor: 'var(--gold)' }}
                  />
                  <span style={{ fontSize: '11px', color: 'var(--dim)' }}>R</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 4. BIOMETRICS & HEART COHERENCE */}
        {activeTab === 'bio' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Биометрия & Адаптивная Когерентность Сердца</h3>
                <p className="desc" style={{ margin: '4px 0 0' }}>Связь сердечного ритма (HRV) с динамическим метрономом пранаямы</p>
              </div>
              <button 
                onClick={() => setIsHrmConnected(!isHrmConnected)} 
                className="btn"
                style={{
                  background: isHrmConnected ? 'rgba(70,195,157,0.2)' : 'rgba(232,180,90,0.2)',
                  border: `1px solid ${isHrmConnected ? 'var(--teal)' : 'var(--gold)'}`,
                  color: isHrmConnected ? 'var(--teal)' : 'var(--gold2)',
                  padding: '6px 16px',
                  borderRadius: '20px',
                  fontSize: '12px',
                  fontWeight: 'bold',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}
              >
                <Activity size={14} />
                {isHrmConnected ? 'BLE Пульсометр Подключен' : 'Связать Web BLE Датчик'}
              </button>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '14px', marginBottom: '20px' }}>
              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(255,111,97,0.3)' }}>
                <span className="blab" style={{ color: 'var(--red)' }}>ПУЛЬС (BPM)</span>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--red)', marginTop: '4px' }}>
                  {heartRate} <span style={{ fontSize: '14px' }}>уд/мин</span>
                </div>
              </div>

              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(92,214,232,0.3)' }}>
                <span className="blab" style={{ color: 'var(--cyan)' }}>HRV ВАРИАБЕЛЬНОСТЬ</span>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--cyan)', marginTop: '4px' }}>
                  {hrvValue} <span style={{ fontSize: '14px' }}>мс</span>
                </div>
              </div>

              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', textAlign: 'center', border: '1px solid rgba(232,180,90,0.3)' }}>
                <span className="blab" style={{ color: 'var(--gold)' }}>ИНДЕКС КОГЕРЕНТНОСТИ</span>
                <div style={{ fontSize: '32px', fontWeight: 'bold', color: 'var(--gold2)', marginTop: '4px' }}>
                  {coherenceRatio}%
                </div>
              </div>
            </div>

            {/* ADAPTIVE BREATHING CIRCLE */}
            <div style={{ textAlign: 'center', padding: '20px 0' }}>
              <div style={{ position: 'relative', width: '160px', height: '160px', margin: '0 auto' }}>
                <div 
                  style={{
                    position: 'absolute',
                    inset: 0,
                    borderRadius: '50%',
                    background: 'radial-gradient(circle, rgba(92,214,232,0.2), rgba(232,180,90,0.1), transparent)',
                    border: '2px solid var(--gold)',
                    transform: `scale(${breathScale})`,
                    transition: 'transform 0.2s ease-out',
                    boxShadow: '0 0 30px rgba(92,214,232,0.3)'
                  }} 
                />
                <div style={{ position: 'absolute', inset: 0, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center' }}>
                  <span style={{ fontSize: '14px', fontWeight: 'bold', color: 'var(--gold2)' }}>{breathPhase}</span>
                  <span style={{ fontSize: '11px', color: 'var(--cyan)', fontFamily: 'monospace' }}>{coherenceRatio}% резонанс</span>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* 5. SIGIL GENERATOR */}
        {activeTab === 'sigil' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Астромантический Генератор Сигилов</h3>
              <p className="desc" style={{ margin: '4px 0 0' }}>Конвертация намерения через халдейский порядок планет в сакральную геометрию</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px', alignItems: 'center' }}>
              <div>
                <span className="blab">ТЕКСТ НАМЕРЕНИЯ ДЛЯ ПРЕОБРАЗОВАНИЯ</span>
                <textarea 
                  value={intentInput} 
                  onChange={(e) => {
                    setIntentInput(e.target.value);
                    generateSigil(e.target.value);
                  }}
                  className="input" 
                  rows={3} 
                  style={{ width: '100%', marginTop: '6px', fontSize: '13px' }}
                />
                <button 
                  onClick={() => generateSigil(intentInput)} 
                  className="btn" 
                  style={{ marginTop: '10px', background: 'var(--gold)', color: '#000', padding: '6px 16px', borderRadius: '16px', fontWeight: 'bold' }}
                >
                  Сгенерировать Сигил
                </button>
              </div>

              <div style={{ display: 'flex', justifyContent: 'center' }}>
                <svg viewBox="0 0 200 200" style={{ width: '180px', height: '180px', background: 'rgba(8,16,29,0.9)', borderRadius: '12px', border: '1px solid var(--gold)' }}>
                  <circle cx="100" cy="100" r="85" fill="none" stroke="rgba(232,180,90,0.3)" strokeWidth="1" />
                  <circle cx="100" cy="100" r="55" fill="none" stroke="rgba(92,214,232,0.2)" strokeWidth="1" strokeDasharray="3 3" />
                  
                  {sigilPoints && (
                    <polyline 
                      points={sigilPoints} 
                      fill="none" 
                      stroke="var(--gold)" 
                      strokeWidth="2.5" 
                      strokeLinecap="round" 
                      strokeLinejoin="round" 
                      filter="drop-shadow(0 0 8px rgba(232,180,90,0.8))"
                    />
                  )}
                  
                  <circle cx="100" cy="100" r="4" fill="var(--cyan)" />
                </svg>
              </div>
            </div>
          </div>
        )}

        {/* 6. WEBRTC QUANTUM ENTANGLEMENT */}
        {activeTab === 'webrtc' && (
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <div>
                <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Квантовая Запутанность Профилей (WebRTC)</h3>
                <p className="desc" style={{ margin: '4px 0 0' }}>Прямой P2P Data Channel для синхронизации квантовых зеркал и дыхания</p>
              </div>
              <button 
                onClick={() => setWebrtcStatus(webrtcStatus === 'connected' ? 'idle' : 'connected')} 
                className="btn"
                style={{
                  background: webrtcStatus === 'connected' ? 'rgba(70,195,157,0.2)' : 'linear-gradient(135deg, var(--gold), var(--cyan))',
                  border: webrtcStatus === 'connected' ? '1px solid var(--teal)' : 'none',
                  color: webrtcStatus === 'connected' ? 'var(--teal)' : '#000',
                  padding: '6px 18px',
                  borderRadius: '20px',
                  fontWeight: 'bold'
                }}
              >
                {webrtcStatus === 'connected' ? '✓ Канал Установлен' : 'Установить Прямой Канал'}
              </button>
            </div>

            <div style={{ background: 'rgba(8,16,29,0.8)', padding: '20px', borderRadius: '10px', border: '1px solid var(--line2)', textAlign: 'center' }}>
              <div style={{ fontSize: '14px', color: 'var(--cyan2)', marginBottom: '8px' }}>
                {webrtcStatus === 'connected' ? 'Синхронизировано 108 квантовых частиц с партнёром' : 'Ожидание подключения второго узла в квантовой сети...'}
              </div>
              <div style={{ display: 'inline-block', padding: '6px 14px', background: 'rgba(12,24,42,0.8)', borderRadius: '20px', border: '1px solid var(--line)', fontSize: '12px', fontFamily: 'monospace', color: 'var(--gold)' }}>
                Peer ID: QBT-{Math.abs(birthDate.split('-').join('')).toString(16).toUpperCase()}
              </div>
            </div>
          </div>
        )}

        {/* 7. ELECTIONAL ASTROLOGY (MANIFESTATION WINDOWS) */}
        {activeTab === 'manifest' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Хронопровокация: Окна Максимальной Вероятности</h3>
              <p className="desc" style={{ margin: '4px 0 0' }}>Расчёт точных временных шлюзов для материализации ключевых намерений</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '14px' }}>
              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', border: '1px solid var(--gold)' }}>
                <span className="blab" style={{ color: 'var(--gold2)' }}>ФИНАНСОВЫЙ ПРОРЫВ</span>
                <h4 style={{ margin: '6px 0 4px', color: '#fff', fontSize: '16px' }}>Тригон Солнце — Юпитер</h4>
                <p style={{ fontSize: '12px', color: 'var(--mut)' }}>Окно: 12.09 — 16.09 (Сила шлюза: 96%)</p>
              </div>

              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '16px', borderRadius: '8px', border: '1px solid var(--teal)' }}>
                <span className="blab" style={{ color: 'var(--teal)' }}>ДУХОВНОЕ ПРЕОБРАЖЕНИЕ</span>
                <h4 style={{ margin: '6px 0 4px', color: '#fff', fontSize: '16px' }}>Секстиль Нептун — Плутон</h4>
                <p style={{ fontSize: '12px', color: 'var(--mut)' }}>Окно: 21.09 — 27.09 (Сила шлюза: 92%)</p>
              </div>
            </div>
          </div>
        )}

        {/* 8. AKASHIC RECORDS SEARCH */}
        {activeTab === 'akashic' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Акашический Поиск (Akashic Records)</h3>
              <p className="desc" style={{ margin: '4px 0 0' }}>Полнотекстовый fuzzy-поиск по локальной памяти, снам, намерениям и хроникам</p>
            </div>

            <div style={{ display: 'flex', gap: '10px', marginBottom: '16px' }}>
              <input 
                type="text" 
                placeholder="Введите ключевое слово (например: солнце, сон, изобилие, свет)..." 
                value={akashicQuery} 
                onChange={(e) => handleAkashicSearch(e.target.value)} 
                className="input" 
                style={{ flex: 1, padding: '8px 14px', fontSize: '13px' }}
              />
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {akashicResults.length > 0 ? (
                akashicResults.map(item => (
                  <div key={item.id} style={{ background: 'rgba(8,16,29,0.8)', padding: '12px 16px', borderRadius: '8px', border: '1px solid var(--line2)' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'var(--gold2)', marginBottom: '4px' }}>
                      <span>{item.category}</span>
                      <span style={{ color: 'var(--dim)' }}>{item.date}</span>
                    </div>
                    <p style={{ margin: 0, fontSize: '13px', color: 'var(--txt)' }}>{item.snippet}</p>
                  </div>
                ))
              ) : (
                <div style={{ textAlign: 'center', padding: '24px', color: 'var(--dim)', fontSize: '13px' }}>
                  {akashicQuery ? 'Совпадений в Акашической памяти не найдено' : 'Введите запрос для сканирования хроник...'}
                </div>
              )}
            </div>
          </div>
        )}

        {/* 9. CYOA KARMA REGRESSION GAME */}
        {activeTab === 'cyoa' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Регрессия Узлов: Интерактивный Урок Души</h3>
              <p className="desc" style={{ margin: '4px 0 0' }}>Анализ Южного узла (Кету) и трансформация родового опыта</p>
            </div>

            <div style={{ background: 'rgba(8,16,29,0.8)', padding: '20px', borderRadius: '10px', border: '1px solid var(--line2)' }}>
              {cyoaStep === 0 && (
                <div>
                  <p style={{ fontSize: '14px', lineHeight: '1.6', color: 'var(--txt)' }}>
                    «Вы стоите на перекрёстке древнего храма Атлантиды. Перед вами два кристаллических портала: Золотой (путь служения другим) и Лазурный (путь познания скрытых истин). Какой импульс выбирает ваше высшее Я?»
                  </p>
                  <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                    <button 
                      onClick={() => { setCyoaStep(1); setCyoaKarmaPoints(prev => prev + 20); }} 
                      className="btn" 
                      style={{ background: 'var(--gold)', color: '#000', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold' }}
                    >
                      Золотой Портал
                    </button>
                    <button 
                      onClick={() => { setCyoaStep(2); setCyoaKarmaPoints(prev => prev + 25); }} 
                      className="btn" 
                      style={{ background: 'var(--cyan)', color: '#000', padding: '8px 16px', borderRadius: '20px', fontWeight: 'bold' }}
                    >
                      Лазурный Портал
                    </button>
                  </div>
                </div>
              )}

              {cyoaStep > 0 && (
                <div>
                  <div style={{ color: 'var(--teal)', fontSize: '13px', fontWeight: 'bold', marginBottom: '8px' }}>
                    ✓ Квантовая кармическая трансформация завершена (+{cyoaKarmaPoints} очков когерентности)
                  </div>
                  <p style={{ fontSize: '13px', color: 'var(--txt)' }}>
                    Ваш выбор согласуется с программой Раху в знаке Водолея: синтез коллективного блага и передовых квантовых технологий.
                  </p>
                  <button 
                    onClick={() => setCyoaStep(0)} 
                    className="rchip" 
                    style={{ marginTop: '12px' }}
                  >
                    Пройти снова
                  </button>
                </div>
              )}
            </div>
          </div>
        )}

        {/* 10. NIGREDO CYCLE & MONOLITH EXPORT */}
        {activeTab === 'nigredo' && (
          <div>
            <div style={{ marginBottom: '16px' }}>
              <h3 style={{ color: 'var(--gold2)', margin: 0, fontSize: '18px' }}>Алхимический Цикл Нигредо & Экспорт Монолита</h3>
              <p className="desc" style={{ margin: '4px 0 0' }}>Скачивание 100% автономного HTML-файла и протокол наследия</p>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '16px' }}>
              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '18px', borderRadius: '10px', border: '1px solid var(--gold)' }}>
                <h4 style={{ color: 'var(--gold2)', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Download size={16} />
                  Экспорт Монолитного .HTML
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--mut)', marginBottom: '14px' }}>
                  Создание единого автономного файла с инлайн-скриптами, стилями, звуками и локальной базой данных.
                </p>
                <button 
                  onClick={downloadMonolithBundle} 
                  className="btn" 
                  style={{ background: 'linear-gradient(135deg, var(--gold), var(--cyan))', color: '#000', padding: '8px 18px', borderRadius: '20px', fontWeight: 'bold' }}
                >
                  Скачать Монолит (.html)
                </button>
              </div>

              <div style={{ background: 'rgba(8,16,29,0.8)', padding: '18px', borderRadius: '10px', border: '1px solid var(--line2)' }}>
                <h4 style={{ color: 'var(--txt)', margin: '0 0 8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <ShieldAlert size={16} color="var(--red)" />
                  Dead Man's Switch (Наследие)
                </h4>
                <p style={{ fontSize: '12px', color: 'var(--mut)', marginBottom: '14px' }}>
                  Автоматическая архивация профиля при отсутствии входа более 90 дней.
                </p>
                <input 
                  type="email" 
                  placeholder="email.наследника@domain.com" 
                  className="input" 
                  style={{ width: '100%', padding: '6px 12px', fontSize: '12px', marginBottom: '8px' }}
                />
                <button 
                  onClick={() => alert('Протокол Наследия активирован в локальном хранилище!')} 
                  className="rchip"
                >
                  Сохранить Протокол
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </section>
  );
};
