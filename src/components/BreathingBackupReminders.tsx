import React, { useState, useEffect } from 'react';
import { Download, Upload, Bell, Check, AlertCircle, FileText, Clock, Sparkles } from 'lucide-react';
import { exportBreathingBackupJSON, exportBreathingCSV, importBreathingBackupJSON } from '../utils/breathingBadgesEngine';
import { BreathLogEntry } from './BreathingHistory';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

const STORAGE_REMINDERS_KEY = 'qb_breath_reminders_cfg';

export interface BreathReminderConfig {
  morningEnabled: boolean;
  morningTime: string;
  afternoonEnabled: boolean;
  afternoonTime: string;
  eveningEnabled: boolean;
  eveningTime: string;
}

export const BreathingBackupReminders: React.FC<{
  logs?: BreathLogEntry[];
  onDataRestored?: () => void;
}> = ({ logs = [], onDataRestored }) => {
  const [reminders, setReminders] = useState<BreathReminderConfig>({
    morningEnabled: true,
    morningTime: '07:30',
    afternoonEnabled: false,
    afternoonTime: '14:30',
    eveningEnabled: true,
    eveningTime: '22:00'
  });

  const [notificationPermission, setNotificationPermission] = useState<NotificationPermission>('default');
  const [statusMsg, setStatusMsg] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  useEffect(() => {
    try {
      const raw = localStorage.getItem(STORAGE_REMINDERS_KEY);
      if (raw) setReminders(JSON.parse(raw));
      if ('Notification' in window) {
        setNotificationPermission(Notification.permission);
      }
    } catch (_) {}
  }, []);

  const saveReminders = (cfg: BreathReminderConfig) => {
    setReminders(cfg);
    localStorage.setItem(STORAGE_REMINDERS_KEY, JSON.stringify(cfg));
  };

  const handleRequestPermission = async () => {
    if (!('Notification' in window)) {
      setStatusMsg({ type: 'error', text: 'Ваш браузер не поддерживает Web Notifications API.' });
      return;
    }
    const perm = await Notification.requestPermission();
    setNotificationPermission(perm);
    if (perm === 'granted') {
      new Notification('🌟 QuantumBless: Напоминания активны', {
        body: 'Вы будете получать вдохновляющие напоминания о дыхательной паузе.',
        icon: '/favicon.ico'
      });
      bioacousticEngine.playInsightChime(528);
    }
  };

  const handleExportJSON = () => {
    const jsonStr = exportBreathingBackupJSON();
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QuantumBless-Breath-Backup-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(url);
    bioacousticEngine.playInsightChime(741);
    setStatusMsg({ type: 'success', text: 'Резервная копия JSON успешно скачана!' });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleExportCSV = () => {
    const csvStr = exportBreathingCSV(logs);
    const blob = new Blob([csvStr], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `QuantumBless-Breath-Logs-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    bioacousticEngine.playInsightChime(639);
    setStatusMsg({ type: 'success', text: 'CSV таблица сессий успешно скачана!' });
    setTimeout(() => setStatusMsg(null), 4000);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const content = event.target?.result as string;
      if (content) {
        const res = importBreathingBackupJSON(content);
        if (res.success) {
          bioacousticEngine.playSingingBowl(528);
          setStatusMsg({ type: 'success', text: res.message });
          if (onDataRestored) onDataRestored();
        } else {
          setStatusMsg({ type: 'error', text: res.message });
        }
      }
    };
    reader.readAsText(file);
  };

  return (
    <div
      style={{
        background: 'linear-gradient(135deg, rgba(14, 26, 40, 0.95) 0%, rgba(6, 12, 22, 0.98) 100%)',
        border: '1px solid rgba(232, 180, 90, 0.25)',
        borderRadius: '16px',
        padding: '24px',
        marginTop: '24px',
        boxShadow: '0 8px 30px rgba(0,0,0,0.35)'
      }}
    >
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
        <div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '24px' }}>💾</span>
            <h3 style={{ margin: 0, fontSize: '18px', fontWeight: 800, color: 'var(--gold2)' }}>
              Квантовое Хранилище & Циркадные Умные Напоминания
            </h3>
          </div>
          <div style={{ fontSize: '12.5px', color: '#a0aec0', marginTop: '4px' }}>
            Полный экспорт/импорт профиля, сессий и бейджей, а также настройка биологических напоминаний.
          </div>
        </div>
      </div>

      {statusMsg && (
        <div
          style={{
            padding: '10px 16px',
            borderRadius: '8px',
            background: statusMsg.type === 'success' ? 'rgba(79, 209, 197, 0.15)' : 'rgba(229, 62, 62, 0.15)',
            border: `1px solid ${statusMsg.type === 'success' ? '#4fd1c5' : '#e53e3e'}`,
            color: statusMsg.type === 'success' ? '#4fd1c5' : '#e53e3e',
            fontSize: '13px',
            display: 'flex',
            alignItems: 'center',
            gap: '8px',
            marginBottom: '16px'
          }}
        >
          {statusMsg.type === 'success' ? <Check size={16} /> : <AlertCircle size={16} />}
          <span>{statusMsg.text}</span>
        </div>
      )}

      {/* Grid: Left Backup / Export, Right Reminders */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '20px' }}>
        {/* BACKUP & RESTORE COLUMN */}
        <div style={{ background: 'rgba(10, 20, 35, 0.8)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ fontSize: '13px', fontWeight: 700, color: '#fff', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <Download size={15} style={{ color: '#e8b45a' }} />
            <span>Резервное Копирование (Backup)</span>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            <button
              type="button"
              onClick={handleExportJSON}
              className="btn gold"
              style={{ padding: '10px 14px', fontSize: '12.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <Download size={14} />
              <span>Скачать полный JSON бэкап</span>
            </button>

            <button
              type="button"
              onClick={handleExportCSV}
              className="btn"
              style={{ padding: '10px 14px', fontSize: '12.5px', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '8px' }}
            >
              <FileText size={14} />
              <span>Экспорт журнала сессий в CSV</span>
            </button>

            {/* Restore upload */}
            <div style={{ marginTop: '8px', borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: '12px' }}>
              <label style={{ display: 'block', fontSize: '12px', color: '#cbd5e0', marginBottom: '6px' }}>
                Восстановить данные из файла:
              </label>
              <label
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  gap: '8px',
                  padding: '10px',
                  borderRadius: '8px',
                  background: 'rgba(255,255,255,0.04)',
                  border: '1px dashed rgba(232, 180, 90, 0.4)',
                  cursor: 'pointer',
                  color: '#e8b45a',
                  fontSize: '12px',
                  fontWeight: 600
                }}
              >
                <Upload size={14} />
                <span>Выбрать .JSON файл бэкапа</span>
                <input type="file" accept=".json" onChange={handleFileUpload} style={{ display: 'none' }} />
              </label>
            </div>
          </div>
        </div>

        {/* CIRCADIAN REMINDERS COLUMN */}
        <div style={{ background: 'rgba(10, 20, 35, 0.8)', padding: '20px', borderRadius: '14px', border: '1px solid rgba(255,255,255,0.08)' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px' }}>
            <div style={{ fontSize: '13px', fontWeight: 700, color: 'var(--gold2)', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <Bell size={15} />
              <span>Циркадные Напоминания</span>
            </div>

            {notificationPermission !== 'granted' ? (
              <button
                type="button"
                onClick={handleRequestPermission}
                className="btn btn-sm gold"
                style={{ fontSize: '11px', padding: '3px 8px' }}
              >
                Разрешить Web Push
              </button>
            ) : (
              <span style={{ fontSize: '11px', color: '#4fd1c5', display: 'flex', alignItems: 'center', gap: '4px' }}>
                <Check size={12} /> Push активен
              </span>
            )}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {/* Morning */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.25)', padding: '8px 12px', borderRadius: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#fff', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={reminders.morningEnabled}
                  onChange={(e) => saveReminders({ ...reminders, morningEnabled: e.target.checked })}
                />
                <span>🌅 Утренний Прана-Рассвет</span>
              </label>
              <input
                type="time"
                value={reminders.morningTime}
                onChange={(e) => saveReminders({ ...reminders, morningTime: e.target.value })}
                style={{ background: '#07101e', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}
              />
            </div>

            {/* Afternoon */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.25)', padding: '8px 12px', borderRadius: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#fff', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={reminders.afternoonEnabled}
                  onChange={(e) => saveReminders({ ...reminders, afternoonEnabled: e.target.checked })}
                />
                <span>⚡ Дневной Антистресс Перерыв</span>
              </label>
              <input
                type="time"
                value={reminders.afternoonTime}
                onChange={(e) => saveReminders({ ...reminders, afternoonTime: e.target.value })}
                style={{ background: '#07101e', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}
              />
            </div>

            {/* Evening */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', background: 'rgba(0,0,0,0.25)', padding: '8px 12px', borderRadius: '8px' }}>
              <label style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '12px', color: '#fff', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={reminders.eveningEnabled}
                  onChange={(e) => saveReminders({ ...reminders, eveningEnabled: e.target.checked })}
                />
                <span>🌙 Вечерняя Лунная Сома (Сон)</span>
              </label>
              <input
                type="time"
                value={reminders.eveningTime}
                onChange={(e) => saveReminders({ ...reminders, eveningTime: e.target.value })}
                style={{ background: '#07101e', border: '1px solid rgba(255,255,255,0.2)', color: '#fff', padding: '2px 6px', borderRadius: '4px', fontSize: '12px' }}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
