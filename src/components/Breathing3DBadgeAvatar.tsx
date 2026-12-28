import React, { useRef, useState, useEffect } from 'react';
import { QuantumBreathBadge } from '../types/breathingBadges';
import { Sparkles, Star, Download, Volume2 } from 'lucide-react';
import { generateAndDownloadBadgeCertificate } from './BreathingCertificateCanvas';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

interface Breathing3DBadgeAvatarProps {
  badge: QuantumBreathBadge;
  totalStreak?: number;
  totalMinutes?: number;
}

export const Breathing3DBadgeAvatar: React.FC<Breathing3DBadgeAvatarProps> = ({
  badge,
  totalStreak = 1,
  totalMinutes = 10
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [rotateX, setRotateX] = useState(0);
  const [rotateY, setRotateY] = useState(0);
  const [isHovered, setIsHovered] = useState(false);

  // Particles animation in background
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let animId: number;
    const particles: Array<{ x: number; y: number; vx: number; vy: number; size: number; alpha: number; color: string }> = [];
    const colors = [badge.chakraColor || '#e8b45a', '#5cd6e8', '#ffffff', '#f6ad55'];

    for (let i = 0; i < 28; i++) {
      particles.push({
        x: Math.random() * 260,
        y: Math.random() * 260,
        vx: (Math.random() - 0.5) * 0.8,
        vy: (Math.random() - 0.5) * 0.8 - 0.2,
        size: Math.random() * 2.5 + 1,
        alpha: Math.random() * 0.6 + 0.2,
        color: colors[Math.floor(Math.random() * colors.length)]
      });
    }

    const render = () => {
      ctx.clearRect(0, 0, 260, 260);

      particles.forEach(p => {
        p.x += p.vx;
        p.y += p.vy;
        if (p.x < 0) p.x = 260;
        if (p.x > 260) p.x = 0;
        if (p.y < 0) p.y = 260;
        if (p.y > 260) p.y = 0;

        ctx.fillStyle = p.color;
        ctx.globalAlpha = p.alpha;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fill();
      });

      animId = requestAnimationFrame(render);
    };

    render();

    return () => {
      cancelAnimationFrame(animId);
    };
  }, [badge]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (!containerRef.current) return;
    const rect = containerRef.current.getBoundingClientRect();
    const x = e.clientX - rect.left - rect.width / 2;
    const y = e.clientY - rect.top - rect.height / 2;
    const maxAngle = 18;
    setRotateY((x / (rect.width / 2)) * maxAngle);
    setRotateX(-(y / (rect.height / 2)) * maxAngle);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    setRotateX(0);
    setRotateY(0);
  };

  const handleMouseEnter = () => {
    setIsHovered(true);
  };

  const stars = badge.starLevel || 1;

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '14px' }}>
      {/* 3D TILT CONTAINER */}
      <div
        ref={containerRef}
        onMouseMove={handleMouseMove}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        style={{
          width: '260px',
          height: '260px',
          perspective: '1000px',
          cursor: 'grab',
          position: 'relative'
        }}
      >
        {/* Background Particle Canvas */}
        <canvas
          ref={canvasRef}
          width={260}
          height={260}
          style={{
            position: 'absolute',
            left: 0,
            top: 0,
            pointerEvents: 'none',
            zIndex: 1
          }}
        />

        {/* 3D Holo Card */}
        <div
          style={{
            width: '100%',
            height: '100%',
            borderRadius: '20px',
            background: badge.bgGradient || 'radial-gradient(circle, #1a202c 0%, #0d1117 100%)',
            border: `2px solid ${badge.borderColor || '#e8b45a'}`,
            boxShadow: isHovered
              ? `0 20px 40px rgba(0,0,0,0.6), 0 0 30px ${badge.glowColor || 'rgba(232, 180, 90, 0.5)'}`
              : `0 10px 25px rgba(0,0,0,0.4), 0 0 15px ${badge.glowColor || 'rgba(232, 180, 90, 0.25)'}`,
            transform: `rotateX(${rotateX}deg) rotateY(${rotateY}deg) scale(${isHovered ? 1.04 : 1})`,
            transition: isHovered ? 'transform 0.1s ease-out' : 'transform 0.4s ease-out, box-shadow 0.4s ease-out',
            transformStyle: 'preserve-3d',
            display: 'flex',
            flexDirection: 'column',
            alignItems: 'center',
            justifyContent: 'center',
            padding: '16px',
            position: 'relative',
            zIndex: 2,
            overflow: 'hidden'
          }}
        >
          {/* Holographic light sheen reflection */}
          <div
            style={{
              position: 'absolute',
              top: '-50%',
              left: '-50%',
              width: '200%',
              height: '200%',
              background: 'linear-gradient(135deg, rgba(255,255,255,0.18) 0%, rgba(255,255,255,0) 60%)',
              transform: `translate(${rotateY * 3}px, ${rotateX * 3}px)`,
              pointerEvents: 'none'
            }}
          />

          {/* Concentric Sacred Halo */}
          <div
            style={{
              position: 'absolute',
              width: '140px',
              height: '140px',
              borderRadius: '50%',
              border: '1px dashed rgba(232, 180, 90, 0.4)',
              animation: 'spin 20s linear infinite',
              pointerEvents: 'none'
            }}
          />

          {/* Badge Central Icon */}
          <div
            style={{
              fontSize: '68px',
              filter: `drop-shadow(0 0 16px ${badge.chakraColor || '#e8b45a'})`,
              transform: 'translateZ(40px)',
              transition: 'transform 0.2s ease',
              userSelect: 'none',
              marginBottom: '6px'
            }}
          >
            {badge.icon}
          </div>

          {/* Badge Name */}
          <div
            style={{
              fontSize: '15px',
              fontWeight: 800,
              color: '#ffffff',
              textAlign: 'center',
              textShadow: '0 2px 4px rgba(0,0,0,0.8)',
              transform: 'translateZ(30px)'
            }}
          >
            {badge.name}
          </div>

          {/* Tier & Star Mastery */}
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              marginTop: '4px',
              transform: 'translateZ(25px)'
            }}
          >
            {Array.from({ length: 5 }).map((_, sIdx) => (
              <span
                key={sIdx}
                style={{
                  color: '#f6e05e',
                  fontSize: '14px',
                  opacity: sIdx < stars ? 1 : 0.2,
                  textShadow: sIdx < stars ? '0 0 6px #f6e05e' : 'none'
                }}
              >
                ★
              </span>
            ))}
          </div>

          <div
            style={{
              fontSize: '10px',
              color: badge.chakraColor,
              fontWeight: 700,
              textTransform: 'uppercase',
              letterSpacing: '1px',
              marginTop: '4px',
              transform: 'translateZ(20px)'
            }}
          >
            {badge.tier} Ранг · +{badge.xpReward} QXP
          </div>
        </div>
      </div>

      <div style={{ fontSize: '11px', color: '#a0aec0', display: 'flex', alignItems: 'center', gap: '4px' }}>
        <span>🖱️ Наведите и вращайте артефакт в 3D</span>
      </div>

      {/* Action Buttons: Sound chime & Download PNG */}
      <div style={{ display: 'flex', gap: '8px', width: '100%', maxWidth: '280px' }}>
        <button
          type="button"
          className="btn btn-sm"
          onClick={() => bioacousticEngine.playSingingBowl(528)}
          style={{ flex: 1, fontSize: '11.5px', padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px' }}
        >
          <Volume2 size={13} />
          <span>Гул чаши</span>
        </button>

        <button
          type="button"
          className="btn btn-sm gold"
          onClick={() => generateAndDownloadBadgeCertificate({ badge, totalStreak, totalMinutes })}
          style={{ flex: 1.5, fontSize: '11.5px', padding: '6px 10px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '6px', fontWeight: 700 }}
        >
          <Download size={13} />
          <span>PNG Сертификат</span>
        </button>
      </div>
    </div>
  );
};
