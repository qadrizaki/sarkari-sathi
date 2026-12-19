import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  MessageSquare,
  User,
  Sparkles,
  ClipboardList,
  Users,
  Check,
} from 'lucide-react';
import rawSchemes from './data/schemes.json';
import {
  checkEligibility,
  nextQuestions,
  type Lang,
  type Profile,
  type SchemeResult,
} from './lib/checkEligibility';
import { UI_COPY } from './lib/i18n';
import {
  CORE_FIELDS,
  type DemoPersona,
  type ExtendedScheme,
  type SchemesDataFile,
  coerceFieldValue,
  getDisclaimerText,
  getFieldLabel,
  getProfileFieldDescriptions,
  getProfileFieldsFromData,
  localizeText,
} from './lib/schemeHelpers';
import { useVoice } from './hooks/useVoice';
import { WelcomeView } from './components/WelcomeView';
import { ConversationView, type ChatMessage } from './components/ConversationView';
import { ProfileView } from './components/ProfileView';
import { ResultsView } from './components/ResultsView';
import { ChecklistView } from './components/ChecklistView';
import { DemoDrawer } from './components/DemoDrawer';
import { DocumentScanModal } from './components/DocumentScanModal';

type ViewName = 'welcome' | 'chat' | 'profile' | 'results' | 'checklist';

const schemesData = rawSchemes as unknown as SchemesDataFile;

