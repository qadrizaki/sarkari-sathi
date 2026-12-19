import {
  CheckCircle2,
  HelpCircle,
  ExternalLink,
  Volume2,
  VolumeX,
  ClipboardList,
  AlertCircle,
  Info,
  Loader2,
  ArrowRight,
  RotateCcw,
} from 'lucide-react';
import type { Lang, SchemeResult } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';
import {
  type ExtendedScheme,
  getFieldLabel,
  getOfficialUrl,
  getSafeSources,
  localizeList,
  localizeText,
} from '../lib/schemeHelpers';

interface ResultsViewProps {
  language: Lang;
  copy: UiStrings;
  results: SchemeResult[];
  schemesById: Map<string, ExtendedScheme>;
  disclaimer: string;
  explanation: string;
  explanationLoading: boolean;
  explanationError: string;
  isSpeaking: boolean;
  onSpeakExplanation: () => void;
  onStopSpeaking: () => void;
  onRetryExplanation: () => void;
  onAnswerMissing: (fields: string[]) => void;
  onOpenChecklist: () => void;
  onEditProfile: () => void;
}

export function ResultsView({
  language,
  copy,
  results,
  schemesById,
  disclaimer,
  explanation,
  explanationLoading,
  explanationError,
  isSpeaking,
  onSpeakExplanation,
  onStopSpeaking,
  onRetryExplanation,
  onAnswerMissing,
  onOpenChecklist,
  onEditProfile,
}: ResultsViewProps) {
  const eligible = results.filter((r) => r.status === 'eligible');
  const maybe = results.filter((r) => r.status === 'maybe');

  const renderSchemeCard = (res: SchemeResult, isMaybe: boolean) => {
    const scheme = schemesById.get(res.schemeId);
    if (!scheme) return null;

    const name = localizeText(scheme.name, language);
    const benefit = localizeText(scheme.benefit, language);
    const notes = localizeText(scheme.notes, language);
    const documents = localizeList(scheme.documents, language);
    const officialUrl = getOfficialUrl(scheme);
    const sources = getSafeSources(scheme);
    const listCheck = localizeText(res.listCheck ?? scheme.listCheck, language);
    const toConfirmItems = (res.toConfirm ?? []).map((t) => localizeText(t, language)).filter(Boolean);
    const passedReasons = (res.passed ?? []).map((r) => localizeText(r.reason, language)).filter(Boolean);
    const failedReasons = (res.failed ?? []).map((r) => localizeText(r.reason, language)).filter(Boolean);
    const unknownItems = res.unknown ?? [];
    const missingFields = Array.from(
      new Set(unknownItems.flatMap((u) => u.missingFields ?? []))
    );

    return (
      <article
        key={res.schemeId}
        className="rounded-3xl bg-white border border-[#E0D7C5] p-5 flex flex-col gap-4"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <div
              className={`inline-flex items-center gap-1.5 text-xs font-bold mb-1.5 ${
                isMaybe ? 'text-[#7A4B08]' : 'text-[#1E5F3E]'
              }`}
            >
              {isMaybe ? (
                <HelpCircle className="w-4 h-4 shrink-0" />
              ) : (
                <CheckCircle2 className="w-4 h-4 shrink-0" />
              )}
              <span>{isMaybe ? copy.maybeHeading : copy.eligibleHeading}</span>
            </div>
            <h3 className="text-lg sm:text-xl font-bold text-[#13203A] leading-snug">{name}</h3>
          </div>
        </div>

        <p className="text-base text-[#13203A] leading-relaxed">{benefit}</p>

        {passedReasons.length > 0 && (
          <div className="pt-2 border-t border-[#E0D7C5]">
            <h4 className="text-sm font-bold text-[#13203A] mb-2">{copy.whyYouQualify}</h4>
            <ul className="space-y-1.5 text-sm text-[#13203A]">
              {passedReasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-[#1E5F3E] shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isMaybe && failedReasons.length > 0 && (
          <div className="pt-2 border-t border-[#E0D7C5]">
            <h4 className="text-sm font-bold text-[#7A4B08] mb-2">{copy.notMetLabel}</h4>
            <ul className="space-y-1.5 text-sm text-[#4A5568]">
              {failedReasons.map((r, i) => (
                <li key={i} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-[#C4631F] shrink-0 mt-0.5" />
                  <span>{r}</span>
                </li>
              ))}
            </ul>
          </div>
        )}

        {isMaybe && (unknownItems.length > 0 || missingFields.length > 0) && (
          <div className="rounded-2xl bg-[#FDF3DF] border border-[#E8833A]/35 p-3.5">
            <div className="text-sm font-bold text-[#7A4B08] mb-1.5">{copy.missingToAnswer}</div>
            {unknownItems.length > 0 ? (
              <ul className="space-y-1 text-sm text-[#13203A] list-disc pl-5">
                {unknownItems.map((u, idx) => (
                  <li key={idx}>{localizeText(u.reason, language)}</li>
                ))}
              </ul>
            ) : (
              <div className="text-sm text-[#13203A]">
                {missingFields.map((f) => getFieldLabel(f, language)).join(' · ')}
              </div>
            )}
            {missingFields.length > 0 && (
              <button
                type="button"
                onClick={() => onAnswerMissing(missingFields)}
                className="mt-3 min-h-[44px] px-4 rounded-xl bg-[#13203A] text-[#FAF7F0] text-sm font-semibold inline-flex items-center gap-1.5 cursor-pointer"
              >
                <span>{copy.answerMoreBtn}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            )}
          </div>
        )}

        {documents.length > 0 && (
          <div className="pt-2 border-t border-[#E0D7C5]">
            <h4 className="text-sm font-bold text-[#13203A] mb-2">{copy.documentsNeeded}</h4>
            <ul className="space-y-1 text-sm text-[#4A5568] list-disc pl-5">
              {documents.map((doc, idx) => (
                <li key={idx}>{doc}</li>
              ))}
            </ul>
          </div>
        )}

        {(listCheck || toConfirmItems.length > 0 || notes) && (
          <div className="space-y-2 pt-2 border-t border-[#E0D7C5]">
            {listCheck && (
              <div className="rounded-2xl bg-[#FAF7F0] p-3 text-sm text-[#13203A] flex items-start gap-2">
                <Info className="w-4 h-4 text-[#C4631F] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">{copy.gentleReminder}: </span>
                  <span>{listCheck}</span>
                </div>
              </div>
            )}
            {toConfirmItems.length > 0 && (
              <div className="rounded-2xl bg-[#FAF7F0] p-3 text-sm text-[#13203A] flex items-start gap-2">
                <AlertCircle className="w-4 h-4 text-[#7A4B08] shrink-0 mt-0.5" />
                <div>
                  <span className="font-bold">{copy.toConfirmLabel}: </span>
                  <ul className="mt-1 space-y-1 list-disc pl-4">
                    {toConfirmItems.map((itemText, idx) => (
                      <li key={idx}>{itemText}</li>
                    ))}
                  </ul>
                </div>
              </div>
            )}
            {notes && (
              <p className="text-xs text-[#4A5568] leading-relaxed px-1">
                <span className="font-semibold text-[#13203A]">{copy.notesLabel}: </span>
                {notes}
              </p>
            )}
          </div>
        )}

        {(officialUrl || sources.length > 0) && (
          <div className="pt-1 mt-auto space-y-2">
            {officialUrl && (
              <a
                href={officialUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="min-h-[48px] w-full sm:w-auto px-4 py-2.5 rounded-2xl bg-[#F1ECE1] hover:bg-[#E7E0D1] text-[#13203A] font-semibold text-sm inline-flex items-center justify-center gap-2 transition-colors"
              >
                <span>{copy.officialWebsite}</span>
                <ExternalLink className="w-4 h-4 shrink-0" />
              </a>
            )}
            {sources.length > 0 && (
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[#4A5568] px-1">
                <span className="font-medium">{copy.sourcesLabel}:</span>
                {sources.map((src, idx) => (
                  <a
                    key={src}
                    href={src}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline hover:text-[#13203A] inline-flex items-center gap-1"
                  >
                    <span>
                      {(() => {
                        try {
                          return new URL(src).hostname.replace(/^www\./, '');
                        } catch {
                          return `Source ${idx + 1}`;
                        }
                      })()}
                    </span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            )}
          </div>
        )}
      </article>
    );
  };

  return (
    <div className="w-full max-w-5xl mx-auto px-4 sm:px-6 py-5 pb-12">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#13203A]">{copy.resultsTitle}</h1>
          <p className="text-sm text-[#4A5568] mt-1 tabular-nums">
            {eligible.length} {copy.eligibleHeading}
            {maybe.length > 0 && (
              <>
                <span className="mx-2" aria-hidden="true">·</span>
                {maybe.length} {copy.maybeHeading}
              </>
            )}
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onEditProfile}
            className="min-h-[48px] px-4 rounded-2xl bg-white border border-[#E0D7C5] text-sm font-semibold text-[#13203A] hover:border-[#13203A]/40 cursor-pointer whitespace-nowrap"
          >
            {copy.navProfile}
          </button>
          <button
            type="button"
            onClick={onOpenChecklist}
            className="min-h-[48px] px-4 rounded-2xl bg-[#E8833A] hover:bg-[#D4722A] text-sm font-bold text-[#13203A] flex items-center gap-2 cursor-pointer whitespace-nowrap"
          >
            <ClipboardList className="w-4 h-4" />
            <span>{copy.openChecklistBtn}</span>
          </button>
        </div>
      </div>

      {/* Spoken AI Explanation Box */}
      <section className="rounded-3xl bg-[#13203A] text-[#FAF7F0] p-5 mb-6">
        <div className="flex items-start justify-between gap-3 mb-2">
          <h2 className="text-base font-bold text-[#FAF7F0]">{copy.spokenSummaryTitle}</h2>
          {explanation && !explanationLoading && (
            <button
              type="button"
              onClick={isSpeaking ? onStopSpeaking : onSpeakExplanation}
              className="min-h-[42px] px-3.5 rounded-xl bg-[#E8833A] text-[#13203A] text-sm font-bold flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              {isSpeaking ? <VolumeX className="w-4 h-4" /> : <Volume2 className="w-4 h-4" />}
              <span className="whitespace-nowrap">{isSpeaking ? copy.stopSpeaking : copy.speakAgain}</span>
            </button>
          )}
        </div>

        {explanationLoading ? (
          <div className="flex items-center gap-2 text-sm text-[#FAF7F0]/85 py-2">
            <Loader2 className="w-4 h-4 animate-spin text-[#E8833A]" />
            <span>{copy.loadingSummary}</span>
          </div>
        ) : explanationError ? (
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-sm text-[#FAF7F0]/90">
            <span>{explanationError}</span>
            <button
              type="button"
              onClick={onRetryExplanation}
              className="min-h-[40px] px-3.5 rounded-xl bg-white/15 hover:bg-white/25 text-white font-semibold flex items-center gap-1.5 shrink-0 cursor-pointer self-start sm:self-auto"
            >
              <RotateCcw className="w-3.5 h-3.5" />
              <span>{copy.retrySummary}</span>
            </button>
          </div>
        ) : (
          <p className="text-base leading-relaxed text-[#FAF7F0]/95">{explanation}</p>
        )}
      </section>

      {/* Eligible Schemes */}
      <section className="mb-8">
        <h2 className="text-xl font-bold text-[#13203A] mb-3">
          {copy.eligibleHeading}{' '}
          <span className="text-[#4A5568] font-normal tabular-nums">({eligible.length})</span>
        </h2>

        {eligible.length === 0 ? (
          <div className="rounded-3xl bg-white border border-[#E0D7C5] p-6 text-center">
            <p className="text-base text-[#4A5568]">{copy.noEligible}</p>
            <button
              type="button"
              onClick={onEditProfile}
              className="mt-4 min-h-[48px] px-5 rounded-2xl bg-[#13203A] text-[#FAF7F0] font-bold text-sm cursor-pointer"
            >
              {copy.reviewProfileBtn}
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {eligible.map((item) => renderSchemeCard(item, false))}
          </div>
        )}
      </section>

      {/* Maybe Schemes */}
      {maybe.length > 0 && (
        <section className="mb-8">
          <h2 className="text-xl font-bold text-[#13203A] mb-3">
            {copy.maybeHeading}{' '}
            <span className="text-[#4A5568] font-normal tabular-nums">({maybe.length})</span>
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-stretch">
            {maybe.map((item) => renderSchemeCard(item, true))}
          </div>
        </section>
      )}

      {/* Prominent Disclaimer from schemes.json */}
      {disclaimer && (
        <footer className="rounded-2xl bg-[#F1ECE1] border border-[#E0D7C5] p-4 flex items-start gap-2.5 text-sm text-[#13203A]">
          <Info className="w-5 h-5 text-[#C4631F] shrink-0 mt-0.5" />
          <div>
            <span className="font-bold">{copy.disclaimerLabel}: </span>
            <span>{disclaimer}</span>
          </div>
        </footer>
      )}
    </div>
  );
}
