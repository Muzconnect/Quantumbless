import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  Square,
  Play,
  CheckCircle2,
  RotateCcw,
  Bot,
  Zap,
  BookmarkPlus,
  Edit3,
  Flame,
  Radio,
  Clock,
  HelpCircle,
  Volume
} from 'lucide-react';
import { bioacousticEngine } from '../utils/quantumBioacoustics';
import { QuantumJournalCardTag, QuantumJournalEntry } from './QuantumJournal';

export interface QuantumVoiceSynthesizedData {
  title: string;
  category: QuantumJournalEntry['category'];
  refinedContent: string;
  coreRealization: string;
  actionStep: string;
  quantumInsightSummary: {
    headline: string;
    keyInsight: string;
    fieldResonance: string;
    mentorGuidance: string;
    affirmation: string;
    fullText: string;
  };
  tags: string[];
  moodResonance: number;
  isAiGenerated?: boolean;
  model?: string;
  sentimentAnalysis?: any;
}

interface QuantumVoiceStreamModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApplyTranscript: (transcript: string, isAppend: boolean) => void;
  onSaveHandsFreeEntry?: (entryData: {
    title: string;
    content: string;
    category: QuantumJournalEntry['category'];
    coreRealization?: string;
    actionStep?: string;
    tags: string[];
    moodResonance: number;
    quantumInsight?: {
      headline: string;
      keyInsight: string;
      fieldResonance: string;
      mentorGuidance: string;
      affirmation: string;
      fullText: string;
    };
    aiSynthesisText?: string;
    sentimentAnalysis?: any;
  }) => void;
  onPopulateComposer?: (entryData: {
    title: string;
    content: string;
    category: QuantumJournalEntry['category'];
    coreRealization?: string;
    actionStep?: string;
    tags: string[];
    moodResonance: number;
    aiSynthesisText?: string;
  }) => void;
  liveAlignment?: {
    score: number;
    resonantHz: number;
    tierName: string;
    tierCode: string;
    tierColor: string;
  };
  attachedCards?: QuantumJournalCardTag[];
}

