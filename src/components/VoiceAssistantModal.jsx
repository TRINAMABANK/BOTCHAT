import React, { useState, useEffect, useRef, useCallback } from 'react';
import {
  Mic,
  MicOff,
  PhoneOff,
  Volume2,
  VolumeX,
  Pause,
  Play,
  Sparkles,
  ShieldCheck,
  Radio,
  Gauge
} from 'lucide-react';
import AudioWaveform from './AudioWaveform';
import {
  VoiceRecognizer,
  isRecognitionSupported,
  speakVietnamese,
  stopSpeaking,
  isSynthesisSupported
} from '../utils/speech';

const VOICE_STAGE_META = {
  connecting: {
    label: 'Đang kết nối Bộ Não TRÍ AI...',
    badgeClass: 'border-cyan-400/60 bg-cyan-950/70 text-cyan-200',
    ringClass: 'border-cyan-400/50'
  },
  listening: {
    label: 'Đang lắng nghe Anh Trí...',
    badgeClass: 'border-rose-400/75 bg-rose-950/75 text-rose-200',
    ringClass: 'border-rose-400/80 shadow-[0_0_40px_rgba(244,63,94,0.45)]'
  },
  thinking: {
    label: 'Bộ não TRÍ AI đang suy luận...',
    badgeClass: 'border-amber-400/70 bg-amber-950/70 text-amber-200',
    ringClass: 'border-amber-400/70 shadow-[0_0_32px_rgba(245,158,11,0.35)]'
  },
  speaking: {
    label: 'TRÍ AI đang trả lời (chạm để ngắt lời)...',
    badgeClass: 'border-emerald-400/75 bg-emerald-950/75 text-emerald-200',
    ringClass: 'border-cyan-300/90 shadow-[0_0_42px_rgba(0,240,255,0.55)]'
  },
  paused: {
    label: 'Đã tạm dừng — Bấm Micro để nói tiếp',
    badgeClass: 'border-slate-500/70 bg-slate-900/80 text-slate-300',
    ringClass: 'border-slate-600/60'
  },
  error: {
    label: 'Gián đoạn âm thanh — Bấm Micro thử lại',
    badgeClass: 'border-rose-500/70 bg-rose-950/80 text-rose-200',
    ringClass: 'border-rose-500/70'
  }
};

