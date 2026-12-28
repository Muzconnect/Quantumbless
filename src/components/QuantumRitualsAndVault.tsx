import React, { useState, useEffect } from 'react';
import {
  Sparkles,
  Lock,
  Unlock,
  KeyRound,
  Shield,
  Hourglass,
  Calendar,
  CheckCircle2,
  Award,
  Flame,
  Zap,
  BookOpen,
  FileText,
  Download,
  Printer,
  Compass,
  Moon,
  Activity
} from 'lucide-react';
import { QuantumJournalEntry } from './QuantumJournal';
import {
  QuantumRitualsManager,
  QuantumStreakData,
  DailyQuest,
  TimeCapsule
} from '../utils/quantumRitualsManager';
import { getCosmicLunarContext, LunarPhaseData } from '../utils/quantumCosmicCalendar';
import {
  generateObsidianMarkdown,
  downloadObsidianMarkdownFile,
  printFullChroniclesBook
} from '../utils/quantumObsidianSync';
import { bioacousticEngine } from '../utils/quantumBioacoustics';

interface QuantumRitualsAndVaultProps {
  entries: QuantumJournalEntry[];
  onOpenEntryInEditor?: (entry: QuantumJournalEntry) => void;
  onRefreshEntries?: () => void;
}

export const QuantumRitualsAndVault: React.FC<QuantumRitualsAndVaultProps> = ({
  entries,
  onOpenEntryInEditor,
  onRefreshEntries
}) => {
  const [activeSubTab, setActiveSubTab] = useState<'rituals_quests' | 'lunar_cosmic' | 'vault_security' | 'time_capsules' | 'batch_export'>('rituals_quests');

  // Rituals & Streaks state
  const [streakData, setStreakData] = useState<QuantumStreakData>(QuantumRitualsManager.getStreakData());
  const [quests, setQuests] = useState<DailyQuest[]>(QuantumRitualsManager.getDailyQuests());
  const [lunarData] = useState<LunarPhaseData>(getCosmicLunarContext());

  // Security Vault PIN state
  const [vaultPin, setVaultPin] = useState<string | null>(QuantumRitualsManager.getVaultPin());
  const [isUnlocked, setIsUnlocked] = useState<boolean>(!QuantumRitualsManager.getVaultPin());
  const [pinInput, setPinInput] = useState<string>('');
  const [newPinInput, setNewPinInput] = useState<string>('');
  const [pinError, setPinError] = useState<string>('');

  // Time Capsules state
  const [capsules, setCapsules] = useState<TimeCapsule[]>(QuantumRitualsManager.getCapsules());
  const [capTitle, setCapTitle] = useState('');
  const [capIntention, setCapIntention] = useState('');
  const [capUnlockMonths, setCapUnlockMonths] = useState<number>(3);
  const [showNewCapForm, setShowNewCapForm] = useState(false);

  // Status message / toast
  const [actionNotice, setActionNotice] = useState<string | null>(null);

  const showNotification = (msg: string) => {
    setActionNotice(msg);
    setTimeout(() => setActionNotice(null), 3500);
  };

  const handleCompleteQuest = (questId: string) => {
    const nextQuests = QuantumRitualsManager.completeQuest(questId);
    setQuests([...nextQuests]);
    setStreakData(QuantumRitualsManager.getStreakData());
    bioacousticEngine.playInsightChime(528);
    showNotification('⚡ Квест осознанности выполнен! Начислена квантовая награда.');
  };

  const handleUnlockVault = (e: React.FormEvent) => {
    e.preventDefault();
    if (QuantumRitualsManager.verifyVaultPin(pinInput)) {
      setIsUnlocked(true);
      setPinError('');
      bioacousticEngine.playInsightChime(639);
      showNotification('🔓 Хранилище Хроник Сознания разблокировано');
    } else {
      setPinError('Неверный PIN-код доступа');
    }
  };

  const handleSetNewPin = () => {
    if (newPinInput.length < 4) {
      alert('PIN-код должен содержать минимум 4 цифры');
      return;
    }
    QuantumRitualsManager.setVaultPin(newPinInput);
    setVaultPin(newPinInput);
    setNewPinInput('');
    showNotification('🛡️ Защитный PIN-код для Хроник установлен');
  };

  const handleRemovePin = () => {
    if (window.confirm('Снять защиту PIN-кодом с Дневника?')) {
      QuantumRitualsManager.setVaultPin('');
      setVaultPin(null);
      setIsUnlocked(true);
      showNotification('🔓 Защита PIN-кодом отключена');
    }
  };

  const handleCreateCapsule = (e: React.FormEvent) => {
    e.preventDefault();
    if (!capTitle.trim() || !capIntention.trim()) return;

    const unlockDate = new Date();
    unlockDate.setMonth(unlockDate.getMonth() + capUnlockMonths);

    const newCap = QuantumRitualsManager.saveCapsule({
      title: capTitle,
      sealedIntention: capIntention,
      targetUnlockDate: unlockDate.toISOString(),
      createdDate: new Date().toISOString(),
      sealedScore: entries[0]?.alignmentSnapshot.score || 85
    });

    setCapsules(QuantumRitualsManager.getCapsules());
    setCapTitle('');
    setCapIntention('');
    setShowNewCapForm(false);
    bioacousticEngine.playSingingBowl(528);
    showNotification(`⏳ Капсула «${newCap.title}» запечатана до ${new Date(newCap.targetUnlockDate).toLocaleDateString('ru-RU')}`);
  };

  const handleUnlockCapsule = (capId: string) => {
    const reflection = window.prompt('Зафиксируйте ваше осознание в момент распаковки квантовой капсулы:');
    QuantumRitualsManager.unlockCapsule(capId, reflection || undefined);
    setCapsules(QuantumRitualsManager.getCapsules());
    bioacousticEngine.playInsightChime(741);
    showNotification('✨ Квантовая капсула времени успешно распакована!');
  };

  // If locked by PIN
  if (vaultPin && !isUnlocked) {
    return (
      <div
        style={{
          padding: '30px',
          borderRadius: '12px',
          background: 'linear-gradient(135deg, rgba(14, 25, 45, 0.95) 0%, rgba(6, 14, 26, 0.98) 100%)',
          border: '1.5px solid var(--gold)',
          boxShadow: '0 0 35px rgba(232, 180, 90, 0.25)',
          maxWidth: '450px',
          margin: '30px auto',
          textAlign: 'center'
        }}
      >
        <div style={{ fontSize: '36px', marginBottom: '10px' }}>🔒</div>
        <h3 style={{ margin: '0 0 6px 0', color: 'var(--gold)', fontSize: '18px' }}>
          ХРАНИЛИЩЕ ХРОНИК ЗАБЛОКИРОВАНО
        </h3>
        <p style={{ fontSize: '12px', color: 'var(--txt-dim)', marginBottom: '20px' }}>
          Введите ваш персональный PIN-код для доступа к личным интроспекциям и квантовым ритуалам
        </p>

        <form onSubmit={handleUnlockVault} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
          <input
            type="password"
            maxLength={8}
            value={pinInput}
            onChange={e => { setPinInput(e.target.value); setPinError(''); }}
            placeholder="•••• PIN-код"
            style={{
              padding: '12px',
              borderRadius: '8px',
              background: 'rgba(0,0,0,0.6)',
              border: '1px solid var(--line)',
              color: '#fff',
              fontSize: '18px',
              textAlign: 'center',
              letterSpacing: '0.3em',
              outline: 'none'
            }}
          />
          {pinError && <div style={{ fontSize: '12px', color: '#f87171' }}>{pinError}</div>}

          <button
            type="submit"
            style={{
              padding: '10px',
              borderRadius: '8px',
              background: 'linear-gradient(135deg, var(--gold), var(--cyan))',
              border: 'none',
              color: '#000',
              fontWeight: 800,
              fontSize: '13px',
              cursor: 'pointer'
            }}
          >
            Разблокировать Хроники
          </button>
        </form>
      </div>
    );
  }

  return (
    <div
      style={{
        borderRadius: '12px',
        border: '1px solid var(--line)',
        background: 'linear-gradient(180deg, rgba(14, 25, 45, 0.9) 0%, rgba(6, 14, 26, 0.98) 100%)',
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        padding: '18px',
        display: 'flex',
        flexDirection: 'column',
        gap: '16px'
      }}
    >
      {/* Toast notice */}
      {actionNotice && (
        <div
          style={{
            padding: '8px 14px',
            borderRadius: '6px',
            background: 'rgba(232, 180, 90, 0.2)',
            border: '1px solid var(--gold)',
            color: 'var(--gold)',
            fontSize: '12px',
            fontWeight: 600,
            display: 'flex',
            alignItems: 'center',
            gap: '8px'
          }}
        >
          <span>✨</span>
          <span>{actionNotice}</span>
        </div>
      )}

      {/* Sub Tab Navigation */}
      <div
        style={{
          display: 'flex',
          gap: '8px',
          borderBottom: '1px solid var(--line2)',
          paddingBottom: '12px',
          overflowX: 'auto'
        }}
      >
        {[
          { id: 'rituals_quests', label: '🏆 Стрики & Квесты', icon: '⚡' },
          { id: 'lunar_cosmic', label: '🌕 Луна & Накшатры', icon: '🌌' },
          { id: 'time_capsules', label: '⏳ Капсулы Времени', icon: '🔮' },
          { id: 'batch_export', label: '📚 Экспорт Книги & Obsidian', icon: '💾' },
          { id: 'vault_security', label: '🛡️ PIN-Безопасность', icon: '🔒' }
        ].map(tab => {
          const isSel = activeSubTab === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setActiveSubTab(tab.id as any)}
              style={{
                padding: '7px 14px',
                borderRadius: '6px',
                background: isSel ? 'rgba(232, 180, 90, 0.2)' : 'rgba(255,255,255,0.03)',
                border: isSel ? '1px solid var(--gold)' : '1px solid var(--line2)',
                color: isSel ? 'var(--gold)' : 'var(--txt-dim)',
                fontSize: '12px',
                fontWeight: isSel ? 700 : 500,
                cursor: 'pointer',
                display: 'flex',
                alignItems: 'center',
                gap: '6px',
                whiteSpace: 'nowrap'
              }}
            >
              <span>{tab.icon}</span>
              <span>{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* ---------------------------------------------------- */}
      {/* SUBTAB 1: RITUALS, STREAKS & DAILY QUESTS */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'rituals_quests' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Streak Banner */}
          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(232, 180, 90, 0.15) 0%, rgba(92, 214, 232, 0.1) 100%)',
              border: '1px solid var(--gold)',
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <div
                style={{
                  width: '54px',
                  height: '54px',
                  borderRadius: '50%',
                  background: 'rgba(0,0,0,0.5)',
                  border: '2px solid var(--gold)',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  fontSize: '26px'
                }}
              >
                {streakData.rankBadge}
              </div>
              <div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <h4 style={{ margin: 0, color: 'var(--gold)', fontSize: '15px', fontWeight: 800 }}>
                    {streakData.currentRank}
                  </h4>
                  <span style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', background: 'rgba(232,180,90,0.2)', padding: '1px 6px', borderRadius: '10px', color: '#fff' }}>
                    Стрик: {streakData.currentStreak} дн.
                  </span>
                </div>
                <div style={{ fontSize: '11px', color: '#cbd5e0', marginTop: '3px' }}>
                  Всего рефлексий: <strong>{streakData.totalReflections}</strong> · Утренних: <strong>{streakData.morningReflections}</strong> · Вечерних: <strong>{streakData.eveningReflections}</strong>
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right' }}>
              <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>
                До следующего ранга: <strong>{Math.max(0, streakData.nextRankThreshold - streakData.currentStreak)} дн.</strong>
              </div>
              <div style={{ width: '120px', height: '6px', background: 'rgba(0,0,0,0.4)', borderRadius: '3px', marginTop: '4px', overflow: 'hidden' }}>
                <div
                  style={{
                    height: '100%',
                    width: `${Math.min(100, (streakData.currentStreak / streakData.nextRankThreshold) * 100)}%`,
                    background: 'linear-gradient(90deg, var(--gold), var(--cyan))'
                  }}
                />
              </div>
            </div>
          </div>

          {/* Daily Quests Grid */}
          <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <strong style={{ fontSize: '13px', color: '#fff', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <span>🎯</span>
                <span>ЕЖЕДНЕВНЫЕ КВЕСТЫ ОСОЗНАННОСТИ</span>
              </strong>
              <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>
                Выполнено сегодня: {quests.filter(q => q.completed).length}/{quests.length}
              </span>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: '10px' }}>
              {quests.map(quest => (
                <div
                  key={quest.id}
                  style={{
                    padding: '12px',
                    borderRadius: '8px',
                    background: quest.completed ? 'rgba(70, 195, 157, 0.1)' : 'rgba(0,0,0,0.4)',
                    border: `1px solid ${quest.completed ? '#46c39d' : 'var(--line2)'}`,
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    gap: '8px'
                  }}
                >
                  <div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <span>{quest.icon}</span>
                        <strong style={{ fontSize: '12px', color: quest.completed ? '#46c39d' : '#e2e8f0' }}>
                          {quest.title}
                        </strong>
                      </div>
                      <span style={{ fontSize: '10px', color: 'var(--gold)', fontFamily: 'var(--font-mono)' }}>
                        +{quest.quantaReward} ◈
                      </span>
                    </div>
                    <p style={{ margin: '6px 0 0 0', fontSize: '11px', color: 'var(--txt-dim)', lineHeight: 1.35 }}>
                      {quest.desc}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleCompleteQuest(quest.id)}
                    disabled={quest.completed}
                    style={{
                      marginTop: '4px',
                      padding: '5px 10px',
                      borderRadius: '6px',
                      background: quest.completed ? 'rgba(70, 195, 157, 0.2)' : 'rgba(232, 180, 90, 0.15)',
                      border: `1px solid ${quest.completed ? '#46c39d' : 'var(--gold)'}`,
                      color: quest.completed ? '#46c39d' : 'var(--gold)',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: quest.completed ? 'default' : 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      gap: '5px'
                    }}
                  >
                    {quest.completed ? (
                      <>
                        <CheckCircle2 size={12} />
                        <span>Выполнено</span>
                      </>
                    ) : (
                      <>
                        <span>Выполнить квест</span>
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* SUBTAB 2: LUNAR & COSMIC CONTEXT */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'lunar_cosmic' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div
            style={{
              padding: '16px',
              borderRadius: '10px',
              background: 'linear-gradient(135deg, rgba(79, 209, 197, 0.15) 0%, rgba(159, 122, 234, 0.15) 100%)',
              border: `1.5px solid ${lunarData.color}`,
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              flexWrap: 'wrap',
              gap: '14px'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
              <span style={{ fontSize: '42px' }}>{lunarData.phaseIcon}</span>
              <div>
                <div style={{ fontSize: '16px', fontWeight: 800, color: lunarData.color }}>
                  {lunarData.phaseName} ({lunarData.illumination}%)
                </div>
                <div style={{ fontSize: '11.5px', color: '#e2e8f0', marginTop: '2px' }}>
                  {lunarData.tithiRu} · Накшатра: <strong>{lunarData.nakshatra}</strong>
                </div>
                <div style={{ fontSize: '10.5px', color: 'var(--txt-dim)' }}>
                  Управляющее Божество: {lunarData.rulingDeity}
                </div>
              </div>
            </div>

            <div style={{ textAlign: 'right', maxWidth: '280px' }}>
              <div style={{ fontSize: '11px', color: 'var(--gold)', fontStyle: 'italic', lineHeight: 1.4 }}>
                {lunarData.quantumAdvice}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* SUBTAB 3: TIME CAPSULES */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'time_capsules' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div>
              <strong style={{ fontSize: '13px', color: '#fff' }}>⏳ КВАНТОВЫЕ КАПСУЛЫ В СУПЕРПОЗИЦИЮ</strong>
              <p style={{ margin: 0, fontSize: '11px', color: 'var(--txt-dim)' }}>
                Запечатайте сокровенное намерение или пророчество с отложенной датой распаковки.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowNewCapForm(!showNewCapForm)}
              style={{
                padding: '6px 12px',
                borderRadius: '6px',
                background: 'linear-gradient(135deg, var(--gold), var(--cyan))',
                border: 'none',
                color: '#000',
                fontWeight: 700,
                fontSize: '11.5px',
                cursor: 'pointer'
              }}
            >
              {showNewCapForm ? 'Отмена' : '+ Запечатать новую капсулу'}
            </button>
          </div>

          {showNewCapForm && (
            <form
              onSubmit={handleCreateCapsule}
              style={{
                padding: '14px',
                borderRadius: '8px',
                background: 'rgba(0,0,0,0.5)',
                border: '1px solid var(--gold)',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px'
              }}
            >
              <div>
                <label style={{ display: 'block', fontSize: '10.5px', color: 'var(--gold)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Название капсулы:
                </label>
                <input
                  type="text"
                  value={capTitle}
                  onChange={e => setCapTitle(e.target.value)}
                  placeholder="Например: «Послание себе в день квантового масштабирования»"
                  required
                  style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid var(--line)', padding: '8px', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
                />
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '10.5px', color: 'var(--gold)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Срок запечатывания:
                </label>
                <select
                  value={capUnlockMonths}
                  onChange={e => setCapUnlockMonths(parseInt(e.target.value))}
                  style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid var(--line)', padding: '8px', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
                >
                  <option value={1}>1 месяц (30 дней)</option>
                  <option value={3}>3 месяца (90 дней)</option>
                  <option value={6}>6 месяцев (Полгода)</option>
                  <option value={12}>12 месяцев (1 год)</option>
                </select>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '10.5px', color: 'var(--gold)', marginBottom: '4px', textTransform: 'uppercase' }}>
                  Текст сокровенного намерения (будет запечатан):
                </label>
                <textarea
                  rows={4}
                  value={capIntention}
                  onChange={e => setCapIntention(e.target.value)}
                  placeholder="Опишите в настоящем времени то состояние, к которому вы обращаетесь..."
                  required
                  style={{ width: '100%', background: 'rgba(0,0,0,0.6)', border: '1px solid var(--line)', padding: '8px', borderRadius: '6px', color: '#fff', fontSize: '12px' }}
                />
              </div>

              <button
                type="submit"
                style={{
                  padding: '9px',
                  borderRadius: '6px',
                  background: 'var(--gold)',
                  border: 'none',
                  color: '#000',
                  fontWeight: 800,
                  fontSize: '12px',
                  cursor: 'pointer'
                }}
              >
                🔒 Запечатать в Поле Суперпозиции
              </button>
            </form>
          )}

          {/* List of Capsules */}
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
            {capsules.length === 0 ? (
              <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', padding: '20px 0', textAlign: 'center', gridColumn: '1 / -1' }}>
                Пока нет запечатанных капсул времени. Создайте первую капсулу выше.
              </div>
            ) : (
              capsules.map(cap => {
                const isReady = new Date(cap.targetUnlockDate) <= new Date();
                return (
                  <div
                    key={cap.id}
                    style={{
                      padding: '12px',
                      borderRadius: '8px',
                      background: cap.isUnlocked ? 'rgba(70, 195, 157, 0.1)' : 'rgba(0,0,0,0.4)',
                      border: `1px solid ${cap.isUnlocked ? '#46c39d' : isReady ? 'var(--gold)' : 'var(--line2)'}`,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      gap: '8px'
                    }}
                  >
                    <div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start' }}>
                        <strong style={{ fontSize: '12.5px', color: cap.isUnlocked ? '#46c39d' : '#fff' }}>
                          {cap.title}
                        </strong>
                        <span style={{ fontSize: '16px' }}>{cap.isUnlocked ? '✨' : isReady ? '🔓' : '⏳'}</span>
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                        Запечатано: {new Date(cap.createdDate).toLocaleDateString('ru-RU')}
                      </div>
                      <div style={{ fontSize: '10.5px', color: isReady ? 'var(--gold)' : 'var(--cyan)', marginTop: '4px' }}>
                        Дата открытия: {new Date(cap.targetUnlockDate).toLocaleDateString('ru-RU')}
                      </div>

                      {cap.isUnlocked && (
                        <div style={{ marginTop: '8px', padding: '8px', background: 'rgba(0,0,0,0.4)', borderRadius: '6px', fontSize: '11px', color: '#e2e8f0', fontStyle: 'italic' }}>
                          «{cap.sealedIntention}»
                        </div>
                      )}
                    </div>

                    {!cap.isUnlocked && (
                      <button
                        type="button"
                        onClick={() => handleUnlockCapsule(cap.id)}
                        disabled={!isReady}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '6px',
                          background: isReady ? 'var(--gold)' : 'rgba(255,255,255,0.05)',
                          border: 'none',
                          color: isReady ? '#000' : 'var(--txt-dim)',
                          fontSize: '11px',
                          fontWeight: isReady ? 800 : 500,
                          cursor: isReady ? 'pointer' : 'not-allowed'
                        }}
                      >
                        {isReady ? 'Распаковать Капсулу' : 'Запечатано во времени'}
                      </button>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* SUBTAB 4: BATCH EXPORT & OBSIDIAN / NOTION SYNC */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'batch_export' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <strong style={{ fontSize: '13px', color: '#fff' }}>📚 ПАКЕТНЫЙ ЭКСПОРТ И СИНХРОНИЗАЦИЯ</strong>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
              Экспортируйте ваши хроники в форматы внешних баз знаний или сформируйте сводную книгу.
            </p>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '12px' }}>
            {/* Book PDF */}
            <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--gold)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '20px' }}>📖</span>
                <strong style={{ fontSize: '12.5px', color: 'var(--gold)' }}>Полная Книга Хроник в PDF</strong>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--txt-dim)', margin: '0 0 12px 0', lineHeight: 1.4 }}>
                Объединяет все {entries.length} записей дневника в единую иллюстрированную книгу с титульным листом.
              </p>
              <button
                type="button"
                onClick={() => {
                  bioacousticEngine.playTone(528, 0.2);
                  printFullChroniclesBook(entries);
                  showNotification('🖨️ Открыта полная книга хроник для печати в PDF');
                }}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  background: 'linear-gradient(135deg, var(--gold), #5cd6e8)',
                  border: 'none',
                  color: '#000',
                  fontWeight: 800,
                  fontSize: '11.5px',
                  cursor: 'pointer'
                }}
              >
                🖨️ Сформировать Книгу в PDF
              </button>
            </div>

            {/* Obsidian / Markdown */}
            <div style={{ padding: '14px', borderRadius: '8px', background: 'rgba(0,0,0,0.4)', border: '1px solid var(--cyan)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                <span style={{ fontSize: '20px' }}>💎</span>
                <strong style={{ fontSize: '12.5px', color: 'var(--cyan)' }}>Obsidian / Notion Markdown</strong>
              </div>
              <p style={{ fontSize: '11px', color: 'var(--txt-dim)', margin: '0 0 12px 0', lineHeight: 1.4 }}>
                Скачайте последнюю запись со структурированным YAML-frontmatter для личной базы знаний.
              </p>
              <button
                type="button"
                onClick={() => {
                  if (entries[0]) {
                    downloadObsidianMarkdownFile(entries[0]);
                    showNotification('📥 Markdown файл для Obsidian/Notion скачан');
                  }
                }}
                disabled={entries.length === 0}
                style={{
                  width: '100%',
                  padding: '8px',
                  borderRadius: '6px',
                  background: 'rgba(92, 214, 232, 0.2)',
                  border: '1px solid var(--cyan)',
                  color: 'var(--cyan)',
                  fontWeight: 700,
                  fontSize: '11.5px',
                  cursor: entries.length > 0 ? 'pointer' : 'not-allowed'
                }}
              >
                📥 Скачать .MD для Obsidian
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ---------------------------------------------------- */}
      {/* SUBTAB 5: VAULT PIN SECURITY */}
      {/* ---------------------------------------------------- */}
      {activeSubTab === 'vault_security' && (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '14px', maxWidth: '420px' }}>
          <div>
            <strong style={{ fontSize: '13px', color: '#fff' }}>🛡️ БЕЗОПАСНОСТЬ И ЗАЩИТА ХРОНИК</strong>
            <p style={{ margin: '2px 0 0 0', fontSize: '11px', color: 'var(--txt-dim)' }}>
              Установите персональный PIN-код для защиты ваших интроспекций от посторонних глаз.
            </p>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
            {vaultPin ? (
              <div style={{ padding: '12px', background: 'rgba(70, 195, 157, 0.1)', border: '1px solid #46c39d', borderRadius: '8px' }}>
                <div style={{ fontSize: '12px', color: '#46c39d', fontWeight: 700, marginBottom: '6px' }}>
                  ✓ Защита PIN-кодом активна
                </div>
                <button
                  type="button"
                  onClick={handleRemovePin}
                  style={{
                    background: 'transparent',
                    border: '1px solid #f87171',
                    color: '#f87171',
                    padding: '4px 10px',
                    borderRadius: '6px',
                    fontSize: '11px',
                    cursor: 'pointer'
                  }}
                >
                  Снять защиту PIN-кодом
                </button>
              </div>
            ) : (
              <div style={{ display: 'flex', gap: '8px' }}>
                <input
                  type="password"
                  maxLength={8}
                  value={newPinInput}
                  onChange={e => setNewPinInput(e.target.value)}
                  placeholder="Новый PIN (мин. 4 цифры)"
                  style={{
                    flex: 1,
                    background: 'rgba(0,0,0,0.6)',
                    border: '1px solid var(--line)',
                    padding: '8px 10px',
                    borderRadius: '6px',
                    color: '#fff',
                    fontSize: '13px'
                  }}
                />
                <button
                  type="button"
                  onClick={handleSetNewPin}
                  style={{
                    background: 'var(--gold)',
                    border: 'none',
                    color: '#000',
                    fontWeight: 800,
                    padding: '8px 14px',
                    borderRadius: '6px',
                    fontSize: '11.5px',
                    cursor: 'pointer'
                  }}
                >
                  Установить PIN
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
