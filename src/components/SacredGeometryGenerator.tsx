import React, { useState, useEffect, useRef } from 'react';
import { Sparkles, Download, Play, Pause, RefreshCw, Layers, Compass, Image as ImageIcon } from 'lucide-react';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

export type SacredGeometryType = 'flower_of_life' | 'sri_yantra' | 'golden_spiral' | 'quantum_torus' | 'metatron_cube';

export interface SacredGeometryOption {
  id: SacredGeometryType;
  name: string;
  nameRu: string;
  desc: string;
  defaultHz: number;
}

export const SACRED_PATTERNS: SacredGeometryOption[] = [
  {
    id: 'flower_of_life',
    name: 'Flower of Life',
    nameRu: 'Цветок Жизни (19 Сфер)',
    desc: 'Первичный матричный код творения, гармонизирующий пространство и раскрывающий клеточный потенциал.',
    defaultHz: 528
  },
  {
    id: 'sri_yantra',
    name: 'Sri Yantra',
    nameRu: 'Шри Янтра (9 Золотых Треугольников)',
    desc: 'Высшая геометрическая проекция непроявленного источника (Бинду), притягивающая изобилие и порядок.',
    defaultHz: 963
  },
  {
    id: 'golden_spiral',
    name: 'Golden Spiral (Phi 1.618)',
    nameRu: 'Золотая Спираль Фибоначчи',
    desc: 'Космический вихрь эволюции сознания, соединяющий микрокосм человека с макрокосмом галактик.',
    defaultHz: 432
  },
  {
    id: 'quantum_torus',
    name: 'Quantum Torus Energy Field',
    nameRu: 'Тороидальное Поле Человека',
    desc: 'Визуализация непрерывного самоподдерживающегося энергоинформационного вихря ауры.',
    defaultHz: 639
  },
  {
    id: 'metatron_cube',
    name: "Metatron's Cube",
    nameRu: 'Куб Метатрона & 5 Платоновых Тел',
    desc: 'Священный кристаллический щит, объединяющий 13 информационных центров бытия.',
    defaultHz: 741
  }
];

interface SacredGeometryGeneratorProps {
  initialIntention?: string;
  alignmentScore?: number;
  onAttachToJournal?: (mandalaPngDataUrl: string, patternName: string) => void;
}

