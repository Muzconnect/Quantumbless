import React, { useState, useEffect, useRef } from 'react';
import { 
  Search, Waves, Compass, Camera, Layers, GitBranch, 
  Sparkles, BookOpen, Radio, Moon, Sun, Volume2, 
  Headphones, Flame, Activity, Check, ArrowRight, X, Command
} from 'lucide-react';
import { engine } from '../quantumbless';

export interface CommandItem {
  id: string;
  title: string;
  subtitle: string;
  category: 'frequencies' | 'modules' | 'modes' | 'actions';
  icon: string;
  badge?: string;
  action: () => void;
}

export const QuantumCommandPalette: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  const scrollTo = (hash: string) => {
    const el = document.querySelector(hash);
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  const playFrequencyTone = (hz: number, name: string) => {
    engine.playTone(hz, 0.5, 'sine');
    engine.toast(`🎵 Звучит сакральная частота: <b>${name} (${hz} Гц)</b>`);
  };

  const commands: CommandItem[] = [
    // Modules
    {
      id: 'mod_field',
      title: 'Квантовое Поле Когерентности',
      subtitle: 'D3 динамический визуализатор частиц, топологии тора и сингулярности',
      category: 'modules',
      icon: '🌌',
      badge: 'D3 Live',
      action: () => scrollTo('#coherenceFieldVisualizerSection')
    },
    {
      id: 'mod_sequencer',
      title: 'Программы Медитации & Секвенсор',
      subtitle: 'Многоэтапные автоматические цепочки частот, дыхания и фоновых шумов',
      category: 'modules',
      icon: '🔁',
      badge: 'Автомат',
      action: () => scrollTo('#meditationSequencerSection')
    },
    {
      id: 'mod_spatial',
      title: '8D Пространственный Звук & WAV Экспорт',
      subtitle: 'Круговое 8D панорамирование, изохронные импульсы и lossless WAV',
      category: 'modules',
      icon: '🧭',
      badge: 'PRO Studio',
      action: () => scrollTo('#spatialAudioSection')
    },
    {
      id: 'mod_webcam',
      title: 'Оптический PPG Сканер Пульса & Дыхание',
      subtitle: 'Бесконтактное считывание BPM через веб-камеру и метроном 0.1 Гц',
      category: 'modules',
      icon: '📹',
      badge: 'Биометрия',
      action: () => {
        scrollTo('#webcamScannerSection');
        window.dispatchEvent(new CustomEvent('quantum:startWebcamScan'));
      }
    },
    {
      id: 'mod_skill_tree',
      title: 'Древо Квантовых Навыков',
      subtitle: 'Разблокировка сакральных частот, геометрии и способностей за кванты ◈',
      category: 'modules',
      icon: '🌳',
      badge: 'Эволюция',
      action: () => scrollTo('#skillTreeSection')
    },
    {
      id: 'mod_oracle',
      title: 'Синхронистический Оракул Поля',
      subtitle: 'Ежедневные архетипические карты-откровения с частотой Сольфеджио дня',
      category: 'modules',
      icon: '🔮',
      badge: 'Карта Дня',
      action: () => scrollTo('#oracleSection')
    },
    {
      id: 'mod_analytics',
      title: 'Аналитический Дашборд Когерентности',
      subtitle: 'Хронологический тренд когерентности, баланс диапазонов и нейродинамические паттерны',
      category: 'modules',
      icon: '📊',
      badge: 'Аналитика',
      action: () => scrollTo('#hemiSyncAnalyticsDashboardSection')
    },
    {
      id: 'mod_journal',
      title: 'Дневник Нейромодуляции & PDF Досье',
      subtitle: 'Журнал феноменологии, частотных корреляций и официальный PDF экспорт',
      category: 'modules',
      icon: '📖',
      badge: 'PDF Lossless',
      action: () => scrollTo('#neuroModulationJournalSection')
    },
    {
      id: 'mod_freq_vis',
      title: 'D3 Спектрограф Частот Hemi-Sync',
      subtitle: 'Графики интерференции волн, фазовый радар Лиссажу и спектр',
      category: 'modules',
      icon: '📊',
      badge: 'Спектр',
      action: () => scrollTo('#hemiSyncFrequencyVisualizerSection')
    },
    {
      id: 'mod_audio_layer',
      title: 'Квантовый Аудио-Слой',
      subtitle: 'Динамические бинауральные биения по тренду когерентности поля',
      category: 'modules',
      icon: '📻',
      badge: 'Web Audio',
      action: () => scrollTo('#quantumAudioLayerSection')
    },

    // Modes
    {
      id: 'mode_zen',
      title: 'Дзен Полноэкранный Режим',
      subtitle: 'Минималистичное сенсорное погружение без элементов интерфейса [F]',
      category: 'modes',
      icon: '🧘',
      badge: 'Горячая клавиша F',
      action: () => window.dispatchEvent(new CustomEvent('quantum:openZenMode'))
    },
    {
      id: 'mode_stereo',
      title: 'Стерео-Диагностика Наушников L/R',
      subtitle: 'Калибровка фазового разделения каналов для чистого Hemi-Sync [L]',
      category: 'modes',
      icon: '🎧',
      badge: 'Горячая клавиша L',
      action: () => window.dispatchEvent(new CustomEvent('quantum:openStereoDiagnostic'))
    },
    {
      id: 'mode_ab',
      title: 'A/B Частотный Компаратор',
      subtitle: 'Мгновенное переключение между гармониками 432 Гц и 528 Гц для сравнения',
      category: 'modes',
      icon: '⚖️',
      badge: 'A/B Test',
      action: () => window.dispatchEvent(new CustomEvent('quantum:openABComparator'))
    },
    {
      id: 'mode_haptic_rhythms',
      title: 'Библиотека Тактильных Ритмов Резонанса',
      subtitle: 'Выбор вибро-паттернов (Бинауральный трепет, Сольфеджио, Сердце, Фибоначчи)',
      category: 'modes',
      icon: '📳',
      badge: 'Vibration API',
      action: () => scrollTo('#meditationSequencerSection')
    },

    // Solfeggio Frequencies
    {
      id: 'hz_432',
      title: '432 Гц — Вердиев Природный Строй',
      subtitle: 'Универсальное клеточное заземление, гармония с золотым сечением',
      category: 'frequencies',
      icon: '🎵',
      badge: '432 Hz',
      action: () => playFrequencyTone(432, 'Вердиев Строй 432 Гц')
    },
    {
      id: 'hz_528',
      title: '528 Гц — Частота Чудес & Репарации ДНК',
      subtitle: 'Трансформация, снятие эмоциональных блоков, глубинная регенерация',
      category: 'frequencies',
      icon: '✨',
      badge: '528 Hz',
      action: () => playFrequencyTone(528, 'Частота Чудес 528 Гц')
    },
    {
      id: 'hz_639',
      title: '639 Гц — Анахата & Квантовый Мост Связи',
      subtitle: 'Сердечный резонанс, гармонизация взаимоотношений, эмпатия',
      category: 'frequencies',
      icon: '💫',
      badge: '639 Hz',
      action: () => playFrequencyTone(639, 'Анахата 639 Гц')
    },
    {
      id: 'hz_741',
      title: '741 Гц — Пробуждение Интуиции & Видение',
      subtitle: 'Ясность ума, детоксикация сознания, озарения',
      category: 'frequencies',
      icon: '🔮',
      badge: '741 Hz',
      action: () => playFrequencyTone(741, 'Око Интуиции 741 Гц')
    },
    {
      id: 'hz_852',
      title: '852 Гц — Возвращение к Духовному Порядку',
      subtitle: 'Трансценденция, связь с высшим «Я», чистое восприятие',
      category: 'frequencies',
      icon: '⚡',
      badge: '852 Hz',
      action: () => playFrequencyTone(852, 'Духовный Порядок 852 Гц')
    },
    {
      id: 'hz_963',
      title: '963 Гц — Врата Метатрона & Коронная Сахасрара',
      subtitle: 'Абсолютная сингулярность, квантовое единство, космическое сознание',
      category: 'frequencies',
      icon: '👑',
      badge: '963 Hz',
      action: () => playFrequencyTone(963, 'Венец Метатрона 963 Гц')
    },
    {
      id: 'hz_1111',
      title: '1111 Гц — Ангельский Обертон Пробуждения',
      subtitle: 'Редкая трансцендентная синхронистичность световых кодов',
      category: 'frequencies',
      icon: '🌟',
      badge: '1111 Hz',
      action: () => playFrequencyTone(1111, 'Ангельский Обертон 1111 Гц')
    },

    // Actions
    {
      id: 'act_night_mode',
      title: 'AMOLED Ночное Зрение [Alt+N]',
      subtitle: 'Мягкий спектр без синего света для глубоких ночных медитаций',
      category: 'actions',
      icon: '🌙',
      badge: 'Alt+N',
      action: () => {
        const isNight = document.documentElement.classList.toggle('quantum-night-vision');
        try {
          localStorage.setItem('quantum_amoled_night_vision', String(isNight));
        } catch {}
        engine.toast(isNight ? '🌙 Ночное зрение AMOLED включено' : '☀️ Стандартный режим активен');
      }
    },
    {
      id: 'act_pdf_report',
      title: 'Скачать Официальный PDF-Отчёт Когерентности',
      subtitle: 'Генерация векторного досье нейромодуляции и истории практик',
      category: 'actions',
      icon: '📄',
      badge: 'PDF',
      action: () => scrollTo('#neuroModulationJournalSection')
    }
  ];

  // Open / Close with Ctrl+K / Cmd+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && (e.key === 'k' || e.key === 'K' || e.key === 'л' || e.key === 'Л')) {
        e.preventDefault();
        setIsOpen(prev => !prev);
      } else if (e.key === 'Escape' && isOpen) {
        setIsOpen(false);
      }
    };

    const handleOpenEvent = () => setIsOpen(true);

    window.addEventListener('keydown', handleKeyDown);
    window.addEventListener('quantum:openCommandPalette', handleOpenEvent);

    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      window.removeEventListener('quantum:openCommandPalette', handleOpenEvent);
    };
  }, [isOpen]);

  useEffect(() => {
    if (isOpen) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 50);
    }
  }, [isOpen]);

  const filteredCommands = commands.filter(cmd => {
    if (!query.trim()) return true;
    const q = query.toLowerCase();
    return (
      cmd.title.toLowerCase().includes(q) ||
      cmd.subtitle.toLowerCase().includes(q) ||
      cmd.badge?.toLowerCase().includes(q)
    );
  });

  const handleSelect = (cmd: CommandItem) => {
    cmd.action();
    setIsOpen(false);
  };

  const handleInputKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setSelectedIndex(prev => (prev + 1) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setSelectedIndex(prev => (prev - 1 + filteredCommands.length) % Math.max(1, filteredCommands.length));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (filteredCommands[selectedIndex]) {
        handleSelect(filteredCommands[selectedIndex]);
      }
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-start justify-center pt-6 sm:pt-24 px-2.5 sm:px-4 animate-fadeIn">
      <div 
        className="w-full max-w-2xl bg-slate-900 border border-slate-700/80 rounded-2xl sm:rounded-3xl shadow-2xl overflow-hidden flex flex-col max-h-[88vh] sm:max-h-[80vh]"
        onClick={e => e.stopPropagation()}
      >
        {/* Search Header */}
        <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-950/50">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={e => {
              setQuery(e.target.value);
              setSelectedIndex(0);
            }}
            onKeyDown={handleInputKeyDown}
            placeholder="Поиск частот, модулей, биометрии (например: 432, 8D, пульс, дзен)..."
            className="w-full bg-transparent text-white placeholder-slate-500 font-mono text-sm focus:outline-none"
          />
          <button
            onClick={() => setIsOpen(false)}
            className="p-1 rounded-lg text-slate-500 hover:text-slate-300 font-mono text-xs cursor-pointer"
          >
            ESC
          </button>
        </div>

        {/* Results List */}
        <div className="overflow-y-auto p-2 space-y-1 divide-y divide-slate-800/40">
          {filteredCommands.length > 0 ? (
            filteredCommands.map((cmd, idx) => {
              const isSelected = idx === selectedIndex;
              return (
                <div
                  key={cmd.id}
                  onClick={() => handleSelect(cmd)}
                  onMouseEnter={() => setSelectedIndex(idx)}
                  className={`px-3.5 py-3 rounded-2xl cursor-pointer transition-all flex items-center justify-between gap-3 ${
                    isSelected
                      ? 'bg-gradient-to-r from-cyan-950/80 to-slate-800/90 border border-cyan-500/40 shadow-sm text-white'
                      : 'text-slate-300 hover:bg-slate-800/50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <span className="text-xl shrink-0">{cmd.icon}</span>
                    <div className="min-w-0">
                      <div className="text-xs sm:text-sm font-bold text-white flex items-center gap-2">
                        <span>{cmd.title}</span>
                      </div>
                      <div className="text-[11px] text-slate-400 truncate mt-0.5 font-sans">
                        {cmd.subtitle}
                      </div>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 shrink-0">
                    {cmd.badge && (
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-slate-950/80 border border-slate-800 text-cyan-300">
                        {cmd.badge}
                      </span>
                    )}
                    <ArrowRight className={`w-3.5 h-3.5 transition-transform ${isSelected ? 'text-cyan-400 translate-x-0.5' : 'text-slate-600'}`} />
                  </div>
                </div>
              );
            })
          ) : (
            <div className="p-8 text-center text-slate-500 font-mono text-xs">
              Ничего не найдено по запросу «{query}»
            </div>
          )}
        </div>

        {/* Footer shortcuts tip */}
        <div className="p-3 bg-slate-950/80 border-t border-slate-800 flex items-center justify-between text-[10px] font-mono text-slate-400">
          <div className="flex items-center gap-3">
            <span>↑↓ навигация</span>
            <span>↵ выбор</span>
            <span>esc закрыть</span>
          </div>
          <span className="text-cyan-400 font-bold">Quantum Command Matrix</span>
        </div>
      </div>
    </div>
  );
};
export default QuantumCommandPalette;
