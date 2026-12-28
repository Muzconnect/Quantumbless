import React, { useState, useEffect, useRef } from 'react';
import { Compass, RotateCw, Volume2, Sparkles, Layers, Sliders } from 'lucide-react';
import { engine } from '../quantumbless';

interface HemiSync3DSpatializerProps {
  isSpatialActive: boolean;
  onToggleSpatial: (active: boolean) => void;
  orbitSpeed: number; // rotations per minute (e.g. 2, 4, 8)
  onChangeOrbitSpeed: (speed: number) => void;
  elevation: 'eye' | 'parietal' | 'crown';
  onChangeElevation: (elev: 'eye' | 'parietal' | 'crown') => void;
  currentAngle: number; // 0 to 360 degrees
}

export const HemiSync3DSpatializer: React.FC<HemiSync3DSpatializerProps> = ({
  isSpatialActive,
  onToggleSpatial,
  orbitSpeed,
  onChangeOrbitSpeed,
  elevation,
  onChangeElevation,
  currentAngle
}) => {
  const radarCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Draw 360-degree radar visualizer showing sound source orbiting listener's head
  useEffect(() => {
    const canvas = radarCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const w = canvas.width;
    const h = canvas.height;
    const cx = w / 2;
    const cy = h / 2;
    const radius = w * 0.38;

    ctx.clearRect(0, 0, w, h);

    // Deep radar background
    ctx.fillStyle = '#020713';
    ctx.fillRect(0, 0, w, h);

    // Concentric orbit rings
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.15)';
    ctx.lineWidth = 1;
    [0.35, 0.7, 1.0].forEach(rMult => {
      ctx.beginPath();
      ctx.arc(cx, cy, radius * rMult, 0, Math.PI * 2);
      ctx.stroke();
    });

    // Crosshairs
    ctx.strokeStyle = 'rgba(56, 189, 248, 0.1)';
    ctx.beginPath();
    ctx.moveTo(cx, cy - radius);
    ctx.lineTo(cx, cy + radius);
    ctx.moveTo(cx - radius, cy);
    ctx.lineTo(cx + radius, cy);
    ctx.stroke();

    // Listener's Head at Center
    ctx.fillStyle = '#0f172a';
    ctx.strokeStyle = '#38bdf8';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(cx, cy, 14, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Nose pointer (facing North)
    ctx.fillStyle = '#38bdf8';
    ctx.beginPath();
    ctx.moveTo(cx - 4, cy - 13);
    ctx.lineTo(cx, cy - 20);
    ctx.lineTo(cx + 4, cy - 13);
    ctx.fill();

    // Left Ear
    ctx.fillStyle = '#38bdf8';
    ctx.fillRect(cx - 17, cy - 4, 3, 8);
    // Right Ear
    ctx.fillStyle = '#34d399';
    ctx.fillRect(cx + 14, cy - 4, 3, 8);

    // Orbiting Sound Source Position
    const rad = (currentAngle * Math.PI) / 180;
    const sx = cx + Math.sin(rad) * radius;
    const sy = cy - Math.cos(rad) * radius;

    // Orbit trajectory trail
    if (isSpatialActive) {
      ctx.strokeStyle = 'rgba(168, 85, 247, 0.4)';
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.arc(cx, cy, radius, 0, Math.PI * 2);
      ctx.stroke();

      // Sound Beacon
      ctx.fillStyle = '#a855f7';
      ctx.shadowColor = '#c084fc';
      ctx.shadowBlur = 12;
      ctx.beginPath();
      ctx.arc(sx, sy, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.shadowBlur = 0;

      // Pulse wave ring around beacon
      ctx.strokeStyle = 'rgba(192, 132, 252, 0.5)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(sx, sy, 12, 0, Math.PI * 2);
      ctx.stroke();
    } else {
      // Static stereo markers
      ctx.fillStyle = '#64748b';
      ctx.beginPath();
      ctx.arc(cx - radius * 0.75, cy, 5, 0, Math.PI * 2);
      ctx.arc(cx + radius * 0.75, cy, 5, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [isSpatialActive, currentAngle]);

  const elevationLabels: Record<string, { title: string; desc: string; deg: string }> = {
    eye: { title: 'Горизонт (0°)', desc: 'Естественный уровень ушей в плоскости висков', deg: 'Z=0m' },
    parietal: { title: 'Теменной (+30°)', desc: 'Легкий подъем источника в сторону гипофиза', deg: 'Z=+0.8m' },
    crown: { title: 'Корона / Парение (+60°)', desc: 'Эффект парения над телом (Сахасрара / Focus 12)', deg: 'Z=+1.8m' }
  };

  return (
    <div className="p-5 rounded-2xl bg-slate-900/90 border border-purple-500/30 shadow-xl space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 pb-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-xl bg-purple-950/80 border border-purple-500/40 flex items-center justify-center text-purple-400">
            <Compass className="w-4 h-4" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-mono text-purple-400 font-bold uppercase">
                Binaural 3D HRTF Spatializer
              </span>
              <span className="text-[10px] px-2 py-0.5 rounded-full bg-purple-950 text-purple-300 border border-purple-500/30">
                Орбита 360°
              </span>
            </div>
            <h4 className="text-sm font-bold text-white mt-0.5">
              Пространственный Звук & Вращение Фазы Вокруг Головы
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-3">
          <label className="relative inline-flex items-center cursor-pointer">
            <input
              type="checkbox"
              checked={isSpatialActive}
              onChange={(e) => {
                onToggleSpatial(e.target.checked);
                if (e.target.checked) {
                  engine.addQuanta(15, 'Включение 3D HRTF пространственного звукового кокона');
                }
              }}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-800 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-slate-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-purple-500"></div>
            <span className="ml-2 text-xs font-semibold text-white">
              {isSpatialActive ? '3D АКТИВЕН' : 'СТАТИЧЕСКИЙ L/R'}
            </span>
          </label>
        </div>
      </div>

      <p className="text-xs text-slate-300 leading-relaxed">
        С помощью алгоритмов <strong className="text-purple-300">HRTF (Head-Related Transfer Function)</strong> звуковая волна плавно циркулирует по орбите вокруг вашей головы, создавая глубокое ощущение акустического кокона и стирая физические границы черепа.
      </p>

      {/* Radar Canvas and Orbit Controls */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center">
        {/* Radar */}
        <div className="md:col-span-5 flex flex-col items-center justify-center p-3 rounded-xl bg-slate-950 border border-slate-800">
          <canvas
            ref={radarCanvasRef}
            width={180}
            height={180}
            className="w-40 h-40 block rounded-full"
          />
          <div className="text-[10px] font-mono text-slate-400 mt-2 flex items-center gap-2">
            <span>Азимут: <strong className="text-purple-300">{Math.round(currentAngle)}°</strong></span>
            <span>•</span>
            <span className="text-cyan-300">{elevationLabels[elevation].deg}</span>
          </div>
        </div>

        {/* Speed & Elevation Controls */}
        <div className="md:col-span-7 space-y-3">
          {/* Orbit Speed */}
          <div className="space-y-1.5">
            <div className="flex justify-between text-xs text-slate-300">
              <span className="flex items-center gap-1.5">
                <RotateCw className="w-3.5 h-3.5 text-purple-400" />
                <span>Скорость вращения орбиты:</span>
              </span>
              <span className="font-mono text-purple-300">{orbitSpeed} об/мин</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {[
                { speed: 1.5, label: 'Медленно (1.5)' },
                { speed: 3.5, label: 'Медитация (3.5)' },
                { speed: 7.0, label: 'Чакры (7.0)' }
              ].map(opt => (
                <button
                  key={opt.speed}
                  type="button"
                  onClick={() => onChangeOrbitSpeed(opt.speed)}
                  className={`py-1.5 px-2 rounded-lg text-[11px] font-medium border transition ${
                    orbitSpeed === opt.speed
                      ? 'bg-purple-950 border-purple-400 text-purple-200 font-bold'
                      : 'bg-slate-950 border-slate-800 text-slate-400 hover:text-white'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>

          {/* Elevation / Height Level */}
          <div className="space-y-1.5 pt-1">
            <div className="text-xs text-slate-300 flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-purple-400" />
              <span>Вертикальное парение (Элевация):</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['eye', 'parietal', 'crown'] as const).map(elev => (
                <button
                  key={elev}
                  type="button"
                  onClick={() => onChangeElevation(elev)}
                  className={`p-2 rounded-lg text-left text-xs border transition ${
                    elevation === elev
                      ? 'bg-purple-950 border-purple-400 text-purple-200 font-bold'
                      : 'bg-slate-950 border-slate-850 text-slate-400 hover:text-white'
                  }`}
                >
                  <div className="font-bold text-[11px]">{elevationLabels[elev].title.split('(')[0]}</div>
                  <div className="text-[9px] text-slate-400 mt-0.5">{elevationLabels[elev].deg}</div>
                </button>
              ))}
            </div>
            <p className="text-[10px] text-slate-400 italic">
              {elevationLabels[elevation].desc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