export const VoiceAssistantModal = ({
  isOpen = false,
  onClose,
  conversationId,
  selectedProduct = null,
  onTurnComplete,
  onUnauthorized
}) => {
  const [stage, setStage] = useState('connecting');
  const [interimTranscript, setInterimTranscript] = useState('');
  const [lastUserText, setLastUserText] = useState('');
  const [lastReplyText, setLastReplyText] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [autoContinue, setAutoContinue] = useState(true);
  const [speechRate, setSpeechRate] = useState(1.05);
  const [turnMeta, setTurnMeta] = useState(null);
  const [usingAudioFallback, setUsingAudioFallback] = useState(false);

  const activeRef = useRef(false);
  const autoContinueRef = useRef(true);
  const speechRateRef = useRef(1.05);
  const recognizerRef = useRef(null);
  const mediaRecorderRef = useRef(null);
  const silentRetriesRef = useRef(0);

  useEffect(() => {
    autoContinueRef.current = autoContinue;
  }, [autoContinue]);

  useEffect(() => {
    speechRateRef.current = speechRate;
  }, [speechRate]);

  const getAdminToken = () =>
    sessionStorage.getItem('triai_admin_token') ||
    localStorage.getItem('triai_admin_token') ||
    localStorage.getItem('ownerToken') ||
    localStorage.getItem('token') ||
    '';

  const cleanupAudioHardware = useCallback(() => {
    if (recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {}
      recognizerRef.current = null;
    }
    if (mediaRecorderRef.current) {
      try {
        if (mediaRecorderRef.current.state === 'recording') {
          mediaRecorderRef.current.onstop = null;
          mediaRecorderRef.current.stop();
        }
        mediaRecorderRef.current.stream?.getTracks?.().forEach((t) => t.stop());
      } catch {}
      mediaRecorderRef.current = null;
    }
    stopSpeaking();
  }, []);

  const sendVoiceTurnRef = useRef(null);
  const startListeningRef = useRef(null);

  const speakResponse = useCallback((spokenText) => {
    if (!activeRef.current) return;
    const textToSpeak = String(spokenText || '').trim();
    if (!textToSpeak || !isSynthesisSupported()) {
      if (autoContinueRef.current && activeRef.current) {
        setTimeout(() => startListeningRef.current?.(), 350);
      } else {
        setStage('paused');
      }
      return;
    }

    setStage('speaking');
    speakVietnamese(textToSpeak, {
      rate: speechRateRef.current,
      onStart: () => {
        if (activeRef.current) setStage('speaking');
      },
      onEnd: () => {
        if (!activeRef.current) return;
        if (autoContinueRef.current) {
          setTimeout(() => {
            if (activeRef.current && autoContinueRef.current) {
              startListeningRef.current?.();
            }
          }, 350);
        } else {
          setStage('paused');
        }
      },
      onError: () => {
        if (activeRef.current) setStage('paused');
      }
    });
  }, []);

  const sendVoiceTurn = useCallback(async ({ transcript = '', audioDataUrl = null }) => {
    if (!activeRef.current) return;
    const token = getAdminToken();
    if (!token) {
      cleanupAudioHardware();
      onUnauthorized?.();
      return;
    }

    setStage('thinking');
    setInterimTranscript('');
    setStatusMessage('');
    if (transcript) {
      setLastUserText(transcript);
    }

    try {
      const res = await fetch('/api/voice-assistant/turn', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          conversationId,
          transcript,
          audioDataUrl,
          selectedProduct,
          clientDevice: 'admin_voice_assistant'
        })
      });

      if (res.status === 401 || res.status === 403) {
        cleanupAudioHardware();
        onUnauthorized?.();
        return;
      }

      const data = await res.json();
      if (!activeRef.current) return;

      if (!res.ok || !data.success) {
        setStage('error');
        setStatusMessage(data.error || 'Bộ não chưa nghe rõ, anh nói lại giúp em nhé.');
        if (autoContinueRef.current) {
          setTimeout(() => {
            if (activeRef.current && autoContinueRef.current) startListeningRef.current?.();
          }, 1200);
        }
        return;
      }

      silentRetriesRef.current = 0;
      const resolvedTranscript = data.transcript || transcript;
      setLastUserText(resolvedTranscript);
      setLastReplyText(data.spokenReply || data.reply || '');
      setTurnMeta({
        stage: data.stage,
        tier: data.cognitiveTier,
        latencyMs: data.latencyMs,
        emotion: data.emotionTone
      });

      if (onTurnComplete) {
        onTurnComplete({
          transcript: resolvedTranscript,
          reply: data.reply,
          conversationId: data.conversationId,
          recommendedProduct: data.recommendedProduct,
          recommendedField: data.recommendedField,
          revealCatalog: data.revealCatalog
        });
      }

      speakResponse(data.spokenReply || data.reply);
    } catch (err) {
      if (!activeRef.current) return;
      setStage('error');
      setStatusMessage(err?.message || 'Kết nối tới TRÍ AI bị gián đoạn.');
    }
  }, [cleanupAudioHardware, conversationId, onTurnComplete, onUnauthorized, selectedProduct, speakResponse]);

  sendVoiceTurnRef.current = sendVoiceTurn;

  const startAudioFallbackRecorder = useCallback(async () => {
    if (!navigator?.mediaDevices?.getUserMedia || typeof MediaRecorder === 'undefined') {
      setStage('error');
      setStatusMessage('Thiết bị không hỗ trợ thu âm Micro.');
      return;
    }

    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      if (!activeRef.current) {
        stream.getTracks().forEach((t) => t.stop());
        return;
      }

      const chunks = [];
      const recorder = new MediaRecorder(stream);
      recorder.stream = stream;
      mediaRecorderRef.current = recorder;
      setUsingAudioFallback(true);

      recorder.ondataavailable = (ev) => {
        if (ev.data && ev.data.size > 0) chunks.push(ev.data);
      };

      recorder.onstop = () => {
        stream.getTracks().forEach((t) => t.stop());
        mediaRecorderRef.current = null;
        if (!activeRef.current) return;

        const blob = new Blob(chunks, { type: recorder.mimeType || 'audio/webm' });
        if (blob.size < 500) {
          setStage('paused');
          setStatusMessage('Chưa ghi nhận âm thanh, anh bấm Micro để nói lại nhé.');
          return;
        }
        setInterimTranscript('Đang gửi âm thanh lên G15 AI...');
        const reader = new FileReader();
        reader.onload = () => {
          sendVoiceTurnRef.current?.({ audioDataUrl: String(reader.result || '') });
        };
        reader.readAsDataURL(blob);
      };

      setStage('listening');
      setStatusMessage('Chế độ thu âm trực tiếp — Nói xong anh bấm vào vòng tròn để gửi.');
      recorder.start();
    } catch {
      setStage('error');
      setStatusMessage('Vui lòng cấp quyền Microphone trên trình duyệt để đàm thoại.');
    }
  }, []);

  const startListening = useCallback(async () => {
    if (!activeRef.current) return;
    stopSpeaking();

    if (recognizerRef.current) {
      try {
        recognizerRef.current.abort();
      } catch {}
      recognizerRef.current = null;
    }

    if (!isRecognitionSupported()) {
      await startAudioFallbackRecorder();
      return;
    }

    setUsingAudioFallback(false);
    setInterimTranscript('');
    setStatusMessage('');

    const rec = new VoiceRecognizer({
      onStart: () => {
        if (!activeRef.current) return;
        setStage('listening');
        setInterimTranscript('');
      },
      onInterim: (txt) => {
        if (!activeRef.current) return;
        setInterimTranscript(txt);
      },
      onFinal: (finalText) => {
        if (!activeRef.current) return;
        if (finalText && finalText.trim()) {
          sendVoiceTurnRef.current?.({ transcript: finalText.trim() });
        }
      },
      onError: (friendlyMsg, errCode) => {
        if (!activeRef.current) return;
        if (errCode === 'no-speech' && autoContinueRef.current && silentRetriesRef.current < 4) {
          silentRetriesRef.current += 1;
          setTimeout(() => {
            if (activeRef.current && autoContinueRef.current) startListeningRef.current?.();
          }, 300);
          return;
        }
        if (errCode && ['service-not-allowed', 'network', 'language-not-supported'].includes(errCode)) {
          startAudioFallbackRecorder();
          return;
        }
        setStage(errCode === 'no-speech' ? 'paused' : 'error');
        if (friendlyMsg) setStatusMessage(friendlyMsg);
      },
      onEnd: () => {
        // Handled smoothly by onFinal or paused state
      }
    });

    recognizerRef.current = rec;
    await rec.start();
  }, [startAudioFallbackRecorder]);

  startListeningRef.current = startListening;

  // Verify Admin token on server & kick off Voice Assistant 1.0 session
  useEffect(() => {
    if (!isOpen) {
      activeRef.current = false;
      cleanupAudioHardware();
      return;
    }

    activeRef.current = true;
    silentRetriesRef.current = 0;
    setStage('connecting');
    setStatusMessage('');
    setInterimTranscript('');

    const initSession = async () => {
      const token = getAdminToken();
      if (!token) {
        onUnauthorized?.();
        return;
      }

      try {
        const res = await fetch('/api/voice-assistant/status', {
          headers: { Authorization: `Bearer ${token}` }
        });
        if (!res.ok) {
          onUnauthorized?.();
          return;
        }
        if (!activeRef.current) return;

        const greeting = 'Dạ, em là Trợ lý Giọng nói TRÍ AI 1 chấm 0 đây ạ. Mời anh Trí nói trực tiếp yêu cầu với em!';
        setLastReplyText(greeting);
        speakResponse(greeting);
      } catch {
        if (activeRef.current) {
          setStage('error');
          setStatusMessage('Không kết nối được máy chủ Voice Assistant 1.0.');
        }
      }
    };

    initSession();

    return () => {
      activeRef.current = false;
      cleanupAudioHardware();
    };
  }, [isOpen, cleanupAudioHardware, onUnauthorized, speakResponse]);

  if (!isOpen) return null;

  const meta = VOICE_STAGE_META[stage] || VOICE_STAGE_META.connecting;

  const handlePrimaryOrbClick = () => {
    if (stage === 'speaking') {
      // Instant Barge-In: stop AI voice and listen immediately
      stopSpeaking();
      startListening();
      return;
    }
    if (stage === 'listening') {
      if (usingAudioFallback && mediaRecorderRef.current?.state === 'recording') {
        mediaRecorderRef.current.stop();
        return;
      }
      recognizerRef.current?.stop();
      setStage('paused');
      return;
    }
    if (stage === 'paused' || stage === 'error') {
      silentRetriesRef.current = 0;
      startListening();
    }
  };

  const handleToggleAutoLoop = () => {
    setAutoContinue((prev) => {
      const next = !prev;
      autoContinueRef.current = next;
      return next;
    });
  };

  const handleClose = () => {
    activeRef.current = false;
    cleanupAudioHardware();
    onClose?.();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-2 sm:p-5 bg-[#020816]/90 backdrop-blur-xl animate-fade-in">
      <div className="relative w-full max-w-2xl max-h-[94dvh] overflow-y-auto rounded-2xl sm:rounded-[30px] bg-gradient-to-b from-[#07183a] via-[#051029] to-[#030917] border border-cyan-400/50 shadow-[0_0_70px_rgba(0,240,255,0.22)] p-4 sm:p-7 text-slate-100">
        {/* Ambient glow */}
        <div className="pointer-events-none absolute -top-24 left-1/2 -translate-x-1/2 w-80 h-80 rounded-full bg-cyan-500/15 blur-3xl" />

        {/* Header */}
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2 pb-3 sm:pb-4 border-b border-cyan-500/20">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-2xl bg-gradient-to-tr from-emerald-500/30 to-cyan-500/30 border border-cyan-400/70 flex items-center justify-center text-cyan-200 shadow-[0_0_18px_rgba(0,240,255,0.35)]">
              <Radio size={19} className={stage === 'listening' || stage === 'speaking' ? 'animate-pulse text-emerald-300' : ''} />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-black tracking-wide text-white">
                  VOICE ASSISTANT 1.0
                </h2>
                <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500/20 border border-amber-400/60 text-amber-200 text-[10px] font-bold">
                  <ShieldCheck size={11} />
                  ADMIN ONLY
                </span>
              </div>
              <p className="text-[11px] text-cyan-200/80">
                Đàm thoại hai chiều trực tiếp cùng Bộ Não TRÍ AI
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleClose}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-500 text-white text-xs font-bold shadow-[0_0_16px_rgba(244,63,94,0.45)] transition-all cursor-pointer"
          >
            <PhoneOff size={14} />
            <span>Kết thúc</span>
          </button>
        </div>

        {/* Live Status Pill */}
        <div className="relative z-10 flex items-center justify-center mt-4">
          <div className={`inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full border text-xs font-bold transition-all ${meta.badgeClass}`}>
            <span className="w-2 h-2 rounded-full bg-current animate-pulse" />
            <span>{meta.label}</span>
          </div>
        </div>

        {/* Central Circular Avatar + Pulsing Halo Orb */}
        <div className="relative z-10 flex flex-col items-center justify-center my-4 sm:my-6">
          <button
            type="button"
            onClick={handlePrimaryOrbClick}
            className="relative group focus:outline-none cursor-pointer"
            title={stage === 'speaking' ? 'Chạm để ngắt lời và nói tiếp' : 'Chạm để bật/tạm dừng micro'}
          >
            <div className={`absolute -inset-5 sm:-inset-6 rounded-full border border-cyan-400/25 pointer-events-none ${stage === 'speaking' || stage === 'listening' ? 'animate-ping' : ''}`} />
            <div className={`absolute -inset-2.5 sm:-inset-3 rounded-full border pointer-events-none transition-all duration-300 ${meta.ringClass}`} />
            <div className="relative w-28 h-28 sm:w-40 sm:h-40 md:w-44 md:h-44 rounded-full overflow-hidden border-2 border-cyan-300/75 bg-[#071633] shadow-[0_0_32px_rgba(0,240,255,0.35)]">
              <img
                src="/assets/humanoid_robot.png?v=20261205"
                alt="TRÍ AI Voice Assistant 1.0"
                className="w-full h-full object-cover object-top animate-avatar-breath select-none"
              />
              <div className="absolute inset-x-0 bottom-0 py-1.5 bg-gradient-to-t from-[#030917]/95 via-[#030917]/70 to-transparent flex items-center justify-center">
                {stage === 'listening' ? (
                  <Mic size={16} className="text-rose-400 animate-pulse" />
                ) : stage === 'speaking' ? (
                  <Volume2 size={16} className="text-cyan-300 animate-pulse" />
                ) : stage === 'paused' ? (
                  <MicOff size={16} className="text-slate-300" />
                ) : (
                  <Sparkles size={16} className="text-amber-300 animate-spin" />
                )}
              </div>
            </div>
          </button>

          {/* Audio Waveform */}
          <div className="mt-5 w-full max-w-sm px-4 py-2 rounded-2xl bg-[#071633]/85 border border-cyan-500/30 flex items-center justify-center">
            <AudioWaveform
              isSpeaking={stage === 'speaking'}
              isListening={stage === 'listening'}
            />
          </div>
        </div>

        {/* Live Captions Box */}
        <div className="relative z-10 rounded-2xl bg-[#06132c]/90 border border-cyan-500/25 p-3 sm:p-3.5 space-y-2 text-xs min-h-[88px] max-h-[26dvh] sm:max-h-[32dvh] overflow-y-auto">
          {statusMessage && (
            <div className="px-2.5 py-1.5 rounded-lg bg-amber-500/15 border border-amber-400/40 text-amber-200 text-[11px]">
              {statusMessage}
            </div>
          )}

          {(interimTranscript || lastUserText) && (
            <div className="text-slate-300 leading-relaxed">
              <span className="font-bold text-cyan-300">Anh Trí: </span>
              <span className={interimTranscript ? 'italic text-white' : ''}>
                {interimTranscript || lastUserText}
              </span>
            </div>
          )}

          {lastReplyText && (
            <div className="text-slate-100 leading-relaxed border-t border-cyan-500/15 pt-2">
              <span className="font-bold text-emerald-300">TRÍ AI: </span>
              <span>{lastReplyText}</span>
            </div>
          )}

          {turnMeta && (
            <div className="flex flex-wrap items-center gap-2 pt-1 text-[10px] text-slate-400 font-mono">
              <span>Stage: {turnMeta.stage}</span>
              <span>·</span>
              <span>Tier: {turnMeta.tier}</span>
              <span>·</span>
              <span>{turnMeta.latencyMs}ms</span>
            </div>
          )}
        </div>

        {/* Bottom Controls */}
        <div className="relative z-10 mt-4 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrimaryOrbClick}
              className={`flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                stage === 'listening'
                  ? 'bg-rose-600 hover:bg-rose-500 text-white'
                  : stage === 'speaking'
                    ? 'bg-amber-500 hover:bg-amber-400 text-slate-950'
                    : 'bg-cyan-500 hover:bg-cyan-400 text-slate-950'
              }`}
            >
              {stage === 'listening' ? (
                <>
                  <Pause size={14} />
                  <span>{usingAudioFallback ? 'Gửi câu nói' : 'Tạm dừng'}</span>
                </>
              ) : stage === 'speaking' ? (
                <>
                  <VolumeX size={14} />
                  <span>Ngắt lời & Nói tiếp</span>
                </>
              ) : (
                <>
                  <Play size={14} />
                  <span>Nói tiếp</span>
                </>
              )}
            </button>

            <button
              type="button"
              onClick={handleToggleAutoLoop}
              className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                autoContinue
                  ? 'bg-emerald-500/20 border-emerald-400/60 text-emerald-200'
                  : 'bg-slate-800/80 border-slate-700 text-slate-300'
              }`}
              title="Tự động bật lại micro ngay khi TRÍ AI nói xong"
            >
              {autoContinue ? 'Đàm thoại liên tục: BẬT' : 'Đàm thoại từng lượt'}
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSpeechRate((r) => (r >= 1.2 ? 0.95 : Number((r + 0.1).toFixed(2))))}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-slate-800/90 hover:bg-slate-700 border border-slate-700 text-xs text-cyan-200 font-semibold cursor-pointer"
            title="Điều chỉnh tốc độ giọng nói"
          >
            <Gauge size={13} />
            <span>Tốc độ {speechRate.toFixed(2)}x</span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default VoiceAssistantModal;
