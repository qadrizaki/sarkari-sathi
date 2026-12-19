import { useEffect, useRef, useState } from 'react';
import {
  Mic,
  MicOff,
  Send,
  Volume2,
  VolumeX,
  Camera,
  ClipboardCheck,
  Loader2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { Lang, Profile } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';
import { FIELD_META, getFieldMeta } from '../lib/schemeHelpers';

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  fieldHint?: string;
}

interface ConversationViewProps {
  language: Lang;
  copy: UiStrings;
  messages: ChatMessage[];
  profile: Profile;
  coreTotal: number;
  coreAnswered: number;
  activeField: string;
  loading: boolean;
  error: string;
  readyToCheck: boolean;
  isListening: boolean;
  interimText: string;
  isSpeaking: boolean;
  voiceEnabled: boolean;
  voiceWarning: string;
  onToggleVoiceEnabled: () => void;
  onMicTap: () => void;
  onSendMessage: (text: string) => void;
  onSpeakText: (text: string) => void;
  onStopSpeaking: () => void;
  onOpenScan: () => void;
  onReviewProfile: () => void;
  onCheckSchemes: () => void;
  onRetryLast: () => void;
}

export function ConversationView({
  language,
  copy,
  messages,
  coreTotal,
  coreAnswered,
  activeField,
  loading,
  error,
  readyToCheck,
  isListening,
  interimText,
  isSpeaking,
  voiceEnabled,
  voiceWarning,
  onToggleVoiceEnabled,
  onMicTap,
  onSendMessage,
  onSpeakText,
  onStopSpeaking,
  onOpenScan,
  onReviewProfile,
  onCheckSchemes,
  onRetryLast,
}: ConversationViewProps) {
  const [input, setInput] = useState('');
  const endRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' });
  }, [messages, loading, isListening]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || loading) return;
    setInput('');
    onSendMessage(trimmed);
  };

  const quickFieldMeta = activeField ? getFieldMeta(activeField) : null;
  const quickOptions =
    quickFieldMeta?.type === 'boolean'
      ? [
          { label: copy.yes, value: copy.yes },
          { label: copy.no, value: copy.no },
        ]
      : FIELD_META[activeField]?.options && activeField !== 'state'
        ? FIELD_META[activeField].options!.map((o) => ({
            label: o.label[language],
            value: o.label[language],
          }))
        : activeField === 'state'
          ? ['Maharashtra', 'Uttar Pradesh', 'Bihar', 'Madhya Pradesh', 'Rajasthan', 'Gujarat'].map(
              (s) => ({ label: s, value: s })
            )
          : [];

  const progressPct = coreTotal > 0 ? Math.min(100, Math.round((coreAnswered / coreTotal) * 100)) : 0;

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-4 flex flex-col min-h-[calc(100dvh-132px)]">
      {/* Compact header strip */}
      <div className="flex items-start justify-between gap-3 mb-3">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-2xl font-bold text-[#13203A]">{copy.chatTitle}</h1>
          <p className="text-sm text-[#4A5568] mt-0.5">{copy.chatSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onToggleVoiceEnabled}
          className="min-h-[44px] px-3 rounded-xl bg-white border border-[#E0D7C5] text-[#13203A] text-xs font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer hover:border-[#E8833A]"
        >
          {voiceEnabled ? <Volume2 className="w-4 h-4 text-[#1E5F3E]" /> : <VolumeX className="w-4 h-4 text-[#4A5568]" />}
          <span className="whitespace-nowrap">{voiceEnabled ? copy.readAloudOn : copy.readAloudOff}</span>
        </button>
      </div>

      {/* Progress bar */}
      <div className="mb-4">
        <div className="flex items-center justify-between text-xs text-[#4A5568] mb-1.5 tabular-nums">
          <span>
            {coreAnswered} / {coreTotal}
          </span>
          <button
            type="button"
            onClick={onOpenScan}
            className="text-xs font-semibold text-[#13203A] hover:text-[#C4631F] flex items-center gap-1 cursor-pointer min-h-[32px]"
          >
            <Camera className="w-3.5 h-3.5" />
            <span>{copy.scanDoc}</span>
          </button>
        </div>
        <div className="w-full h-2 rounded-full bg-[#E8E1D3] overflow-hidden">
          <div
            className="h-full rounded-full bg-[#E8833A] transition-all duration-300"
            style={{ width: `${progressPct}%` }}
          />
        </div>
      </div>

      {/* Messages area */}
      <div className="flex-1 space-y-3 pb-4">
        {messages.map((msg) => {
          const isUser = msg.role === 'user';
          return (
            <div key={msg.id} className={`flex ${isUser ? 'justify-end' : 'justify-start'}`}>
              <div
                className={`max-w-[88%] sm:max-w-[78%] rounded-2xl px-4 py-3 text-base leading-relaxed ${
                  isUser
                    ? 'bg-[#13203A] text-[#FAF7F0] rounded-br-md'
                    : 'bg-white border border-[#E0D7C5] text-[#13203A] rounded-bl-md'
                }`}
              >
                <p className="whitespace-pre-wrap break-words">{msg.text}</p>
                {!isUser && (
                  <button
                    type="button"
                    onClick={() => (isSpeaking ? onStopSpeaking() : onSpeakText(msg.text))}
                    className="mt-2 min-h-[34px] inline-flex items-center gap-1.5 text-xs font-semibold text-[#C4631F] hover:text-[#13203A] cursor-pointer"
                  >
                    <Volume2 className="w-3.5 h-3.5" />
                    <span>{isSpeaking ? copy.stopSpeaking : copy.speakAgain}</span>
                  </button>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="flex justify-start">
            <div className="rounded-2xl rounded-bl-md bg-white border border-[#E0D7C5] px-4 py-3 flex items-center gap-2 text-sm text-[#4A5568]">
              <Loader2 className="w-4 h-4 text-[#E8833A] animate-spin" />
              <span>{copy.thinking}</span>
            </div>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FCEFE4] border border-[#E8833A]/50 p-3.5 text-sm text-[#13203A] flex items-center justify-between gap-3">
            <span>{error}</span>
            <button
              type="button"
              onClick={onRetryLast}
              className="min-h-[40px] px-3 rounded-xl bg-white border border-[#E0D7C5] text-xs font-bold text-[#13203A] flex items-center gap-1 shrink-0 cursor-pointer"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.retrySummary}</span>
            </button>
          </div>
        )}

        {/* Quick-tap answers for current field */}
        {!loading && quickOptions.length > 0 && !readyToCheck && (
          <div className="pt-1">
            <div className="text-xs font-medium text-[#4A5568] mb-2">{copy.quickTapLabel}</div>
            <div className="flex flex-wrap gap-2">
              {quickOptions.map((opt) => (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => onSendMessage(opt.value)}
                  className="min-h-[44px] px-4 py-2 rounded-2xl bg-white border-2 border-[#E0D7C5] hover:border-[#E8833A] hover:bg-[#FCEFE4] text-sm font-semibold text-[#13203A] transition-colors cursor-pointer"
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Ready to check CTA */}
        {readyToCheck && (
          <div className="rounded-2xl bg-[#EAF4EE] border border-[#1E5F3E]/30 p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3 mt-2">
            <div className="text-sm font-semibold text-[#13203A]">{copy.profileSubtitle}</div>
            <div className="flex gap-2 shrink-0">
              <button
                type="button"
                onClick={onReviewProfile}
                className="min-h-[46px] px-4 rounded-xl bg-white border border-[#1E5F3E]/40 text-sm font-semibold text-[#13203A] cursor-pointer whitespace-nowrap"
              >
                {copy.reviewProfileBtn}
              </button>
              <button
                type="button"
                onClick={onCheckSchemes}
                className="min-h-[46px] px-4 rounded-xl bg-[#13203A] text-sm font-bold text-[#FAF7F0] flex items-center gap-1.5 cursor-pointer whitespace-nowrap"
              >
                <span>{copy.checkSchemesBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        )}

        <div ref={endRef} />
      </div>

      {/* Listening feedback strip */}
      {isListening && (
        <div className="mb-2 rounded-2xl bg-[#13203A] text-[#FAF7F0] px-4 py-3 flex items-center gap-3">
          <div className="flex items-center gap-1 h-5 shrink-0" aria-hidden="true">
            <span className="w-1.5 h-5 rounded-full bg-[#E8833A] animate-mic-bar" />
            <span
              className="w-1.5 h-5 rounded-full bg-[#E8833A] animate-mic-bar"
              style={{ animationDelay: '0.16s' }}
            />
            <span
              className="w-1.5 h-5 rounded-full bg-[#E8833A] animate-mic-bar"
              style={{ animationDelay: '0.32s' }}
            />
            <span
              className="w-1.5 h-5 rounded-full bg-[#E8833A] animate-mic-bar"
              style={{ animationDelay: '0.48s' }}
            />
          </div>
          <div className="min-w-0 flex-1 text-sm font-medium truncate">
            {interimText || copy.listening}
          </div>
        </div>
      )}

      {voiceWarning && (
        <p className="mb-2 text-xs text-[#C4631F] font-medium px-1">{voiceWarning}</p>
      )}

      {/* Input & Mic Composer */}
      <div className="bg-white border border-[#E0D7C5] rounded-2xl p-2 shadow-sm">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <button
            type="button"
            onClick={onMicTap}
            aria-label={isListening ? copy.stopListening : copy.tapToSpeak}
            className={`min-h-[48px] min-w-[48px] rounded-xl flex items-center justify-center shrink-0 transition-colors cursor-pointer ${
              isListening
                ? 'bg-[#13203A] text-[#FAF7F0]'
                : 'bg-[#E8833A] hover:bg-[#D4722A] text-[#13203A]'
            }`}
          >
            {isListening ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={copy.chatPlaceholder}
            disabled={loading}
            className="flex-1 min-w-0 min-h-[48px] px-3 bg-transparent text-base text-[#13203A] placeholder:text-[#4A5568]/70 focus:outline-none"
          />

          <button
            type="submit"
            disabled={!input.trim() || loading}
            aria-label={copy.send}
            className="min-h-[48px] min-w-[48px] rounded-xl bg-[#13203A] hover:bg-[#1E3259] text-[#FAF7F0] flex items-center justify-center shrink-0 cursor-pointer disabled:opacity-40"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
      </div>

      {/* Quick shortcut row */}
      <div className="mt-3 flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onReviewProfile}
          className="min-h-[44px] px-3 rounded-xl text-sm font-semibold text-[#13203A] hover:bg-[#F1ECE1] flex items-center gap-1.5 cursor-pointer"
        >
          <ClipboardCheck className="w-4 h-4 text-[#C4631F]" />
          <span>{copy.reviewProfileBtn}</span>
        </button>

        <button
          type="button"
          onClick={onCheckSchemes}
          className="min-h-[44px] px-4 rounded-xl bg-[#F1ECE1] hover:bg-[#E7E0D1] text-sm font-bold text-[#13203A] flex items-center gap-1.5 cursor-pointer"
        >
          <span>{copy.checkSchemesBtn}</span>
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
