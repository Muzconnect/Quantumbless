import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Sliders, Save, Download, Upload, Trash2, Play, Check, Sparkles, Plus, Copy } from 'lucide-react';
import { engine } from '../../quantumbless';

export interface CustomAudioPreset {
  id: string;
  name: string;
  carrierHz: number;
  beatHz: number;
  noiseType: 'pink' | 'brown' | 'white';
  isochronicEnabled: boolean;
  isochronicDepth: number; // 0 to 1
  waveform: 'sine' | 'triangle';
  description: string;
  tags: string[];
  createdAt: number;
}

const STORAGE_PRESETS_KEY = 'quantum_custom_hemisync_presets_v1';

const INITIAL_DEFAULT_PRESETS: CustomAudioPreset[] = [
  {
    id: 'preset_monroe_focus12',
    name: 'Focus 12: Расширенное Восприятие',
    carrierHz: 216,
    beatHz: 5.5,
    noiseType: 'pink',
    isochronicEnabled: true,
    isochronicDepth: 0.5,
    waveform: 'sine',
    description: 'Выход за пределы физического тела, пространственная панорама.',
    tags: ['monroe', 'focus12', 'theta'],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 5
  },
  {
    id: 'preset_super_learning_gamma',
    name: 'Super-Learning 40 Hz (Гамма)',
    carrierHz: 432,
    beatHz: 40.0,
    noiseType: 'pink',
    isochronicEnabled: false,
    isochronicDepth: 0.3,
    waveform: 'triangle',
    description: 'Ускоренное запоминание языков, текстов и интеграция информации.',
    tags: ['learning', 'gamma', 'clarity'],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 3
  },
  {
    id: 'preset_deep_delta_somatotropin',
    name: 'Глубокий Соматотропин 1.2 Hz',
    carrierHz: 108,
    beatHz: 1.2,
    noiseType: 'brown',
    isochronicEnabled: false,
    isochronicDepth: 0.2,
    waveform: 'sine',
    description: 'Стимуляция восстановительных процессов костной ткани и связок.',
    tags: ['delta', 'healing', 'sleep'],
    createdAt: Date.now() - 1000 * 60 * 60 * 24 * 1
  }
];

interface CustomPresetLabProps {
  onApplyPreset: (preset: CustomAudioPreset) => void;
}

