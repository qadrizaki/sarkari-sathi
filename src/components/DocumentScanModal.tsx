import { useRef, useState } from 'react';
import { Camera, Upload, X, Check, ShieldCheck, Loader2, AlertCircle } from 'lucide-react';
import type { Lang, Profile } from '../lib/checkEligibility';
import type { UiStrings } from '../lib/i18n';
import { coerceFieldValue, formatProfileValue, getFieldLabel } from '../lib/schemeHelpers';

interface ScanSuggestion {
  field: string;
  value: unknown;
  evidence: string;
}

interface DocumentScanModalProps {
  open: boolean;
  language: Lang;
  copy: UiStrings;
  validFields: string[];
  profileFieldDescriptions: Record<string, string>;
  onClose: () => void;
  onApply: (updates: Profile) => void;
}

async function compressImageToBase64(file: File): Promise<{ base64: string; mimeType: string }> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error('Could not read file'));
    reader.onload = () => {
      const dataUrl = typeof reader.result === 'string' ? reader.result : '';
      if (!dataUrl) {
        reject(new Error('Empty image'));
        return;
      }
      const img = new Image();
      img.onerror = () => {
        const splitIdx = dataUrl.indexOf(',');
        const mime = file.type === 'image/png' || file.type === 'image/webp' ? file.type : 'image/jpeg';
        resolve({ base64: splitIdx >= 0 ? dataUrl.slice(splitIdx + 1) : dataUrl, mimeType: mime });
      };
      img.onload = () => {
        const maxSide = 1280;
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height));
        const width = Math.max(1, Math.round(img.width * scale));
        const height = Math.max(1, Math.round(img.height * scale));
        const canvas = document.createElement('canvas');
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        if (!ctx) {
          const splitIdx = dataUrl.indexOf(',');
          resolve({ base64: splitIdx >= 0 ? dataUrl.slice(splitIdx + 1) : dataUrl, mimeType: 'image/jpeg' });
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);
        const compressed = canvas.toDataURL('image/jpeg', 0.82);
        const splitIdx = compressed.indexOf(',');
        resolve({
          base64: splitIdx >= 0 ? compressed.slice(splitIdx + 1) : compressed,
          mimeType: 'image/jpeg',
        });
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  });
}