export default function App() {
  const [language, setLanguage] = useState<Lang>('hi');
  const [view, setView] = useState<ViewName>('welcome');
  const [profile, setProfile] = useState<Profile>({});
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeField, setActiveField] = useState<string>('');
  const [readyToCheck, setReadyToCheck] = useState(false);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState('');
  const [voiceWarning, setVoiceWarning] = useState('');

  const [explanation, setExplanation] = useState('');
  const [explanationLoading, setExplanationLoading] = useState(false);
  const [explanationError, setExplanationError] = useState('');
  const [explanationKey, setExplanationKey] = useState('');

  const [demoOpen, setDemoOpen] = useState(false);
  const [scanOpen, setScanOpen] = useState(false);
  const [toast, setToast] = useState('');

  const lastUserMessageRef = useRef<string>('');
  const msgCounterRef = useRef(0);

  const copy = UI_COPY[language];
  const profileFieldDescriptions = useMemo(() => getProfileFieldDescriptions(schemesData), []);
  const profileFields = useMemo(() => getProfileFieldsFromData(schemesData), []);
  const disclaimer = useMemo(() => getDisclaimerText(schemesData, language), [language]);

  const schemesById = useMemo(() => {
    const map = new Map<string, ExtendedScheme>();
    for (const s of schemesData.schemes ?? []) {
      map.set(s.id, s);
    }
    return map;
  }, []);

  const voice = useVoice(language);

  // Single source of truth for eligibility: ALWAYS from checkEligibility.ts using schemes.json
  const results: SchemeResult[] = useMemo(
    () => checkEligibility(profile, schemesData.schemes),
    [profile]
  );

  const coreMissing = useMemo(
    () =>
      CORE_FIELDS.filter((field) => {
        const val = profile[field];
        return val === undefined || val === null || val === '';
      }),
    [profile]
  );

  const coreAnswered = CORE_FIELDS.length - coreMissing.length;

  const showToast = useCallback((text: string) => {
    setToast(text);
    window.setTimeout(() => {
      setToast((prev) => (prev === text ? '' : prev));
    }, 2800);
  }, []);

  const nextId = () => {
    msgCounterRef.current += 1;
    return `m-${msgCounterRef.current}`;
  };

  const fetchExplanation = useCallback(
    async (
      currentResults: SchemeResult[],
      targetLang: Lang,
      autoSpeak: boolean
    ) => {
      setExplanationLoading(true);
      setExplanationError('');

      const eligiblePayload = currentResults
        .filter((r) => r.status === 'eligible')
        .map((res) => {
          const scheme = schemesById.get(res.schemeId);
          return {
            name: scheme ? localizeText(scheme.name, targetLang) : res.schemeId,
            benefit: scheme ? localizeText(scheme.benefit, targetLang) : '',
            reasons: (res.passed ?? []).map((p) => localizeText(p.reason, targetLang)).filter(Boolean),
          };
        });

      const maybePayload = currentResults
        .filter((r) => r.status === 'maybe')
        .map((res) => {
          const scheme = schemesById.get(res.schemeId);
          return {
            name: scheme ? localizeText(scheme.name, targetLang) : res.schemeId,
          };
        });

      try {
        const response = await fetch('/api/explain', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            language: targetLang,
            eligible: eligiblePayload,
            maybe: maybePayload,
          }),
        });
        const data = await response.json();
        if (!response.ok) {
          setExplanationError(data?.error || UI_COPY[targetLang].retrySummary);
          return;
        }
        const text = typeof data?.explanation === 'string' ? data.explanation : '';
        setExplanation(text);
        if (autoSpeak && text) {
          voice.speak(text);
        }
      } catch {
        setExplanationError(UI_COPY[targetLang].retrySummary);
      } finally {
        setExplanationLoading(false);
      }
    },
    [schemesById, voice]
  );

  const resultsSignature = useMemo(() => {
    const eligIds = results.filter((r) => r.status === 'eligible').map((r) => r.schemeId).join(',');
    const maybeIds = results.filter((r) => r.status === 'maybe').map((r) => r.schemeId).join(',');
    return `${language}|${eligIds}|${maybeIds}`;
  }, [language, results]);

  useEffect(() => {
    if (view !== 'results') return;
    if (explanationKey === resultsSignature && (explanation || explanationLoading)) return;
    setExplanationKey(resultsSignature);
    void fetchExplanation(results, language, true);
  }, [view, resultsSignature, explanationKey, explanation, explanationLoading, fetchExplanation, results, language]);

  const sendChatTurn = useCallback(
    async (
      userText: string,
      opts?: {
        baseProfile?: Profile;
        baseMessages?: ChatMessage[];
        forcedNextFields?: string[];
        targetLang?: Lang;
      }
    ) => {
      const langToUse = opts?.targetLang ?? language;
      const workingProfile = opts?.baseProfile ?? profile;
      const workingMessages = opts?.baseMessages ?? messages;

      lastUserMessageRef.current = userText;
      setChatError('');
      setChatLoading(true);

      let updatedMessages = workingMessages;
      if (userText.trim()) {
        const userMsg: ChatMessage = { id: nextId(), role: 'user', text: userText.trim() };
        updatedMessages = [...workingMessages, userMsg];
        setMessages(updatedMessages);
      }

      const missingCore = CORE_FIELDS.filter((f) => {
        const v = workingProfile[f];
        return v === undefined || v === null || v === '';
      });

      const currentResults = checkEligibility(workingProfile, schemesData.schemes);
      const suggestedNext =
        opts?.forcedNextFields && opts.forcedNextFields.length > 0
          ? opts.forcedNextFields.slice(0, 3)
          : nextQuestions(currentResults, 3);

      try {
        const response = await fetch('/api/chat', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            message: userText.trim(),
            language: langToUse,
            profile: workingProfile,
            coreMissing: opts?.forcedNextFields ? [] : missingCore,
            nextFields: suggestedNext,
            validFields: profileFields,
            profileFieldDescriptions,
            history: updatedMessages.slice(-8).map((m) => ({ role: m.role, text: m.text })),
          }),
        });

        const data = await response.json();
        if (!response.ok) {
          setChatError(data?.error || UI_COPY[langToUse].thinking);
          return;
        }

        const rawUpdates =
          data?.updates && typeof data.updates === 'object' ? (data.updates as Record<string, unknown>) : {};
        const coercedUpdates: Profile = {};
        for (const [k, v] of Object.entries(rawUpdates)) {
          const coerced = coerceFieldValue(k, v);
          if (coerced !== undefined) coercedUpdates[k] = coerced;
        }

        const mergedProfile: Profile = { ...workingProfile, ...coercedUpdates };
        setProfile(mergedProfile);

        const nextCoreMissing = CORE_FIELDS.filter((f) => {
          const v = mergedProfile[f];
          return v === undefined || v === null || v === '';
        });
        const mergedResults = checkEligibility(mergedProfile, schemesData.schemes);
        const remainingFollowUps = nextQuestions(mergedResults, 3);

        const replyText = typeof data?.reply === 'string' && data.reply.trim() ? data.reply.trim() : '';
        if (replyText) {
          const aiMsg: ChatMessage = {
            id: nextId(),
            role: 'assistant',
            text: replyText,
            fieldHint: typeof data?.nextField === 'string' ? data.nextField : undefined,
          };
          setMessages((prev) => [...prev, aiMsg]);
          voice.speak(replyText);
        }

        setActiveField(typeof data?.nextField === 'string' ? data.nextField : '');
        setReadyToCheck(
          Boolean(data?.readyToCheck) || (nextCoreMissing.length === 0 && remainingFollowUps.length === 0)
        );
      } catch {
        setChatError(
          langToUse === 'hi'
            ? 'कनेक्शन में समस्या आई। कृपया फिर से कोशिश करें।'
            : langToUse === 'mr'
              ? 'कनेक्शनमध्ये अडचण आली. कृपया पुन्हा प्रयत्न करा.'
              : 'Could not reach the assistant. Please try again.'
        );
      } finally {
        setChatLoading(false);
      }
    },
    [language, profile, messages, profileFields, profileFieldDescriptions, voice]
  );

  const handleStartTyping = () => {
    setVoiceWarning('');
    setView('chat');
    if (messages.length === 0) {
      void sendChatTurn('', { baseMessages: [], baseProfile: profile });
    }
  };

  const handleWelcomeMic = () => {
    setVoiceWarning('');
    if (voice.isListening) {
      voice.stopListening();
      return;
    }
    voice.startListening(
      (spokenText) => {
        setView('chat');
        void sendChatTurn(spokenText, { baseMessages: messages, baseProfile: profile });
      },
      () => {
        setVoiceWarning(copy.voiceUnsupported);
      }
    );
  };

  const handleChatMic = () => {
    setVoiceWarning('');
    if (voice.isListening) {
      voice.stopListening();
      return;
    }
    voice.startListening(
      (spokenText) => {
        void sendChatTurn(spokenText);
      },
      () => {
        setVoiceWarning(copy.voiceUnsupported);
      }
    );
  };

  const handleLanguageChange = (nextLang: Lang) => {
    voice.stopSpeaking();
    voice.stopListening();
    setLanguage(nextLang);
    setVoiceWarning('');
  };

  const handleUpdateField = (field: string, value: unknown) => {
    setProfile((prev) => {
      const next = { ...prev };
      if (value === undefined) delete next[field];
      else next[field] = value;
      return next;
    });
  };

  const handleApplyScan = (updates: Profile) => {
    setProfile((prev) => ({ ...prev, ...updates }));
    const count = Object.keys(updates).length;
    if (count > 0) {
      showToast(
        `${count} ${language === 'hi' ? 'जानकारी जोड़ी गई' : language === 'mr' ? 'माहिती जोडली' : 'details added'}`
      );
      if (view === 'welcome') {
        setView('profile');
      }
    }
  };

  const handleSelectDemo = (persona: DemoPersona) => {
    voice.stopSpeaking();
    voice.stopListening();
    setDemoOpen(false);
    setProfile({ ...persona.profile });
    setMessages([]);
    setActiveField('');
    setReadyToCheck(true);
    setExplanation('');
    setExplanationKey('');
    setView('results');
    showToast(`${copy.resetDemoNotice}: ${persona.name[language]}`);
  };

  const handleAnswerMissing = (fields: string[]) => {
    setView('chat');
    const limited = fields.slice(0, 3);
    const labelHint = limited.map((f) => getFieldLabel(f, language)).join(', ');
    const syntheticPrompt =
      language === 'hi'
        ? `मुझे इन जानकारियों के बारे में पूछिए: ${labelHint}`
        : language === 'mr'
          ? `मला या माहितीबद्दल विचारा: ${labelHint}`
          : `Please ask me about: ${labelHint}`;
    void sendChatTurn(syntheticPrompt, { forcedNextFields: limited });
  };

  const handleStartOver = () => {
    voice.stopSpeaking();
    voice.stopListening();
    setProfile({});
    setMessages([]);
    setActiveField('');
    setReadyToCheck(false);
    setExplanation('');
    setExplanationKey('');
    setChatError('');
    setVoiceWarning('');
    setView('welcome');
  };

  const navItems: Array<{ id: ViewName; label: string; icon: typeof MessageSquare }> = [
    { id: 'chat', label: copy.navChat, icon: MessageSquare },
    { id: 'profile', label: copy.navProfile, icon: User },
    { id: 'results', label: copy.navResults, icon: Sparkles },
    { id: 'checklist', label: copy.navChecklist, icon: ClipboardList },
  ];

  const handleNavClick = (target: ViewName) => {
    voice.stopSpeaking();
    if (target === 'chat' && messages.length === 0) {
      setView('chat');
      void sendChatTurn('', { baseMessages: [], baseProfile: profile });
      return;
    }
    setView(target);
  };

  return (
    <div className="min-h-dvh flex flex-col bg-[#FAF7F0] text-[#13203A]">
      {/* Clean 3-Zone Top Bar */}
      <header className="sticky top-0 z-30 h-14 bg-[#13203A] text-[#FAF7F0] border-b border-[#1E3259] no-print">
        <div className="w-full max-w-6xl mx-auto h-full px-4 sm:px-6 flex items-center justify-between gap-4 sm:gap-8">
          <button
            type="button"
            onClick={() => setView('welcome')}
            className="text-lg font-bold tracking-tight whitespace-nowrap shrink-0 cursor-pointer hover:text-[#E8833A] transition-colors"
          >
            <span className="font-devanagari">{copy.brandDevanagari}</span>
          </button>

          <nav className="hidden md:flex items-center gap-6 text-sm font-medium text-[#FAF7F0]/85">
            {navItems.map((item) => {
              const active = view === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => handleNavClick(item.id)}
                  className={`py-1 whitespace-nowrap shrink-0 cursor-pointer transition-colors border-b-2 ${
                    active
                      ? 'text-white border-[#E8833A]'
                      : 'border-transparent hover:text-white'
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={() => setDemoOpen(true)}
            className="min-h-[38px] px-3.5 rounded-xl bg-[#E8833A] hover:bg-[#D4722A] text-[#13203A] text-xs font-bold inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer transition-colors"
          >
            <Users className="w-4 h-4 shrink-0" />
            <span>{copy.demoMenu}</span>
          </button>
        </div>
      </header>

      {/* Main Content */}
      <main className={`flex-1 ${view !== 'welcome' ? 'pb-16 md:pb-4' : ''}`}>
        {view === 'welcome' && (
          <WelcomeView
            language={language}
            copy={copy}
            isListening={voice.isListening}
            interimText={voice.interimText}
            voiceWarning={voiceWarning}
            onChangeLanguage={handleLanguageChange}
            onMicTap={handleWelcomeMic}
            onTypeInstead={handleStartTyping}
            onOpenDemo={() => setDemoOpen(true)}
            onOpenScan={() => setScanOpen(true)}
          />
        )}

        {view === 'chat' && (
          <ConversationView
            language={language}
            copy={copy}
            messages={messages}
            profile={profile}
            coreTotal={CORE_FIELDS.length}
            coreAnswered={coreAnswered}
            activeField={activeField}
            loading={chatLoading}
            error={chatError}
            readyToCheck={readyToCheck}
            isListening={voice.isListening}
            interimText={voice.interimText}
            isSpeaking={voice.isSpeaking}
            voiceEnabled={voice.voiceEnabled}
            voiceWarning={voiceWarning}
            onToggleVoiceEnabled={() => {
              if (voice.voiceEnabled) voice.stopSpeaking();
              voice.setVoiceEnabled(!voice.voiceEnabled);
            }}
            onMicTap={handleChatMic}
            onSendMessage={(text) => void sendChatTurn(text)}
            onSpeakText={(text) => voice.speak(text, true)}
            onStopSpeaking={() => voice.stopSpeaking()}
            onOpenScan={() => setScanOpen(true)}
            onReviewProfile={() => setView('profile')}
            onCheckSchemes={() => setView('results')}
            onRetryLast={() => void sendChatTurn(lastUserMessageRef.current)}
          />
        )}

        {view === 'profile' && (
          <ProfileView
            language={language}
            copy={copy}
            profile={profile}
            profileFields={profileFields}
            onUpdateField={handleUpdateField}
            onOpenScan={() => setScanOpen(true)}
            onBackToChat={() => handleNavClick('chat')}
            onCheckSchemes={() => setView('results')}
          />
        )}

        {view === 'results' && (
          <ResultsView
            language={language}
            copy={copy}
            results={results}
            schemesById={schemesById}
            disclaimer={disclaimer}
            explanation={explanation}
            explanationLoading={explanationLoading}
            explanationError={explanationError}
            isSpeaking={voice.isSpeaking}
            onSpeakExplanation={() => voice.speak(explanation, true)}
            onStopSpeaking={() => voice.stopSpeaking()}
            onRetryExplanation={() => void fetchExplanation(results, language, true)}
            onAnswerMissing={handleAnswerMissing}
            onOpenChecklist={() => setView('checklist')}
            onEditProfile={() => setView('profile')}
          />
        )}

        {view === 'checklist' && (
          <ChecklistView
            language={language}
            copy={copy}
            profile={profile}
            results={results}
            schemesById={schemesById}
            disclaimer={disclaimer}
            onStartOver={handleStartOver}
          />
        )}
      </main>

      {/* Mobile Bottom Thumb-Zone Navigation */}
      {view !== 'welcome' && (
        <nav
          aria-label="Primary navigation"
          className="md:hidden fixed bottom-0 left-0 right-0 z-30 h-14 bg-white/95 backdrop-blur-md border-t border-[#E0D7C5] grid grid-cols-4 no-print"
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = view === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => handleNavClick(item.id)}
                className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition-colors ${
                  active ? 'text-[#C4631F]' : 'text-[#4A5568]'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span className="text-[11px] font-semibold leading-none whitespace-nowrap">
                  {item.label}
                </span>
              </button>
            );
          })}
        </nav>
      )}

      {/* Subtle Toast */}
      {toast && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-18 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-2xl bg-[#13203A] text-[#FAF7F0] px-4 py-2.5 text-sm font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap no-print"
        >
          <Check className="w-4 h-4 text-[#E8833A]" />
          <span>{toast}</span>
        </div>
      )}

      <DemoDrawer
        open={demoOpen}
        language={language}
        copy={copy}
        onClose={() => setDemoOpen(false)}
        onSelectPersona={handleSelectDemo}
      />

      <DocumentScanModal
        open={scanOpen}
        language={language}
        copy={copy}
        validFields={profileFields}
        profileFieldDescriptions={profileFieldDescriptions}
        onClose={() => setScanOpen(false)}
        onApply={handleApplyScan}
      />
    </div>
  );
}
