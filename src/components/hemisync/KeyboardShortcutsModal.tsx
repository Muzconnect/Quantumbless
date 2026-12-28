import React from 'react';
import { motion } from 'motion/react';
import { Keyboard, X, Sparkles, Command } from 'lucide-react';

interface KeyboardShortcutsModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface ShortcutItem {
  key: string;
  description: string;
  category: string;
}

const SHORTCUTS: ShortcutItem[] = [
  { key: 'T', description: 'Квантовая Хроно-Палитра: выбор темы и частоты Сольфеджио', category: 'Визуализация & Экран' },
  { key: 'H', description: 'HRV-Модулятор: симуляция пульса и динамического свечения фона', category: 'Биометрия & Свечение' },
  { key: 'Space', description: 'Пауза / Возобновление активного звука Hemi-Sync', category: 'Звук & Воспроизведение' },
  { key: 'M', description: 'Мгновенное отключение звука (Mute / Unmute)', category: 'Звук & Воспроизведение' },
  { key: 'F', description: 'Полноэкранный иммерсивный Zen-режим (Lissajous & Chladni)', category: 'Визуализация & Экран' },
  { key: 'Alt + N', description: 'AMOLED Ночной режим (без синего спектра)', category: 'Визуализация & Экран' },
  { key: 'L', description: 'Запуск 3-фазного теста стерео-наушников (L / R)', category: 'Диагностика' },
  { key: '1 – 5', description: 'Быстрое переключение ритма (1: Дельта, 2: Тета, 3: Альфа, 4: Бета, 5: Гамма)', category: 'Навигация' },
  { key: '?', description: 'Открыть эту справку по горячим клавишам', category: 'Система' },
  { key: 'Esc', description: 'Закрыть текущее модальное окно или выйти из Zen-режима', category: 'Система' }
];

export const KeyboardShortcutsModal: React.FC<KeyboardShortcutsModalProps> = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-lg rounded-3xl bg-slate-950 border border-cyan-500/40 shadow-2xl p-6 sm:p-8 relative text-white space-y-6"
      >
        <button
          type="button"
          onClick={onClose}
          className="absolute top-5 right-5 p-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-400 hover:text-white transition"
        >
          <X className="w-5 h-5" />
        </button>

        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Keyboard className="w-3.5 h-3.5 text-cyan-400" />
            <span>Master Navigation HUD</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Горячие Клавиши Квантовой Системы
          </h3>
          <p className="text-xs text-slate-400 mt-1">
            Управляйте акустической средой, фокусом и состояниями сознания прямо с клавиатуры без мыши.
          </p>
        </div>

        <div className="space-y-3 max-h-[380px] overflow-y-auto pr-1">
          {SHORTCUTS.map((item, idx) => (
            <div
              key={idx}
              className="p-3.5 rounded-2xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 flex items-center justify-between gap-4 transition"
            >
              <div className="min-w-0">
                <div className="text-xs font-extrabold text-white">{item.description}</div>
                <div className="text-[10px] font-mono text-slate-400 uppercase mt-0.5">{item.category}</div>
              </div>
              <kbd className="px-3 py-1.5 rounded-xl bg-slate-950 border border-slate-700 font-mono font-bold text-xs text-cyan-300 shadow-inner whitespace-nowrap">
                {item.key}
              </kbd>
            </div>
          ))}
        </div>

        <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs text-slate-400">
          <span>Нажмите <kbd className="px-1.5 py-0.5 rounded bg-slate-900 font-mono text-[11px] text-white">Esc</kbd> чтобы закрыть</span>
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold text-xs transition"
          >
            Понятно
          </button>
        </div>
      </motion.div>
    </div>
  );
};
