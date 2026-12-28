import React, { useEffect, useRef } from 'react';

interface ChladniLissajousVisualizerProps {
  mode?: 'lissajous' | 'chladni' | 'sacred_mandala';
  carrierHz?: number;
  beatHz?: number;
  accentColor?: string;
  isBreathing?: boolean;
}

export const ChladniLissajousVisualizer: React.FC<ChladniLissajousVisualizerProps> = ({
  mode = 'lissajous',
  carrierHz = 216,
  beatHz = 4.5,
  accentColor = '#38bdf8',
  isBreathing = true,
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animationFrameId: number;
    let time = 0;

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = window.devicePixelRatio || 1;
      canvas.width = parent.clientWidth * dpr;
      canvas.height = parent.clientHeight * dpr;
      ctx.scale(dpr, dpr);
    };

    resize();
    window.addEventListener('resize', resize);

    const render = () => {
      time += 0.015;
      const width = canvas.width / (window.devicePixelRatio || 1);
      const height = canvas.height / (window.devicePixelRatio || 1);
      const centerX = width / 2;
      const centerY = height / 2;
      const radius = Math.min(width, height) * 0.42;

      // Soft clear with trail
      ctx.fillStyle = 'rgba(2, 6, 23, 0.18)';
      ctx.fillRect(0, 0, width, height);

      if (mode === 'lissajous') {
        // Parametric Lissajous figure: x = A*sin(a*t + d), y = B*sin(b*t)
        // Derive ratio from carrier and beat
        const aRatio = Math.max(1, Math.min(8, Math.round((carrierHz % 100) / 12) || 3));
        const bRatio = Math.max(1, Math.min(8, Math.round(beatHz * 1.5) || 2));
        const deltaPhase = time * 0.8;
        const breathScale = isBreathing ? 1 + 0.08 * Math.sin(time * 0.5) : 1;

        ctx.save();
        ctx.translate(centerX, centerY);

        // Draw multiple glowing harmonic rings
        const numCurves = 3;
        for (let c = 0; c < numCurves; c++) {
          const curveScale = radius * (1 - c * 0.18) * breathScale;
          const curveAlpha = 0.85 - c * 0.25;
          const phaseOffset = deltaPhase + (c * Math.PI) / 3;

          ctx.beginPath();
          ctx.strokeStyle = accentColor;
          ctx.globalAlpha = curveAlpha;
          ctx.lineWidth = c === 0 ? 2.5 : 1.2;
          ctx.shadowBlur = 16;
          ctx.shadowColor = accentColor;

          const steps = 360;
          for (let i = 0; i <= steps; i++) {
            const theta = (i / steps) * Math.PI * 2;
            const x = Math.sin(aRatio * theta + phaseOffset) * curveScale;
            const y = Math.sin(bRatio * theta) * curveScale;
            if (i === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }

        // Draw interference nodes (bright beads)
        const nodeCount = aRatio * bRatio;
        ctx.fillStyle = '#ffffff';
        ctx.shadowColor = '#ffffff';
        ctx.shadowBlur = 10;
        for (let k = 0; k < nodeCount; k++) {
          const tNode = (k / nodeCount) * Math.PI * 2 + time * 0.3;
          const nx = Math.sin(aRatio * tNode + deltaPhase) * radius * breathScale;
          const ny = Math.sin(bRatio * tNode) * radius * breathScale;
          ctx.beginPath();
          ctx.arc(nx, ny, 3, 0, Math.PI * 2);
          ctx.fill();
        }

        ctx.restore();
      } else if (mode === 'chladni') {
        // Chladni 2D nodal lines: w(x,y) = a*sin(n*pi*x)*sin(m*pi*y) - b*sin(m*pi*x)*sin(n*pi*y) = 0
        const n = Math.max(2, Math.min(7, Math.floor(carrierHz / 70) || 3));
        const m = Math.max(1, Math.min(6, Math.floor(beatHz) || 2));
        const breathScale = isBreathing ? 1 + 0.05 * Math.sin(time * 0.6) : 1;

        ctx.save();
        ctx.translate(centerX, centerY);

        ctx.strokeStyle = accentColor;
        ctx.lineWidth = 1.5;
        ctx.shadowBlur = 12;
        ctx.shadowColor = accentColor;

        const rings = 24;
        const ptsPerRing = 180;
        for (let r = 1; r <= rings; r++) {
          const currentR = (r / rings) * radius * breathScale;
          ctx.beginPath();
          for (let p = 0; p <= ptsPerRing; p++) {
            const angle = (p / ptsPerRing) * Math.PI * 2;
            const normX = Math.cos(angle);
            const normY = Math.sin(angle);
            const chladniVal =
              Math.sin(n * normX * Math.PI + time * 0.5) * Math.sin(m * normY * Math.PI) -
              Math.sin(m * normX * Math.PI) * Math.sin(n * normY * Math.PI + time * 0.3);

            const modR = currentR * (1 + 0.15 * chladniVal);
            const px = Math.cos(angle) * modR;
            const py = Math.sin(angle) * modR;

            if (p === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
          }
          ctx.globalAlpha = 0.2 + 0.6 * (r / rings);
          ctx.stroke();
        }

        ctx.restore();
      } else {
        // Sacred Mandala Geometry
        ctx.save();
        ctx.translate(centerX, centerY);

        const petals = 12;
        const breathScale = isBreathing ? 1 + 0.1 * Math.sin(time * 0.4) : 1;

        for (let layer = 1; layer <= 4; layer++) {
          const lRadius = (layer / 4) * radius * breathScale;
          const rotOffset = time * (layer % 2 === 0 ? 0.2 : -0.2) + (layer * Math.PI) / petals;

          ctx.strokeStyle = accentColor;
          ctx.globalAlpha = 0.4 + layer * 0.15;
          ctx.lineWidth = 1.6;
          ctx.shadowBlur = 10;
          ctx.shadowColor = accentColor;

          ctx.beginPath();
          for (let i = 0; i < petals; i++) {
            const ang = (i / petals) * Math.PI * 2 + rotOffset;
            const cx = Math.cos(ang) * lRadius;
            const cy = Math.sin(ang) * lRadius;
            ctx.arc(cx, cy, lRadius * 0.35, 0, Math.PI * 2);
          }
          ctx.stroke();
        }

        ctx.restore();
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, [mode, carrierHz, beatHz, accentColor, isBreathing]);

  return (
    <div className="w-full h-full relative overflow-hidden rounded-3xl bg-slate-950 flex items-center justify-center">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