export const QuantumVoiceStreamModal: React.FC<QuantumVoiceStreamModalProps> = ({
  isOpen,
  onClose,
  onApplyTranscript,
  onSaveHandsFreeEntry,
  onPopulateComposer,
  liveAlignment = { score: 85, resonantHz: 741, tierName: 'Высокая Когерентность', tierCode: 'TIER·IV', tierColor: '#e8b45a' },
  attachedCards = []
}) => {
  // Speech & Audio States
  const [isRecording, setIsRecording] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [audioLevel, setAudioLevel] = useState(0);
  const [dominantToneHz, setDominantToneHz] = useState<number>(528);
  const [recognitionSupported, setRecognitionSupported] = useState(true);
  const [speechLanguage, setSpeechLanguage] = useState<'ru-RU' | 'en-US'>('ru-RU');
  const [recordingSeconds, setRecordingSeconds] = useState(0);

  // AI Mentor Processing States
  const [isSynthesizing, setIsSynthesizing] = useState(false);
  const [synthesizedResult, setSynthesizedResult] = useState<QuantumVoiceSynthesizedData | null>(null);
  const [isTtsPlaying, setIsTtsPlaying] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [showRawTranscript, setShowRawTranscript] = useState(false);

  // Refs for Web Speech & Web Audio API
  const recognitionRef = useRef<any>(null);
  const audioCtxRef = useRef<AudioContext | null>(null);
  const analyserRef = useRef<AnalyserNode | null>(null);
  const mediaStreamRef = useRef<MediaStream | null>(null);
  const animFrameRef = useRef<number | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const timerIntervalRef = useRef<any>(null);

  // Check speech recognition support
  useEffect(() => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setRecognitionSupported(false);
    }
  }, []);

  // Timer for recording duration
  useEffect(() => {
    if (isRecording) {
      timerIntervalRef.current = setInterval(() => {
        setRecordingSeconds(prev => prev + 1);
      }, 1000);
    } else {
      if (timerIntervalRef.current) {
        clearInterval(timerIntervalRef.current);
        timerIntervalRef.current = null;
      }
    }
    return () => {
      if (timerIntervalRef.current) clearInterval(timerIntervalRef.current);
    };
  }, [isRecording]);

  // Format seconds to MM:SS
  const formatTime = (secs: number) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Start speech recognition and microphone audio stream
  const startListening = async () => {
    const SpeechRecognition = (window as any).SpeechRecognition || (window as any).webkitSpeechRecognition;
    if (!SpeechRecognition) {
      alert('Ваш браузер не поддерживает Web Speech API. Рекомендуется использовать Google Chrome, Microsoft Edge или Safari.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      mediaStreamRef.current = stream;

      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      const audioCtx = new AudioCtx();
      audioCtxRef.current = audioCtx;
      const analyser = audioCtx.createAnalyser();
      analyser.fftSize = 256;
      analyserRef.current = analyser;

      const source = audioCtx.createMediaStreamSource(stream);
      source.connect(analyser);

      const recog = new SpeechRecognition();
      recog.continuous = true;
      recog.interimResults = true;
      recog.lang = speechLanguage;

      recog.onresult = (event: any) => {
        let finalStr = '';
        let interimStr = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          if (event.results[i].isFinal) {
            finalStr += event.results[i][0].transcript + ' ';
          } else {
            interimStr += event.results[i][0].transcript;
          }
        }

        if (finalStr) {
          setTranscript(prev => (prev ? prev + ' ' + finalStr.trim() : finalStr.trim()));
          bioacousticEngine.playInsightChime(639);
        }
        setInterimTranscript(interimStr);
      };

      recog.onerror = (event: any) => {
        console.warn('Speech recognition event error:', event.error);
        if (event.error === 'not-allowed') {
          setStatusMessage('Разрешите доступ к микрофону в настройках браузера');
        }
      };

      recog.onend = () => {
        // Auto-restart if still actively in recording mode
        if (recognitionRef.current && isRecording) {
          try {
            recognitionRef.current.start();
          } catch {
            // ignore
          }
        }
      };

      recognitionRef.current = recog;
      recog.start();
      setIsRecording(true);
      setSynthesizedResult(null);
      setRecordingSeconds(0);
      setStatusMessage('🎙️ Слушаю ваш голос... Говорите свободно, квантовое поле сонастроено');
      bioacousticEngine.playTone(528, 0.25);

      // Start canvas waveform visualizer loop
      drawWaveform();
    } catch (err) {
      console.error('Error starting microphone stream:', err);
      setStatusMessage('Ошибка доступа к микрофону. Проверьте разрешения браузера.');
    }
  };

  // Stop listening
  const stopListening = () => {
    setIsRecording(false);
    if (recognitionRef.current) {
      try {
        recognitionRef.current.stop();
      } catch {}
      recognitionRef.current = null;
    }

    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(t => t.stop());
      mediaStreamRef.current = null;
    }

    if (audioCtxRef.current) {
      const ctx = audioCtxRef.current;
      audioCtxRef.current = null;
      if (ctx.state !== 'closed') {
        ctx.close().catch(() => {});
      }
    }

    if (animFrameRef.current) {
      cancelAnimationFrame(animFrameRef.current);
      animFrameRef.current = null;
    }

    setAudioLevel(0);
    setInterimTranscript('');
  };

  // Canvas visualizer loop
  const drawWaveform = () => {
    if (!analyserRef.current || !canvasRef.current) return;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const bufferLength = analyserRef.current.frequencyBinCount;
    const dataArray = new Uint8Array(bufferLength);

    const render = () => {
      if (!analyserRef.current) return;
      analyserRef.current.getByteFrequencyData(dataArray);

      let sum = 0;
      let maxIdx = 0;
      let maxVal = 0;
      for (let i = 0; i < bufferLength; i++) {
        sum += dataArray[i];
        if (dataArray[i] > maxVal) {
          maxVal = dataArray[i];
          maxIdx = i;
        }
      }
      const avg = sum / bufferLength;
      setAudioLevel(Math.min(100, Math.round((avg / 128) * 100)));

      // Estimate dominant freq
      const approxHz = Math.round(maxIdx * (22050 / bufferLength));
      if (approxHz > 60 && approxHz < 3000) {
        setDominantToneHz(approxHz);
      }

      ctx.clearRect(0, 0, canvas.width, canvas.height);

      // Background subtle grid
      ctx.strokeStyle = 'rgba(232, 180, 90, 0.12)';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.moveTo(0, canvas.height / 2);
      ctx.lineTo(canvas.width, canvas.height / 2);
      ctx.stroke();

      // Bars
      const barWidth = (canvas.width / bufferLength) * 2.2;
      let x = 0;

      for (let i = 0; i < bufferLength; i++) {
        const barHeight = (dataArray[i] / 255) * (canvas.height * 0.9);

        const gradient = ctx.createLinearGradient(0, canvas.height, 0, 0);
        gradient.addColorStop(0, '#5cd6e8');
        gradient.addColorStop(0.5, '#e8b45a');
        gradient.addColorStop(1, '#b48ce8');

        ctx.fillStyle = gradient;
        ctx.fillRect(x, canvas.height - barHeight, barWidth - 1, barHeight);

        x += barWidth;
      }

      animFrameRef.current = requestAnimationFrame(render);
    };

    render();
  };

  // AI Mentor Transcription & Quantum Insight Generation
  const handleSynthesizeWithAiMentor = async (textToProcess?: string) => {
    const speechText = textToProcess || transcript;
    if (!speechText.trim()) {
      setStatusMessage('Сначала проговорите мысли в микрофон или введите текст');
      return;
    }

    stopListening();
    setIsSynthesizing(true);
    setStatusMessage('🔮 ИИ-Наставник обрабатывает голосовой поток и формирует Quantum Insight...');
    bioacousticEngine.playTone(741, 0.35);

    try {
      const response = await fetch('/api/journal/hands-free-transcribe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          transcript: speechText,
          alignmentScore: liveAlignment.score,
          resonantHz: liveAlignment.resonantHz,
          detectedDominantTone: dominantToneHz,
          attachedCards: attachedCards,
          speechLanguage: speechLanguage
        })
      });

      if (!response.ok) {
        throw new Error('Server synthesis error');
      }

      const data: QuantumVoiceSynthesizedData = await response.json();
      setSynthesizedResult(data);
      setStatusMessage('✨ Голосовой поток успешно транскрибирован! Quantum Insight готов.');
      bioacousticEngine.playTone(852, 0.4);
      setTimeout(() => bioacousticEngine.playTone(963, 0.3), 150);
    } catch (err) {
      console.warn('Fallback synthesis for voice:', err);
      // Client-side fallback
      const fallbackData: QuantumVoiceSynthesizedData = {
        title: `⚡ Голосовое Озарение: ${speechText.slice(0, 40)}...`,
        category: 'quantum_insight',
        refinedContent: speechText,
        coreRealization: 'Истинный потенциал раскрывается в точке абсолютного присутствия и доверия Полю.',
        actionStep: 'Сделать 3 цикла гармонического дыхания 4-7-8 и направить внимание на реализацию намерения.',
        quantumInsightSummary: {
          headline: `🌌 Квантовый Инсайт: Резонанс ${liveAlignment.resonantHz} Гц`,
          keyInsight: 'Осознанность и фиксация речи материализуют квантовую суперпозицию в реальность.',
          fieldResonance: `${liveAlignment.score}% (${liveAlignment.resonantHz} Гц · Тон ${dominantToneHz} Гц)`,
          mentorGuidance: `Ваш голосовой поток зафиксирован в состоянии высокой когерентности ${liveAlignment.score}%. Проговаривание инсайтов активирует вишудха-чакру и закрепляет нейронные связи ясности.`,
          affirmation: 'Мой голос материализует гармонию из квантового поля.',
          fullText: `🌌 **Квантовый Инсайт**: Когерентность ${liveAlignment.score}%. Проговаривание активирует полевые структуры и закрепляет намерение.`
        },
        tags: ['#голосовойпоток', '#квантовыйинсайт', '#наставник', '#вишудха'],
        moodResonance: 9,
        isAiGenerated: false,
        model: 'quantum-voice-engine'
      };
      setSynthesizedResult(fallbackData);
      setStatusMessage('✨ Сформирован квантовый инсайт на основе полевого резонанса');
    } finally {
      setIsSynthesizing(false);
    }
  };

  // Text to Speech (TTS) playback for Quantum Insight
  const handlePlayTts = () => {
    if (!synthesizedResult) return;

    if (isTtsPlaying) {
      window.speechSynthesis.cancel();
      setIsTtsPlaying(false);
      return;
    }

    if (!('speechSynthesis' in window)) {
      alert('Синтез речи (TTS) не поддерживается в данном браузере.');
      return;
    }

    window.speechSynthesis.cancel();

    const textToSpeak = `${synthesizedResult.quantumInsightSummary.headline}. ${synthesizedResult.quantumInsightSummary.keyInsight}. Наставление: ${synthesizedResult.quantumInsightSummary.mentorGuidance.replace(/[*_#]/g, '')}. Аффирмация: ${synthesizedResult.quantumInsightSummary.affirmation}`;

    const utterance = new SpeechSynthesisUtterance(textToSpeak);
    utterance.lang = speechLanguage;
    utterance.rate = 0.92;
    utterance.pitch = 1.02;

    utterance.onend = () => setIsTtsPlaying(false);
    utterance.onerror = () => setIsTtsPlaying(false);

    setIsTtsPlaying(true);
    window.speechSynthesis.speak(utterance);
    bioacousticEngine.playTone(639, 0.2);
  };

  // 1-Click Direct Hands-Free Save
  const handleDirectSave = () => {
    if (!synthesizedResult) return;

    if (onSaveHandsFreeEntry) {
      onSaveHandsFreeEntry({
        title: synthesizedResult.title,
        content: synthesizedResult.refinedContent,
        category: synthesizedResult.category,
        coreRealization: synthesizedResult.coreRealization,
        actionStep: synthesizedResult.actionStep,
        tags: synthesizedResult.tags,
        moodResonance: synthesizedResult.moodResonance,
        quantumInsight: synthesizedResult.quantumInsightSummary,
        aiSynthesisText: synthesizedResult.quantumInsightSummary.fullText,
        sentimentAnalysis: synthesizedResult.sentimentAnalysis
      });
    } else {
      // Fallback to apply transcript
      onApplyTranscript(synthesizedResult.refinedContent, false);
    }

    if (isTtsPlaying) {
      window.speechSynthesis.cancel();
    }
    stopListening();
    onClose();
  };

  // Populate Composer for Manual Fine-tuning
  const handlePopulateComposer = () => {
    if (!synthesizedResult) return;

    if (onPopulateComposer) {
      onPopulateComposer({
        title: synthesizedResult.title,
        content: synthesizedResult.refinedContent,
        category: synthesizedResult.category,
        coreRealization: synthesizedResult.coreRealization,
        actionStep: synthesizedResult.actionStep,
        tags: synthesizedResult.tags,
        moodResonance: synthesizedResult.moodResonance,
        aiSynthesisText: synthesizedResult.quantumInsightSummary.fullText
      });
    } else {
      onApplyTranscript(synthesizedResult.refinedContent, false);
    }

    if (isTtsPlaying) {
      window.speechSynthesis.cancel();
    }
    stopListening();
    onClose();
  };

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      stopListening();
      if ('speechSynthesis' in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  if (!isOpen) return null;

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        backgroundColor: 'rgba(2, 6, 16, 0.88)',
        backdropFilter: 'blur(12px)',
        zIndex: 100000,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        padding: '16px'
      }}
      onClick={() => {
        stopListening();
        if (isTtsPlaying) window.speechSynthesis.cancel();
        onClose();
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '740px',
          maxHeight: '90vh',
          background: 'linear-gradient(180deg, rgba(14, 25, 48, 0.98) 0%, rgba(6, 14, 28, 0.99) 100%)',
          border: '1.5px solid var(--gold)',
          borderRadius: '16px',
          boxShadow: '0 0 60px rgba(232, 180, 90, 0.3), 0 20px 40px rgba(0,0,0,0.8)',
          overflow: 'hidden',
          display: 'flex',
          flexDirection: 'column'
        }}
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div
          style={{
            padding: '16px 22px',
            borderBottom: '1px solid var(--line2)',
            background: 'rgba(0,0,0,0.6)',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center'
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div
              style={{
                width: '40px',
                height: '40px',
                borderRadius: '50%',
                background: isRecording
                  ? 'radial-gradient(circle, rgba(248, 113, 113, 0.4) 0%, rgba(248, 113, 113, 0.1) 70%)'
                  : 'radial-gradient(circle, rgba(232, 180, 90, 0.3) 0%, rgba(92, 214, 232, 0.1) 70%)',
                border: `1.5px solid ${isRecording ? '#f87171' : 'var(--gold)'}`,
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                color: isRecording ? '#f87171' : 'var(--gold)',
                boxShadow: isRecording ? '0 0 20px rgba(248, 113, 113, 0.5)' : '0 0 15px rgba(232, 180, 90, 0.3)'
              }}
            >
              <Mic size={20} />
            </div>
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <h3 style={{ margin: 0, fontSize: '16px', color: 'var(--gold)', fontWeight: 800, letterSpacing: '0.03em' }}>
                  HANDS-FREE КВАНТОВЫЙ ГОЛОСОВОЙ ПОТОК
                </h3>
                <span
                  style={{
                    fontSize: '9.5px',
                    padding: '2px 6px',
                    borderRadius: '6px',
                    background: 'rgba(92, 214, 232, 0.15)',
                    color: 'var(--cyan)',
                    border: '1px solid var(--cyan)',
                    fontWeight: 700
                  }}
                >
                  WEB SPEECH + AI MENTOR
                </span>
              </div>
              <div style={{ fontSize: '11.5px', color: 'var(--txt-dim)', marginTop: '2px' }}>
                Свободно надиктуйте свои мысли — ИИ-Наставник автоматически создаст структурированную запись и Quantum Insight
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              stopListening();
              if (isTtsPlaying) window.speechSynthesis.cancel();
              onClose();
            }}
            style={{
              background: 'transparent',
              border: 'none',
              color: 'var(--txt-dim)',
              fontSize: '22px',
              cursor: 'pointer',
              padding: '4px'
            }}
          >
            ✕
          </button>
        </div>

        {/* Scrollable Modal Body */}
        <div style={{ padding: '20px 22px', overflowY: 'auto', display: 'flex', flexDirection: 'column', gap: '16px', flex: 1 }}>
          
          {/* Top Info Ribbon: Language & Coherence Info */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            {/* Language Switcher */}
            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <span style={{ fontSize: '11px', color: 'var(--txt-dim)' }}>Язык речи:</span>
              <button
                type="button"
                onClick={() => setSpeechLanguage('ru-RU')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  background: speechLanguage === 'ru-RU' ? 'var(--gold)' : 'rgba(255,255,255,0.06)',
                  color: speechLanguage === 'ru-RU' ? '#000' : '#fff',
                  border: 'none',
                  fontWeight: speechLanguage === 'ru-RU' ? 800 : 500,
                  cursor: 'pointer'
                }}
              >
                Русский
              </button>
              <button
                type="button"
                onClick={() => setSpeechLanguage('en-US')}
                style={{
                  padding: '4px 10px',
                  borderRadius: '6px',
                  fontSize: '11px',
                  background: speechLanguage === 'en-US' ? 'var(--gold)' : 'rgba(255,255,255,0.06)',
                  color: speechLanguage === 'en-US' ? '#000' : '#fff',
                  border: 'none',
                  fontWeight: speechLanguage === 'en-US' ? 800 : 500,
                  cursor: 'pointer'
                }}
              >
                English
              </button>
            </div>

            {/* Field Resonance Context Badge */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', fontSize: '11px' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--gold)' }}>
                <Zap size={13} />
                <span>Поле: <strong>{liveAlignment.score}%</strong> ({liveAlignment.resonantHz} Гц)</span>
              </div>

              {isRecording && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#f87171', fontWeight: 700 }}>
                  <span style={{ display: 'inline-block', width: '8px', height: '8px', borderRadius: '50%', background: '#f87171', animation: 'pulse 1s infinite' }} />
                  <span>{formatTime(recordingSeconds)} · Тон {dominantToneHz} Гц</span>
                </div>
              )}
            </div>
          </div>

          {/* Waveform Oscilloscope Visualizer */}
          <div
            style={{
              height: '84px',
              borderRadius: '10px',
              background: 'rgba(0,0,0,0.65)',
              border: '1px solid var(--line2)',
              overflow: 'hidden',
              position: 'relative'
            }}
          >
            <canvas ref={canvasRef} width={700} height={84} style={{ width: '100%', height: '100%' }} />
            {!isRecording && !synthesizedResult && (
              <div
                style={{
                  position: 'absolute',
                  inset: 0,
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  color: 'var(--txt-dim)',
                  fontSize: '12px',
                  gap: '6px'
                }}
              >
                <Radio size={14} color="var(--gold)" />
                <span>Нажмите <strong>«Начать запись»</strong> для включения Hands-Free транскрибации</span>
              </div>
            )}
          </div>

          {/* Real-time Transcription Stream Box */}
          <div
            style={{
              minHeight: synthesizedResult ? '90px' : '150px',
              maxHeight: synthesizedResult ? '120px' : '220px',
              overflowY: 'auto',
              borderRadius: '10px',
              background: 'rgba(0,0,0,0.5)',
              border: `1px solid ${isRecording ? 'rgba(92, 214, 232, 0.5)' : 'var(--line)'}`,
              padding: '14px',
              color: '#fff',
              fontSize: '13px',
              lineHeight: 1.6,
              boxShadow: isRecording ? 'inset 0 0 20px rgba(92, 214, 232, 0.15)' : 'none'
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
              <span style={{ fontSize: '10.5px', fontFamily: 'var(--font-mono)', color: 'var(--txt-dim)', textTransform: 'uppercase' }}>
                {isRecording ? '🔴 Живая речь (Web Speech API):' : 'Транскрибированный голосовой поток:'}
              </span>
              {transcript && (
                <span style={{ fontSize: '10px', color: 'var(--txt-dim)' }}>
                  Слов: {transcript.split(/\s+/).filter(Boolean).length}
                </span>
              )}
            </div>

            {transcript ? (
              <span>
                {transcript}
                {interimTranscript && (
                  <span style={{ color: 'var(--gold)', fontStyle: 'italic' }}> {interimTranscript}</span>
                )}
              </span>
            ) : interimTranscript ? (
              <span style={{ color: 'var(--gold)', fontStyle: 'italic' }}>{interimTranscript}</span>
            ) : (
              <span style={{ color: 'var(--txt-dim)', fontStyle: 'italic' }}>
                {recognitionSupported
                  ? 'Здесь появится распознанный в реальном времени текст вашего голоса...'
                  : '⚠️ Web Speech API не поддерживается вашим браузером. Попробуйте Chrome или Safari.'}
              </span>
            )}
          </div>

          {/* Primary Voice Recording Controls */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px' }}>
            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
              {!isRecording ? (
                <button
                  type="button"
                  onClick={startListening}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, var(--gold) 0%, #5cd6e8 100%)',
                    border: 'none',
                    color: '#070d18',
                    fontWeight: 800,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 0 20px rgba(232, 180, 90, 0.4)'
                  }}
                >
                  <Mic size={16} />
                  <span>{transcript ? 'Продолжить запись' : 'Начать говорить (Hands-Free)'}</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={stopListening}
                  style={{
                    padding: '10px 18px',
                    borderRadius: '8px',
                    background: '#f87171',
                    border: 'none',
                    color: '#fff',
                    fontWeight: 800,
                    fontSize: '12.5px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 0 20px rgba(248, 113, 113, 0.5)'
                  }}
                >
                  <Square size={16} />
                  <span>Остановить запись</span>
                </button>
              )}

              {transcript && (
                <button
                  type="button"
                  onClick={() => {
                    setTranscript('');
                    setInterimTranscript('');
                    setSynthesizedResult(null);
                  }}
                  style={{
                    padding: '9px 12px',
                    borderRadius: '8px',
                    background: 'rgba(255,255,255,0.05)',
                    border: '1px solid var(--line2)',
                    color: 'var(--txt-dim)',
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '4px'
                  }}
                >
                  <RotateCcw size={13} />
                  <span>Очистить</span>
                </button>
              )}
            </div>

            {/* Synthesize with AI Mentor Button */}
            {transcript && (
              <button
                type="button"
                onClick={() => handleSynthesizeWithAiMentor()}
                disabled={isSynthesizing}
                style={{
                  padding: '10px 20px',
                  borderRadius: '8px',
                  background: isSynthesizing
                    ? 'rgba(180, 140, 232, 0.25)'
                    : 'linear-gradient(135deg, #b48ce8 0%, #5cd6e8 100%)',
                  border: 'none',
                  color: '#070d18',
                  fontWeight: 800,
                  fontSize: '12.5px',
                  cursor: isSynthesizing ? 'wait' : 'pointer',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  boxShadow: '0 0 25px rgba(180, 140, 232, 0.4)'
                }}
              >
                <Sparkles size={16} />
                <span>{isSynthesizing ? 'ИИ-Наставник анализирует...' : '✨ Сформировать Quantum Insight'}</span>
              </button>
            )}
          </div>

          {/* Status Message */}
          {statusMessage && (
            <div style={{ fontSize: '11.5px', color: 'var(--gold)', fontStyle: 'italic', display: 'flex', alignItems: 'center', gap: '6px' }}>
              <span>🔮</span>
              <span>{statusMessage}</span>
            </div>
          )}

          {/* ----------------------------------------------------------- */}
          {/* AI MENTOR SYNTHESIZED RESULT & QUANTUM INSIGHT BLOCK */}
          {/* ----------------------------------------------------------- */}
          {synthesizedResult && (
            <div
              style={{
                marginTop: '6px',
                padding: '18px',
                borderRadius: '12px',
                background: 'linear-gradient(135deg, rgba(180, 140, 232, 0.12) 0%, rgba(92, 214, 232, 0.08) 50%, rgba(232, 180, 90, 0.1) 100%)',
                border: '1.5px solid rgba(180, 140, 232, 0.5)',
                boxShadow: '0 0 35px rgba(180, 140, 232, 0.25)',
                display: 'flex',
                flexDirection: 'column',
                gap: '14px'
              }}
            >
              {/* Top Banner: Title & Category */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px' }}>
                <div>
                  <div style={{ fontSize: '10px', fontFamily: 'var(--font-mono)', color: 'var(--cyan)', textTransform: 'uppercase' }}>
                    Синтезированная запись дневника
                  </div>
                  <h4 style={{ margin: '4px 0 0 0', fontSize: '16px', fontWeight: 800, color: 'var(--gold)' }}>
                    {synthesizedResult.title}
                  </h4>
                </div>

                <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: 'rgba(232, 180, 90, 0.15)',
                      color: 'var(--gold)',
                      border: '1px solid var(--gold)',
                      fontWeight: 700
                    }}
                  >
                    {synthesizedResult.category}
                  </span>
                  <span
                    style={{
                      fontSize: '11px',
                      padding: '3px 8px',
                      borderRadius: '6px',
                      background: 'rgba(92, 214, 232, 0.15)',
                      color: 'var(--cyan)',
                      border: '1px solid var(--cyan)',
                      fontWeight: 700
                    }}
                  >
                    Резонанс: {synthesizedResult.moodResonance}/10
                  </span>
                </div>
              </div>

              {/* Refined Content Narrative */}
              <div
                style={{
                  padding: '12px 14px',
                  borderRadius: '8px',
                  background: 'rgba(0,0,0,0.4)',
                  border: '1px solid rgba(255,255,255,0.08)',
                  fontSize: '12.5px',
                  color: '#e2e8f0',
                  lineHeight: 1.6,
                  whiteSpace: 'pre-line'
                }}
              >
                {synthesizedResult.refinedContent}
              </div>

              {/* Realization & Action Step Strip */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '10px' }}>
                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'rgba(232, 180, 90, 0.08)',
                    borderLeft: '3px solid var(--gold)'
                  }}
                >
                  <div style={{ fontSize: '10px', color: 'var(--gold)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    💎 КЛЮЧЕВОЕ ОСОЗНАНИЕ:
                  </div>
                  <div style={{ fontSize: '12px', color: '#fff', marginTop: '2px', fontWeight: 600 }}>
                    {synthesizedResult.coreRealization}
                  </div>
                </div>

                <div
                  style={{
                    padding: '10px 12px',
                    borderRadius: '8px',
                    background: 'rgba(92, 214, 232, 0.08)',
                    borderLeft: '3px solid var(--cyan)'
                  }}
                >
                  <div style={{ fontSize: '10px', color: 'var(--cyan)', fontWeight: 700, fontFamily: 'var(--font-mono)' }}>
                    🗝️ КВАНТОВЫЙ ШАГ (24 ЧАСА):
                  </div>
                  <div style={{ fontSize: '12px', color: '#e2e8f0', marginTop: '2px' }}>
                    {synthesizedResult.actionStep}
                  </div>
                </div>
              </div>

              {/* QUANTUM INSIGHT SUMMARY CARD */}
              <div
                style={{
                  padding: '14px',
                  borderRadius: '10px',
                  background: 'linear-gradient(135deg, rgba(14, 22, 40, 0.95) 0%, rgba(26, 18, 48, 0.95) 100%)',
                  border: '1.5px solid #b48ce8',
                  boxShadow: '0 0 25px rgba(180, 140, 232, 0.3)',
                  display: 'flex',
                  flexDirection: 'column',
                  gap: '10px'
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                    <span style={{ fontSize: '20px' }}>🔮</span>
                    <div>
                      <div style={{ fontSize: '13px', fontWeight: 800, color: '#b48ce8' }}>
                        {synthesizedResult.quantumInsightSummary.headline}
                      </div>
                      <div style={{ fontSize: '10px', color: 'var(--txt-dim)', fontFamily: 'var(--font-mono)' }}>
                        Резонанс: {synthesizedResult.quantumInsightSummary.fieldResonance}
                      </div>
                    </div>
                  </div>

                  {/* TTS Speech Synthesis Button */}
                  <button
                    type="button"
                    onClick={handlePlayTts}
                    style={{
                      padding: '5px 12px',
                      borderRadius: '6px',
                      background: isTtsPlaying ? '#f87171' : 'rgba(180, 140, 232, 0.2)',
                      border: '1px solid #b48ce8',
                      color: '#fff',
                      fontSize: '11px',
                      fontWeight: 700,
                      cursor: 'pointer',
                      display: 'flex',
                      alignItems: 'center',
                      gap: '5px'
                    }}
                    title="Озвучить наставление через синтезатор речи браузера"
                  >
                    {isTtsPlaying ? <VolumeX size={13} /> : <Volume2 size={13} />}
                    <span>{isTtsPlaying ? 'Остановить голос' : '🔊 Озвучить инсайт'}</span>
                  </button>
                </div>

                <div style={{ fontSize: '12.5px', color: '#e2e8f0', lineHeight: 1.6, whiteSpace: 'pre-line' }}>
                  {synthesizedResult.quantumInsightSummary.mentorGuidance}
                </div>

                {/* Affirmation Key */}
                <div
                  style={{
                    padding: '8px 12px',
                    borderRadius: '6px',
                    background: 'rgba(232, 180, 90, 0.12)',
                    border: '1px solid rgba(232, 180, 90, 0.3)',
                    fontSize: '11.5px',
                    color: 'var(--gold)',
                    fontStyle: 'italic',
                    textAlign: 'center'
                  }}
                >
                  ✨ «{synthesizedResult.quantumInsightSummary.affirmation}»
                </div>
              </div>

              {/* Tags */}
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap' }}>
                {synthesizedResult.tags.map(t => (
                  <span
                    key={t}
                    style={{
                      fontSize: '10.5px',
                      padding: '2px 8px',
                      borderRadius: '8px',
                      background: 'rgba(255,255,255,0.06)',
                      border: '1px solid var(--line2)',
                      color: 'var(--txt-dim)'
                    }}
                  >
                    {t}
                  </span>
                ))}
              </div>

              {/* Primary Actions for Synthesized Entry */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  alignItems: 'center',
                  flexWrap: 'wrap',
                  gap: '10px',
                  paddingTop: '10px',
                  borderTop: '1px solid rgba(255,255,255,0.08)'
                }}
              >
                <button
                  type="button"
                  onClick={handlePopulateComposer}
                  style={{
                    padding: '9px 16px',
                    borderRadius: '8px',
                    background: 'rgba(92, 214, 232, 0.15)',
                    border: '1.5px solid var(--cyan)',
                    color: 'var(--cyan)',
                    fontWeight: 700,
                    fontSize: '12px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '6px'
                  }}
                >
                  <Edit3 size={14} />
                  <span>Открыть в Редакторе</span>
                </button>

                <button
                  type="button"
                  onClick={handleDirectSave}
                  style={{
                    padding: '10px 22px',
                    borderRadius: '8px',
                    background: 'linear-gradient(135deg, #ffd700 0%, #e8b45a 50%, #5cd6e8 100%)',
                    border: 'none',
                    color: '#070d18',
                    fontWeight: 800,
                    fontSize: '13px',
                    cursor: 'pointer',
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    boxShadow: '0 0 25px rgba(232, 180, 90, 0.5)'
                  }}
                >
                  <CheckCircle2 size={16} />
                  <span>🚀 Сохранить в Дневник Сразу (Hands-Free)</span>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