export const CustomPresetLab: React.FC<CustomPresetLabProps> = ({ onApplyPreset }) => {
  const [presets, setPresets] = useState<CustomAudioPreset[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_PRESETS_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch {}
    return INITIAL_DEFAULT_PRESETS;
  });

  // Builder form state
  const [name, setName] = useState('');
  const [carrierHz, setCarrierHz] = useState(216);
  const [beatHz, setBeatHz] = useState(4.5);
  const [noiseType, setNoiseType] = useState<'pink' | 'brown' | 'white'>('pink');
  const [isochronicEnabled, setIsochronicEnabled] = useState(false);
  const [isochronicDepth, setIsochronicDepth] = useState(0.5);
  const [waveform, setWaveform] = useState<'sine' | 'triangle'>('sine');
  const [description, setDescription] = useState('');
  const [tagsInput, setTagsInput] = useState('focus, theta');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  // Save presets
  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PRESETS_KEY, JSON.stringify(presets));
    } catch {}
  }, [presets]);

  const handleSavePreset = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;

    const newPreset: CustomAudioPreset = {
      id: 'custom_' + Date.now(),
      name: name.trim(),
      carrierHz: Number(carrierHz) || 216,
      beatHz: Number(beatHz) || 4.5,
      noiseType,
      isochronicEnabled,
      isochronicDepth: Number(isochronicDepth) || 0.5,
      waveform,
      description: description.trim() || 'Пользовательский пресет частот',
      tags: tagsInput.split(',').map(t => t.trim().toLowerCase()).filter(Boolean),
      createdAt: Date.now()
    };

    setPresets(prev => [newPreset, ...prev]);
    setName('');
    setDescription('');
    engine.addQuanta(25, `Создан квантовый пресет: ${newPreset.name}`);
  };

  const handleDeletePreset = (id: string) => {
    setPresets(prev => prev.filter(p => p.id !== id));
  };

  // Export as JSON file
  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(presets, null, 2));
    const a = document.createElement('a');
    a.setAttribute('href', dataStr);
    a.setAttribute('download', `hemisync_custom_presets_${new Date().toISOString().slice(0, 10)}.json`);
    document.body.appendChild(a);
    a.click();
    a.remove();
    engine.addQuanta(10, 'Экспорт библиотеки пресетов в JSON');
  };

  // Import JSON file
  const handleImportJson = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const imported = JSON.parse(event.target?.result as string);
        if (Array.isArray(imported)) {
          setPresets(prev => {
            const existingIds = new Set(prev.map(p => p.id));
            const fresh = imported.filter((item: any) => item.id && item.name && !existingIds.has(item.id));
            return [...fresh, ...prev];
          });
          engine.addQuanta(20, 'Успешный импорт пресетов Hemi-Sync');
        }
      } catch (err) {
        console.error('Import failed', err);
      }
    };
    reader.readAsText(file);
  };

  return (
    <div className="rounded-3xl bg-slate-900/90 border border-slate-800 p-6 sm:p-8 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-2">
            <Sliders className="w-3.5 h-3.5 text-cyan-400" />
            <span>Preset Synthesis Lab</span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-white">
            Лаборатория Собственных Пресетов Hemi-Sync
          </h3>
          <p className="text-xs text-slate-400 mt-1 max-w-2xl">
            Сконструируйте тонко настроенные рецепты несущих частот, бинауральных ритмов, изохронной глубины и спектрального шума. Экспортируйте и делитесь файлами JSON.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleExportJson}
            className="px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-cyan-300 border border-slate-800 text-xs font-mono font-bold transition flex items-center gap-1.5"
            title="Экспорт в JSON"
          >
            <Download className="w-3.5 h-3.5" />
            <span>Экспорт (.json)</span>
          </button>

          <label className="cursor-pointer px-3 py-2 rounded-xl bg-slate-950 hover:bg-slate-800 text-emerald-300 border border-slate-800 text-xs font-mono font-bold transition flex items-center gap-1.5">
            <Upload className="w-3.5 h-3.5" />
            <span>Импорт</span>
            <input type="file" accept=".json" onChange={handleImportJson} className="hidden" />
          </label>
        </div>
      </div>

      {/* Grid: Create Form + Preset List */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Creator Form */}
        <form onSubmit={handleSavePreset} className="lg:col-span-5 p-5 rounded-3xl bg-slate-950/90 border border-cyan-500/30 space-y-4">
          <div className="flex items-center gap-2 text-xs font-mono font-bold uppercase text-cyan-400">
            <Plus className="w-3.5 h-3.5" />
            <span>Новый Частотный Рецепт</span>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Название пресета
            </label>
            <input
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Напр. Focus 15: Врата Вне Времени"
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Несущая частота: <strong className="text-cyan-300">{carrierHz} Гц</strong>
              </label>
              <input
                type="range"
                min="90"
                max="528"
                value={carrierHz}
                onChange={(e) => setCarrierHz(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-cyan-400"
              />
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Бинауральный ритм: <strong className="text-emerald-300">{beatHz} Гц</strong>
              </label>
              <input
                type="range"
                min="0.5"
                max="50"
                step="0.1"
                value={beatHz}
                onChange={(e) => setBeatHz(Number(e.target.value))}
                className="w-full h-1.5 bg-slate-800 rounded-lg appearance-none cursor-pointer accent-emerald-400"
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Спектр Шума
              </label>
              <select
                value={noiseType}
                onChange={(e) => setNoiseType(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
              >
                <option value="pink">Розовый (1/f)</option>
                <option value="brown">Коричневый (глубокий)</option>
                <option value="white">Белый (нейтральный)</option>
              </select>
            </div>

            <div>
              <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
                Форма Волны
              </label>
              <select
                value={waveform}
                onChange={(e) => setWaveform(e.target.value as any)}
                className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none"
              >
                <option value="sine">Синусоида (Мягкая)</option>
                <option value="triangle">Треугольник (Богаче гармониками)</option>
              </select>
            </div>
          </div>

          <div>
            <label className="block text-[10px] font-mono uppercase text-slate-400 mb-1">
              Краткое описание / Эффект
            </label>
            <input
              type="text"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Для глубокой медитации перед сном..."
              className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-800 text-xs text-white focus:outline-none focus:border-cyan-400"
            />
          </div>

          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-gradient-to-r from-cyan-500 to-emerald-500 hover:from-cyan-400 hover:to-emerald-400 text-slate-950 font-black text-xs transition shadow-md shadow-cyan-500/20 flex items-center justify-center gap-1.5"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Сохранить в Библиотеку (+25 ◈)</span>
          </button>
        </form>

        {/* Preset Cards List */}
        <div className="lg:col-span-7 space-y-3">
          <div className="text-xs font-mono uppercase font-bold text-slate-400">
            Сохранённые Пресеты ({presets.length}):
          </div>

          <div className="space-y-2.5 max-h-[440px] overflow-y-auto pr-1">
            {presets.map(p => (
              <div
                key={p.id}
                className="p-3.5 sm:p-4 rounded-2xl bg-slate-950 border border-slate-800 hover:border-slate-700 transition flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-extrabold text-white truncate">
                      {p.name}
                    </h4>
                    <span className="px-2 py-0.5 rounded bg-cyan-950 text-cyan-300 font-mono text-[10px] font-bold">
                      {p.beatHz} Гц
                    </span>
                  </div>

                  <p className="text-xs text-slate-400 mt-1 line-clamp-1">
                    {p.description}
                  </p>

                  <div className="text-[10px] font-mono text-slate-500 mt-1 flex items-center gap-2">
                    <span>Несущая: {p.carrierHz} Гц</span>
                    <span>• Шум: {p.noiseType}</span>
                    <span>• Форма: {p.waveform}</span>
                  </div>
                </div>

                <div className="flex items-center gap-2 flex-shrink-0">
                  <button
                    type="button"
                    onClick={() => {
                      onApplyPreset(p);
                      engine.addQuanta(10, `Применение пресета: ${p.name}`);
                    }}
                    className="px-3 py-1.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition flex items-center gap-1"
                  >
                    <Play className="w-3.5 h-3.5 fill-current" />
                    <span>Применить</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDeletePreset(p.id)}
                    className="p-1.5 rounded-xl bg-slate-900 hover:bg-rose-950 text-slate-400 hover:text-rose-400 transition"
                    title="Удалить"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
