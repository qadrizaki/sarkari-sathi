import { useState } from 'react';
import { Camera, ArrowRight, MessageSquare, Check, Pencil, ShieldCheck } from 'lucide-react';
import type { Lang, Profile } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';
import {
  CORE_FIELDS,
  coerceFieldValue,
  formatProfileValue,
  getFieldLabel,
  getFieldMeta,
} from '../lib/schemeHelpers';

interface ProfileViewProps {
  language: Lang;
  copy: UiStrings;
  profile: Profile;
  profileFields: string[];
  onUpdateField: (field: string, value: unknown) => void;
  onOpenScan: () => void;
  onBackToChat: () => void;
  onCheckSchemes: () => void;
}

export function ProfileView({
  language,
  copy,
  profile,
  profileFields,
  onUpdateField,
  onOpenScan,
  onBackToChat,
  onCheckSchemes,
}: ProfileViewProps) {
  const [editingField, setEditingField] = useState<string | null>(null);
  const [draftText, setDraftText] = useState('');

  const uniqueFields = Array.from(new Set([...CORE_FIELDS, ...profileFields]));
  const coreList = uniqueFields.filter((f) => CORE_FIELDS.includes(f));
  const extraList = uniqueFields.filter((f) => !CORE_FIELDS.includes(f));

  const startEdit = (field: string) => {
    const val = profile[field];
    if (Array.isArray(val)) {
      setDraftText(val.join(', '));
    } else {
      setDraftText(val === undefined || val === null ? '' : String(val));
    }
    setEditingField(field);
  };

  const commitDraft = (field: string) => {
    const coerced = coerceFieldValue(field, draftText);
    onUpdateField(field, coerced);
    setEditingField(null);
  };

  const renderFieldRow = (field: string) => {
    const meta = getFieldMeta(field);
    const val = profile[field];
    const isEditing = editingField === field;
    const display = formatProfileValue(field, val, language, copy.yes, copy.no);
    const isFilled =
      val !== undefined && val !== null && val !== '' && (!Array.isArray(val) || val.length > 0);

    return (
      <div key={field} className="border-b border-[#E0D7C5] last:border-b-0 py-3.5 px-4">
        <div className="flex items-center justify-between gap-3 min-h-[44px]">
          <div className="min-w-0">
            <div className="text-sm font-medium text-[#4A5568]">{getFieldLabel(field, language)}</div>
            <div
              className={`text-base font-bold mt-0.5 tabular-nums ${
                isFilled ? 'text-[#13203A]' : 'text-[#9CA3AF] font-normal'
              }`}
            >
              {isFilled ? display : copy.profileMissing}
            </div>
          </div>

          {meta.type === 'boolean' ? (
            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={() => onUpdateField(field, true)}
                aria-pressed={val === true}
                className={`min-h-[44px] min-w-[56px] px-3 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                  val === true
                    ? 'bg-[#13203A] border-[#13203A] text-[#FAF7F0]'
                    : 'bg-white border-[#E0D7C5] text-[#13203A] hover:border-[#E8833A]'
                }`}
              >
                {copy.yes}
              </button>
              <button
                type="button"
                onClick={() => onUpdateField(field, false)}
                aria-pressed={val === false}
                className={`min-h-[44px] min-w-[56px] px-3 rounded-xl text-sm font-bold border transition-colors cursor-pointer ${
                  val === false
                    ? 'bg-[#13203A] border-[#13203A] text-[#FAF7F0]'
                    : 'bg-white border-[#E0D7C5] text-[#13203A] hover:border-[#E8833A]'
                }`}
              >
                {copy.no}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => (isEditing ? setEditingField(null) : startEdit(field))}
              className="min-h-[44px] px-3 rounded-xl bg-[#F1ECE1] hover:bg-[#E7E0D1] text-sm font-semibold text-[#13203A] flex items-center gap-1.5 shrink-0 cursor-pointer"
            >
              <Pencil className="w-4 h-4" />
              <span>{copy.editField}</span>
            </button>
          )}
        </div>

        {/* Expanded inline editor for select */}
        {isEditing && meta.type === 'select' && meta.options && (
          <div className="mt-3 flex flex-wrap gap-2">
            {meta.options.map((opt) => {
              const selected = String(val ?? '') === opt.value;
              return (
                <button
                  key={opt.value}
                  type="button"
                  onClick={() => {
                    onUpdateField(field, opt.value);
                    setEditingField(null);
                  }}
                  className={`min-h-[44px] px-3.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
                    selected
                      ? 'bg-[#13203A] border-[#13203A] text-[#FAF7F0]'
                      : 'bg-[#FAF7F0] border-[#E0D7C5] text-[#13203A] hover:border-[#E8833A]'
                  }`}
                >
                  {opt.label[language]}
                </button>
              );
            })}
            <button
              type="button"
              onClick={() => {
                onUpdateField(field, undefined);
                setEditingField(null);
              }}
              className="min-h-[44px] px-3 rounded-xl text-sm font-medium text-[#4A5568] hover:bg-[#F1ECE1] cursor-pointer"
            >
              {copy.clear}
            </button>
          </div>
        )}

        {/* Expanded inline editor for number / text / numberArray */}
        {isEditing && (meta.type === 'number' || meta.type === 'text' || meta.type === 'numberArray') && (
          <div className="mt-3 space-y-2.5">
            {meta.type === 'numberArray' && (
              <p className="text-xs text-[#4A5568]">{copy.childrenAgesHint}</p>
            )}
            <div className="flex items-center gap-2">
              <input
                type={meta.type === 'number' ? 'number' : 'text'}
                inputMode={meta.type === 'number' ? 'decimal' : 'text'}
                value={draftText}
                onChange={(e) => setDraftText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    commitDraft(field);
                  }
                }}
                autoFocus
                className="flex-1 min-w-0 min-h-[48px] rounded-xl border border-[#13203A]/30 bg-[#FAF7F0] px-3.5 text-base text-[#13203A] tabular-nums"
              />
              <button
                type="button"
                onClick={() => commitDraft(field)}
                className="min-h-[48px] px-4 rounded-xl bg-[#13203A] text-[#FAF7F0] font-bold text-sm flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Check className="w-4 h-4" />
                <span>{copy.saveField}</span>
              </button>
            </div>
            {meta.options && meta.options.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {meta.options.map((opt) => (
                  <button
                    key={opt.value}
                    type="button"
                    onClick={() => {
                      onUpdateField(field, opt.value);
                      if (opt.value === 'farmer') onUpdateField('isFarmer', true);
                      if (opt.value === 'street vendor') onUpdateField('isStreetVendor', true);
                      if (opt.value === 'artisan') onUpdateField('isTraditionalArtisan', true);
                      setEditingField(null);
                    }}
                    className="min-h-[40px] px-3 rounded-xl bg-[#F1ECE1] hover:bg-[#FCEFE4] text-sm font-medium text-[#13203A] cursor-pointer"
                  >
                    {opt.label[language]}
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>
    );
  };

  return (
    <div className="w-full max-w-3xl mx-auto px-4 sm:px-6 py-5 pb-10">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-3 mb-5">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-[#13203A]">{copy.profileTitle}</h1>
          <p className="text-sm sm:text-base text-[#4A5568] mt-1">{copy.profileSubtitle}</p>
        </div>

        <button
          type="button"
          onClick={onOpenScan}
          className="min-h-[48px] px-4 rounded-2xl bg-white border border-[#13203A]/20 hover:border-[#E8833A] text-sm font-bold text-[#13203A] flex items-center justify-center gap-2 shrink-0 cursor-pointer"
        >
          <Camera className="w-4 h-4 text-[#C4631F]" />
          <span className="whitespace-nowrap">{copy.scanDoc}</span>
        </button>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl bg-[#F1ECE1] border border-[#E0D7C5] p-3.5 text-sm text-[#13203A] mb-5">
        <ShieldCheck className="w-5 h-5 text-[#1E5F3E] shrink-0 mt-0.5" />
        <span>{copy.profileEditHint}</span>
      </div>

      <div className="grid grid-cols-1 gap-5">
        <section className="rounded-3xl bg-white border border-[#E0D7C5] overflow-hidden">
          {coreList.map(renderFieldRow)}
        </section>

        {extraList.length > 0 && (
          <section className="rounded-3xl bg-white border border-[#E0D7C5] overflow-hidden">
            {extraList.map(renderFieldRow)}
          </section>
        )}
      </div>

      <div className="mt-6 flex flex-col sm:flex-row gap-3">
        <button
          type="button"
          onClick={onCheckSchemes}
          className="flex-1 min-h-[56px] rounded-2xl bg-[#E8833A] hover:bg-[#D4722A] text-[#13203A] font-bold text-base px-6 py-3 flex items-center justify-center gap-2 shadow-sm cursor-pointer"
        >
          <span>{copy.checkSchemesBtn}</span>
          <ArrowRight className="w-5 h-5" />
        </button>
        <button
          type="button"
          onClick={onBackToChat}
          className="min-h-[56px] rounded-2xl bg-white border border-[#E0D7C5] hover:border-[#13203A]/40 text-[#13203A] font-semibold text-base px-5 py-3 flex items-center justify-center gap-2 cursor-pointer"
        >
          <MessageSquare className="w-5 h-5" />
          <span>{copy.navChat}</span>
        </button>
      </div>
    </div>
  );
}
