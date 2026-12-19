import { X, ArrowRight, UserCheck } from 'lucide-react';
import type { Lang } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';
import { DEMO_PERSONAS, type DemoPersona } from '../lib/schemeHelpers';

interface DemoDrawerProps {
  open: boolean;
  language: Lang;
  copy: UiStrings;
  onClose: () => void;
  onSelectPersona: (persona: DemoPersona) => void;
}

export function DemoDrawer({ open, language, copy, onClose, onSelectPersona }: DemoDrawerProps) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#13203A]/55 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="demo-drawer-title"
      onClick={onClose}
    >
      <div
        className="w-full max-w-lg rounded-t-3xl sm:rounded-3xl bg-[#FAF7F0] text-[#13203A] p-5 sm:p-6 shadow-2xl border border-[#E0D7C5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#D5CBB7] mx-auto mb-4 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 mb-4">
          <div>
            <h2 id="demo-drawer-title" className="text-xl font-bold text-[#13203A]">
              {copy.demoMenu}
            </h2>
            <p className="text-sm text-[#4A5568] mt-1">{copy.demoSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.close}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center text-[#13203A] hover:bg-[#F1ECE1] transition-colors cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-3">
          {DEMO_PERSONAS.map((persona) => (
            <button
              key={persona.id}
              type="button"
              onClick={() => onSelectPersona(persona)}
              className="w-full text-left rounded-2xl bg-white border border-[#E0D7C5] hover:border-[#E8833A] p-4 flex items-center justify-between gap-3 transition-colors cursor-pointer min-h-[68px]"
            >
              <div className="flex items-start gap-3 min-w-0">
                <span className="w-10 h-10 rounded-xl bg-[#FCEFE4] text-[#13203A] flex items-center justify-center shrink-0 mt-0.5">
                  <UserCheck className="w-5 h-5" />
                </span>
                <div className="min-w-0">
                  <div className="text-base font-bold text-[#13203A]">{persona.name[language]}</div>
                  <div className="text-sm text-[#4A5568] mt-0.5 leading-snug">{persona.summary[language]}</div>
                </div>
              </div>
              <ArrowRight className="w-5 h-5 text-[#13203A] shrink-0" />
            </button>
          ))}
        </div>
      </div>
    </div>
  );
}