export function DocumentScanModal({
  open,
  language,
  copy,
  validFields,
  profileFieldDescriptions,
  onClose,
  onApply,
}: DocumentScanModalProps) {
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState('');
  const [documentType, setDocumentType] = useState('');
  const [note, setNote] = useState('');
  const [suggestions, setSuggestions] = useState<ScanSuggestion[]>([]);
  const [selectedFields, setSelectedFields] = useState<Set<string>>(new Set());
  const [hasScanned, setHasScanned] = useState(false);

  if (!open) return null;

  const resetState = () => {
    setScanning(false);
    setError('');
    setDocumentType('');
    setNote('');
    setSuggestions([]);
    setSelectedFields(new Set());
    setHasScanned(false);
  };

  const handleClose = () => {
    resetState();
    onClose();
  };

  const handleFile = async (file: File | undefined) => {
    if (!file) return;
    setScanning(true);
    setError('');
    setSuggestions([]);
    setHasScanned(false);

    try {
      const { base64, mimeType } = await compressImageToBase64(file);
      const response = await fetch('/api/scan-document', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          imageBase64: base64,
          mimeType,
          language,
          validFields,
          profileFieldDescriptions,
        }),
      });
      const data = await response.json();
      if (!response.ok) {
        setError(data?.error || copy.scanNoResults);
        return;
      }

      const found: ScanSuggestion[] = Array.isArray(data?.suggestions) ? data.suggestions : [];
      setDocumentType(typeof data?.documentType === 'string' ? data.documentType : '');
      setNote(typeof data?.note === 'string' ? data.note : '');
      setSuggestions(found);
      setSelectedFields(new Set(found.map((s) => s.field)));
      setHasScanned(true);
    } catch {
      setError(copy.scanNoResults);
    } finally {
      setScanning(false);
      if (cameraInputRef.current) cameraInputRef.current.value = '';
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const toggleField = (field: string) => {
    setSelectedFields((prev) => {
      const next = new Set(prev);
      if (next.has(field)) next.delete(field);
      else next.add(field);
      return next;
    });
  };

  const handleApplySelected = () => {
    const updates: Profile = {};
    for (const s of suggestions) {
      if (selectedFields.has(s.field)) {
        const coerced = coerceFieldValue(s.field, s.value);
        if (coerced !== undefined) {
          updates[s.field] = coerced;
        }
      }
    }
    onApply(updates);
    handleClose();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-[#13203A]/60 backdrop-blur-xs"
      role="dialog"
      aria-modal="true"
      aria-labelledby="scan-modal-title"
      onClick={handleClose}
    >
      <div
        className="w-full max-w-lg max-h-[90dvh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#FAF7F0] text-[#13203A] p-5 sm:p-6 shadow-2xl border border-[#E0D7C5]"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="w-10 h-1.5 rounded-full bg-[#D5CBB7] mx-auto mb-4 sm:hidden" aria-hidden="true" />

        <div className="flex items-start justify-between gap-4 mb-3">
          <div>
            <h2 id="scan-modal-title" className="text-xl font-bold text-[#13203A]">
              {copy.scanModalTitle}
            </h2>
            <p className="text-sm text-[#4A5568] mt-1">{copy.scanModalSubtitle}</p>
          </div>
          <button
            type="button"
            onClick={handleClose}
            aria-label={copy.close}
            className="min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center hover:bg-[#F1ECE1] cursor-pointer shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl bg-[#F1ECE1] border border-[#E0D7C5] p-3.5 text-sm text-[#13203A] mb-4">
          <ShieldCheck className="w-5 h-5 text-[#1E5F3E] shrink-0 mt-0.5" />
          <span>{copy.scanPrivacyBanner}</span>
        </div>

        <input
          ref={cameraInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          capture="environment"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />
        <input
          ref={galleryInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          className="hidden"
          onChange={(e) => void handleFile(e.target.files?.[0])}
        />

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-4">
          <button
            type="button"
            disabled={scanning}
            onClick={() => cameraInputRef.current?.click()}
            className="min-h-[54px] rounded-2xl bg-[#E8833A] hover:bg-[#D4722A] text-[#13203A] font-bold px-4 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Camera className="w-5 h-5" />
            <span className="whitespace-nowrap">{copy.takePhotoBtn}</span>
          </button>
          <button
            type="button"
            disabled={scanning}
            onClick={() => galleryInputRef.current?.click()}
            className="min-h-[54px] rounded-2xl bg-white border border-[#13203A]/25 hover:border-[#13203A] text-[#13203A] font-semibold px-4 py-3 flex items-center justify-center gap-2 transition-colors cursor-pointer disabled:opacity-60"
          >
            <Upload className="w-5 h-5" />
            <span className="whitespace-nowrap">{copy.uploadPhotoBtn}</span>
          </button>
        </div>

        {scanning && (
          <div className="py-8 flex flex-col items-center justify-center text-center gap-3">
            <Loader2 className="w-8 h-8 text-[#E8833A] animate-spin" />
            <p className="text-base font-semibold text-[#13203A]">{copy.scanningText}</p>
          </div>
        )}

        {error && (
          <div className="rounded-2xl bg-[#FCEFE4] border border-[#E8833A]/50 p-4 flex items-start gap-2.5 text-sm text-[#13203A] mb-4">
            <AlertCircle className="w-5 h-5 text-[#C4631F] shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}

        {hasScanned && !scanning && (
          <div className="space-y-3">
            {(documentType || note) && (
              <div className="text-sm text-[#4A5568]">
                {documentType && <span className="font-bold text-[#13203A]">{documentType}</span>}
                {documentType && note && <span className="mx-1.5" aria-hidden="true">·</span>}
                {note && <span>{note}</span>}
              </div>
            )}

            {suggestions.length === 0 ? (
              <p className="text-sm text-[#4A5568] bg-white rounded-2xl border border-[#E0D7C5] p-4">
                {copy.scanNoResults}
              </p>
            ) : (
              <>
                <p className="text-sm font-semibold text-[#13203A]">{copy.scanConfirmHint}</p>
                <div className="space-y-2">
                  {suggestions.map((s) => {
                    const checked = selectedFields.has(s.field);
                    return (
                      <button
                        key={s.field}
                        type="button"
                        onClick={() => toggleField(s.field)}
                        className={`w-full text-left rounded-2xl p-3.5 border flex items-start gap-3 transition-colors cursor-pointer min-h-[56px] ${
                          checked
                            ? 'bg-[#EAF4EE] border-[#1E5F3E]'
                            : 'bg-white border-[#E0D7C5] hover:border-[#13203A]/40'
                        }`}
                      >
                        <span
                          className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 mt-0.5 border ${
                            checked
                              ? 'bg-[#1E5F3E] border-[#1E5F3E] text-white'
                              : 'bg-white border-[#9CA3AF]'
                          }`}
                        >
                          {checked && <Check className="w-4 h-4" />}
                        </span>
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-[#13203A]">
                            {getFieldLabel(s.field, language)}:{' '}
                            <span className="font-bold tabular-nums">
                              {formatProfileValue(s.field, s.value, language, copy.yes, copy.no)}
                            </span>
                          </div>
                          {s.evidence && <div className="text-xs text-[#4A5568] mt-0.5">{s.evidence}</div>}
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="flex items-center gap-3 pt-2">
                  <button
                    type="button"
                    onClick={handleApplySelected}
                    disabled={selectedFields.size === 0}
                    className="flex-1 min-h-[50px] rounded-2xl bg-[#13203A] hover:bg-[#1E3259] text-[#FAF7F0] font-bold px-4 py-3 cursor-pointer disabled:opacity-50"
                  >
                    {copy.applySelectedBtn}
                  </button>
                  <button
                    type="button"
                    onClick={handleClose}
                    className="min-h-[50px] rounded-2xl bg-[#F1ECE1] hover:bg-[#E7E0D1] text-[#13203A] font-semibold px-4 py-3 cursor-pointer"
                  >
                    {copy.cancelBtn}
                  </button>
                </div>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
