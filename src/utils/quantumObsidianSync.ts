import { QuantumJournalEntry, JOURNAL_CATEGORIES } from '../components/QuantumJournal';
import { generateJournalEntryPrintHtml } from './quantumJournalPdfExport';

/**
 * Generates an export-ready Obsidian / Notion Markdown bundle or file string
 * with full YAML Frontmatter, tag taxonomy, and Markdown formatting.
 */
export function generateObsidianMarkdown(entry: QuantumJournalEntry): string {
  const categoryLabel = JOURNAL_CATEGORIES.find(c => c.id === entry.category)?.label || entry.category;
  const tagsFormatted = (entry.tags || []).map(t => t.replace(/^#/, '')).join(', ');

  const yamlHeader = `---
title: "${entry.title.replace(/"/g, '\\"')}"
date: "${entry.dateFormatted}"
timestamp: "${entry.timestamp}"
category: "${categoryLabel}"
resonance_rating: ${entry.moodResonance}
quantum_alignment_score: ${entry.alignmentSnapshot.score}
resonant_hz: ${entry.alignmentSnapshot.resonantHz}
coherence_tier: "${entry.alignmentSnapshot.tierName}"
tags: [quantum_journal, ${tagsFormatted}]
id: "${entry.id}"
---

# ${entry.title}

> **Дата**: ${entry.dateFormatted} | **Категория**: ${categoryLabel} | **Резонанс**: ${entry.moodResonance}/10
> **Квантовая Когерентность**: ${entry.alignmentSnapshot.score}% (${entry.alignmentSnapshot.tierName} · ${entry.alignmentSnapshot.resonantHz} Гц)

---

## ✍️ Основное Размышление

${entry.content}

`;

  let realizationBlock = '';
  if (entry.coreRealization) {
    realizationBlock = `
## 💎 Ключевое Осознание
> ${entry.coreRealization}
`;
  }

  let actionBlock = '';
  if (entry.intentionActionStep) {
    actionBlock = `
## 🗝️ Квантовый Шаг (24 часа)
- [ ] ${entry.intentionActionStep}
`;
  }

  let cardsBlock = '';
  if (entry.attachedMacCards && entry.attachedMacCards.length > 0) {
    cardsBlock = `
## 🎴 Ведические МАК-Карты
${entry.attachedMacCards.map(c => `- **${c.symbol || '🎴'} ${c.name}** (*${c.sanskritName || c.deckTitle}*)\n  - Метафора: *«${c.metaphor}»*\n  - Дар: ${c.resourceGift}\n  - Тень: ${c.shadowAspect}\n  - Аффирмация: «${c.affirmation}»`).join('\n\n')}
`;
  }

  let aiBlock = '';
  if (entry.aiSynthesis) {
    aiBlock = `
## 🔮 Синтез Квантового Ментора (${entry.aiSynthesis.model || 'Gemini 3.7'})
${entry.aiSynthesis.text}
`;
  }

  const footer = `
---
*Сгенерировано в QuantumBless OS · Матрица Квантового Сознания*
`;

  return `${yamlHeader}${realizationBlock}${actionBlock}${cardsBlock}${aiBlock}${footer}`;
}

/**
 * Downloads a complete Obsidian/Notion markdown file.
 */
export function downloadObsidianMarkdownFile(entry: QuantumJournalEntry): void {
  const md = generateObsidianMarkdown(entry);
  const blob = new Blob([md], { type: 'text/markdown;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  const safeTitle = entry.title.replace(/[^a-zA-Zа-яА-Я0-9_-]/g, '_').slice(0, 30);
  const dateStr = new Date(entry.timestamp).toISOString().slice(0, 10);
  a.download = `${dateStr}_${safeTitle}.md`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

/**
 * Generates and prints a complete Multi-Entry Book Archive (The Complete Quantum Chronicles)
 */
export function printFullChroniclesBook(entries: QuantumJournalEntry[]): void {
  if (!entries || entries.length === 0) return;

  const entriesHtml = entries.map(entry => {
    return `<div class="book-entry-page" style="page-break-after: always; margin-bottom: 40px;">
      ${generateJournalEntryPrintHtml(entry).replace(/<!DOCTYPE html>[\s\S]*?<div class="print-container">/, '<div class="print-container">').replace(/<\/body>[\s\S]*?<\/html>/, '')}
    </div>`;
  }).join('');

  const bookHtml = `<!DOCTYPE html>
<html lang="ru">
<head>
  <meta charset="UTF-8">
  <title>Quantum Bless · Полная Книга Хроник Сознания</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 18mm 16mm 18mm 16mm;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
      color: #1a202c;
      background: #fff;
      margin: 0;
      padding: 20px;
    }
    .cover-page {
      text-align: center;
      padding: 120px 20px 80px 20px;
      page-break-after: always;
    }
    .cover-title {
      font-size: 28pt;
      font-weight: 900;
      color: #744210;
      letter-spacing: 0.05em;
      margin-bottom: 10px;
    }
    .cover-subtitle {
      font-size: 14pt;
      color: #4a5568;
      margin-bottom: 40px;
    }
    .cover-stats {
      background: #f7fafc;
      border: 1px solid #e2e8f0;
      display: inline-block;
      padding: 16px 30px;
      border-radius: 10px;
      font-size: 11pt;
    }
    .screen-banner {
      background: #2d3748;
      color: #fff;
      padding: 12px 20px;
      position: sticky;
      top: 0;
      z-index: 1000;
      display: flex;
      justify-content: space-between;
      align-items: center;
    }
    @media print {
      .screen-banner { display: none !important; }
    }
  </style>
</head>
<body>
  <div class="screen-banner">
    <div><strong>📚 Полная Книга Хроник Сознания (${entries.length} записей)</strong></div>
    <button onclick="window.print()" style="background:#d69e2e;color:#fff;border:none;padding:8px 16px;border-radius:6px;font-weight:bold;cursor:pointer;">
      🖨️ ПЕЧАТЬ / СОХРАНИТЬ ВСЮ КНИГУ В PDF
    </button>
  </div>

  <div class="cover-page">
    <div style="font-size: 40pt; margin-bottom: 15px;">🔮</div>
    <div class="cover-title">ХРОНИКИ КВАНТОВОГО СОЗНАНИЯ</div>
    <div class="cover-subtitle">Сводный реестр интроспекций, ведических архетипов и квантовых шагов</div>
    <div class="cover-stats">
      <div>Всего зафиксировано записей: <strong>${entries.length}</strong></div>
      <div style="margin-top: 6px; font-size: 9pt; color: #718096;">Период: ${entries[entries.length - 1]?.dateFormatted} — ${entries[0]?.dateFormatted}</div>
    </div>
  </div>

  ${entriesHtml}
</body>
</html>`;

  const printWin = window.open('', '_blank', 'width=900,height=1000');
  if (printWin) {
    printWin.document.open();
    printWin.document.write(bookHtml);
    printWin.document.close();
  }
}