export const SacredGeometryGenerator: React.FC<SacredGeometryGeneratorProps> = ({
  initialIntention = 'Гармония, ясность и квантовое расширение сознания',
  alignmentScore = 88,
  onAttachToJournal
}) => {
  const [selectedPattern, setSelectedPattern] = useState<SacredGeometryType>('flower_of_life');
  const [intentionText, setIntentionText] = useState<string>(initialIntention);
  const [isMeditating, setIsMeditating] = useState<boolean>(true);
  const [rotationSpeed, setRotationSpeed] = useState<number>(0.5);
  const [colorTheme, setColorTheme] = useState<'gold_cyan' | 'violet_emerald' | 'solar_flame' | 'deep_monochrome'>('gold_cyan');
  
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const angleRef = useRef<number>(0);
  const pulseRef = useRef<number>(0);

  // Hash intention to compute subtle hue offsets
  const intentionHash = React.useMemo(() => {
    let hash = 0;
    for (let i = 0; i < intentionText.length; i++) {
      hash = (hash << 5) - hash + intentionText.charCodeAt(i);
      hash |= 0;
    }
    return Math.abs(hash);
  }, [intentionText]);

  // Color schemes
  const getThemePalette = () => {
    switch (colorTheme) {
      case 'gold_cyan':
        return { primary: '#e8b45a', secondary: '#5cd6e8', accent: '#fff', bgGrad: ['#040a17', '#081426'] };
      case 'violet_emerald':
        return { primary: '#b48ce8', secondary: '#46c39d', accent: '#fff', bgGrad: ['#0e071e', '#081b16'] };
      case 'solar_flame':
        return { primary: '#f6ad55', secondary: '#fc8181', accent: '#fff', bgGrad: ['#1c0c08', '#260a0a'] };
      case 'deep_monochrome':
        return { primary: '#e2e8f0', secondary: '#a0aec0', accent: '#fff', bgGrad: ['#05080f', '#000000'] };
    }
  };

  // Draw procedural pattern
  const drawGeometry = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const palette = getThemePalette();

    const render = () => {
      if (isMeditating) {
        angleRef.current += (rotationSpeed * 0.005);
        pulseRef.current += 0.02;
      }

      ctx.clearRect(0, 0, w, h);

      // Background Gradient
      const bgGrad = ctx.createRadialGradient(cx, cy, 20, cx, cy, w * 0.7);
      bgGrad.addColorStop(0, palette.bgGrad[1]);
      bgGrad.addColorStop(1, palette.bgGrad[0]);
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      ctx.save();
      ctx.translate(cx, cy);
      ctx.rotate(angleRef.current);

      const breathingScale = 1 + Math.sin(pulseRef.current) * 0.035;
      ctx.scale(breathingScale, breathingScale);

      // Procedural renderers based on type
      if (selectedPattern === 'flower_of_life') {
        drawFlowerOfLife(ctx, palette);
      } else if (selectedPattern === 'sri_yantra') {
        drawSriYantra(ctx, palette);
      } else if (selectedPattern === 'golden_spiral') {
        drawGoldenSpiral(ctx, palette);
      } else if (selectedPattern === 'quantum_torus') {
        drawQuantumTorus(ctx, palette);
      } else if (selectedPattern === 'metatron_cube') {
        drawMetatronCube(ctx, palette);
      }

      ctx.restore();

      // Intention Watermark / Banner at bottom
      ctx.save();
      ctx.font = '11px monospace';
      ctx.fillStyle = 'rgba(232, 180, 90, 0.7)';
      ctx.textAlign = 'center';
      const displayText = intentionText.length > 55 ? intentionText.slice(0, 52) + '…' : intentionText;
      ctx.fillText(`«${displayText}» · Alignment: ${alignmentScore}%`, cx, h - 16);
      ctx.restore();

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();
  };

  // 1. FLOWER OF LIFE
  const drawFlowerOfLife = (ctx: CanvasRenderingContext2D, palette: any) => {
    const r = 38;
    const rings = 3;

    ctx.strokeStyle = palette.primary;
    ctx.lineWidth = 1.2;

    // Center circle
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();

    for (let layer = 1; layer <= rings; layer++) {
      const count = layer * 6;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2;
        const x = Math.cos(a) * (r * layer);
        const y = Math.sin(a) * (r * layer);

        ctx.strokeStyle = layer % 2 === 0 ? palette.secondary : palette.primary;
        ctx.beginPath();
        ctx.arc(x, y, r, 0, Math.PI * 2);
        ctx.stroke();
      }
    }

    // Outer double boundary
    ctx.strokeStyle = palette.accent;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.arc(0, 0, r * (rings + 0.85), 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(0, 0, r * (rings + 1.05), 0, Math.PI * 2);
    ctx.stroke();
  };

  // 2. SRI YANTRA
  const drawSriYantra = (ctx: CanvasRenderingContext2D, palette: any) => {
    const size = 150;

    // 9 Interlocking Triangles
    const configs = [
      { up: true, scale: 1.0, col: palette.primary },
      { up: false, scale: 0.92, col: palette.secondary },
      { up: true, scale: 0.82, col: palette.primary },
      { up: false, scale: 0.74, col: palette.secondary },
      { up: true, scale: 0.64, col: palette.primary },
      { up: false, scale: 0.55, col: palette.secondary },
      { up: true, scale: 0.45, col: palette.primary },
      { up: false, scale: 0.35, col: palette.secondary },
      { up: true, scale: 0.25, col: palette.primary }
    ];

    configs.forEach(cfg => {
      ctx.strokeStyle = cfg.col;
      ctx.lineWidth = 1.2;
      ctx.beginPath();
      const s = size * cfg.scale;
      const h = s * (Math.sqrt(3) / 2);

      if (cfg.up) {
        ctx.moveTo(0, -h * 0.6);
        ctx.lineTo(-s / 2, h * 0.4);
        ctx.lineTo(s / 2, h * 0.4);
      } else {
        ctx.moveTo(0, h * 0.6);
        ctx.lineTo(-s / 2, -h * 0.4);
        ctx.lineTo(s / 2, -h * 0.4);
      }
      ctx.closePath();
      ctx.stroke();
    });

    // Center Bindu Point
    ctx.fillStyle = '#fff';
    ctx.shadowColor = palette.primary;
    ctx.shadowBlur = 12;
    ctx.beginPath();
    ctx.arc(0, 0, 4, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowBlur = 0;

    // Lotus petals ring around
    const petalCount = 16;
    for (let i = 0; i < petalCount; i++) {
      const a = (i / petalCount) * Math.PI * 2;
      const px = Math.cos(a) * (size * 1.15);
      const py = Math.sin(a) * (size * 1.15);
      ctx.strokeStyle = palette.secondary;
      ctx.beginPath();
      ctx.arc(px, py, 14, 0, Math.PI * 2);
      ctx.stroke();
    }
  };

  // 3. GOLDEN SPIRAL
  const drawGoldenSpiral = (ctx: CanvasRenderingContext2D, palette: any) => {
    ctx.lineWidth = 1.5;
    const a = 1.6;
    const b = 0.30635; // Golden spiral growth rate

    // Multi-armed galaxy golden spiral
    const arms = 4;
    for (let arm = 0; arm < arms; arm++) {
      const armOffset = (arm / arms) * Math.PI * 2;
      ctx.strokeStyle = arm % 2 === 0 ? palette.primary : palette.secondary;
      ctx.beginPath();

      for (let theta = 0; theta < Math.PI * 6; theta += 0.05) {
        const r = a * Math.exp(b * theta);
        const x = r * Math.cos(theta + armOffset);
        const y = r * Math.sin(theta + armOffset);

        if (theta === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.stroke();
    }

    // Sacred circles at harmonic radii
    [30, 60, 97, 157].forEach((rad, idx) => {
      ctx.strokeStyle = `${palette.primary}40`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(0, 0, rad, 0, Math.PI * 2);
      ctx.stroke();
    });
  };

  // 4. QUANTUM TORUS
  const drawQuantumTorus = (ctx: CanvasRenderingContext2D, palette: any) => {
    const count = 32;
    const rMajor = 110;
    const rMinor = 55;

    for (let i = 0; i < count; i++) {
      const u = (i / count) * Math.PI * 2;
      const x = Math.cos(u) * rMajor;
      const y = Math.sin(u) * (rMajor * 0.45);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(u);

      ctx.strokeStyle = i % 2 === 0 ? palette.primary : palette.secondary;
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.ellipse(0, 0, rMinor, rMinor * 0.4, u * 2, 0, Math.PI * 2);
      ctx.stroke();

      ctx.restore();
    }
  };

  // 5. METATRON CUBE
  const drawMetatronCube = (ctx: CanvasRenderingContext2D, palette: any) => {
    const r = 18;
    const centers: { x: number; y: number }[] = [{ x: 0, y: 0 }];

    // Inner 6
    const innerDist = 65;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      centers.push({ x: Math.cos(a) * innerDist, y: Math.sin(a) * innerDist });
    }

    // Outer 6
    const outerDist = 130;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      centers.push({ x: Math.cos(a) * outerDist, y: Math.sin(a) * outerDist });
    }

    // Connect all 13 centers to each other
    ctx.strokeStyle = `${palette.secondary}40`;
    ctx.lineWidth = 1;
    for (let i = 0; i < centers.length; i++) {
      for (let j = i + 1; j < centers.length; j++) {
        ctx.beginPath();
        ctx.moveTo(centers[i].x, centers[i].y);
        ctx.lineTo(centers[j].x, centers[j].y);
        ctx.stroke();
      }
    }

    // Draw the 13 spheres
    centers.forEach((c, idx) => {
      ctx.strokeStyle = idx === 0 ? palette.accent : palette.primary;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(c.x, c.y, r, 0, Math.PI * 2);
      ctx.stroke();
    });
  };

  useEffect(() => {
    drawGeometry();
    return () => {
      if (animFrameRef.current) cancelAnimationFrame(animFrameRef.current);
    };
  }, [selectedPattern, colorTheme, intentionText, isMeditating, rotationSpeed]);

  const handleDownloadPng = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dataUrl = canvas.toDataURL('image/png');
    const a = document.createElement('a');
    a.href = dataUrl;
    a.download = `SacredMandala_${selectedPattern}_${Date.now()}.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    bioacousticEngine.playInsightChime(741);
  };

  const handleAttach = () => {
    const canvas = canvasRef.current;
    if (!canvas || !onAttachToJournal) return;
    const dataUrl = canvas.toDataURL('image/png');
    const patObj = SACRED_PATTERNS.find(p => p.id === selectedPattern);
    onAttachToJournal(dataUrl, patObj?.nameRu || 'Сакральная Мандала');
    bioacousticEngine.playInsightChime(528);
  };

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
            <span style={{ fontSize: '20px' }}>🎨</span>
            <strong style={{ fontSize: '14px', color: 'var(--gold)', fontWeight: 800 }}>
              ГЕНЕРАТОР САКРАЛЬНЫХ МАНДАЛ & ЯНТР НАМЕРЕНИЯ
            </strong>
          </div>
          <div style={{ fontSize: '11px', color: 'var(--txt-dim)', marginTop: '2px' }}>
            Процедурная сакральная геометрия, синхронизированная с вибрацией вашего текста и когерентностью поля
          </div>
        </div>

        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            onClick={() => setIsMeditating(!isMeditating)}
            style={{
              padding: '5px 12px',
              borderRadius: '6px',
              background: isMeditating ? 'rgba(92, 214, 232, 0.2)' : 'rgba(255,255,255,0.05)',
              border: isMeditating ? '1px solid var(--cyan)' : '1px solid var(--line2)',
              color: isMeditating ? 'var(--cyan)' : 'var(--txt-dim)',
              fontSize: '11.5px',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '5px'
            }}
          >
            {isMeditating ? <Pause size={13} /> : <Play size={13} />}
            <span>{isMeditating ? 'Пауза вращения' : 'Медитативный поток'}</span>
          </button>
        </div>
      </div>

      {/* Intention Input Bar */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
        <label style={{ fontSize: '10.5px', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 700 }}>
          Текст сокровенного намерения для модуляции геометрии:
        </label>
        <div style={{ display: 'flex', gap: '8px' }}>
          <input
            type="text"
            value={intentionText}
            onChange={e => setIntentionText(e.target.value)}
            placeholder="Введите ваше намерение или аффирмацию..."
            style={{
              flex: 1,
              background: 'rgba(0,0,0,0.5)',
              border: '1px solid var(--line)',
              borderRadius: '6px',
              padding: '8px 12px',
              color: '#fff',
              fontSize: '12.5px'
            }}
          />
          <button
            type="button"
            onClick={() => {
              bioacousticEngine.playSingingBowl(SACRED_PATTERNS.find(p => p.id === selectedPattern)?.defaultHz || 528);
            }}
            style={{
              padding: '8px 12px',
              borderRadius: '6px',
              background: 'rgba(232, 180, 90, 0.15)',
              border: '1px solid var(--gold)',
              color: 'var(--gold)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer'
            }}
            title="Воспроизвести частотный импульс этой мандалы"
          >
            🔔 Резонанс
          </button>
        </div>
      </div>

      {/* Pattern Selector Chips */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '8px' }}>
        {SACRED_PATTERNS.map(pat => {
          const isSel = selectedPattern === pat.id;
          return (
            <button
              key={pat.id}
              type="button"
              onClick={() => {
                setSelectedPattern(pat.id);
                bioacousticEngine.playTone(pat.defaultHz, 0.25);
              }}
              style={{
                padding: '8px 10px',
                borderRadius: '8px',
                background: isSel ? 'rgba(232, 180, 90, 0.15)' : 'rgba(255,255,255,0.02)',
                border: `1.5px solid ${isSel ? 'var(--gold)' : 'var(--line2)'}`,
                textAlign: 'left',
                cursor: 'pointer'
              }}
            >
              <div style={{ fontSize: '11.5px', fontWeight: 800, color: isSel ? 'var(--gold)' : '#fff' }}>
                {pat.nameRu}
              </div>
              <div style={{ fontSize: '9.5px', color: 'var(--txt-dim)', marginTop: '2px', lineHeight: 1.3 }}>
                {pat.desc}
              </div>
            </button>
          );
        })}
      </div>

      {/* Theme Picker */}
      <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
        <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Цветовая аура:</span>
        {[
          { id: 'gold_cyan', label: '👑 Золото & Небо', col: '#e8b45a' },
          { id: 'violet_emerald', label: '🔮 Фиолет & Изумруд', col: '#b48ce8' },
          { id: 'solar_flame', label: '🔥 Солнечный Огонь', col: '#f6ad55' },
          { id: 'deep_monochrome', label: '⚪ Кристальный Монохром', col: '#e2e8f0' }
        ].map(t => (
          <button
            key={t.id}
            type="button"
            onClick={() => setColorTheme(t.id as any)}
            style={{
              padding: '3px 8px',
              borderRadius: '4px',
              fontSize: '10.5px',
              background: colorTheme === t.id ? `${t.col}25` : 'rgba(255,255,255,0.03)',
              border: `1px solid ${colorTheme === t.id ? t.col : 'var(--line2)'}`,
              color: colorTheme === t.id ? t.col : 'var(--txt-dim)',
              cursor: 'pointer'
            }}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Canvas Area */}
      <div
        style={{
          position: 'relative',
          borderRadius: '10px',
          overflow: 'hidden',
          border: '1.5px solid var(--gold)',
          boxShadow: '0 0 35px rgba(232, 180, 90, 0.2)',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
          background: '#040a17'
        }}
      >
        <canvas
          ref={canvasRef}
          width={540}
          height={420}
          style={{ width: '100%', maxWidth: '540px', height: 'auto', display: 'block' }}
        />
      </div>

      {/* Action Buttons */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
        <div style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
          Экспортируйте мандалу как HD-артефакт для медитаций или прикрепите к записи
        </div>

        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={handleDownloadPng}
            style={{
              padding: '7px 14px',
              borderRadius: '6px',
              background: 'rgba(92, 214, 232, 0.15)',
              border: '1px solid var(--cyan)',
              color: 'var(--cyan)',
              fontSize: '11.5px',
              fontWeight: 700,
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '6px'
            }}
          >
            <Download size={13} />
            <span>Скачать PNG</span>
          </button>

          {onAttachToJournal && (
            <button
              type="button"
              onClick={handleAttach}
              style={{
                padding: '7px 16px',
                borderRadius: '6px',
                background: 'linear-gradient(135deg, var(--gold), #5cd6e8)',
                border: 'none',
                color: '#000',
                fontSize: '11.5px',
                fontWeight: 800,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px'
              }}
            >
              <ImageIcon size={13} />
              <span>Прикрепить к Редактору Записи</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
