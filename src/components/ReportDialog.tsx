import { useState } from 'react';
import { motion } from 'framer-motion';
import { X } from 'lucide-react';

interface ReportDialogProps {
  targetType: 'letter' | 'reply';
  onCancel: () => void;
  onSubmit: (reason: string) => Promise<void>;
}

const REPORT_REASONS = [
  'Contains personal information (phone, address, email)',
  'Harassment, hate, or abusive content',
  'Spam or unrelated promotion',
  'Self-harm or urgent safety concern',
];

export function ReportDialog({ targetType, onCancel, onSubmit }: ReportDialogProps) {
  const [selectedReason, setSelectedReason] = useState(REPORT_REASONS[0]);
  const [note, setNote] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);
    const reason = note.trim() ? `${selectedReason}: ${note.trim()}` : selectedReason;
    try {
      await onSubmit(reason);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit report right now.');
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[#1B2C41]/45 backdrop-blur-[2px] px-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="report-dialog-title"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.97, y: 8 }}
        transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
        className="paper-surface relative w-full max-w-md rounded-[3px] p-6 sm:p-8"
      >
        <button
          type="button"
          onClick={onCancel}
          aria-label="Close report dialog"
          className="cursor-pointer absolute right-4 top-4 rounded-sm p-1.5 text-[#56657A] hover:bg-[#253B56]/8 hover:text-[#253B56]"
        >
          <X className="h-4 w-4" />
        </button>

        <h3 id="report-dialog-title" className="font-serif text-2xl text-[#253B56]">
          Report this {targetType}
        </h3>
        <p className="mt-2 text-sm leading-relaxed text-[#3E5166]">
          Reports are anonymous and help keep AFTERWORDS safe and gentle for everyone.
        </p>

        <form onSubmit={handleSubmit} className="mt-5 space-y-3">
          <fieldset className="space-y-2">
            <legend className="sr-only">Reason for reporting</legend>
            {REPORT_REASONS.map((reason) => (
              <label
                key={reason}
                className="flex cursor-pointer items-start gap-2.5 rounded-sm p-2 text-sm text-[#223044] transition-colors hover:bg-[#253B56]/5"
              >
                <input
                  type="radio"
                  name="report-reason"
                  value={reason}
                  checked={selectedReason === reason}
                  onChange={() => setSelectedReason(reason)}
                  className="mt-0.5 accent-[#253B56]"
                />
                <span>{reason}</span>
              </label>
            ))}
          </fieldset>

          <div>
            <label htmlFor="report-note" className="block text-xs font-medium text-[#56657A]">
              Additional details (optional)
            </label>
            <textarea
              id="report-note"
              rows={2}
              maxLength={200}
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="Briefly describe the issue…"
              className="mt-1.5 w-full rounded-sm border border-[#D8C8AD] bg-[#FCF6E8]/70 px-3 py-2 text-sm text-[#223044] placeholder:text-[#56657A]/60 focus:border-[#253B56] focus:outline-none"
            />
          </div>

          {error && (
            <p role="alert" className="text-xs font-medium text-[#8C2F1E]">
              {error}
            </p>
          )}

          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="button"
              onClick={onCancel}
              className="cursor-pointer rounded-sm px-4 py-2 text-sm font-medium text-[#56657A] hover:text-[#253B56]"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={submitting}
              className="cursor-pointer rounded-sm bg-[#253B56] px-5 py-2 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#1B2C41] disabled:opacity-60"
            >
              {submitting ? 'Sending…' : 'Submit Report'}
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
}
