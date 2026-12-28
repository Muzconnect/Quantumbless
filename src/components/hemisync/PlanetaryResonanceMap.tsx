import React, { useRef, useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Globe, Zap, Radio, Users, Compass, Sparkles, Navigation, Layers } from 'lucide-react';
import { engine } from '../../quantumbless';

interface PowerNode {
  id: string;
  nameRu: string;
  country: string;
  lat: number;
  lng: number;
  vortexType: 'chakra' | 'telluric' | 'pyramid' | 'magnetic';
  frequencyHz: number;
  activeOperators: number;
  coherencePercent: number;
  description: string;
}

const PLANETARY_NODES: PowerNode[] = [
  {
    id: 'belukha',
    nameRu: 'Гора Белуха (Алтай)',
    country: 'Россия / Алтай',
    lat: 49.8,
    lng: 86.5,
    vortexType: 'chakra',
    frequencyHz: 136.1, // Земной Ом
    activeOperators: 1420,
    coherencePercent: 99.2,
    description: 'Врата Шамбалы. Главный теллурический энергоузел Евразии, коронный вихрь планетарной решетки.'
  },
  {
    id: 'baikal',
    nameRu: 'Озеро Байкал (Ольхон)',
    country: 'Россия / Сибирь',
    lat: 53.2,
    lng: 107.3,
    vortexType: 'telluric',
    frequencyHz: 432.0,
    activeOperators: 980,
    coherencePercent: 98.6,
    description: 'Планетарный накопитель чистой кристаллической воды и памяти сознания.'
  },
  {
    id: 'sedona',
    nameRu: 'Седона (Вихри Белл-Рок)',
    country: 'США / Аризона',
    lat: 34.8,
    lng: -111.7,
    vortexType: 'magnetic',
    frequencyHz: 528.0,
    activeOperators: 1240,
    coherencePercent: 98.9,
    description: 'Электромагнитный трансформатор тонких тел и активатор творческой манифестации.'
  },
  {
    id: 'giza',
    nameRu: 'Великие Пирамиды Гизы',
    country: 'Египет',
    lat: 29.9,
    lng: 31.1,
    vortexType: 'pyramid',
    frequencyHz: 111.0, // Священная частота мегалитов
    activeOperators: 2150,
    coherencePercent: 99.5,
    description: 'Геодезический центр масс континентов Земли. Гармонический резонатор посвящения.'
  },
  {
    id: 'shasta',
    nameRu: 'Гора Шаста',
    country: 'США / Калифорния',
    lat: 41.4,
    lng: -122.1,
    vortexType: 'chakra',
    frequencyHz: 7.83, // Шуман
    activeOperators: 1100,
    coherencePercent: 98.4,
    description: 'Корневая чакра Земли. Мощный выброс созидательной первородной силы.'
  },
  {
    id: 'glastonbury',
    nameRu: 'Гластонбери Тор (Авалон)',
    country: 'Великобритания',
    lat: 51.1,
    lng: -2.7,
    vortexType: 'telluric',
    frequencyHz: 639.0,
    activeOperators: 890,
    coherencePercent: 97.9,
    description: 'Сердечный центр планетарного меридиана Майкла и Мэри.'
  },
  {
    id: 'kyoto',
    nameRu: 'Гора Курама (Киото)',
    country: 'Япония',
    lat: 35.1,
    lng: 135.7,
    vortexType: 'chakra',
    frequencyHz: 852.0,
    activeOperators: 1320,
    coherencePercent: 99.1,
    description: 'Место рождения Рейки. Вихрь чистого светового сознания и ментальной ясности.'
  },
  {
    id: 'kailash',
    nameRu: 'Гора Кайлас',
    country: 'Тибет',
    lat: 31.0,
    lng: 81.3,
    vortexType: 'chakra',
    frequencyHz: 963.0,
    activeOperators: 2840,
    coherencePercent: 99.8,
    description: 'Седьмая Сахасрара планетарной решетки. Точка абсолютной неподвижности поля.'
  }
];

