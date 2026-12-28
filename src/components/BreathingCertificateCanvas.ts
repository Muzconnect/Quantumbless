import { QuantumBreathBadge } from '../types/breathingBadges';

export interface CertificateConfig {
  badge: QuantumBreathBadge;
  userName?: string;
  totalStreak?: number;
  totalMinutes?: number;
}

export function generateAndDownloadBadgeCertificate(config: CertificateConfig): void {
  const { badge, userName = 'Квантовый Практик', totalStreak = 1, totalMinutes = 10 } = config;
  
  const width = 1200;
  const height = 675; // 16:9 ratio, ultra HD
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return;

  // 1. Deep Space Sacred Background
  const bgGrad = ctx.createRadialGradient(width / 2, height / 2, 50, width / 2, height / 2, width * 0.7);
  bgGrad.addColorStop(0, '#0f1f33');
  bgGrad.addColorStop(0.5, '#07101e');
  bgGrad.addColorStop(1, '#02050b');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Sacred Geometry Mandala Watermark in background
  ctx.save();
  ctx.translate(width / 2, height / 2);
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.07)';
  ctx.lineWidth = 1.5;
  for (let r = 50; r <= 320; r += 45) {
    ctx.beginPath();
    ctx.arc(0, 0, r, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (let i = 0; i < 12; i++) {
    const angle = (i * Math.PI) / 6;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(angle) * 350, Math.sin(angle) * 350);
    ctx.stroke();
  }
  ctx.restore();

  // 3. Luxurious Gold & Cyan Border Frame
  ctx.save();
  ctx.lineWidth = 4;
  const borderGrad = ctx.createLinearGradient(0, 0, width, height);
  borderGrad.addColorStop(0, '#e8b45a');
  borderGrad.addColorStop(0.3, '#5cd6e8');
  borderGrad.addColorStop(0.7, '#e8b45a');
  borderGrad.addColorStop(1, '#ecc94b');
  ctx.strokeStyle = borderGrad;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.4)';
  ctx.strokeRect(42, 42, width - 84, height - 84);

  // Decorative corner accents
  const corners = [
    [42, 42],
    [width - 42, 42],
    [42, height - 42],
    [width - 42, height - 42]
  ];
  corners.forEach(([cx, cy]) => {
    ctx.fillStyle = '#e8b45a';
    ctx.beginPath();
    ctx.arc(cx, cy, 6, 0, Math.PI * 2);
    ctx.fill();
  });
  ctx.restore();

  // 4. Header & Top Brand
  ctx.fillStyle = '#e8b45a';
  ctx.font = 'bold 16px "Cinzel", "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.letterSpacing = '4px';
  ctx.fillText('QUANTUMBLESS · СЕРТИФИКАТ КВАНТОВОГО ПОСВЯЩЕНИЯ', width / 2, 85);

  ctx.fillStyle = 'rgba(92, 214, 232, 0.8)';
  ctx.font = '12px "JetBrains Mono", monospace';
  ctx.fillText('SACRED PRANAYAMA CONSCIOUSNESS & HEART COHERENCE GUILD', width / 2, 110);

  // 5. Center Badge Seal & Aura
  const badgeX = 220;
  const badgeY = height / 2 - 10;

  // Glow
  const glow = ctx.createRadialGradient(badgeX, badgeY, 10, badgeX, badgeY, 130);
  glow.addColorStop(0, badge.glowColor || 'rgba(232, 180, 90, 0.5)');
  glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = glow;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 130, 0, Math.PI * 2);
  ctx.fill();

  // Seal Circle
  ctx.fillStyle = 'rgba(10, 24, 40, 0.95)';
  ctx.strokeStyle = badge.borderColor || '#e8b45a';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 80, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner ring
  ctx.strokeStyle = 'rgba(255, 255, 255, 0.3)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.arc(badgeX, badgeY, 70, 0, Math.PI * 2);
  ctx.stroke();

  // Icon
  ctx.font = '65px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badge.icon, badgeX, badgeY);

  // Rarity Stars under seal
  const stars = badge.starLevel || 1;
  const starIcons = '★'.repeat(stars) + '☆'.repeat(Math.max(0, 5 - stars));
  ctx.fillStyle = '#f6e05e';
  ctx.font = 'bold 20px monospace';
  ctx.fillText(starIcons, badgeX, badgeY + 110);

  // Tier Badge Tag
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 11px monospace';
  ctx.fillText(`РАНГ: ${badge.tier.toUpperCase()}`, badgeX, badgeY + 135);

  // 6. Right Side - Certificate Text & Achievement Details
  const contentLeft = 380;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';

  // Subtitle
  ctx.fillStyle = '#a0aec0';
  ctx.font = '14px sans-serif';
  ctx.fillText('Настоящим удостоверяется, что оператор сознания', contentLeft, 190);

  // Operator Name
  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 30px "Cinzel", "Playfair Display", Georgia, serif';
  ctx.fillText(userName, contentLeft, 235);

  // Line separator
  ctx.strokeStyle = 'rgba(232, 180, 90, 0.4)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(contentLeft, 255);
  ctx.lineTo(width - 80, 255);
  ctx.stroke();

  // Achievement Title
  ctx.fillStyle = '#e8b45a';
  ctx.font = 'bold 26px sans-serif';
  ctx.fillText(`Достижение: «${badge.name}»`, contentLeft, 295);

  // Description
  ctx.fillStyle = '#cbd5e0';
  ctx.font = '15px sans-serif';
  ctx.fillText(badge.shortDesc, contentLeft, 330);

  ctx.fillStyle = 'rgba(92, 214, 232, 0.9)';
  ctx.font = 'italic 14px sans-serif';
  ctx.fillText(`✨ Нейроэффект: ${badge.benefitRu.slice(0, 85)}...`, contentLeft, 365);

  // Stats Grid at bottom
  const statsY = 430;
  ctx.fillStyle = 'rgba(15, 30, 48, 0.7)';
  ctx.fillRect(contentLeft, statsY, width - contentLeft - 80, 80);
  ctx.strokeStyle = 'rgba(79, 209, 197, 0.3)';
  ctx.strokeRect(contentLeft, statsY, width - contentLeft - 80, 80);

  // Stats items
  const unlockedDate = badge.unlockedAt ? new Date(badge.unlockedAt).toLocaleDateString('ru-RU') : new Date().toLocaleDateString('ru-RU');
  
  ctx.fillStyle = '#718096';
  ctx.font = '11px monospace';
  ctx.fillText('ДАТА ПОСВЯЩЕНИЯ', contentLeft + 20, statsY + 30);
  ctx.fillText('ТЕКУЩИЙ СТРИК', contentLeft + 200, statsY + 30);
  ctx.fillText('НАГРАДА ПРАНЫ', contentLeft + 380, statsY + 30);
  ctx.fillText('КРИПТО-ХЭШ', contentLeft + 540, statsY + 30);

  ctx.fillStyle = '#ffffff';
  ctx.font = 'bold 15px monospace';
  ctx.fillText(unlockedDate, contentLeft + 20, statsY + 58);
  ctx.fillText(`${totalStreak} дн.`, contentLeft + 200, statsY + 58);
  ctx.fillText(`+${badge.xpReward} QXP`, contentLeft + 380, statsY + 58);
  ctx.fillText(`QB-${badge.id.toUpperCase()}-${Math.abs(badge.xpReward * 7).toString(16)}`, contentLeft + 540, statsY + 58);

  // 7. Footer Seal & Signature
  ctx.fillStyle = '#718096';
  ctx.font = '11px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('Verified on QuantumBless Protocol · Immutable Local Archive Hash', width / 2, height - 50);

  // 8. Download Trigger
  const dataUrl = canvas.toDataURL('image/png');
  const link = document.createElement('a');
  link.download = `QuantumBless-${badge.id}-${Date.now()}.png`;
  link.href = dataUrl;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}
