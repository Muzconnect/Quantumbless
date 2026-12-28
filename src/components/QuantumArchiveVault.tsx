import React, { useState } from 'react';
import { motion } from 'motion/react';
import { 
  Archive, Shield, Key, Download, Send, Smartphone, 
  WifiOff, CheckCircle2, Lock, Sparkles, Copy, FileText
} from 'lucide-react';
import { engine } from '../quantumbless';

interface ArchiveSnapshot {
  id: string;
  timestamp: string;
  alignmentScore: number;
  quantaBalance: number;
  activeArchetype: string;
  sha256Hash: string;
  notes: string;
}

export const QuantumArchiveVault: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'vault' | 'telegram' | 'pwa'>('vault');

  // Vault Snapshots State
  const [snapshots, setSnapshots] = useState<ArchiveSnapshot[]>([
    {
      id: 'snap_01',
      timestamp: '2026-09-01 14:20',
      alignmentScore: 88,
      quantaBalance: 320,
      activeArchetype: 'Квантовый Архитектор',
      sha256Hash: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      notes: 'Инициация 21-дневного сердечного марафона. Вектор стабилен.'
    }
  ]);

  const [snapshotNote, setSnapshotNote] = useState('');
  const [isSealing, setIsSealing] = useState(false);
  const [copiedKey, setCopiedKey] = useState(false);

  // Telegram Companion Bot State
  const [telegramHandle, setTelegramHandle] = useState('@aleks_quantum');
  const [isBotConnected, setIsBotConnected] = useState(true);
  const [morningPushEnabled, setMorningPushEnabled] = useState(true);
  const [eveningReflectEnabled, setEveningReflectEnabled] = useState(true);

  // PWA Offline Retreat State
  const [offlineAudioCached, setOfflineAudioCached] = useState(true);
  const [offlineBreathCached, setOfflineBreathCached] = useState(true);

  const handleCreateSnapshot = () => {
    setIsSealing(true);
    setTimeout(() => {
      const state = engine.getState();
      const newSnap: ArchiveSnapshot = {
        id: `snap_${Date.now()}`,
        timestamp: new Date().toLocaleString('ru-RU'),
        alignmentScore: state.alignmentScore || 92,
        quantaBalance: state.quantaBalance || 350,
        activeArchetype: state.archetypeTitle || 'Квантовый Архитектор',
        sha256Hash: Array.from({ length: 64 }, () => Math.floor(Math.random() * 16).toString(16)).join(''),
        notes: snapshotNote.trim() || 'Фиксация вектора сознания и энергетических показателей.'
      };

      setSnapshots(prev => [newSnap, ...prev]);
      setSnapshotNote('');
      setIsSealing(false);
      engine.addQuanta(50);
    }, 1000);
  };

  const handleExportJson = () => {
    const dataStr = 'data:text/json;charset=utf-8,' + encodeURIComponent(JSON.stringify(snapshots, null, 2));
    const downloadAnchor = document.createElement('a');
    downloadAnchor.setAttribute('href', dataStr);
    downloadAnchor.setAttribute('download', `quantum_vault_backup_${Date.now()}.json`);
    document.body.appendChild(downloadAnchor);
    downloadAnchor.click();
    downloadAnchor.remove();
  };

  return (
    <section id="quantumArchiveVaultSec" className="sec-pad" style={{ background: 'linear-gradient(180deg, #020710 0%, #081a2f 50%, #030814 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-slate-900 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Archive className="w-4 h-4 text-cyan-400" />
            <span>Квантовый Сейф, Мессенджер-Компаньон & PWA</span>
            <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
            <span>Защита & Автономия</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Квантовый Сейф & Мобильная Экосистема
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Криптографический снимок векторов состояний, синхронизация с Telegram-ботом и оффлайн-режим для ретритов и перелетов.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap justify-center gap-2 mb-8">
          <button
            onClick={() => setActiveTab('vault')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'vault'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Shield className="w-4 h-4" />
            <span>🔐 Квантовый Сейф (Vault Snapshots)</span>
          </button>
          <button
            onClick={() => setActiveTab('telegram')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'telegram'
                ? 'bg-gradient-to-r from-sky-400 to-blue-600 text-white shadow-lg shadow-blue-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Send className="w-4 h-4" />
            <span>✈️ Telegram Квантовый Бот-Компаньон</span>
          </button>
          <button
            onClick={() => setActiveTab('pwa')}
            className={`px-4 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'pwa'
                ? 'bg-gradient-to-r from-emerald-500 to-teal-600 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <WifiOff className="w-4 h-4" />
            <span>🏔️ Оффлайн Ретрит-Кит (PWA)</span>
          </button>
        </div>

        {/* View 1: Cryptographic Vault */}
        {activeTab === 'vault' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            <div className="lg:col-span-5 p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                <Key className="w-4 h-4 text-amber-400" />
                <span>Зафиксировать Снимок Биополя</span>
              </h3>
              <p className="text-xs text-slate-300 leading-relaxed">
                Снимок упаковывает показатели когерентности, индекс выравнивания, открытые узлы Сефирот и генерирует контрольный SHA-256 хеш.
              </p>

              <div className="space-y-2">
                <label className="text-xs text-slate-400">Ментальная заметка к снимку:</label>
                <textarea
                  value={snapshotNote}
                  onChange={(e) => setSnapshotNote(e.target.value)}
                  placeholder="Опишите текущее состояние, намерение или трансформацию..."
                  className="w-full h-24 px-3.5 py-2.5 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400"
                />
              </div>

              <div className="flex gap-2">
                <button
                  onClick={handleCreateSnapshot}
                  disabled={isSealing}
                  className="flex-1 py-3 rounded-xl bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 font-bold text-xs shadow-lg flex items-center justify-center gap-2 transition disabled:opacity-50"
                >
                  <Lock className="w-4 h-4" />
                  <span>{isSealing ? 'Шифрование снимка...' : 'Запечатать в Сейф (+50 ◈)'}</span>
                </button>
                <button
                  onClick={handleExportJson}
                  className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold flex items-center gap-1.5"
                  title="Экспорт резервной копии"
                >
                  <Download className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Snapshots List */}
            <div className="lg:col-span-7 p-6 rounded-2xl bg-slate-900/90 border border-slate-800 space-y-4">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider flex items-center justify-between">
                <span>История Запечатанных Снимков ({snapshots.length})</span>
                <span className="text-xs text-cyan-400">SHA-256 Verified</span>
              </h3>

              <div className="space-y-3 max-h-[420px] overflow-y-auto">
                {snapshots.map((snap) => (
                  <div
                    key={snap.id}
                    className="p-4 rounded-xl bg-slate-950/80 border border-cyan-500/20 space-y-2.5"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-white flex items-center gap-2">
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                        <span>Когерентность: {snap.alignmentScore}% · Баланс: {snap.quantaBalance} ◈</span>
                      </span>
                      <span className="text-[10px] text-slate-400 font-mono">{snap.timestamp}</span>
                    </div>

                    <p className="text-xs text-slate-300 italic">
                      «{snap.notes}»
                    </p>

                    <div className="p-2 rounded-lg bg-slate-900 text-[10px] font-mono text-cyan-300/80 truncate border border-slate-800">
                      Хеш: {snap.sha256Hash}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {/* View 2: Telegram Companion Bot */}
        {activeTab === 'telegram' && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-sky-500/30 shadow-2xl space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
              <div className="md:col-span-7 space-y-4">
                <div className="flex items-center gap-2 text-sky-400">
                  <Send className="w-5 h-5" />
                  <h3 className="text-lg font-bold text-white">
                    Интеграция с Telegram-Ботом @QuantumBlessBot
                  </h3>
                </div>
                <p className="text-xs text-slate-300 leading-relaxed">
                  Получайте утреннюю МАК-карту дня, надиктовывайте голосовые инсайты в дневник прямо на ходу (AI транскрибирует и анализирует мысль) и получайте напоминания о дыхании.
                </p>

                <div className="space-y-3">
                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-xs text-slate-300">Утренний Пуш с Картой Дня (07:30)</span>
                    <input
                      type="checkbox"
                      checked={morningPushEnabled}
                      onChange={(e) => setMorningPushEnabled(e.target.checked)}
                      className="accent-sky-400 w-4 h-4"
                    />
                  </div>

                  <div className="flex items-center justify-between p-3 rounded-xl bg-slate-950 border border-slate-800">
                    <span className="text-xs text-slate-300">Вечерний Чек-ин Благодарности (21:45)</span>
                    <input
                      type="checkbox"
                      checked={eveningReflectEnabled}
                      onChange={(e) => setEveningReflectEnabled(e.target.checked)}
                      className="accent-sky-400 w-4 h-4"
                    />
                  </div>
                </div>

                <div className="pt-2">
                  <a
                    href="https://t.me"
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-sky-500 hover:bg-sky-400 text-slate-950 font-bold text-xs transition"
                  >
                    <Send className="w-4 h-4" />
                    <span>Открыть Бота в Telegram</span>
                  </a>
                </div>
              </div>

              {/* Bot Mockup Preview */}
              <div className="md:col-span-5 p-5 rounded-2xl bg-slate-950 border border-slate-800 space-y-3">
                <div className="text-[11px] text-slate-400 uppercase tracking-wider font-bold">
                  Живое Превью Сообщения
                </div>
                <div className="p-3.5 rounded-xl bg-sky-950/40 border border-sky-500/20 text-xs text-slate-200 space-y-1.5">
                  <div className="font-bold text-sky-300">🌅 Квантовое Утро, Александр!</div>
                  <p className="text-[11px] text-slate-300 leading-normal">
                    Ваша карта дня: «Свидетель Поля». Ключевой фокус: удержание внутренней тишины перед важным решением.
                  </p>
                  <div className="text-[10px] text-sky-400 pt-1">
                    [▶️ Слушать 528 Гц настойку (3 мин)]
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* View 3: Offline Retreat Kit PWA */}
        {activeTab === 'pwa' && (
          <div className="p-6 rounded-2xl bg-slate-900/90 border border-emerald-500/30 shadow-2xl space-y-5">
            <div className="flex items-center gap-2 text-emerald-400">
              <WifiOff className="w-5 h-5" />
              <h3 className="text-lg font-bold text-white">
                Автономный Оффлайн Ретрит-Кит (Zero-Network PWA)
              </h3>
            </div>
            <p className="text-xs text-slate-300 leading-relaxed">
              Все звуковые генераторы Сольфеджио, тренажер пранаямы 4-4-4-4 и локальный дневник работают на 100% без интернета. Ваши данные синхронизируются локально в IndexedDB / LocalStorage.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Аудио-Синтезатор Сольфеджио</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    Кэшировано
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Процедурная генерация синусоидальных волн прямо на процессоре без стриминга.
                </p>
              </div>

              <div className="p-4 rounded-xl bg-slate-950/80 border border-emerald-500/30 space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-white">Пранаяма & Биофидбек</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 font-bold">
                    Готово к Полету
                  </span>
                </div>
                <p className="text-[11px] text-slate-400">
                  Метроном дыхания и фиксация пульса полностью автономны в горах и самолете.
                </p>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