export const PlanetaryResonanceMap: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [selectedNode, setSelectedNode] = useState<PowerNode>(PLANETARY_NODES[0]);
  const [isTunedIn, setIsTunedIn] = useState(false);

  // Animate planetary grid on 2D/3D projected canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    let rotationAngle = 0;

    const render = () => {
      const width = canvas.width;
      const height = canvas.height;
      const cx = width / 2;
      const cy = height / 2;
      const radius = Math.min(width, height) * 0.38;

      ctx.clearRect(0, 0, width, height);

      // Deep space background glow
      const bgGrad = ctx.createRadialGradient(cx, cy, 10, cx, cy, radius * 1.5);
      bgGrad.addColorStop(0, 'rgba(6, 182, 212, 0.08)');
      bgGrad.addColorStop(0.5, 'rgba(15, 23, 42, 0.04)');
      bgGrad.addColorStop(1, 'transparent');
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, width, height);

      // Globe outer boundary
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // Atmospheric aura glow
      ctx.beginPath();
      ctx.arc(cx, cy, radius + 4, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
      ctx.lineWidth = 4;
      ctx.stroke();

      // Draw latitude lines
      for (let lat = -60; lat <= 60; lat += 30) {
        const radLat = (lat * Math.PI) / 180;
        const rLat = radius * Math.cos(radLat);
        const yLat = cy - radius * Math.sin(radLat);
        ctx.beginPath();
        ctx.ellipse(cx, yLat, rLat, rLat * 0.28, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.12)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }

      // Draw rotating longitude meridians
      for (let i = 0; i < 8; i++) {
        const meridianAngle = rotationAngle + (i * Math.PI) / 4;
        const xOffset = Math.sin(meridianAngle) * radius;
        ctx.beginPath();
        ctx.ellipse(cx, cy, Math.abs(xOffset), radius, 0, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
        ctx.lineWidth = 0.8;
        ctx.stroke();
      }

      // Project & Draw Power Nodes
      const projectedNodes: { node: PowerNode; x: number; y: number; isVisible: boolean }[] = [];

      PLANETARY_NODES.forEach(node => {
        // Simple spherical projection with rotation
        const lambda = ((node.lng * Math.PI) / 180) + rotationAngle;
        const phi = (node.lat * Math.PI) / 180;

        const isVisible = Math.cos(lambda) > -0.2; // roughly facing camera

        const x = cx + radius * Math.cos(phi) * Math.sin(lambda);
        const y = cy - radius * Math.sin(phi);

        projectedNodes.push({ node, x, y, isVisible });
      });

      // Draw Ley-Lines / Web of Coherence between visible nodes
      ctx.beginPath();
      for (let i = 0; i < projectedNodes.length; i++) {
        for (let j = i + 1; j < projectedNodes.length; j++) {
          const n1 = projectedNodes[i];
          const n2 = projectedNodes[j];
          if (n1.isVisible && n2.isVisible) {
            ctx.moveTo(n1.x, n1.y);
            ctx.lineTo(n2.x, n2.y);
          }
        }
      }
      ctx.strokeStyle = 'rgba(52, 211, 153, 0.15)';
      ctx.lineWidth = 0.75;
      ctx.stroke();

      // Render Nodes themselves
      projectedNodes.forEach(({ node, x, y, isVisible }) => {
        if (!isVisible) return;
        const isSelected = selectedNode.id === node.id;

        // Pulsing ring
        const pulse = Math.sin(Date.now() * 0.004 + node.lat) * 3 + 6;

        ctx.beginPath();
        ctx.arc(x, y, isSelected ? pulse + 4 : pulse, 0, Math.PI * 2);
        ctx.strokeStyle = isSelected ? 'rgba(245, 158, 11, 0.8)' : 'rgba(56, 189, 248, 0.5)';
        ctx.lineWidth = 1.5;
        ctx.stroke();

        // Node center dot
        ctx.beginPath();
        ctx.arc(x, y, isSelected ? 4.5 : 3, 0, Math.PI * 2);
        ctx.fillStyle = isSelected ? '#f59e0b' : '#38bdf8';
        ctx.fill();

        // Node label if selected or prominent
        if (isSelected) {
          ctx.font = 'bold 11px monospace';
          ctx.fillStyle = '#fde68a';
          ctx.fillText(node.nameRu, x + 8, y - 6);
        }
      });

      rotationAngle += 0.003;
      animId = requestAnimationFrame(render);
    };

    render();

    return () => cancelAnimationFrame(animId);
  }, [selectedNode]);

  const handleTuneIn = (node: PowerNode) => {
    setSelectedNode(node);
    setIsTunedIn(true);
    engine.addQuanta(15, `Подключение к планетарному узлу: ${node.nameRu}`);
    try {
      engine.playTone(node.frequencyHz, 0.4, 'sine');
    } catch {
      // ignore
    }
  };

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Globe className="w-3.5 h-3.5 text-cyan-400" />
            <span>Planetary Resonance Grid</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Интерактивная Карта Планетарного Резонанса
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Синхронизация с сакральными теллурическими узлами Земли. Операторы объединяют персональную когерентность с природными геомагнитными фокусами решетки.
          </p>
        </div>

        <div className="p-3 rounded-2xl bg-slate-950 border border-slate-800 text-right">
          <div className="text-[10px] uppercase font-mono text-slate-500">Узлов в Решетке</div>
          <div className="text-lg font-black font-mono text-emerald-400">8 Сакральных Фокусов</div>
        </div>
      </div>

      {/* Main Interactive Grid Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
        {/* Canvas Visualizer */}
        <div className="lg:col-span-7 flex flex-col items-center justify-center p-4 rounded-3xl bg-slate-950 border border-slate-850 relative overflow-hidden shadow-inner">
          <canvas
            ref={canvasRef}
            width={520}
            height={420}
            className="w-full max-w-[480px] h-[260px] sm:h-[360px] object-contain cursor-pointer"
            onClick={() => {
              // Cycle node on canvas click
              const nextIdx = (PLANETARY_NODES.findIndex(n => n.id === selectedNode.id) + 1) % PLANETARY_NODES.length;
              setSelectedNode(PLANETARY_NODES[nextIdx]);
            }}
          />
          <div className="text-[11px] font-mono text-slate-400 mt-2 flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            <span>Живая теллурическая решетка • Нажмите на глобус для смены фокуса</span>
          </div>
        </div>

        {/* Selected Node Details & Tune-in */}
        <div className="lg:col-span-5 space-y-4">
          <div className="p-5 rounded-3xl bg-slate-950/80 border border-cyan-500/30 space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <span className="text-[10px] font-mono uppercase text-cyan-400 font-bold tracking-wider">
                  {selectedNode.country}
                </span>
                <h4 className="text-lg font-extrabold text-white mt-0.5">
                  {selectedNode.nameRu}
                </h4>
              </div>
              <span className="px-2.5 py-1 rounded-xl bg-cyan-900/40 border border-cyan-500/30 text-cyan-300 font-mono text-xs font-bold">
                {selectedNode.frequencyHz} Гц
              </span>
            </div>

            <p className="text-xs text-slate-300 leading-relaxed">
              {selectedNode.description}
            </p>

            {/* Live Metrics for this node */}
            <div className="grid grid-cols-2 gap-2.5 pt-2 border-t border-slate-800/80">
              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Операторы Фокуса</div>
                <div className="text-sm font-black font-mono text-white flex items-center gap-1.5 mt-0.5">
                  <Users className="w-3.5 h-3.5 text-cyan-400" />
                  <span>{selectedNode.activeOperators.toLocaleString()}</span>
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-900/90 border border-slate-800">
                <div className="text-[10px] font-mono text-slate-400 uppercase">Когерентность Узла</div>
                <div className="text-sm font-black font-mono text-emerald-400 flex items-center gap-1 mt-0.5">
                  <Zap className="w-3.5 h-3.5 text-emerald-400" />
                  <span>{selectedNode.coherencePercent}%</span>
                </div>
              </div>
            </div>

            {/* Tune-In Button */}
            <button
              type="button"
              onClick={() => handleTuneIn(selectedNode)}
              className="w-full py-3 rounded-2xl bg-gradient-to-r from-cyan-500 via-sky-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs transition shadow-lg shadow-cyan-500/20 flex items-center justify-center gap-2"
            >
              <Radio className="w-4 h-4 text-slate-950" />
              <span>{isTunedIn && selectedNode.id === selectedNode.id ? 'Фаза Синхронизирована ◈' : 'Настроиться на Энергетический Узел (+15 ◈)'}</span>
            </button>
          </div>

          {/* Quick Nodes Selector Pills */}
          <div className="space-y-1.5">
            <div className="text-[11px] font-mono text-slate-400 uppercase font-bold">
              Все Сакральные Локации:
            </div>
            <div className="flex flex-wrap gap-1.5">
              {PLANETARY_NODES.map(node => (
                <button
                  key={node.id}
                  type="button"
                  onClick={() => setSelectedNode(node)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-mono transition border ${
                    selectedNode.id === node.id
                      ? 'bg-cyan-950 text-cyan-300 border-cyan-400 font-bold shadow-sm shadow-cyan-400/20'
                      : 'bg-slate-950 text-slate-400 hover:text-white border-slate-800'
                  }`}
                >
                  {node.nameRu.split(' ')[0]} ({node.frequencyHz} Гц)
                </button>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
