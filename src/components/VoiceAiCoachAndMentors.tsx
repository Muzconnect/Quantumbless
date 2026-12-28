import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mic, MicOff, Volume2, Sparkles, Brain, Heart, 
  Send, RefreshCw, MessageSquare, Compass, CheckCircle2, UserCheck
} from 'lucide-react';
import { engine } from '../quantumbless';

type MentorArchetype = 'zen' | 'quantum' | 'heart';

interface MentorMessage {
  id: string;
  sender: 'user' | 'mentor';
  text: string;
  archetype?: MentorArchetype;
}

export const VoiceAiCoachAndMentors: React.FC = () => {
  const [activeTab, setActiveTab] = useState<'voice' | 'mentors'>('voice');

  // --- 1. Voice Biomarker Analyzer State ---
  const [isRecording, setIsRecording] = useState(false);
  const [recordingSeconds, setRecordingSeconds] = useState(0);
  const [voiceAnalysisResult, setVoiceAnalysisResult] = useState<{
    toneVibe: string;
    speechCadence: string;
    coherenceScore: number;
    recommendedFrequency: number;
    rxPractice: string;
  } | null>(null);

  const startVoiceAnalysis = () => {
    setIsRecording(true);
    setRecordingSeconds(0);
    setVoiceAnalysisResult(null);

    try { engine.playTone(432, 0.2, 'sine'); } catch { /* ignore */ }

    // Simulate 4 seconds recording & analysis
    const interval = setInterval(() => {
      setRecordingSeconds(s => s + 1);
    }, 1000);

    setTimeout(() => {
      clearInterval(interval);
      setIsRecording(false);
      setVoiceAnalysisResult({
        toneVibe: 'Легкое поверхностное сжатие в верхнем резонаторе (активация симпатики)',
        speechCadence: 'Умеренно-ускоренный темп (145 сл/мин), микро-паузы сокращены',
        coherenceScore: 78,
        recommendedFrequency: 528,
        rxPractice: '5 циклов дыхания по квадрату (4-4-4-4) + прослушивание тона 528 Гц в течение 3 минут'
      });
      engine.addQuanta(30, 'Голосовая спектрометрия биополя оператора');
      try { engine.playTone(528, 0.4, 'sine'); } catch { /* ignore */ }
    }, 4000);
  };

  // --- 2. Three Mentor Archetypes State ---
  const [selectedMentor, setSelectedMentor] = useState<MentorArchetype>('quantum');
  const [userChatInput, setUserChatInput] = useState('');
  const [chatHistory, setChatHistory] = useState<MentorMessage[]>([
    {
      id: 'm1',
      sender: 'mentor',
      archetype: 'quantum',
      text: 'Приветствую, Оператор. Твоё текущее состояние — это не зафиксированная материя, а вероятностное облако. На чем прямо сейчас сфокусирован твой коллапс волновой функции?'
    }
  ]);

  const quickPrompts = [
    'Чувствую застревание в рутине',
    'Как войти в поток прямо сейчас?',
    'Слишком много тревожных мыслей',
    'Не могу принять решение'
  ];

  const handleSendPrompt = (textToSend?: string) => {
    const query = textToSend || userChatInput;
    if (!query.trim()) return;

    const userMsg: MentorMessage = {
      id: `u_${Date.now()}`,
      sender: 'user',
      text: query
    };

    setChatHistory(prev => [...prev, userMsg]);
    setUserChatInput('');

    // Generate archetype-specific response
    setTimeout(() => {
      let reply = '';
      if (selectedMentor === 'zen') {
        reply = `Коан для тебя: «Кто тот, кто сейчас беспокоится о «${query}»? Найди его исток». Опусти мысли в живот, выдохни концепции. В пустоте нет застревания — есть только этот вдох.`;
      } else if (selectedMentor === 'quantum') {
        reply = `С точки зрения квантовой суперпозиции, твоя ситуация с «${query}» содержит одновременно и решение, и сопротивление. Снизь энтропию через замедление частоты дыхания до 0.1 Гц (когерентность сердца), и система перейдет на более высокий энергетический уровень.`;
      } else {
        reply = `Мой дорогой, я слышу, как много сил уходит на «${query}». Положи ладонь на грудь, почувствуй биение сердца. Тебе не нужно решать всё в одиночку прямо сейчас. Позволь себе быть неидеальным — ты уже любим и принят всем полем.`;
      }

      const mentorMsg: MentorMessage = {
        id: `m_${Date.now()}`,
        sender: 'mentor',
        archetype: selectedMentor,
        text: reply
      };

      setChatHistory(prev => [...prev, mentorMsg]);
      engine.addQuanta(15, `Диалог с AI-Ментором (${selectedMentor})`);
      try { engine.playTone(639, 0.25, 'triangle'); } catch { /* ignore */ }
    }, 600);
  };

  return (
    <section id="voiceAiCoachSection" className="sec-pad" style={{ background: 'linear-gradient(180deg, #030713 0%, #0d1a2d 50%, #020612 100%)', position: 'relative' }}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 relative z-10">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-cyan-950/80 border border-cyan-500/40 text-cyan-300 text-xs font-semibold uppercase tracking-wider mb-3">
            <Brain className="w-4 h-4 text-cyan-400" />
            <span>Голосовой AI-Проводник & Интеллектуальный Коучинг</span>
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
            <span>Спектрометрия Голоса · 3 Архетипа Менторов</span>
          </div>

          <h2 className="text-3xl sm:text-4xl font-extrabold text-white tracking-tight">
            Голосовой Анализатор Состояния & Совет Трёх Менторов
          </h2>
          <p className="mt-2 text-sm sm:text-base text-slate-300 max-w-2xl mx-auto">
            Определение скрытого стресса по микроколебаниям связок и диалог с Дзен-Мастером, Квантовым Физиком или Сердечным Проводником.
          </p>
        </div>

        {/* Tab Selector */}
        <div className="flex flex-wrap justify-center gap-2.5 mb-8">
          <button
            onClick={() => setActiveTab('voice')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'voice'
                ? 'bg-gradient-to-r from-cyan-500 to-sky-600 text-slate-950 shadow-lg shadow-cyan-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <Mic className="w-4 h-4" />
            <span>🎙️ Анализатор Состояния по Голосу</span>
          </button>

          <button
            onClick={() => setActiveTab('mentors')}
            className={`px-5 py-2.5 rounded-xl text-xs sm:text-sm font-bold transition flex items-center gap-2 ${
              activeTab === 'mentors'
                ? 'bg-gradient-to-r from-purple-500 to-indigo-600 text-white shadow-lg shadow-purple-500/20'
                : 'bg-slate-900/80 text-slate-400 border border-slate-800'
            }`}
          >
            <MessageSquare className="w-4 h-4" />
            <span>🧙 Совет Трёх Архетипов Менторов</span>
          </button>
        </div>

        {/* --- VIEW 1: VOICE BIOMARKER ANALYZER --- */}
        {activeTab === 'voice' && (
          <div className="max-w-3xl mx-auto p-6 rounded-2xl bg-slate-900/90 border border-cyan-500/30 shadow-2xl space-y-6">
            <div className="text-center space-y-2">
              <h3 className="text-xl font-bold text-white">Экспресс-Спектрометрия Голоса</h3>
              <p className="text-xs text-slate-300 max-w-lg mx-auto">
                Нажмите кнопку и произнесите вслух 1–2 предложения на тему: «Как я чувствую себя прямо сейчас? Что происходит в моем теле?».
              </p>
            </div>

            {/* Mic Visualizer Button */}
            <div className="flex flex-col items-center justify-center py-6">
              <button
                type="button"
                onClick={startVoiceAnalysis}
                disabled={isRecording}
                className={`w-24 h-24 rounded-full flex items-center justify-center shadow-2xl transition-all duration-300 ${
                  isRecording
                    ? 'bg-rose-500 text-white animate-pulse shadow-rose-500/50 scale-110'
                    : 'bg-gradient-to-tr from-cyan-500 to-sky-400 hover:from-cyan-400 hover:to-sky-300 text-slate-950 shadow-cyan-500/30'
                }`}
              >
                {isRecording ? (
                  <Mic className="w-10 h-10 animate-bounce" />
                ) : (
                  <Mic className="w-10 h-10" />
                )}
              </button>

              <div className="text-xs font-mono text-cyan-300 font-bold mt-4">
                {isRecording ? `Идет замер спектра... ${recordingSeconds} сек` : 'Нажмите для запуска записи'}
              </div>
            </div>

            {/* Analysis Result Card */}
            {voiceAnalysisResult && (
              <div className="p-5 rounded-2xl bg-slate-950 border border-cyan-500/40 space-y-3 animate-in fade-in">
                <div className="flex items-center justify-between border-b border-slate-800 pb-2">
                  <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider flex items-center gap-1.5">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span>Результаты Биоакустического Анализа</span>
                  </span>
                  <span className="text-xs font-mono text-emerald-400 font-bold">
                    Когерентность: {voiceAnalysisResult.coherenceScore}%
                  </span>
                </div>

                <div className="space-y-2 text-xs">
                  <div>
                    <span className="text-slate-400 font-medium">Спектральный тон: </span>
                    <span className="text-slate-200">{voiceAnalysisResult.toneVibe}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 font-medium">Просодика & Каденс: </span>
                    <span className="text-slate-200">{voiceAnalysisResult.speechCadence}</span>
                  </div>
                  <div className="p-3 rounded-xl bg-cyan-950/40 border border-cyan-500/30">
                    <span className="text-cyan-300 font-bold uppercase text-[10px] block mb-1">
                      Рекомендованный Квантовый Протокол:
                    </span>
                    <span className="text-white font-medium">{voiceAnalysisResult.rxPractice}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        )}

        {/* --- VIEW 2: THREE MENTOR ARCHETYPES --- */}
        {activeTab === 'mentors' && (
          <div className="max-w-4xl mx-auto p-6 rounded-2xl bg-slate-900/90 border border-purple-500/30 shadow-2xl space-y-6">
            {/* Archetype Selector */}
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <button
                type="button"
                onClick={() => setSelectedMentor('zen')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedMentor === 'zen'
                    ? 'bg-purple-950/70 border-purple-400 shadow-lg shadow-purple-950/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5">🏯 Дзен-Мастер</div>
                <div className="text-[11px] text-slate-400">Коаны, тишина, отсечение концепций ума</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMentor('quantum')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedMentor === 'quantum'
                    ? 'bg-cyan-950/70 border-cyan-400 shadow-lg shadow-cyan-950/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5">⚛️ Квантовый Физик</div>
                <div className="text-[11px] text-slate-400">Суперпозиция, энтропия, наблюдатель</div>
              </button>

              <button
                type="button"
                onClick={() => setSelectedMentor('heart')}
                className={`p-4 rounded-xl border text-left transition-all ${
                  selectedMentor === 'heart'
                    ? 'bg-emerald-950/70 border-emerald-400 shadow-lg shadow-emerald-950/40'
                    : 'bg-slate-950/60 border-slate-800 hover:border-slate-700'
                }`}
              >
                <div className="text-xs font-bold text-white mb-0.5">💚 Сердечный Проводник</div>
                <div className="text-[11px] text-slate-400">Сострадание, исцеление вины, любовь</div>
              </button>
            </div>

            {/* Quick Prompts */}
            <div className="flex flex-wrap gap-2">
              {quickPrompts.map((p, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendPrompt(p)}
                  className="px-3 py-1.5 rounded-full bg-slate-950 hover:bg-slate-800 border border-slate-800 text-[11px] text-slate-300 transition"
                >
                  {p}
                </button>
              ))}
            </div>

            {/* Dialogue Log */}
            <div className="h-64 overflow-y-auto space-y-3 p-4 rounded-2xl bg-slate-950 border border-slate-800">
              {chatHistory.map(msg => (
                <div
                  key={msg.id}
                  className={`flex ${msg.sender === 'user' ? 'justify-end' : 'justify-start'}`}
                >
                  <div
                    className={`max-w-[85%] p-3.5 rounded-2xl text-xs leading-relaxed ${
                      msg.sender === 'user'
                        ? 'bg-slate-800 text-white border border-slate-700'
                        : msg.archetype === 'zen'
                        ? 'bg-purple-950/60 text-purple-100 border border-purple-500/30'
                        : msg.archetype === 'quantum'
                        ? 'bg-cyan-950/60 text-cyan-100 border border-cyan-500/30'
                        : 'bg-emerald-950/60 text-emerald-100 border border-emerald-500/30'
                    }`}
                  >
                    {msg.sender === 'mentor' && (
                      <div className="text-[10px] font-bold uppercase tracking-wider mb-1 opacity-75">
                        {msg.archetype === 'zen' ? 'Дзен-Мастер' : msg.archetype === 'quantum' ? 'Квантовый Физик' : 'Сердечный Проводник'}
                      </div>
                    )}
                    {msg.text}
                  </div>
                </div>
              ))}
            </div>

            {/* Message Input Box */}
            <div className="flex gap-2">
              <input
                type="text"
                value={userChatInput}
                onChange={(e) => setUserChatInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') handleSendPrompt();
                }}
                placeholder="Задайте вопрос выбранному ментору..."
                className="flex-1 px-4 py-3 rounded-xl bg-slate-950 border border-slate-800 text-xs text-white placeholder-slate-600 focus:outline-none focus:border-cyan-400"
              />
              <button
                type="button"
                onClick={() => handleSendPrompt()}
                className="px-5 py-3 rounded-xl bg-gradient-to-r from-purple-500 to-indigo-600 hover:from-purple-400 hover:to-indigo-500 text-white font-bold text-xs shadow-lg flex items-center gap-1.5 transition"
              >
                <Send className="w-4 h-4" />
                <span>Отправить</span>
              </button>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
