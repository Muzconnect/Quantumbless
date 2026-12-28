import React, { useState, useRef, useEffect, useCallback } from 'react';
import {
  Bold,
  Italic,
  Underline,
  List,
  ListOrdered,
  ListChecks,
  Quote,
  Heading3,
  Code,
  Sparkles,
  Minus,
  Eye,
  Edit3,
  Columns,
  Undo2,
  Highlighter,
  Trash2,
  CheckSquare,
  Square
} from 'lucide-react';

interface QuantumRichEditorProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  minHeight?: number;
  maxHeight?: number;
  label?: string;
  onGenerateAiPrompt?: () => void;
  isGeneratingPrompt?: boolean;
}

export const QuantumRichEditor: React.FC<QuantumRichEditorProps> = ({
  value,
  onChange,
  placeholder = 'Зафиксируйте ход мыслей, ощущения в теле, прозрения дня...',
  minHeight = 160,
  maxHeight = 450,
  label = 'Текст Ежедневного Размышления',
  onGenerateAiPrompt,
  isGeneratingPrompt = false
}) => {
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const [viewMode, setViewMode] = useState<'write' | 'split' | 'preview'>('write');
  const [history, setHistory] = useState<string[]>([value]);
  const [historyIndex, setHistoryIndex] = useState<number>(0);

  // Synchronize history on meaningful changes
  const updateContentWithHistory = useCallback((newText: string) => {
    onChange(newText);
    setHistory(prev => {
      const slice = prev.slice(0, historyIndex + 1);
      if (slice[slice.length - 1] === newText) return slice;
      return [...slice, newText].slice(-30);
    });
    setHistoryIndex(prev => prev + 1);
  }, [onChange, historyIndex]);

  // Undo / Redo
  const handleUndo = () => {
    if (historyIndex > 0) {
      const target = historyIndex - 1;
      setHistoryIndex(target);
      onChange(history[target]);
    }
  };

  // Helper to wrap or prepend selected text in textarea
  const applyFormatting = (formatType: 'bold' | 'italic' | 'highlight' | 'code' | 'h3' | 'quote' | 'bullet' | 'number' | 'checklist' | 'hr' | 'sparkle') => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const selectedText = value.substring(start, end);
    const beforeText = value.substring(0, start);
    const afterText = value.substring(end);

    let replacement = '';
    let newCursorPos = start;

    switch (formatType) {
      case 'bold': {
        if (selectedText.startsWith('**') && selectedText.endsWith('**') && selectedText.length >= 4) {
          replacement = selectedText.slice(2, -2);
          newCursorPos = start + replacement.length;
        } else {
          const content = selectedText || 'важная мысль';
          replacement = `**${content}**`;
          newCursorPos = selectedText ? start + replacement.length : start + 2;
        }
        break;
      }
      case 'italic': {
        if (selectedText.startsWith('*') && selectedText.endsWith('*') && selectedText.length >= 2) {
          replacement = selectedText.slice(1, -1);
          newCursorPos = start + replacement.length;
        } else {
          const content = selectedText || 'созерцание';
          replacement = `*${content}*`;
          newCursorPos = selectedText ? start + replacement.length : start + 1;
        }
        break;
      }
      case 'highlight': {
        if (selectedText.startsWith('==') && selectedText.endsWith('==') && selectedText.length >= 4) {
          replacement = selectedText.slice(2, -2);
          newCursorPos = start + replacement.length;
        } else {
          const content = selectedText || 'квантовое озарение';
          replacement = `==${content}==`;
          newCursorPos = selectedText ? start + replacement.length : start + 2;
        }
        break;
      }
      case 'code': {
        if (selectedText.startsWith('`') && selectedText.endsWith('`') && selectedText.length >= 2) {
          replacement = selectedText.slice(1, -1);
          newCursorPos = start + replacement.length;
        } else {
          const content = selectedText || '528Hz';
          replacement = `\`${content}\``;
          newCursorPos = selectedText ? start + replacement.length : start + 1;
        }
        break;
      }
      case 'h3': {
        // Apply heading to current line(s)
        const lines = (selectedText || 'Заголовок секции').split('\n');
        replacement = lines.map(line => {
          if (line.startsWith('### ')) return line.replace(/^###\s+/, '');
          return `### ${line}`;
        }).join('\n');
        newCursorPos = start + replacement.length;
        break;
      }
      case 'quote': {
        const lines = (selectedText || 'Глубинный инсайт или вопрос архетипа...').split('\n');
        replacement = lines.map(line => {
          if (line.startsWith('> ')) return line.replace(/^>\s+/, '');
          return `> ${line}`;
        }).join('\n');
        newCursorPos = start + replacement.length;
        break;
      }
      case 'bullet': {
        const lines = (selectedText || 'Пункт наблюдения').split('\n');
        replacement = lines.map(line => {
          if (line.startsWith('• ')) return line.replace(/^•\s+/, '');
          if (line.startsWith('- ')) return line.replace(/^-\s+/, '');
          return `• ${line}`;
        }).join('\n');
        newCursorPos = start + replacement.length;
        break;
      }
      case 'number': {
        const lines = (selectedText || 'Первый шаг осознанности').split('\n');
        replacement = lines.map((line, idx) => {
          if (/^\d+\.\s+/.test(line)) return line.replace(/^\d+\.\s+/, '');
          return `${idx + 1}. ${line}`;
        }).join('\n');
        newCursorPos = start + replacement.length;
        break;
      }
      case 'checklist': {
        const lines = (selectedText || 'Практика сонастройки').split('\n');
        replacement = lines.map(line => {
          if (line.startsWith('- [ ] ')) return line.replace(/^- \[\s\]\s+/, '');
          if (line.startsWith('- [x] ')) return line.replace(/^- \[x\]\s+/, '');
          return `- [ ] ${line}`;
        }).join('\n');
        newCursorPos = start + replacement.length;
        break;
      }
      case 'hr': {
        const needsNewlineBefore = beforeText.length > 0 && !beforeText.endsWith('\n\n');
        const prefix = needsNewlineBefore ? (beforeText.endsWith('\n') ? '\n' : '\n\n') : '';
        replacement = `${prefix}---\n\n`;
        newCursorPos = start + replacement.length;
        break;
      }
      case 'sparkle': {
        const content = selectedText || 'Я нахожусь в абсолютной квантовой суперпозиции.';
        replacement = `✨ **${content}** ✨`;
        newCursorPos = start + replacement.length;
        break;
      }
    }

    const nextFullText = beforeText + replacement + afterText;
    updateContentWithHistory(nextFullText);

    setTimeout(() => {
      if (textareaRef.current) {
        textareaRef.current.focus();
        if (selectedText) {
          textareaRef.current.setSelectionRange(start, start + replacement.length);
        } else {
          textareaRef.current.setSelectionRange(newCursorPos, newCursorPos);
        }
      }
    }, 10);
  };

  // Keyboard Shortcuts & Smart List Continuation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    const isMac = navigator.platform.toUpperCase().indexOf('MAC') >= 0;
    const isCmd = isMac ? e.metaKey : e.ctrlKey;

    // Ctrl+B / Cmd+B: Bold
    if (isCmd && e.key.toLowerCase() === 'b') {
      e.preventDefault();
      applyFormatting('bold');
      return;
    }

    // Ctrl+I / Cmd+I: Italic
    if (isCmd && e.key.toLowerCase() === 'i') {
      e.preventDefault();
      applyFormatting('italic');
      return;
    }

    // Ctrl+U / Cmd+U: Highlight
    if (isCmd && e.key.toLowerCase() === 'u') {
      e.preventDefault();
      applyFormatting('highlight');
      return;
    }

    // Ctrl+Z / Cmd+Z: Undo
    if (isCmd && e.key.toLowerCase() === 'z' && !e.shiftKey) {
      e.preventDefault();
      handleUndo();
      return;
    }

    // Tab key: Insert 2 spaces
    if (e.key === 'Tab') {
      e.preventDefault();
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const end = textarea.selectionEnd;
      const before = value.substring(0, start);
      const after = value.substring(end);
      const next = `${before}  ${after}`;
      updateContentWithHistory(next);
      setTimeout(() => {
        if (textareaRef.current) {
          textareaRef.current.setSelectionRange(start + 2, start + 2);
        }
      }, 10);
      return;
    }

    // Enter key: Smart list and quote continuation
    if (e.key === 'Enter') {
      const textarea = textareaRef.current;
      if (!textarea) return;
      const start = textarea.selectionStart;
      const lineStart = value.lastIndexOf('\n', start - 1) + 1;
      const currentLine = value.substring(lineStart, start);

      // 1. Bullet list continuation
      if (/^•\s+/.test(currentLine)) {
        e.preventDefault();
        const itemContent = currentLine.replace(/^•\s+/, '');
        if (!itemContent.trim()) {
          // Empty item -> remove bullet
          const before = value.substring(0, lineStart);
          const after = value.substring(start);
          const next = before + after;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(lineStart, lineStart);
          }, 10);
        } else {
          // Continue bullet
          const before = value.substring(0, start);
          const after = value.substring(start);
          const next = `${before}\n• ${after}`;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(start + 3, start + 3);
          }, 10);
        }
        return;
      }

      // 2. Dash bullet list continuation
      if (/^-\s+/.test(currentLine) && !currentLine.startsWith('- [ ] ') && !currentLine.startsWith('- [x] ')) {
        e.preventDefault();
        const itemContent = currentLine.replace(/^-\s+/, '');
        if (!itemContent.trim()) {
          const before = value.substring(0, lineStart);
          const after = value.substring(start);
          const next = before + after;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(lineStart, lineStart);
          }, 10);
        } else {
          const before = value.substring(0, start);
          const after = value.substring(start);
          const next = `${before}\n- ${after}`;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(start + 3, start + 3);
          }, 10);
        }
        return;
      }

      // 3. Numbered list continuation
      const numMatch = currentLine.match(/^(\d+)\.\s+/);
      if (numMatch) {
        e.preventDefault();
        const currentNum = parseInt(numMatch[1], 10);
        const itemContent = currentLine.replace(/^(\d+)\.\s+/, '');
        if (!itemContent.trim()) {
          const before = value.substring(0, lineStart);
          const after = value.substring(start);
          const next = before + after;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(lineStart, lineStart);
          }, 10);
        } else {
          const before = value.substring(0, start);
          const after = value.substring(start);
          const next = `${before}\n${currentNum + 1}. ${after}`;
          updateContentWithHistory(next);
          const offset = `${currentNum + 1}. `.length + 1;
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(start + offset, start + offset);
          }, 10);
        }
        return;
      }

      // 4. Checklist continuation
      if (/^- \[\s\]\s+/.test(currentLine) || /^- \[x\]\s+/.test(currentLine)) {
        e.preventDefault();
        const itemContent = currentLine.replace(/^- \[[ x]\]\s+/, '');
        if (!itemContent.trim()) {
          const before = value.substring(0, lineStart);
          const after = value.substring(start);
          const next = before + after;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(lineStart, lineStart);
          }, 10);
        } else {
          const before = value.substring(0, start);
          const after = value.substring(start);
          const next = `${before}\n- [ ] ${after}`;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(start + 7, start + 7);
          }, 10);
        }
        return;
      }

      // 5. Quote block continuation
      if (/^>\s+/.test(currentLine)) {
        const itemContent = currentLine.replace(/^>\s+/, '');
        if (!itemContent.trim()) {
          e.preventDefault();
          const before = value.substring(0, lineStart);
          const after = value.substring(start);
          const next = before + after;
          updateContentWithHistory(next);
          setTimeout(() => {
            textareaRef.current?.setSelectionRange(lineStart, lineStart);
          }, 10);
          return;
        }
      }
    }
  };

  // Metrics computation
  const wordCount = value.trim() ? value.trim().split(/\s+/).length : 0;
  const charCount = value.length;
  const lineCount = value ? value.split('\n').length : 0;
  const readingTimeMin = Math.max(1, Math.ceil(wordCount / 180));

  return (
    <div
      style={{
        borderRadius: '10px',
        border: '1.5px solid var(--line)',
        background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.7) 0%, rgba(6, 14, 26, 0.95) 100%)',
        boxShadow: '0 4px 20px rgba(0,0,0,0.3)',
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column'
      }}
    >
      {/* Top Header & Toolbar Area */}
      <div
        style={{
          padding: '8px 12px',
          background: 'rgba(0,0,0,0.45)',
          borderBottom: '1px solid var(--line2)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px'
        }}
      >
        {/* Left: Label & AI Prompt Trigger */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <label style={{ fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--gold)', textTransform: 'uppercase', fontWeight: 700 }}>
            {label}:
          </label>
          {onGenerateAiPrompt && (
            <button
              type="button"
              onClick={onGenerateAiPrompt}
              disabled={isGeneratingPrompt}
              style={{
                fontSize: '10.5px',
                background: 'rgba(232, 180, 90, 0.12)',
                border: '1px solid rgba(232, 180, 90, 0.4)',
                color: 'var(--gold)',
                padding: '2px 8px',
                borderRadius: '5px',
                cursor: isGeneratingPrompt ? 'wait' : 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '4px',
                fontWeight: 700
              }}
              title="Сгенерировать точечный интроспективный вопрос на основе Alignment Score и МАК-карт"
            >
              <span>✨</span>
              <span>{isGeneratingPrompt ? 'Генерация...' : 'ИИ-вопрос дня'}</span>
            </button>
          )}
        </div>

        {/* Right: View Mode Switcher */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '2px', background: 'rgba(255,255,255,0.04)', padding: '2px', borderRadius: '6px', border: '1px solid var(--line2)' }}>
          <button
            type="button"
            onClick={() => setViewMode('write')}
            style={{
              padding: '3px 8px',
              borderRadius: '4px',
              fontSize: '10.5px',
              background: viewMode === 'write' ? 'rgba(232, 180, 90, 0.25)' : 'transparent',
              color: viewMode === 'write' ? 'var(--gold)' : 'var(--txt-dim)',
              border: viewMode === 'write' ? '1px solid rgba(232, 180, 90, 0.4)' : '1px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontWeight: 600
            }}
            title="Режим редактирования (Ctrl+B, Ctrl+I, списки)"
          >
            <Edit3 size={12} />
            <span>Редактор</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('split')}
            style={{
              padding: '3px 8px',
              borderRadius: '4px',
              fontSize: '10.5px',
              background: viewMode === 'split' ? 'rgba(92, 214, 232, 0.25)' : 'transparent',
              color: viewMode === 'split' ? 'var(--cyan)' : 'var(--txt-dim)',
              border: viewMode === 'split' ? '1px solid rgba(92, 214, 232, 0.4)' : '1px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontWeight: 600
            }}
            title="Сплит: Редактор и Просмотр одновременно"
          >
            <Columns size={12} />
            <span>Сплит</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('preview')}
            style={{
              padding: '3px 8px',
              borderRadius: '4px',
              fontSize: '10.5px',
              background: viewMode === 'preview' ? 'rgba(180, 140, 232, 0.25)' : 'transparent',
              color: viewMode === 'preview' ? '#b48ce8' : 'var(--txt-dim)',
              border: viewMode === 'preview' ? '1px solid rgba(180, 140, 232, 0.4)' : '1px solid transparent',
              cursor: 'pointer',
              display: 'flex',
              alignItems: 'center',
              gap: '4px',
              fontWeight: 600
            }}
            title="Форматированный просмотр текста"
          >
            <Eye size={12} />
            <span>Просмотр</span>
          </button>
        </div>
      </div>

      {/* Formatting Tools Ribbon (Active in Write & Split modes) */}
      {viewMode !== 'preview' && (
        <div
          style={{
            padding: '6px 10px',
            background: 'rgba(0,0,0,0.25)',
            borderBottom: '1px solid rgba(255,255,255,0.06)',
            display: 'flex',
            alignItems: 'center',
            flexWrap: 'wrap',
            gap: '4px'
          }}
        >
          {/* Group 1: Typography */}
          <button
            type="button"
            onClick={() => applyFormatting('bold')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Жирный шрифт (Ctrl+B / **текст**)"
          >
            <Bold size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('italic')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Курсив (Ctrl+I / *текст*)"
          >
            <Italic size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('highlight')}
            className="rich-btn"
            style={{ ...toolBtnStyle, color: 'var(--gold)' }}
            title="Золотой маркер / Подсветка инсайта (Ctrl+U / ==текст==)"
          >
            <Highlighter size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('h3')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Подзаголовок (### Заголовок)"
          >
            <Heading3 size={13} />
          </button>

          <span style={dividerStyle} />

          {/* Group 2: Lists & Structures */}
          <button
            type="button"
            onClick={() => applyFormatting('bullet')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Маркированный список (• Пункт)"
          >
            <List size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('number')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Нумерованный список (1. Пункт)"
          >
            <ListOrdered size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('checklist')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Чек-лист / Задачи (- [ ] Задача)"
          >
            <ListChecks size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('quote')}
            className="rich-btn"
            style={{ ...toolBtnStyle, color: 'var(--cyan)' }}
            title="Цитата / Размышление (> Цитата)"
          >
            <Quote size={13} />
          </button>

          <span style={dividerStyle} />

          {/* Group 3: Code, Sparkle & Divider */}
          <button
            type="button"
            onClick={() => applyFormatting('code')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Код / Частота / Формула (`528Hz`)"
          >
            <Code size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('hr')}
            className="rich-btn"
            style={toolBtnStyle}
            title="Разделительная линия (---)"
          >
            <Minus size={13} />
          </button>
          <button
            type="button"
            onClick={() => applyFormatting('sparkle')}
            className="rich-btn"
            style={{ ...toolBtnStyle, color: '#ffd700' }}
            title="Квантовая аффирмация (✨ **мысль** ✨)"
          >
            <Sparkles size={13} />
          </button>

          <span style={dividerStyle} />

          {/* Group 4: Undo & Clear */}
          <button
            type="button"
            onClick={handleUndo}
            disabled={historyIndex <= 0}
            className="rich-btn"
            style={{ ...toolBtnStyle, opacity: historyIndex <= 0 ? 0.3 : 1 }}
            title="Отменить последнее действие (Ctrl+Z)"
          >
            <Undo2 size={13} />
          </button>
          {value && (
            <button
              type="button"
              onClick={() => {
                if (window.confirm('Очистить текст размышления?')) {
                  updateContentWithHistory('');
                }
              }}
              className="rich-btn"
              style={{ ...toolBtnStyle, color: '#f87171', marginLeft: 'auto' }}
              title="Очистить всё поле"
            >
              <Trash2 size={13} />
            </button>
          )}
        </div>
      )}

      {/* Editor Body: Write, Split, or Preview */}
      <div style={{ position: 'relative', minHeight: `${minHeight}px` }}>
        {/* WRITE MODE */}
        {viewMode === 'write' && (
          <textarea
            ref={textareaRef}
            rows={7}
            value={value}
            onChange={e => updateContentWithHistory(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={placeholder}
            style={{
              width: '100%',
              minHeight: `${minHeight}px`,
              maxHeight: `${maxHeight}px`,
              background: 'rgba(0,0,0,0.55)',
              border: 'none',
              color: '#fff',
              padding: '14px 16px',
              fontSize: '13.5px',
              fontFamily: 'inherit',
              lineHeight: 1.65,
              outline: 'none',
              resize: 'vertical',
              display: 'block'
            }}
          />
        )}

        {/* SPLIT MODE */}
        {viewMode === 'split' && (
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', minHeight: `${minHeight}px` }}>
            <textarea
              ref={textareaRef}
              rows={7}
              value={value}
              onChange={e => updateContentWithHistory(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={placeholder}
              style={{
                width: '100%',
                minHeight: `${minHeight}px`,
                maxHeight: `${maxHeight}px`,
                background: 'rgba(0,0,0,0.55)',
                border: 'none',
                borderRight: '1px solid var(--line2)',
                color: '#fff',
                padding: '14px 16px',
                fontSize: '13px',
                fontFamily: 'inherit',
                lineHeight: 1.65,
                outline: 'none',
                resize: 'vertical',
                display: 'block'
              }}
            />
            <div
              style={{
                padding: '14px 16px',
                background: 'rgba(6, 14, 26, 0.7)',
                overflowY: 'auto',
                maxHeight: `${maxHeight}px`,
                minHeight: `${minHeight}px`
              }}
            >
              {value ? (
                <FormattedReflectionContent content={value} />
              ) : (
                <span style={{ fontSize: '12px', color: 'var(--txt-dim)', fontStyle: 'italic' }}>
                  Форматированный текст отобразится здесь по мере набора...
                </span>
              )}
            </div>
          </div>
        )}

        {/* PREVIEW MODE */}
        {viewMode === 'preview' && (
          <div
            style={{
              padding: '16px 20px',
              background: 'rgba(6, 14, 26, 0.85)',
              minHeight: `${minHeight}px`,
              maxHeight: `${maxHeight}px`,
              overflowY: 'auto'
            }}
          >
            {value ? (
              <FormattedReflectionContent content={value} />
            ) : (
              <div style={{ fontSize: '13px', color: 'var(--txt-dim)', fontStyle: 'italic', textAlign: 'center', padding: '30px 0' }}>
                ✍️ Текст пока не введен. Переключитесь в режим «Редактор» для написания мыслей.
              </div>
            )}
          </div>
        )}
      </div>

      {/* Bottom Metrics Bar */}
      <div
        style={{
          padding: '6px 12px',
          background: 'rgba(0,0,0,0.5)',
          borderTop: '1px solid rgba(255,255,255,0.05)',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          fontSize: '10.5px',
          fontFamily: 'var(--font-mono)',
          color: 'var(--txt-dim)'
        }}
      >
        <div style={{ display: 'flex', gap: '12px', alignItems: 'center' }}>
          <span>Символов: <strong style={{ color: '#fff' }}>{charCount}</strong></span>
          <span>Слов: <strong style={{ color: 'var(--gold)' }}>{wordCount}</strong></span>
          <span>Строк: <strong style={{ color: 'var(--cyan)' }}>{lineCount}</strong></span>
          <span>Чтение: <strong style={{ color: '#cbd5e0' }}>~{readingTimeMin} мин</strong></span>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
          <span style={{ opacity: 0.7 }}>
            💡 Поддерживается: **жирный**, *курсив*, ==маркер==, • списки, &gt; цитаты
          </span>
        </div>
      </div>
    </div>
  );
};

const toolBtnStyle: React.CSSProperties = {
  padding: '4px 7px',
  borderRadius: '4px',
  background: 'rgba(255, 255, 255, 0.04)',
  border: '1px solid rgba(255, 255, 255, 0.08)',
  color: '#e2e8f0',
  cursor: 'pointer',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  transition: 'all 0.15s ease',
  fontSize: '11px'
};

const dividerStyle: React.CSSProperties = {
  width: '1px',
  height: '14px',
  background: 'rgba(255, 255, 255, 0.1)',
  margin: '0 3px'
};

// =========================================================================
// HIGH-FIDELITY FORMATTED REFLECTION RENDERER
// =========================================================================
interface FormattedReflectionContentProps {
  content: string;
  className?: string;
  onToggleChecklist?: (itemIndex: number) => void;
}

export const FormattedReflectionContent: React.FC<FormattedReflectionContentProps> = ({
  content,
  className = ''
}) => {
  if (!content) return null;

  // Render text into paragraph blocks, lists, quotes, dividers, headings, etc.
  const lines = content.split('\n');
  const elements: React.ReactNode[] = [];

  let inList: 'bullet' | 'number' | 'checklist' | null = null;
  let listItems: { text: string; checked?: boolean; rawLine: string }[] = [];
  let inQuote = false;
  let quoteLines: string[] = [];

  const flushList = () => {
    if (inList && listItems.length > 0) {
      if (inList === 'bullet') {
        elements.push(
          <ul
            key={`list-${elements.length}`}
            style={{
              margin: '8px 0',
              paddingLeft: '22px',
              listStyleType: 'disc',
              color: '#e2e8f0',
              lineHeight: 1.6
            }}
          >
            {listItems.map((item, i) => (
              <li key={i} style={{ marginBottom: '4px' }}>
                <InlineFormattedText text={item.text} />
              </li>
            ))}
          </ul>
        );
      } else if (inList === 'number') {
        elements.push(
          <ol
            key={`list-${elements.length}`}
            style={{
              margin: '8px 0',
              paddingLeft: '22px',
              color: '#e2e8f0',
              lineHeight: 1.6
            }}
          >
            {listItems.map((item, i) => (
              <li key={i} style={{ marginBottom: '4px' }}>
                <InlineFormattedText text={item.text} />
              </li>
            ))}
          </ol>
        );
      } else if (inList === 'checklist') {
        elements.push(
          <div
            key={`list-${elements.length}`}
            style={{
              display: 'flex',
              flexDirection: 'column',
              gap: '6px',
              margin: '8px 0'
            }}
          >
            {listItems.map((item, i) => (
              <div
                key={i}
                style={{
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px',
                  fontSize: '13px',
                  color: item.checked ? 'var(--txt-dim)' : '#e2e8f0',
                  textDecoration: item.checked ? 'line-through' : 'none'
                }}
              >
                <span style={{ color: item.checked ? 'var(--gold)' : 'var(--txt-dim)', marginTop: '2px', display: 'flex' }}>
                  {item.checked ? <CheckSquare size={14} /> : <Square size={14} />}
                </span>
                <div>
                  <InlineFormattedText text={item.text} />
                </div>
              </div>
            ))}
          </div>
        );
      }
      inList = null;
      listItems = [];
    }
  };

  const flushQuote = () => {
    if (inQuote && quoteLines.length > 0) {
      elements.push(
        <div
          key={`quote-${elements.length}`}
          style={{
            margin: '10px 0',
            padding: '10px 14px',
            borderRadius: '8px',
            background: 'linear-gradient(135deg, rgba(92, 214, 232, 0.08) 0%, rgba(6, 14, 26, 0.6) 100%)',
            borderLeft: '4px solid var(--cyan)',
            boxShadow: '0 0 15px rgba(92, 214, 232, 0.1)',
            fontSize: '13px',
            fontStyle: 'italic',
            color: '#f0f9ff',
            lineHeight: 1.6
          }}
        >
          {quoteLines.map((ql, qi) => (
            <div key={qi} style={{ marginBottom: qi < quoteLines.length - 1 ? '4px' : '0' }}>
              <InlineFormattedText text={ql} />
            </div>
          ))}
        </div>
      );
      inQuote = false;
      quoteLines = [];
    }
  };

  for (let i = 0; i < lines.length; i++) {
    const rawLine = lines[i];
    const trimmed = rawLine.trim();

    // 1. Horizontal divider
    if (trimmed === '---' || trimmed === '***' || trimmed === '___') {
      flushList();
      flushQuote();
      elements.push(
        <hr
          key={`hr-${elements.length}`}
          style={{
            margin: '14px 0',
            border: 'none',
            height: '1px',
            background: 'linear-gradient(90deg, transparent, rgba(232, 180, 90, 0.4), transparent)'
          }}
        />
      );
      continue;
    }

    // 2. Heading
    if (/^###\s+/.test(trimmed)) {
      flushList();
      flushQuote();
      const hText = trimmed.replace(/^###\s+/, '');
      elements.push(
        <h4
          key={`h-${elements.length}`}
          style={{
            fontSize: '14.5px',
            fontWeight: 800,
            color: 'var(--gold)',
            margin: '12px 0 6px 0',
            display: 'flex',
            alignItems: 'center',
            gap: '6px'
          }}
        >
          <InlineFormattedText text={hText} />
        </h4>
      );
      continue;
    }

    if (/^##\s+/.test(trimmed)) {
      flushList();
      flushQuote();
      const hText = trimmed.replace(/^##\s+/, '');
      elements.push(
        <h3
          key={`h-${elements.length}`}
          style={{
            fontSize: '16px',
            fontWeight: 800,
            color: 'var(--cyan)',
            margin: '14px 0 6px 0',
            letterSpacing: '0.02em'
          }}
        >
          <InlineFormattedText text={hText} />
        </h3>
      );
      continue;
    }

    // 3. Blockquote
    if (/^>\s+/.test(trimmed) || trimmed === '>') {
      flushList();
      inQuote = true;
      quoteLines.push(trimmed.replace(/^>\s*/, ''));
      continue;
    } else if (inQuote) {
      flushQuote();
    }

    // 4. Checklist item (- [ ] or - [x])
    if (/^- \[\s\]\s+/.test(trimmed)) {
      flushQuote();
      if (inList !== 'checklist') {
        flushList();
        inList = 'checklist';
      }
      listItems.push({ text: trimmed.replace(/^- \[\s\]\s+/, ''), checked: false, rawLine });
      continue;
    }

    if (/^- \[x\]\s+/i.test(trimmed)) {
      flushQuote();
      if (inList !== 'checklist') {
        flushList();
        inList = 'checklist';
      }
      listItems.push({ text: trimmed.replace(/^- \[x\]\s+/i, ''), checked: true, rawLine });
      continue;
    }

    // 5. Bullet list (• or - )
    if (/^•\s+/.test(trimmed) || (/^-\s+/.test(trimmed) && !trimmed.startsWith('---'))) {
      flushQuote();
      if (inList !== 'bullet') {
        flushList();
        inList = 'bullet';
      }
      listItems.push({ text: trimmed.replace(/^[•-]\s+/, ''), rawLine });
      continue;
    }

    // 6. Numbered list (1. , 2. )
    if (/^\d+\.\s+/.test(trimmed)) {
      flushQuote();
      if (inList !== 'number') {
        flushList();
        inList = 'number';
      }
      listItems.push({ text: trimmed.replace(/^\d+\.\s+/, ''), rawLine });
      continue;
    }

    // 7. Regular paragraph / empty line
    flushList();
    flushQuote();

    if (!trimmed) {
      elements.push(<div key={`sp-${elements.length}`} style={{ height: '8px' }} />);
    } else {
      elements.push(
        <p
          key={`p-${elements.length}`}
          style={{
            margin: '4px 0 6px 0',
            fontSize: '13.5px',
            color: '#e2e8f0',
            lineHeight: 1.65
          }}
        >
          <InlineFormattedText text={rawLine} />
        </p>
      );
    }
  }

  flushList();
  flushQuote();

  return <div className={`quantum-formatted-content ${className}`}>{elements}</div>;
};

// =========================================================================
// INLINE FORMATTING PARSER (Bold, Italic, Highlight, Code, Sparkle)
// =========================================================================
export const InlineFormattedText: React.FC<{ text: string }> = ({ text }) => {
  if (!text) return null;

  // Regex tokenizer for **bold**, *italic*, ==highlight==, `code`, and tags
  // Matching tokens in order of precedence
  const tokenRegex = /(\*\*[^*]+\*\*|\*[^*]+\*|==[^=]+==|`[^`]+`|#[a-zA-Zа-яА-Я0-9_]+)/g;
  const parts = text.split(tokenRegex);

  return (
    <>
      {parts.map((part, index) => {
        if (!part) return null;

        // **Bold**
        if (part.startsWith('**') && part.endsWith('**') && part.length >= 4) {
          return (
            <strong
              key={index}
              style={{
                color: '#fff',
                fontWeight: 700,
                letterSpacing: '0.01em'
              }}
            >
              {part.slice(2, -2)}
            </strong>
          );
        }

        // *Italic*
        if (part.startsWith('*') && part.endsWith('*') && part.length >= 2) {
          return (
            <em
              key={index}
              style={{
                color: '#f0f4f8',
                fontStyle: 'italic'
              }}
            >
              {part.slice(1, -1)}
            </em>
          );
        }

        // ==Golden Highlight==
        if (part.startsWith('==') && part.endsWith('==') && part.length >= 4) {
          return (
            <mark
              key={index}
              style={{
                background: 'rgba(232, 180, 90, 0.22)',
                color: '#ffd700',
                padding: '1px 6px',
                borderRadius: '4px',
                border: '1px solid rgba(232, 180, 90, 0.4)',
                fontWeight: 600
              }}
            >
              {part.slice(2, -2)}
            </mark>
          );
        }

        // `Inline Code / Solfeggio / Formula`
        if (part.startsWith('`') && part.endsWith('`') && part.length >= 2) {
          return (
            <code
              key={index}
              style={{
                fontSize: '12px',
                fontFamily: 'var(--font-mono)',
                background: 'rgba(92, 214, 232, 0.12)',
                border: '1px solid rgba(92, 214, 232, 0.3)',
                color: 'var(--cyan)',
                padding: '1px 5px',
                borderRadius: '4px'
              }}
            >
              {part.slice(1, -1)}
            </code>
          );
        }

        // #Tags
        if (part.startsWith('#') && part.length > 1 && !part.includes(' ')) {
          return (
            <span
              key={index}
              style={{
                color: 'var(--cyan)',
                fontFamily: 'var(--font-mono)',
                fontSize: '12px',
                fontWeight: 600
              }}
            >
              {part}
            </span>
          );
        }

        // Plain text
        return <span key={index}>{part}</span>;
      })}
    </>
  );
};
