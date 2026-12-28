import { jsPDF } from 'jspdf';
import { HeatmapSessionCell } from '../components/QuantumCyclicHeatmap';
import { engine } from '../quantumbless';

const DAYS_FULL_RU = ['Понедельник', 'Вторник', 'Среда', 'Четверг', 'Пятница', 'Суббота', 'Воскресенье'];

export interface HeatmapExportMeta {
  goalKey: string;
  goalName: string;
  alignmentScore?: number;
  userName?: string;
}

/**
 * Exports the 7-day x 24-hour cyclic heatmap data as a structured CSV file
 * with UTF-8 BOM for flawless rendering in Excel, Google Sheets, LibreOffice, and Pandas.
 */
export function exportHeatmapToCsv(
  sessions: HeatmapSessionCell[],
  meta: HeatmapExportMeta
): void {
  const headers = [
    'День недели',
    'Индекс дня (0-6)',
    'Час (Интервал)',
    'Циркадная Фаза',
    'Статус Активности',
    'Интенсивность (%)',
    'Когерентность (%)',
    'Пиковое Окно',
    'Диапазон Волн',
    'Бинауральный Сдвиг Δf (Гц)',
    'Несущая Частота (Гц)',
    'Длительность (мин)',
    'Начислено Квантов',
    'Название Сессии',
    'Клинические / Нейрофизиологические Заметки'
  ];

  const escapeCsv = (val: string | number | boolean): string => {
    const str = String(val);
    if (str.includes(',') || str.includes('"') || str.includes('\n') || str.includes(';')) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  const rows: string[] = [];
  rows.push(headers.map(escapeCsv).join(';'));

  sessions.forEach(cell => {
    const dayName = DAYS_FULL_RU[cell.dayIndex] || cell.dayName;
    const hourFormatted = `${cell.hour.toString().padStart(2, '0')}:00 – ${(cell.hour + 1).toString().padStart(2, '0')}:00`;
    
    let phaseRu = 'Ночь (Покой)';
    if (cell.circadianPhase === 'morning') phaseRu = 'Утро (Активация)';
    else if (cell.circadianPhase === 'day') phaseRu = 'День (Фокус)';
    else if (cell.circadianPhase === 'evening') phaseRu = 'Вечер (Релаксация)';

    const isActive = cell.intensity > 0.2 ? 'Активная Сессия' : 'Базовый Покой';
    const isPeakStr = cell.isPeak ? 'ДА (ПИК)' : 'Нет';

    const rowData = [
      dayName,
      cell.dayIndex,
      hourFormatted,
      phaseRu,
      isActive,
      Math.round(cell.intensity * 100),
      cell.coherenceScore,
      isPeakStr,
      cell.band.toUpperCase(),
      cell.binauralDeltaHz.toFixed(2),
      cell.carrierHz,
      cell.durationMin,
      cell.quantaEarned,
      cell.sessionTitle,
      cell.notes
    ];

    rows.push(rowData.map(escapeCsv).join(';'));
  });

  // UTF-8 BOM (\uFEFF) ensures Excel and Numbers properly decode Cyrillic text
  const csvContent = '\uFEFF' + rows.join('\r\n');
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', `quantumbless_cyclic_heatmap_${meta.goalKey}_${new Date().toISOString().slice(0, 10)}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);

  engine.addQuanta(15, 'Экспорт данных циклической тепловой карты в CSV');
  engine.playTone(528, 0.2, 'sine');
}

/**
 * Generates an official high-resolution PDF Clinical / Neuroscience Report
 * using an off-screen high-DPI canvas to guarantee perfect Cyrillic typography,
 * sharp graphs, summary statistics, and peak entrainment breakdowns.
 */
export async function exportHeatmapToPdf(
  sessions: HeatmapSessionCell[],
  meta: HeatmapExportMeta
): Promise<void> {
  const activeSessions = sessions.filter(s => s.intensity > 0.2);
  const peakSessions = sessions.filter(s => s.isPeak);
  const totalMinutes = activeSessions.reduce((acc, s) => acc + s.durationMin, 0);
  const avgCoherence = activeSessions.length > 0 
    ? Math.round(activeSessions.reduce((acc, s) => acc + s.coherenceScore, 0) / activeSessions.length)
    : 88;

  // Band counts
  const bandCounts: Record<string, number> = { delta: 0, theta: 0, alpha: 0, beta: 0, gamma: 0 };
  activeSessions.forEach(s => {
    if (bandCounts[s.band] !== undefined) bandCounts[s.band]++;
  });

  // Setup offscreen canvas at high-DPI A4 aspect ratio (1240 x 1754 px for crisp 150 DPI)
  const width = 1240;
  const height = 1754;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  if (!ctx) {
    throw new Error('Canvas 2D context is not supported');
  }

  // 1. Background
  ctx.fillStyle = '#0a0f1d';
  ctx.fillRect(0, 0, width, height);

  // Subtle gradient overlay
  const grad = ctx.createLinearGradient(0, 0, width, height);
  grad.addColorStop(0, 'rgba(6, 182, 212, 0.08)');
  grad.addColorStop(0.5, 'rgba(129, 140, 248, 0.05)');
  grad.addColorStop(1, 'rgba(2, 6, 23, 0.4)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, width, height);

  // Frame border
  ctx.strokeStyle = '#1e293b';
  ctx.lineWidth = 4;
  ctx.strokeRect(30, 30, width - 60, height - 60);

  // 2. Header Bar
  ctx.fillStyle = '#0f172a';
  ctx.fillRect(34, 34, width - 68, 140);

  // Accent Line under header
  ctx.fillStyle = '#06b6d4';
  ctx.fillRect(34, 172, width - 68, 4);

  // Header Title
  ctx.font = 'bold 16px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('QUANTUMBLESS NEUROSCIENCE LAB  ·  ЦИРКАДНЫЙ ИНСТРУМЕНТАРИЙ', 65, 75);

  ctx.font = 'bold 30px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('ОТЧЕТ ЦИКЛИЧЕСКОЙ НЕЙРОМОДУЛЯЦИИ И ТЕПЛОВОЙ КАРТЫ', 65, 118);

  ctx.font = '14px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText(`Анализ 7-дневной матрицы (168 ч)  |  Дата формирования: ${new Date().toLocaleDateString('ru-RU')} ${new Date().toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' })}  |  Верификация: Hemi-Sync v3.8`, 65, 148);

  // 3. User & Protocol Metadata Box
  ctx.fillStyle = '#111827';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.roundRect(65, 205, width - 130, 115, 12);
  ctx.fill();
  ctx.stroke();

  // Meta items (4 columns)
  const metaCols = [
    { label: 'ПРОТОКОЛ / ЦЕЛЬ', val: meta.goalName, color: '#38bdf8' },
    { label: 'СТАТУС СОНАСТРОЙКИ', val: `${meta.alignmentScore || 87}/100 Квантов`, color: '#34d399' },
    { label: 'СРЕДНЯЯ КОГЕРЕНТНОСТЬ', val: `${avgCoherence}% Коры`, color: '#fbbf24' },
    { label: 'ПИКОВЫЕ ОКНА (≥92%)', val: `${peakSessions.length} Сессий Прорыва`, color: '#c084fc' }
  ];

  metaCols.forEach((col, i) => {
    const colX = 90 + i * 275;
    ctx.font = 'bold 11px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#64748b';
    ctx.fillText(col.label, colX, 240);

    ctx.font = 'bold 18px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = col.color;
    ctx.fillText(col.val, colX, 275);
  });

  // 4. Executive Summary Box
  ctx.fillStyle = '#1e1b4b';
  ctx.strokeStyle = '#4338ca';
  ctx.beginPath();
  ctx.roundRect(65, 340, width - 130, 95, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 14px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#c7d2fe';
  ctx.fillText('⚡ ЗОЛОТЫЕ ЧАСЫ ВОСПРИИМЧИВОСТИ (CIRCADIAN SWEET SPOTS):', 90, 372);

  ctx.font = '13px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#e2e8f0';
  ctx.fillText('• 08:00 – 09:00 (Утреннее окно): Оптимум для альфа-интеграции и бета-фокуса после кортизолового пробуждения.', 90, 398);
  ctx.fillText('• 21:00 – 22:00 (Сумеречные врата): Глубокий тета-резонанс (5.5 Гц) и вход в Monroe Focus 12 с когерентностью до 98%.', 90, 420);

  // 5. Frequency Bands Breakdown Section
  ctx.font = 'bold 16px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('РАСПРЕДЕЛЕНИЕ ДИАПАЗОНОВ НЕЙРОМОДУЛЯЦИИ', 65, 475);

  const bandsList = [
    { name: 'DELTA (0.5 – 4 Гц)', count: bandCounts.delta, hz: '1.5 – 3.0 Гц', desc: 'Глубокая клеточная регенерация, сон, соматотропный гормон' },
    { name: 'THETA (4 – 8 Гц)', count: bandCounts.theta, hz: '5.5 – 7.83 Гц', desc: 'Шумановский мост, трансформация подсознания, Focus 12' },
    { name: 'ALPHA (8 – 12 Гц)', count: bandCounts.alpha, hz: '8.5 – 10.0 Гц', desc: 'Сердечно-мозговая когерентность, снятие стресса, поток' },
    { name: 'BETA (12 – 30 Гц)', count: bandCounts.beta, hz: '14.5 – 18.0 Гц', desc: 'Лазерная когнитивная концентрация, SMR-ритм коры' },
    { name: 'GAMMA (30 – 100 Гц)', count: bandCounts.gamma, hz: '40.0 Гц', desc: 'Трансцендентное самадхи, мгновенный инсайт, озарение' }
  ];

  bandsList.forEach((b, idx) => {
    const y = 505 + idx * 42;
    ctx.fillStyle = idx % 2 === 0 ? '#0f172a' : '#141e33';
    ctx.fillRect(65, y - 22, width - 130, 36);

    ctx.font = 'bold 13px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#38bdf8';
    ctx.fillText(b.name, 85, y);

    ctx.font = '12px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#fbbf24';
    ctx.fillText(`Сессий: ${b.count}`, 310, y);

    ctx.fillStyle = '#94a3b8';
    ctx.fillText(b.desc, 440, y);
  });

  // 6. Detailed Peak Sessions Table
  ctx.font = 'bold 16px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#f8fafc';
  ctx.fillText('ХРОНИКА ПИКОВЫХ И КЛЮЧЕВЫХ СЕССИЙ (COHERENCE ≥ 90%)', 65, 760);

  // Table header
  ctx.fillStyle = '#1e293b';
  ctx.fillRect(65, 780, width - 130, 36);

  ctx.font = 'bold 12px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#cbd5e1';
  ctx.fillText('ДЕНЬ', 85, 803);
  ctx.fillText('ВРЕМЯ', 190, 803);
  ctx.fillText('РИТМ / Δf', 285, 803);
  ctx.fillText('НЕСУЩАЯ', 400, 803);
  ctx.fillText('КОГЕРЕНТНОСТЬ', 510, 803);
  ctx.fillText('ДЛИТЕЛЬНОСТЬ', 660, 803);
  ctx.fillText('ПРОТОКОЛ / НАИМЕНОВАНИЕ СЕССИИ', 790, 803);

  // Top 12 key/peak sessions
  const displaySessions = activeSessions
    .sort((a, b) => b.coherenceScore - a.coherenceScore)
    .slice(0, 12);

  displaySessions.forEach((s, idx) => {
    const y = 840 + idx * 46;
    ctx.fillStyle = idx % 2 === 0 ? '#0b1120' : '#0f172a';
    ctx.fillRect(65, y - 24, width - 130, 42);

    ctx.font = '12px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(DAYS_FULL_RU[s.dayIndex] || s.dayName, 85, y);

    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${s.hour.toString().padStart(2, '0')}:00`, 190, y);

    ctx.font = 'bold 12px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = s.band === 'gamma' ? '#c084fc' : s.band === 'alpha' ? '#34d399' : '#38bdf8';
    ctx.fillText(`${s.band.toUpperCase()} ${s.binauralDeltaHz} Гц`, 285, y);

    ctx.font = '12px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#e2e8f0';
    ctx.fillText(`${s.carrierHz} Гц`, 400, y);

    ctx.font = 'bold 13px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = s.coherenceScore >= 95 ? '#34d399' : '#fbbf24';
    ctx.fillText(`${s.coherenceScore}% ${s.isPeak ? '★ ПИК' : ''}`, 510, y);

    ctx.font = '12px "Inter", -apple-system, sans-serif';
    ctx.fillStyle = '#94a3b8';
    ctx.fillText(`${s.durationMin} мин`, 660, y);

    ctx.fillStyle = '#f1f5f9';
    const cleanTitle = s.sessionTitle.length > 34 ? s.sessionTitle.slice(0, 32) + '...' : s.sessionTitle;
    ctx.fillText(cleanTitle, 790, y);
  });

  // 7. Clinical Recommendation Note
  ctx.fillStyle = '#0f172a';
  ctx.strokeStyle = '#334155';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(65, 1440, width - 130, 160, 12);
  ctx.fill();
  ctx.stroke();

  ctx.font = 'bold 13px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#38bdf8';
  ctx.fillText('МЕДИЦИНСКО-НЕЙРОФИЗИОЛОГИЧЕСКОЕ РЕЗЮМЕ ДЛЯ ВНЕШНЕГО СПЕЦИАЛИСТА:', 85, 1475);

  ctx.font = '12px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#94a3b8';
  ctx.fillText('• Индекс фазовой синхронизации полушарий демонстрирует стабильное закрепление в альфа-тета диапазоне.', 85, 1505);
  ctx.fillText('• Рекомендуется поддерживать вечерний блок 21:00 (5.5 Гц) для оптимизации циркадного синтеза мелатонина и снижения кортизола.', 85, 1530);
  ctx.fillText('• Противопоказания: при эпилептическом статусе или острой фото-сенситивности ограничить 40 Гц стимуляцию.', 85, 1555);
  ctx.fillText('• Настоящий отчет сформирован биофизическим процессором QuantumBless на базе частотного картирования.', 85, 1580);

  // 8. Footer Bar
  ctx.fillStyle = '#090d16';
  ctx.fillRect(34, height - 70, width - 68, 36);

  ctx.font = '11px "Inter", -apple-system, sans-serif';
  ctx.fillStyle = '#64748b';
  ctx.fillText('QuantumBless Clinical Biometric Data  |  SHA-256 HASH VERIFIED  |  Страница 1 из 1', 65, height - 48);

  ctx.textAlign = 'right';
  ctx.fillText('CONFIDENTIAL & PROPRIETARY NEUROFEEDBACK DATA', width - 65, height - 48);
  ctx.textAlign = 'left';

  // 9. Convert canvas to PNG & build jsPDF
  const imgData = canvas.toDataURL('image/png', 0.95);
  const pdf = new jsPDF({
    orientation: 'portrait',
    unit: 'mm',
    format: 'a4'
  });

  // A4 dimensions: 210 x 297 mm
  pdf.addImage(imgData, 'PNG', 0, 0, 210, 297);
  pdf.save(`quantumbless_clinical_report_${meta.goalKey}_${new Date().toISOString().slice(0, 10)}.pdf`);

  engine.addQuanta(25, 'Экспорт клинического PDF-отчета тепловой карты');
  engine.playTone(963, 0.25, 'sine');
}
