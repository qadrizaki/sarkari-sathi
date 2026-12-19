import { useState } from 'react';
import { Mic, MicOff, Keyboard, Camera, ShieldCheck, Users } from 'lucide-react';
import type { Lang } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';

const WELCOME_ART = '/src/assets/images/sarkari_saathi_welcome_1797662284428.jpg';

const LANGUAGES: Array<{ code: Lang; label: string; sub: string }> = [
  { code: 'hi', label: 'हिन्दी', sub: 'Hindi' },
  { code: 'mr', label: 'मराठी', sub: 'Marathi' },
  { code: 'en', label: 'English', sub: 'English' },
];

interface WelcomeViewProps {
  language: Lang;
  copy: UiStrings;
  isListening: boolean;
  interimText: string;
  voiceWarning: string;
  onChangeLanguage: (lang: Lang) => void;
  onMicTap: () => void;
  onTypeInstead: () => void;
  onOpenDemo: () => void;
  onOpenScan: () => void;
}

export function WelcomeView({
  language,
  copy,
  isListening,
  interimText,
  voiceWarning,
  onChangeLanguage,
  onMicTap,
  onTypeInstead,
  onOpenDemo,
  onOpenScan,
}: WelcomeViewProps) {
  const [imgFailed, setImgFailed] = useState(false);

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 sm:py-10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-center">
        {/* Main Action Column */}
        <div className="lg:col-span-6 flex flex-col items-center lg:items-start text-center lg:text-left">
          <h1 className="font-devanagari text-4xl sm:text-5xl font-bold tracking-tight text-[#13203A] text-balance">
            {copy.brandDevanagari}
          </h1>
          <p className="text-base sm:text-lg font-semibold text-[#C4631F] mt-1">
            {copy.brandLatin} <span aria-hidden="true">·</span> {copy.tagline}
          </p>
          <p className="text-base text-[#4A5568] mt-3 max-w-md leading-relaxed">
            {copy.welcomeSubtext}
          </p>

          {/* Language Picker */}
          <div className="w-full max-w-md mt-6">
            <div className="text-sm font-semibold text-[#13203A] mb-2.5 lg:text-left text-center">
              {copy.chooseLanguage}
            </div>
            <div className="grid grid-cols-3 gap-2.5" role="group" aria-label={copy.chooseLanguage}>
              {LANGUAGES.map((item) => {
                const active = language === item.code;
                return (
                  <button
                    key={item.code}
                    type="button"
                    onClick={() => onChangeLanguage(item.code)}
                    aria-pressed={active}
                    className={`min-h-[54px] rounded-2xl px-2 py-2.5 flex flex-col items-center justify-center transition-all cursor-pointer border-2 ${
                      active
                        ? 'bg-[#13203A] border-[#13203A] text-[#FAF7F0] shadow-sm'
                        : 'bg-white border-[#E0D7C5] text-[#13203A] hover:border-[#E8833A]'
                    }`}
                  >
                    <span className="font-devanagari text-base font-bold leading-tight whitespace-nowrap">
                      {item.label}
                    </span>
                    <span className={`text-xs mt-0.5 ${active ? 'text-[#FAF7F0]/80' : 'text-[#4A5568]'}`}>
                      {item.sub}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Primary Big Mic Button */}
          <div className="flex flex-col items-center lg:items-center w-full max-w-md mt-8">
            <div className="relative flex items-center justify-center">
              {isListening && (
                <>
                  <span
                    className="absolute inset-0 rounded-full bg-[#E8833A]/40 animate-mic-ripple"
                    aria-hidden="true"
                  />
                  <span
                    className="absolute inset-0 rounded-full bg-[#E8833A]/30 animate-mic-ripple-delayed"
                    aria-hidden="true"
                  />
                </>
              )}
              <button
                type="button"
                onClick={onMicTap}
                aria-label={isListening ? copy.stopListening : copy.tapToSpeak}
                className={`relative z-10 w-28 h-28 sm:w-32 sm:h-32 rounded-full flex flex-col items-center justify-center gap-1 transition-transform active:scale-95 cursor-pointer shadow-lg ${
                  isListening
                    ? 'bg-[#13203A] text-[#FAF7F0]'
                    : 'bg-[#E8833A] hover:bg-[#D4722A] text-[#13203A]'
                }`}
              >
                {isListening ? <MicOff className="w-10 h-10" /> : <Mic className="w-11 h-11" />}
                {isListening && (
                  <span className="flex items-center gap-1 h-4 mt-1" aria-hidden="true">
                    <span className="w-1 h-4 rounded-full bg-[#E8833A] animate-mic-bar" />
                    <span
                      className="w-1 h-4 rounded-full bg-[#E8833A] animate-mic-bar"
                      style={{ animationDelay: '0.18s' }}
                    />
                    <span
                      className="w-1 h-4 rounded-full bg-[#E8833A] animate-mic-bar"
                      style={{ animationDelay: '0.35s' }}
                    />
                  </span>
                )}
              </button>
            </div>

            <div className="mt-4 text-base font-bold text-[#13203A]">
              {isListening ? copy.listening : copy.tapToSpeak}
            </div>
            {interimText && (
              <p className="mt-1 text-sm text-[#4A5568] max-w-xs break-words">{interimText}</p>
            )}
            {voiceWarning && (
              <p className="mt-2 text-sm text-[#C4631F] font-medium max-w-sm">{voiceWarning}</p>
            )}

            {/* Secondary action buttons */}
            <div className="w-full grid grid-cols-1 sm:grid-cols-2 gap-3 mt-6">
              <button
                type="button"
                onClick={onTypeInstead}
                className="min-h-[52px] rounded-2xl bg-[#13203A] hover:bg-[#1E3259] text-[#FAF7F0] font-semibold px-4 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Keyboard className="w-5 h-5" />
                <span>{copy.typeInstead}</span>
              </button>
              <button
                type="button"
                onClick={onOpenDemo}
                className="min-h-[52px] rounded-2xl bg-white border-2 border-[#13203A]/20 hover:border-[#E8833A] text-[#13203A] font-semibold px-4 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer whitespace-nowrap"
              >
                <Users className="w-5 h-5" />
                <span>{copy.demoMenu}</span>
              </button>
            </div>

            <button
              type="button"
              onClick={onOpenScan}
              className="mt-3 min-h-[46px] rounded-2xl px-4 py-2 text-sm font-semibold text-[#13203A] hover:bg-[#F1ECE1] flex items-center justify-center gap-2 transition-colors cursor-pointer"
            >
              <Camera className="w-4 h-4 text-[#C4631F]" />
              <span>{copy.scanDoc}</span>
            </button>
          </div>
        </div>

        {/* Visual Column */}
        <div className="lg:col-span-6 order-first lg:order-last">
          <div className="w-full rounded-3xl overflow-hidden bg-[#F1ECE1] border border-[#E0D7C5]">
            {!imgFailed ? (
              <img
                src={WELCOME_ART}
                alt="Indian citizens checking government welfare schemes together on a phone"
                referrerPolicy="no-referrer"
                onError={() => setImgFailed(true)}
                className="w-full aspect-[16/9] object-cover block"
              />
            ) : (
              <div className="w-full aspect-[16/9] bg-gradient-to-br from-[#F1ECE1] to-[#FCEFE4] flex flex-col items-center justify-center p-6 text-center">
                <span className="font-devanagari text-3xl font-bold text-[#13203A]">सरकारी साथी</span>
                <span className="text-sm text-[#4A5568] mt-1">{copy.tagline}</span>
              </div>
            )}
          </div>

          <div className="mt-4 flex items-center gap-2.5 text-sm text-[#4A5568] justify-center lg:justify-start">
            <ShieldCheck className="w-5 h-5 text-[#1E5F3E] shrink-0" />
            <span>{copy.privacyNote}</span>
          </div>
        </div>
      </div>
    </div>
  );
}
