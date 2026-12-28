import React, { useState, useMemo } from 'react';
import {
  CalendarSyncOptions,
  downloadIcsFile,
  getGoogleCalendarUrl,
  getOutlookWebUrl,
  getOffice365Url,
  getYahooCalendarUrl,
  generateIcsContent
} from '../utils/calendarSync';
import { engine, DailyIntention, MonthlyIntention } from '../quantumbless';

interface CalendarSyncModalProps {
  isOpen: boolean;
  onClose: () => void;
  dailyIntention?: DailyIntention;
  monthlyIntention?: MonthlyIntention;
}

type SyncTarget = 'daily_today' | 'daily_30day_routine' | 'monthly_milestone';

export const CalendarSyncModal: React.FC<CalendarSyncModalProps> = ({
  isOpen,
  onClose,
  dailyIntention,
  monthlyIntention
}) => {
  const [syncTarget, setSyncTarget] = useState<SyncTarget>('daily_today');
  const [preferredTime, setPreferredTime] = useState<string>('08:00');
  const [durationMins, setDurationMins] = useState<number>(15);
  const [alarmMins, setAlarmMins] = useState<number>(10);
  const [copiedNotification, setCopiedNotification] = useState<boolean>(false);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 3500);
  };

  // Compute Event Options based on Selected Target and Time Settings
  const eventOptions: CalendarSyncOptions = useMemo(() => {
    const now = new Date();
    const [hours, minutes] = preferredTime.split(':').map(Number);
    const startDate = new Date(now.getFullYear(), now.getMonth(), now.getDate(), hours || 8, minutes || 0, 0);

    // If preferred time has already passed today and we are scheduling today, set for next day or today
    if (startDate.getTime() < now.getTime() && syncTarget === 'daily_today') {
      startDate.setDate(startDate.getDate() + 1);
    }

    if (syncTarget === 'daily_today') {
      const intentText = dailyIntention?.text || 'Фокусировка квантового намерения дня';
      return {
        title: `⚛ Квантовое Намерение: ${intentText.slice(0, 48)}${intentText.length > 48 ? '...' : ''}`,
        description: `✨ КВАНТОВОЕ НАМЕРЕНИЕ ДНЯ\n\n«${intentText}»\n\n• Статус: ${
          dailyIntention?.bridgeActivated ? 'Мост активирован (528 Гц)' : 'Ожидает синхронизации'
        }\n• Практика: Удерживайте когерентный образ цели в течение 60 секунд.\n• QuantumBless: https://quantumbless.app`,
        location: 'Quantum Sanctuary · Внутренний Фокус',
        startDate,
        durationMinutes: durationMins,
        isRecurringDaily: false,
        alarmMinutesBefore: alarmMins,
        categories: ['QuantumBless', 'Намерение Дня', 'Практика']
      };
    } else if (syncTarget === 'daily_30day_routine') {
      const intentText = dailyIntention?.text || monthlyIntention?.text || 'Утренняя синхронизация квантового поля';
      return {
        title: `☀️ Утренний Квантовый Мост (Намерение)`,
        description: `🌅 ЕЖЕДНЕВНАЯ КВАНТОВАЯ ПРАКТИКА\n\nФокус волновой функции: «${intentText}»\n\n1. Зафиксируйте ключевое намерение на сегодня\n2. Активируйте 60-секундный Мост Когерентности (528 Гц)\n3. Направьте внимание на расширение возможностей\n\nQuantumBless QPU Core: https://quantumbless.app`,
        location: 'Quantum Sanctuary · Личное пространство',
        startDate,
        durationMinutes: durationMins,
        isRecurringDaily: true,
        recurrenceDays: 30,
        alarmMinutesBefore: alarmMins,
        categories: ['QuantumBless', 'Ежедневная Практика', 'Утренний Ритуал']
      };
    } else {
      // Monthly goal milestone
      const goalText = monthlyIntention?.text || 'Масштабная квантовая цель месяца';
      const endDate = new Date(startDate.getTime() + (monthlyIntention?.targetDays || 30) * 24 * 60 * 60 * 1000);
      return {
        title: `🎯 Квантовая Цель Месяца: ${goalText.slice(0, 42)}...`,
        description: `🏆 МАСШТАБНОЕ НАМЕРЕНИЕ МЕСЯЦА (30-дневный цикл QPU)\n\n«${goalText}»\n\n• Прогресс: ${
          monthlyIntention?.loggedDays.length || 0
        } из ${monthlyIntention?.targetDays || 30} дней\n• Вероятность коллапса: ${Math.min(
          100,
          Math.round(((monthlyIntention?.loggedDays.length || 1) / (monthlyIntention?.targetDays || 30)) * 100 + 12)
        )}%\n\nQuantumBless: https://quantumbless.app`,
        location: 'Quantum Sanctuary · Квантовый Горизонт',
        startDate,
        endDate: new Date(startDate.getTime() + durationMins * 60 * 1000),
        durationMinutes: durationMins,
        isRecurringDaily: false,
        alarmMinutesBefore: alarmMins,
        categories: ['QuantumBless', 'Цель Месяца', 'Манифестация']
      };
    }
  }, [syncTarget, preferredTime, durationMins, alarmMins, dailyIntention, monthlyIntention]);

  if (!isOpen) return null;

  // Handlers
  const handleGoogleCalendar = () => {
    const url = getGoogleCalendarUrl(eventOptions);
    window.open(url, '_blank', 'noopener,noreferrer');
    engine.playTone(528, 0.4);
    showToast('📅 Открытие Google Calendar для подтверждения синхронизации...');
  };

  const handleOutlookWeb = () => {
    const url = getOutlookWebUrl(eventOptions);
    window.open(url, '_blank', 'noopener,noreferrer');
    engine.playTone(528, 0.4);
    showToast('📧 Открытие Outlook Web Calendar...');
  };

  const handleOffice365 = () => {
    const url = getOffice365Url(eventOptions);
    window.open(url, '_blank', 'noopener,noreferrer');
    engine.playTone(528, 0.4);
    showToast('🏢 Открытие Microsoft 365 Calendar...');
  };

  const handleYahoo = () => {
    const url = getYahooCalendarUrl(eventOptions);
    window.open(url, '_blank', 'noopener,noreferrer');
    engine.playTone(528, 0.4);
    showToast('🟣 Открытие Yahoo Calendar...');
  };

  const handleDownloadIcs = () => {
    const prefix = syncTarget === 'monthly_milestone' ? 'quantum_month_goal' : 'quantum_daily_intention';
    const success = downloadIcsFile(eventOptions, prefix);
    if (success) {
      engine.playTone(741, 0.5);
      engine.triggerQuantumFlash();
      showToast('🍏 Файл .ICS сохранён! Откройте его для добавления в Apple Calendar или Outlook.');
    } else {
      showToast('⚠️ Ошибка при скачивании файла календаря');
    }
  };

  const handleCopyIcsContent = () => {
    try {
      const ics = generateIcsContent(eventOptions);
      navigator.clipboard.writeText(ics);
      setCopiedNotification(true);
      engine.playTone(639, 0.3);
      showToast('📋 Код события iCalendar скопирован в буфер обмена!');
      setTimeout(() => setCopiedNotification(false), 3000);
    } catch {
      showToast('⚠️ Не удалось скопировать в буфер');
    }
  };

  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(5, 10, 20, 0.85)',
        backdropFilter: 'blur(10px)',
        zIndex: 10000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={onClose}
    >
      <div
        className="sigil-frame"
        style={{
          width: '100%',
          maxWidth: '560px',
          background: 'linear-gradient(175deg, rgba(14, 25, 45, 0.98) 0%, rgba(8, 14, 28, 0.99) 100%)',
          border: '1px solid rgba(92, 214, 232, 0.35)',
          borderRadius: '16px',
          boxShadow: '0 25px 60px rgba(0,0,0,0.85), 0 0 35px rgba(92, 214, 232, 0.15)',
          padding: '24px',
          color: '#fff',
          position: 'relative',
          maxHeight: '90vh',
          overflowY: 'auto'
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px', borderBottom: '1px solid rgba(255,255,255,0.1)', paddingBottom: '12px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              <span style={{ fontSize: '20px' }}>🗓️</span>
              <h3 style={{ margin: 0, fontSize: '18px', fontFamily: 'var(--font-display)', color: '#f1f6fd', textShadow: '0 0 12px rgba(92,214,232,0.4)' }}>
                Синхронизация с Календарём
              </h3>
            </div>
            <p style={{ margin: '4px 0 0 0', fontSize: '12px', color: 'var(--txt-dim)' }}>
              Экспорт намерения дня и квантовой цели в Google Calendar, Apple Calendar, Outlook и iCal
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--mut)',
              fontSize: '20px',
              cursor: 'pointer',
              padding: '4px 8px',
              lineHeight: 1
            }}
          >
            ✕
          </button>
        </div>

        {/* Toast alert */}
        {toastMsg && (
          <div
            style={{
              background: 'rgba(92, 214, 232, 0.15)',
              border: '1px solid rgba(92, 214, 232, 0.5)',
              padding: '8px 12px',
              borderRadius: '8px',
              marginBottom: '16px',
              fontSize: '12px',
              color: '#5cd6e8',
              textAlign: 'center'
            }}
          >
            {toastMsg}
          </div>
        )}

        {/* Sync Target Selector */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', marginBottom: '6px' }}>
            1. Выберите объект синхронизации:
          </label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr', gap: '8px' }}>
            
            {/* Target 1: Daily Intention Today */}
            <div
              onClick={() => setSyncTarget('daily_today')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: `1px solid ${syncTarget === 'daily_today' ? '#5cd6e8' : 'rgba(255,255,255,0.1)'}`,
                background: syncTarget === 'daily_today' ? 'rgba(92, 214, 232, 0.12)' : 'rgba(0,0,0,0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: syncTarget === 'daily_today' ? '#5cd6e8' : '#fff' }}>
                  ☀️ Намерение сегодняшнего дня
                </span>
                <span style={{ fontSize: '11px', color: 'var(--mut)' }}>1 событие</span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', marginTop: '4px', fontStyle: 'italic' }}>
                «{dailyIntention?.text || 'Намерение ещё не заполнено — будет использован общий фокус'}»
              </div>
            </div>

            {/* Target 2: 30-Day Morning Routine */}
            <div
              onClick={() => setSyncTarget('daily_30day_routine')}
              style={{
                padding: '10px 14px',
                borderRadius: '8px',
                border: `1px solid ${syncTarget === 'daily_30day_routine' ? '#e8b45a' : 'rgba(255,255,255,0.1)'}`,
                background: syncTarget === 'daily_30day_routine' ? 'rgba(232, 180, 90, 0.12)' : 'rgba(0,0,0,0.3)',
                cursor: 'pointer',
                transition: 'all 0.2s ease'
              }}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <span style={{ fontSize: '13px', fontWeight: 600, color: syncTarget === 'daily_30day_routine' ? '#e8b45a' : '#fff' }}>
                  🔁 Ежедневное напоминание на 30 дней (Цикл)
                </span>
                <span style={{ fontSize: '11px', color: 'var(--gold2)' }}>Повтор × 30</span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', marginTop: '4px' }}>
                Создаёт повторяющееся утреннее событие для 60-сек удержания квантового моста.
              </div>
            </div>

            {/* Target 3: Monthly Goal */}
            {monthlyIntention && (
              <div
                onClick={() => setSyncTarget('monthly_milestone')}
                style={{
                  padding: '10px 14px',
                  borderRadius: '8px',
                  border: `1px solid ${syncTarget === 'monthly_milestone' ? '#b48ce8' : 'rgba(255,255,255,0.1)'}`,
                  background: syncTarget === 'monthly_milestone' ? 'rgba(180, 140, 232, 0.12)' : 'rgba(0,0,0,0.3)',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: '13px', fontWeight: 600, color: syncTarget === 'monthly_milestone' ? '#b48ce8' : '#fff' }}>
                    🏆 Квантовая цель месяца (Дедлайн & Фокус)
                  </span>
                  <span style={{ fontSize: '11px', color: '#b48ce8' }}>30-дневный цикл</span>
                </div>
                <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', marginTop: '4px', fontStyle: 'italic' }}>
                  «{monthlyIntention.text}»
                </div>
              </div>
            )}

          </div>
        </div>

        {/* Time & Alert Configuration */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))', gap: '10px', marginBottom: '20px' }}>
          
          {/* Time Picker */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', marginBottom: '4px' }}>
              ⏰ Время в календаре:
            </label>
            <input
              type="time"
              value={preferredTime}
              onChange={(e) => setPreferredTime(e.target.value)}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '6px',
                padding: '6px 10px',
                color: '#fff',
                fontSize: '13px',
                fontFamily: 'var(--font-mono)'
              }}
            />
          </div>

          {/* Duration */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', marginBottom: '4px' }}>
              ⏳ Длительность:
            </label>
            <select
              value={durationMins}
              onChange={(e) => setDurationMins(Number(e.target.value))}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '6px',
                padding: '6px 10px',
                color: '#fff',
                fontSize: '13px'
              }}
            >
              <option value={5}>5 минут (Быстрый мост)</option>
              <option value={15}>15 минут (Оптимально)</option>
              <option value={30}>30 минут (Глубокая практика)</option>
              <option value={60}>60 минут (Полный ритуал)</option>
            </select>
          </div>

          {/* Alarm Notification */}
          <div>
            <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', marginBottom: '4px' }}>
              🔔 Напоминание до:
            </label>
            <select
              value={alarmMins}
              onChange={(e) => setAlarmMins(Number(e.target.value))}
              style={{
                width: '100%',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid rgba(255,255,255,0.15)',
                borderRadius: '6px',
                padding: '6px 10px',
                color: '#fff',
                fontSize: '13px'
              }}
            >
              <option value={0}>В момент события</option>
              <option value={5}>За 5 минут</option>
              <option value={10}>За 10 минут</option>
              <option value={15}>За 15 минут</option>
              <option value={30}>За 30 минут</option>
            </select>
          </div>

        </div>

        {/* Quick Export Action Buttons */}
        <div style={{ marginBottom: '18px' }}>
          <label style={{ display: 'block', fontSize: '11px', fontFamily: 'var(--font-mono)', color: 'var(--mut)', textTransform: 'uppercase', marginBottom: '8px' }}>
            2. Выберите календарную платформу:
          </label>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))', gap: '8px' }}>
            
            {/* Google Calendar */}
            <button
              type="button"
              onClick={handleGoogleCalendar}
              className="btn"
              style={{
                background: 'linear-gradient(135deg, rgba(66, 133, 244, 0.25), rgba(52, 168, 83, 0.25))',
                border: '1px solid #4285f4',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '16px' }}>📅</span>
              <span>Google Calendar</span>
            </button>

            {/* Apple / iCal (.ICS) */}
            <button
              type="button"
              onClick={handleDownloadIcs}
              className="btn"
              style={{
                background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.25), rgba(92, 214, 232, 0.25))',
                border: '1px solid #e8b45a',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '16px' }}>🍏</span>
              <span>Apple / iCal (.ics)</span>
            </button>

            {/* Outlook Web */}
            <button
              type="button"
              onClick={handleOutlookWeb}
              className="btn"
              style={{
                background: 'rgba(0, 120, 212, 0.2)',
                border: '1px solid #0078d4',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '16px' }}>📧</span>
              <span>Outlook Web</span>
            </button>

            {/* Microsoft 365 */}
            <button
              type="button"
              onClick={handleOffice365}
              className="btn"
              style={{
                background: 'rgba(216, 59, 1, 0.2)',
                border: '1px solid #d83b01',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '16px' }}>🏢</span>
              <span>Microsoft 365</span>
            </button>

            {/* Yahoo Calendar */}
            <button
              type="button"
              onClick={handleYahoo}
              className="btn"
              style={{
                background: 'rgba(114, 14, 158, 0.2)',
                border: '1px solid #720e9e',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '12.5px',
                fontWeight: 600,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '16px' }}>🟣</span>
              <span>Yahoo Calendar</span>
            </button>

            {/* Copy ICS Raw */}
            <button
              type="button"
              onClick={handleCopyIcsContent}
              className="btn"
              style={{
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid rgba(255,255,255,0.2)',
                color: '#fff',
                padding: '10px 12px',
                fontSize: '12.5px',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                cursor: 'pointer'
              }}
            >
              <span style={{ fontSize: '16px' }}>{copiedNotification ? '✓' : '📋'}</span>
              <span>{copiedNotification ? 'Скопировано!' : 'Скопировать .ICS'}</span>
            </button>

          </div>
        </div>

        {/* Footer info note */}
        <div style={{ background: 'rgba(0,0,0,0.3)', padding: '10px 12px', borderRadius: '8px', fontSize: '11px', color: 'var(--mut)', lineHeight: 1.5, display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span>ℹ️</span>
          <span>
            При клике на <b>Google Calendar</b> или <b>Apple / iCal (.ics)</b> событие мгновенно добавляется в ваш персональный календарь со звуковым напоминанием и текстом намерения.
          </span>
        </div>

      </div>
    </div>
  );
};
