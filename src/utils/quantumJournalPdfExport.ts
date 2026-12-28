import { QuantumJournalEntry, JOURNAL_CATEGORIES, SENTIMENT_META } from '../components/QuantumJournal';

/**
 * Generates a clean, standalone, printable HTML document for an individual Quantum Journal entry.
 * Designed with precise typography, A4 print margins, high-contrast layouts, and print CSS rules.
 */
export function generateJournalEntryPrintHtml(entry: QuantumJournalEntry): string {
  const categoryLabel = JOURNAL_CATEGORIES.find(c => c.id === entry.category)?.label || entry.category;
  const sentiment = entry.sentimentAnalysis;
  const sentMeta = sentiment ? SENTIMENT_META[sentiment.sentiment] : null;

  // Format content markdown/text into clean HTML for printing
  const formatPrintBody = (raw: string): string => {
    if (!raw) return '';
    const lines = raw.split('\n');
    let outHtml = '';
    let inList: 'ul' | 'ol' | null = null;
    let inQuote = false;
    let quoteBuf: string[] = [];

    const flushList = () => {
      if (inList) {
        outHtml += `</${inList}>`;
        inList = null;
      }
    };

    const flushQuote = () => {
      if (inQuote && quoteBuf.length > 0) {
        outHtml += `<blockquote class="print-quote">${quoteBuf.join('<br>')}</blockquote>`;
        inQuote = false;
        quoteBuf = [];
      }
    };

    const formatInline = (str: string): string => {
      return str
        .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
        .replace(/\*([^*]+)\*/g, '<em>$1</em>')
        .replace(/==([^=]+)==/g, '<mark class="print-highlight">$1</mark>')
        .replace(/`([^`]+)`/g, '<code class="print-code">$1</code>')
        .replace(/#([a-zA-Zа-яА-Я0-9_]+)/g, '<span class="print-tag">#$1</span>');
    };

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i].trim();

      if (line === '---' || line === '***') {
        flushList();
        flushQuote();
        outHtml += '<hr class="print-divider" />';
        continue;
      }

      if (line.startsWith('### ')) {
        flushList();
        flushQuote();
        outHtml += `<h4 class="print-h4">${formatInline(line.replace(/^###\s+/, ''))}</h4>`;
        continue;
      }

      if (line.startsWith('## ')) {
        flushList();
        flushQuote();
        outHtml += `<h3 class="print-h3">${formatInline(line.replace(/^##\s+/, ''))}</h3>`;
        continue;
      }

      if (line.startsWith('> ')) {
        flushList();
        inQuote = true;
        quoteBuf.push(formatInline(line.replace(/^>\s+/, '')));
        continue;
      } else if (inQuote) {
        flushQuote();
      }

      // Checklist
      if (line.startsWith('- [ ] ') || line.startsWith('- [x] ')) {
        flushQuote();
        if (inList !== 'ul') {
          flushList();
          inList = 'ul';
          outHtml += '<ul class="print-checklist">';
        }
        const isChecked = line.startsWith('- [x] ');
        const itemText = line.replace(/^- \[[ x]\]\s+/, '');
        outHtml += `<li class="print-check-item ${isChecked ? 'checked' : ''}"><span class="box">${isChecked ? '☒' : '☐'}</span> ${formatInline(itemText)}</li>`;
        continue;
      }

      // Bullet list
      if (line.startsWith('• ') || line.startsWith('- ')) {
        flushQuote();
        if (inList !== 'ul') {
          flushList();
          inList = 'ul';
          outHtml += '<ul class="print-list">';
        }
        const itemText = line.replace(/^[•-]\s+/, '');
        outHtml += `<li>${formatInline(itemText)}</li>`;
        continue;
      }

      // Numbered list
      const numMatch = line.match(/^(\d+)\.\s+/);
      if (numMatch) {
        flushQuote();
        if (inList !== 'ol') {
          flushList();
          inList = 'ol';
          outHtml += '<ol class="print-ordered-list">';
        }
        const itemText = line.replace(/^\d+\.\s+/, '');
        outHtml += `<li>${formatInline(itemText)}</li>`;
        continue;
      }

      flushList();
      flushQuote();

      if (!line) {
        outHtml += '<div class="print-spacer"></div>';
      } else {
        outHtml += `<p class="print-p">${formatInline(line)}</p>`;
      }
    }

    flushList();
    flushQuote();
    return outHtml;
  };

  const cardsHtml = entry.attachedMacCards && entry.attachedMacCards.length > 0 ? `
    <div class="print-section print-cards-section">
      <div class="print-section-title">🎴 ПРИКРЕПЛЕННЫЕ ВЕДИЧЕСКИЕ МАК-АРХЕТИПЫ</div>
      <div class="print-cards-grid">
        ${entry.attachedMacCards.map(card => `
          <div class="print-card-box">
            <div class="print-card-header">
              <span class="card-symbol">${card.symbol || '🎴'}</span>
              <div>
                <strong class="card-name">${card.name}</strong>
                <span class="card-sanskrit">(${card.sanskritName || card.deckTitle})</span>
              </div>
            </div>
            <div class="card-metaphor">«${card.metaphor}»</div>
            <div class="card-details">
              <div class="card-gift"><strong>Дар:</strong> ${card.resourceGift}</div>
              <div class="card-shadow"><strong>Тень:</strong> ${card.shadowAspect}</div>
            </div>
            ${card.affirmation ? `<div class="card-affirmation"><strong>Аффирмация:</strong> «${card.affirmation}»</div>` : ''}
          </div>
        `).join('')}
      </div>
    </div>
  ` : '';

  const aiSynthesisHtml = entry.aiSynthesis ? `
    <div class="print-section print-ai-section">
      <div class="print-section-title">🔮 КВАНТОВЫЙ ИИ-СИНТЕЗ МЕНТОРА (${entry.aiSynthesis.model || 'Gemini 3.7'})</div>
      <div class="print-ai-text">${entry.aiSynthesis.text.replace(/\n/g, '<br>')}</div>
    </div>
  ` : '';

  const realizationHtml = entry.coreRealization ? `
    <div class="print-highlight-box realization-box">
      <div class="box-badge">💎 КЛЮЧЕВОЕ ОСОЗНАНИЕ</div>
      <div class="box-content">${entry.coreRealization}</div>
    </div>
  ` : '';

  const actionStepHtml = entry.intentionActionStep ? `
    <div class="print-highlight-box action-box">
      <div class="box-badge">🗝️ КВАНТОВЫЙ ШАГ (24 ЧАСА)</div>
      <div class="box-content">${entry.intentionActionStep}</div>
    </div>
  ` : '';

  const tagsHtml = entry.tags && entry.tags.length > 0 ? `
    <div class="print-tags-row">
      ${entry.tags.map(t => `<span class="print-tag-badge">${t}</span>`).join(' ')}
    </div>
  ` : '';

  return `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>${entry.title} · Quantum Journal PDF</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
    }
    *, *:before, *:after {
      box-sizing: border-box;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1a202c;
      background: #ffffff;
      margin: 0;
      padding: 0;
      font-size: 11pt;
      line-height: 1.6;
      -webkit-print-color-adjust: exact;
      print-color-adjust: exact;
    }
    .print-container {
      max-width: 800px;
      margin: 0 auto;
      padding: 24px;
      background: #fff;
    }
    /* Header Branding */
    .print-doc-header {
      border-bottom: 2px solid #b7791f;
      padding-bottom: 14px;
      margin-bottom: 18px;
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
    }
    .brand-title {
      font-size: 9pt;
      font-weight: 800;
      letter-spacing: 0.12em;
      color: #744210;
      text-transform: uppercase;
    }
    .doc-type {
      font-size: 18pt;
      font-weight: 900;
      color: #1a202c;
      margin: 4px 0 2px 0;
      line-height: 1.25;
    }
    .doc-meta {
      font-size: 9pt;
      color: #4a5568;
      display: flex;
      gap: 12px;
      margin-top: 4px;
    }
    /* Quantum Alignment Snapshot Pill */
    .alignment-badge {
      background: #fefcbf;
      border: 1px solid #d69e2e;
      border-radius: 6px;
      padding: 6px 12px;
      text-align: right;
      min-width: 140px;
    }
    .alignment-badge .score-val {
      font-size: 16pt;
      font-weight: 900;
      color: #744210;
      line-height: 1;
    }
    .alignment-badge .score-lbl {
      font-size: 7.5pt;
      font-weight: 700;
      color: #975a16;
      text-transform: uppercase;
      margin-top: 2px;
    }
    .alignment-badge .hz-val {
      font-size: 8pt;
      color: #2b6cb0;
      font-weight: 600;
    }

    /* Metadata Bar */
    .metadata-bar {
      display: flex;
      flex-wrap: wrap;
      gap: 10px;
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      border-radius: 6px;
      padding: 8px 12px;
      margin-bottom: 20px;
      font-size: 8.5pt;
    }
    .meta-item {
      display: flex;
      align-items: center;
      gap: 4px;
      color: #2d3748;
    }
    .meta-label {
      color: #718096;
      font-weight: 600;
      text-transform: uppercase;
      font-size: 7.5pt;
    }

    /* Body text styles */
    .print-body {
      margin-bottom: 20px;
    }
    .print-p {
      margin: 0 0 10px 0;
      color: #2d3748;
      text-align: justify;
      line-height: 1.65;
    }
    .print-spacer {
      height: 8px;
    }
    .print-quote {
      margin: 12px 0;
      padding: 10px 16px;
      background: #ebf8ff;
      border-left: 4px solid #3182ce;
      color: #2c5282;
      font-style: italic;
      border-radius: 0 6px 6px 0;
    }
    .print-h3 {
      font-size: 13pt;
      font-weight: 800;
      color: #2b6cb0;
      margin: 16px 0 8px 0;
    }
    .print-h4 {
      font-size: 11pt;
      font-weight: 700;
      color: #975a16;
      margin: 12px 0 6px 0;
    }
    .print-divider {
      border: 0;
      border-top: 1px solid #e2e8f0;
      margin: 16px 0;
    }
    .print-list, .print-ordered-list {
      margin: 8px 0 12px 24px;
      padding: 0;
      color: #2d3748;
    }
    .print-list li, .print-ordered-list li {
      margin-bottom: 4px;
    }
    .print-checklist {
      list-style: none;
      margin: 8px 0 12px 0;
      padding: 0;
    }
    .print-check-item {
      margin-bottom: 4px;
      color: #2d3748;
    }
    .print-check-item.checked {
      color: #718096;
      text-decoration: line-through;
    }
    .print-check-item .box {
      font-family: monospace;
      font-size: 11pt;
      margin-right: 6px;
      color: #4a5568;
    }
    .print-highlight {
      background: #fefcbf;
      padding: 1px 4px;
      border-radius: 2px;
    }
    .print-code {
      font-family: "SFMono-Regular", Consolas, Menlo, monospace;
      background: #edf2f7;
      padding: 1px 4px;
      border-radius: 3px;
      font-size: 9pt;
      color: #805ad5;
    }
    .print-tag {
      color: #3182ce;
      font-weight: 600;
    }

    /* Highlight boxes */
    .print-highlight-box {
      border-radius: 6px;
      padding: 12px 16px;
      margin-bottom: 14px;
      page-break-inside: avoid;
    }
    .realization-box {
      background: #fffaf0;
      border: 1px solid #ecc94b;
      border-left: 4px solid #d69e2e;
    }
    .action-box {
      background: #ebf8ff;
      border: 1px solid #bee3f8;
      border-left: 4px solid #3182ce;
    }
    .box-badge {
      font-size: 8pt;
      font-weight: 800;
      letter-spacing: 0.05em;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .realization-box .box-badge { color: #b7791f; }
    .action-box .box-badge { color: #2b6cb0; }
    .box-content {
      font-size: 10pt;
      font-weight: 600;
      color: #1a202c;
    }

    /* Sections */
    .print-section {
      margin-top: 18px;
      page-break-inside: avoid;
    }
    .print-section-title {
      font-size: 8.5pt;
      font-weight: 800;
      color: #4a5568;
      letter-spacing: 0.08em;
      text-transform: uppercase;
      margin-bottom: 8px;
      border-bottom: 1px solid #e2e8f0;
      padding-bottom: 4px;
    }

    /* Cards Grid */
    .print-cards-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
      gap: 10px;
    }
    .print-card-box {
      background: #f7fafc;
      border: 1px solid #cbd5e0;
      border-radius: 6px;
      padding: 10px 12px;
      font-size: 8.5pt;
    }
    .print-card-header {
      display: flex;
      align-items: center;
      gap: 6px;
      margin-bottom: 4px;
    }
    .card-symbol { font-size: 14pt; }
    .card-name { color: #1a202c; font-weight: 800; font-size: 9.5pt; }
    .card-sanskrit { color: #718096; font-size: 8pt; }
    .card-metaphor { font-style: italic; color: #4a5568; margin-bottom: 6px; font-size: 8pt; }
    .card-details { font-size: 7.5pt; color: #2d3748; line-height: 1.4; }
    .card-affirmation { margin-top: 4px; font-size: 7.5pt; color: #b7791f; font-style: italic; }

    /* AI Section */
    .print-ai-section {
      background: #faf5ff;
      border: 1px solid #e9d8fd;
      border-left: 4px solid #805ad5;
      border-radius: 6px;
      padding: 12px 14px;
    }
    .print-ai-section .print-section-title {
      border-bottom: none;
      color: #6b46c1;
      margin-bottom: 4px;
      padding-bottom: 0;
    }
    .print-ai-text {
      font-size: 9pt;
      color: #322659;
      line-height: 1.55;
    }

    /* Tags */
    .print-tags-row {
      margin-top: 16px;
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .print-tag-badge {
      background: #edf2f7;
      border: 1px solid #e2e8f0;
      border-radius: 4px;
      padding: 2px 6px;
      font-size: 8pt;
      color: #2b6cb0;
      font-family: monospace;
    }

    /* Document Footer */
    .print-doc-footer {
      margin-top: 28px;
      padding-top: 14px;
      border-top: 1px solid #e2e8f0;
      display: flex;
      justify-content: space-between;
      align-items: flex-end;
      font-size: 8pt;
      color: #a0aec0;
    }
    .signature-area {
      text-align: right;
    }
    .sig-line {
      display: inline-block;
      width: 140px;
      border-bottom: 1px solid #a0aec0;
      margin-bottom: 4px;
    }

    /* Screen Print Controller Ribbon */
    .screen-actions {
      display: flex;
      justify-content: space-between;
      align-items: center;
      background: #2d3748;
      color: #fff;
      padding: 12px 20px;
      position: sticky;
      top: 0;
      z-index: 1000;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }
    .btn-print {
      background: #d69e2e;
      color: #fff;
      border: none;
      padding: 8px 18px;
      font-weight: 700;
      font-size: 13px;
      border-radius: 6px;
      cursor: pointer;
    }
    .btn-close {
      background: transparent;
      color: #cbd5e0;
      border: 1px solid #718096;
      padding: 6px 14px;
      font-size: 12px;
      border-radius: 6px;
      cursor: pointer;
    }

    @media print {
      .screen-actions {
        display: none !important;
      }
      .print-container {
        padding: 0;
      }
      body {
        background: #fff;
      }
    }
  </style>
</head>
<body>
  <div class="screen-actions">
    <div>
      <strong>📄 Предпросмотр Документа Хроник Сознания</strong>
      <span style="font-size: 11px; opacity: 0.8; margin-left: 10px;">Нажмите кнопку «Печать / Сохранить в PDF»</span>
    </div>
    <div style="display: flex; gap: 10px;">
      <button class="btn-print" onclick="window.print()">🖨️ ПЕЧАТЬ / СОХРАНИТЬ В PDF</button>
      <button class="btn-close" onclick="window.close()">Закрыть окно</button>
    </div>
  </div>

  <div class="print-container">
    <!-- Header -->
    <div class="print-doc-header">
      <div>
        <div class="brand-title">QUANTUMBLESS · ХРОНИКИ КВАНТОВОГО СОЗНАНИЯ</div>
        <h1 class="doc-type">${entry.title}</h1>
        <div class="doc-meta">
          <span>📅 <strong>${entry.dateFormatted}</strong></span>
          <span>Категория: <strong>${categoryLabel}</strong></span>
          ${entry.cosmicContext ? `<span>Цикл: <strong>${entry.cosmicContext.planetaryDay}</strong></span>` : ''}
        </div>
      </div>
      <div class="alignment-badge">
        <div class="score-val">${entry.alignmentSnapshot.score}%</div>
        <div class="score-lbl">${entry.alignmentSnapshot.tierName}</div>
        <div class="hz-val">${entry.alignmentSnapshot.resonantHz} Гц</div>
      </div>
    </div>

    <!-- Metadata Bar -->
    <div class="metadata-bar">
      <div class="meta-item">
        <span class="meta-label">Резонанс:</span>
        <strong>${entry.moodResonance}/10</strong>
      </div>
      ${sentiment ? `
        <div class="meta-item">
          <span class="meta-label">Тональность:</span>
          <strong>${sentMeta?.icon || '🎭'} ${sentiment.sentiment} (${sentiment.sentimentRu})</strong>
          <span style="color: #718096;">[${Math.round(sentiment.confidence * 100)}%]</span>
        </div>
      ` : ''}
      <div class="meta-item">
        <span class="meta-label">ID Записи:</span>
        <span style="font-family: monospace; font-size: 7.5pt; color: #718096;">${entry.id}</span>
      </div>
    </div>

    <!-- Core Realization Highlight -->
    ${realizationHtml}

    <!-- Main Reflection Body -->
    <div class="print-body">
      ${formatPrintBody(entry.content)}
    </div>

    <!-- Quantum Action Step -->
    ${actionStepHtml}

    <!-- Attached MAC Cards -->
    ${cardsHtml}

    <!-- AI Mentor Synthesis -->
    ${aiSynthesisHtml}

    <!-- Tags -->
    ${tagsHtml}

    <!-- Document Footer -->
    <div class="print-doc-footer">
      <div>
        <div>Quantum Bless Protocol · Энергоинформационная Матрица Сознания</div>
        <div style="font-size: 7pt; margin-top: 2px;">Дата генерации документа: ${new Date().toLocaleString('ru-RU')}</div>
      </div>
      <div class="signature-area">
        <div class="sig-line"></div>
        <div style="font-size: 7.5pt;">Личная Подпись Практика</div>
      </div>
    </div>
  </div>
</body>
</html>`;
}

/**
 * Triggers the browser print engine with the customized Quantum Journal printable document.
 */
export function exportQuantumEntryToPrintablePdf(entry: QuantumJournalEntry): void {
  const htmlContent = generateJournalEntryPrintHtml(entry);
  
  // Open dedicated print preview window
  const printWindow = window.open('', '_blank', 'width=900,height=1000,menubar=no,toolbar=no,location=no,status=no');
  if (printWindow) {
    printWindow.document.open();
    printWindow.document.write(htmlContent);
    printWindow.document.close();
    
    // Auto-trigger print when loaded
    printWindow.onload = () => {
      setTimeout(() => {
        try {
          printWindow.focus();
        } catch (e) {
          console.warn('Print window focus error', e);
        }
      }, 250);
    };
  } else {
    // Fallback: If popup was blocked by browser, create invisible iframe to trigger print
    const printIframe = document.createElement('iframe');
    printIframe.style.position = 'fixed';
    printIframe.style.right = '0';
    printIframe.style.bottom = '0';
    printIframe.style.width = '0';
    printIframe.style.height = '0';
    printIframe.style.border = '0';
    document.body.appendChild(printIframe);

    const doc = printIframe.contentWindow?.document;
    if (doc) {
      doc.open();
      doc.write(htmlContent);
      doc.close();
      setTimeout(() => {
        printIframe.contentWindow?.focus();
        printIframe.contentWindow?.print();
        setTimeout(() => {
          document.body.removeChild(printIframe);
        }, 1000);
      }, 300);
    }
  }
}

/**
 * Download the clean formatted standalone HTML file directly for offline archiving.
 */
export function downloadJournalEntryHtml(entry: QuantumJournalEntry): void {
  const htmlContent = generateJournalEntryPrintHtml(entry);
  const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = entry.title.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, '_').slice(0, 30);
  a.download = `QuantumJournal_${entry.id.slice(0, 8)}_${safeTitle}.html`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
