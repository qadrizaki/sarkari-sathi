import { useMemo, useState } from 'react';
import {
  Printer,
  Share2,
  Copy,
  Check,
  ExternalLink,
  MapPin,
  Info,
  RotateCcw,
} from 'lucide-react';
import type { Lang, Profile, SchemeResult } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';
import {
  type ExtendedScheme,
  formatProfileValue,
  getFieldLabel,
  getOfficialUrl,
  localizeList,
  localizeText,
} from '../lib/schemeHelpers';

interface ChecklistViewProps {
  language: Lang;
  copy: UiStrings;
  profile: Profile;
  results: SchemeResult[];
  schemesById: Map<string, ExtendedScheme>;
  disclaimer: string;
  onStartOver: () => void;
}

export function ChecklistView({
  language,
  copy,
  profile,
  results,
  schemesById,
  disclaimer,
  onStartOver,
}: ChecklistViewProps) {
  const [checkedDocs, setCheckedDocs] = useState<Set<string>>(new Set());
  const [copied, setCopied] = useState(false);

  const eligible = useMemo(() => results.filter((r) => r.status === 'eligible'), [results]);

  const profileEntries = useMemo(
    () =>
      Object.entries(profile).filter(
        ([, val]) => val !== undefined && val !== null && val !== '' && (!Array.isArray(val) || val.length > 0)
      ),
    [profile]
  );

  const totalDocs = useMemo(() => {
    let count = 0;
    for (const res of eligible) {
      const scheme = schemesById.get(res.schemeId);
      if (scheme) count += localizeList(scheme.documents, language).length;
    }
    return count;
  }, [eligible, schemesById, language]);

  const shareText = useMemo(() => {
    const lines: string[] = [];
    lines.push(`${copy.brandDevanagari} (${copy.brandLatin})`);
    lines.push(copy.checklistTitle);
    lines.push('');

    if (eligible.length > 0) {
      lines.push(`${copy.eligibleHeading}:`);
      eligible.forEach((res, idx) => {
        const scheme = schemesById.get(res.schemeId);
        if (!scheme) return;
        const name = localizeText(scheme.name, language);
        const benefit = localizeText(scheme.benefit, language);
        const docs = localizeList(scheme.documents, language);
        const link = getOfficialUrl(scheme);
        lines.push(`${idx + 1}. ${name}`);
        if (benefit) lines.push(`   ${benefit}`);
        if (docs.length > 0) lines.push(`   ${copy.documentsNeeded}: ${docs.join(', ')}`);
        if (link) lines.push(`   ${link}`);
        lines.push('');
      });
    }

    lines.push(copy.nextStepTitle);
    if (disclaimer) {
      lines.push('');
      lines.push(disclaimer);
    }
    return lines.join('\n');
  }, [copy, eligible, schemesById, language, disclaimer]);

  const whatsAppHref = `https://wa.me/?text=${encodeURIComponent(shareText)}`;

  const toggleDoc = (key: string) => {
    setCheckedDocs((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareText);
      setCopied(true);
      setTimeout(() => setCopied(false), 2500);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 sm:px-6 py-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#13203A]">{copy.checklistTitle}</h1>
          <p className="text-sm sm:text-base text-[#4A5568] mt-1 tabular-nums">
            {copy.checklistSubtitle}
            {totalDocs > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                {checkedDocs.size} / {totalDocs} {copy.docsCheckedCount}
              </>
            )}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5 no-print">
          <a
            href={whatsAppHref}
            target="_blank"
            rel="noopener noreferrer"
            className="min-h-[48px] px-4 rounded-2xl bg-[#1E5F3E] hover:bg-[#174B31] text-white font-bold text-sm inline-flex items-center justify-center gap-2 transition-colors whitespace-nowrap"
          >
            <Share2 className="w-4 h-4" />
            <span>{copy.shareWhatsAppBtn}</span>
          </a>

          <button
            type="button"
            onClick={() => window.print()}
            className="min-h-[48px] px-4 rounded-2xl bg-[#13203A] hover:bg-[#1E3259] text-[#FAF7F0] font-bold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <Printer className="w-4 h-4" />
            <span>{copy.printChecklistBtn}</span>
          </button>

          <button
            type="button"
            onClick={() => void handleCopy()}
            className="min-h-[48px] px-4 rounded-2xl bg-white border border-[#E0D7C5] hover:border-[#13203A]/40 text-[#13203A] font-semibold text-sm inline-flex items-center justify-center gap-2 cursor-pointer whitespace-nowrap"
          >
            {copied ? <Check className="w-4 h-4 text-[#1E5F3E]" /> : <Copy className="w-4 h-4" />}
            <span>{copied ? copy.copiedToast : copy.copySummaryBtn}</span>
          </button>
        </div>
      </div>

      {/* Next Step CSC Banner */}
      <section className="rounded-3xl bg-[#FCEFE4] border border-[#E8833A]/40 p-5 mb-6 flex items-start gap-3.5 print-card">
        <span className="w-11 h-11 rounded-2xl bg-[#E8833A] text-[#13203A] flex items-center justify-center shrink-0">
          <MapPin className="w-6 h-6" />
        </span>
        <div>
          <h2 className="text-lg font-bold text-[#13203A]">{copy.nextStepTitle}</h2>
          <p className="text-sm sm:text-base text-[#13203A]/90 mt-1 leading-relaxed">{copy.nextStepBody}</p>
        </div>
      </section>

      {/* Profile Summary */}
      <section className="rounded-3xl bg-white border border-[#E0D7C5] p-5 mb-6 print-card">
        <h2 className="text-lg font-bold text-[#13203A] mb-3">{copy.yourProfileSummary}</h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-2.5 text-sm">
          {profileEntries.map(([field, val]) => (
            <div key={field} className="flex justify-between sm:block border-b border-[#F1ECE1] pb-1.5">
              <span className="text-[#4A5568]">{getFieldLabel(field, language)}</span>
              <span className="block font-bold text-[#13203A] tabular-nums">
                {formatProfileValue(field, val, language, copy.yes, copy.no)}
              </span>
            </div>
          ))}
        </div>
      </section>

      {/* Eligible Schemes Checklist */}
      <section className="space-y-4 mb-6">
        <h2 className="text-xl font-bold text-[#13203A]">
          {copy.eligibleHeading}{' '}
          <span className="text-[#4A5568] font-normal tabular-nums">({eligible.length})</span>
        </h2>

        {eligible.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E0D7C5] p-6 text-center text-[#4A5568]">
            {copy.noEligible}
          </div>
        ) : (
          eligible.map((res) => {
            const scheme = schemesById.get(res.schemeId);
            if (!scheme) return null;
            const docs = localizeList(scheme.documents, language);
            const link = getOfficialUrl(scheme);
            return (
              <div key={res.schemeId} className="rounded-3xl bg-white border border-[#E0D7C5] p-5 print-card">
                <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-2 mb-3">
                  <div>
                    <h3 className="text-lg font-bold text-[#13203A]">{localizeText(scheme.name, language)}</h3>
                    <p className="text-sm text-[#4A5568] mt-0.5">{localizeText(scheme.benefit, language)}</p>
                  </div>
                  {link && (
                    <a
                      href={link}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-sm font-semibold text-[#C4631F] hover:text-[#13203A] inline-flex items-center gap-1 shrink-0 mt-1 sm:mt-0"
                    >
                      <span>{copy.officialWebsite}</span>
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  )}
                </div>

                {docs.length > 0 && (
                  <div className="pt-3 border-t border-[#E0D7C5] space-y-2">
                    <div className="text-xs font-bold text-[#4A5568]">{copy.documentsNeeded}</div>
                    {docs.map((doc, idx) => {
                      const docKey = `${res.schemeId}:${idx}`;
                      const checked = checkedDocs.has(docKey);
                      return (
                        <button
                          key={docKey}
                          type="button"
                          onClick={() => toggleDoc(docKey)}
                          className="w-full text-left flex items-center gap-3 min-h-[44px] px-2 py-1.5 rounded-xl hover:bg-[#FAF7F0] cursor-pointer"
                        >
                          <span
                            className={`w-6 h-6 rounded-lg border flex items-center justify-center shrink-0 ${
                              checked
                                ? 'bg-[#1E5F3E] border-[#1E5F3E] text-white'
                                : 'bg-white border-[#9CA3AF]'
                            }`}
                          >
                            {checked && <Check className="w-4 h-4" />}
                          </span>
                          <span className={`text-sm ${checked ? 'line-through text-[#4A5568]' : 'text-[#13203A]'}`}>
                            {doc}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </section>

      {/* Disclaimer */}
      {disclaimer && (
        <footer className="rounded-2xl bg-[#F1ECE1] border border-[#E0D7C5] p-4 flex items-start gap-2.5 text-sm text-[#13203A] print-card">
          <Info className="w-5 h-5 text-[#C4631F] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">{copy.disclaimerLabel}: </span>
            <span>{disclaimer}</span>
          </div>
        </footer>
      )}

      <div className="mt-6 flex justify-center no-print">
        <button
          type="button"
          onClick={onStartOver}
          className="min-h-[48px] px-5 rounded-2xl bg-white border border-[#E0D7C5] hover:border-[#13203A]/40 text-sm font-semibold text-[#13203A] inline-flex items-center gap-2 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          <span>{copy.startOverBtn}</span>
        </button>
      </div>
    </div>
  );
}
