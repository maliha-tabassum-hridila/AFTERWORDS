import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ArrowLeft, Bookmark, BookmarkCheck, Flag, MessageSquare } from 'lucide-react';
import { PaperPlane } from './PaperPlane';
import { ReportDialog } from './ReportDialog';
import { formatEditorialDate } from '../lib/utils';
import { soundFX } from '../lib/sound';
import { MAX_REPLY_LENGTH, type ReadableLetter } from '../types/afterwords';

interface LetterReaderProps {
  letter: ReadableLetter;
  backLabel?: string;
  onBack: () => void;
  onToggleSave?: (letterId: string, shouldSave: boolean) => Promise<void>;
  onSubmitReply?: (letterId: string, body: string) => Promise<void>;
  onReport?: (letterId: string, reason: string) => Promise<void>;
  readOnlyOwner?: boolean;
}

export function LetterReader({
  letter,
  backLabel = 'Back to Sky',
  onBack,
  onToggleSave,
  onSubmitReply,
  onReport,
  readOnlyOwner = false,
}: LetterReaderProps) {
  const [saved, setSaved] = useState(letter.isSaved);
  const [savingToggle, setSavingToggle] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const [replyOpen, setReplyOpen] = useState(false);
  const [replyText, setReplyText] = useState('');
  const [hasReplied, setHasReplied] = useState(letter.hasReplied);
  const [sendingReply, setSendingReply] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);
  const [replySuccess, setReplySuccess] = useState(false);

  const [reportOpen, setReportOpen] = useState(false);
  const [reported, setReported] = useState(false);

  useEffect(() => {
    soundFX.playPaperUnfold();
  }, []);

  const handleSaveToggle = async () => {
    if (!onToggleSave || savingToggle) return;
    setSavingToggle(true);
    setSaveError(null);
    const next = !saved;
    try {
      await onToggleSave(letter.id, next);
      setSaved(next);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Unable to update saved status.');
    } finally {
      setSavingToggle(false);
    }
  };

  const handleSendReply = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!onSubmitReply || sendingReply) return;
    const clean = replyText.trim();
    if (!clean) {
      setReplyError('Write a few gentle words before sending.');
      return;
    }
    setSendingReply(true);
    setReplyError(null);
    try {
      await onSubmitReply(letter.id, clean);
      setHasReplied(true);
      setReplySuccess(true);
      setReplyOpen(false);
      setReplyText('');
    } catch (err) {
      setReplyError(err instanceof Error ? err.message : 'Could not send your reply right now.');
    } finally {
      setSendingReply(false);
    }
  };

  const handleReportSubmit = async (reason: string) => {
    if (!onReport) return;
    await onReport(letter.id, reason);
    setReported(true);
    setReportOpen(false);
  };

  const paragraphs = letter.body.split(/\n{2,}|\n/).filter((p) => p.trim().length > 0);
  const canInteractAsReader = !readOnlyOwner && !letter.isOwn;

  return (
    <motion.div
      initial={{ opacity: 0, scaleY: 0.88, y: 24 }}
      animate={{ opacity: 1, scaleY: 1, y: 0 }}
      exit={{ opacity: 0, scaleY: 0.92, y: 16 }}
      transition={{ duration: 0.58, ease: [0.16, 1, 0.3, 1] }}
      className="mx-auto w-full max-w-[720px] px-4 py-6 sm:px-6 sm:py-10 origin-top"
    >
      {/* Top Back Control */}
      <div className="mb-5 flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="cursor-pointer inline-flex items-center gap-2 text-sm font-medium text-[#253B56]/85 transition-colors hover:text-[#253B56]"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          <span>{backLabel}</span>
        </button>

        {letter.isSample && (
          <span className="text-xs text-[#253B56]/70">
            Demo sample letter
          </span>
        )}
      </div>

      {/* Unfolded Cream Stationery Sheet */}
      <article className="paper-surface relative rounded-[3px] px-6 py-9 sm:px-14 sm:py-14">
        {/* Decorative subtle plane mark */}
        <div className="flex items-center justify-between pb-6 border-b border-[#D8C8AD]/70">
          <div className="flex flex-wrap items-center gap-x-2.5 gap-y-1 text-xs font-medium text-[#56657A]">
            {letter.mood && <span>{letter.mood}</span>}
            {letter.mood && <span aria-hidden="true">·</span>}
            <span className="tabular-nums">{formatEditorialDate(letter.createdAt)}</span>
          </div>
          <PaperPlane className="h-7 w-12 opacity-65" variant="cream" shadow={false} />
        </div>

        {/* Letter Title */}
        <h1 className="mt-8 font-serif text-3xl sm:text-4xl leading-[1.18] text-[#253B56] [text-wrap:balance]">
          {letter.title || 'Untitled Letter'}
        </h1>

        {/* Full Letter Body — never truncated */}
        <div className="mt-7 space-y-5 text-base sm:text-[1.09375rem] leading-[1.85] text-[#223044] whitespace-pre-wrap">
          {paragraphs.map((paragraph, index) => (
            <p key={index}>{paragraph}</p>
          ))}
        </div>

        {/* Signature line */}
        <div className="mt-10 flex items-center justify-between pt-6 border-t border-[#D8C8AD]/70">
          <p className="font-hand text-2xl text-[#253B56]/70">
            — Someone under the same sky
          </p>

          {canInteractAsReader && onReport && !reported && (
            <button
              type="button"
              onClick={() => setReportOpen(true)}
              className="cursor-pointer inline-flex items-center gap-1.5 text-xs font-medium text-[#56657A] transition-colors hover:text-[#8C2F1E]"
            >
              <Flag className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Report</span>
            </button>
          )}
          {reported && (
            <span className="text-xs font-medium text-[#56657A]">
              Reported quietly
            </span>
          )}
        </div>

        {/* Reader Response Prompt */}
        {canInteractAsReader && (
          <div className="mt-10 border-t border-[#D8C8AD]/70 pt-8">
            <h2 className="font-serif text-2xl text-[#253B56]">
              Would you like to leave a few words?
            </h2>

            {replySuccess && (
              <p
                role="status"
                className="mt-3 rounded-sm bg-[#A9D5F5]/22 px-4 py-3 text-sm font-medium text-[#253B56]"
              >
                Your words are on their way back. The writer will receive them without ever knowing who sent them.
              </p>
            )}

            {hasReplied && !replySuccess && (
              <p className="mt-2 text-sm text-[#56657A]">
                You already left an anonymous reply on this letter.
              </p>
            )}

            {saveError && (
              <p role="alert" className="mt-3 text-xs font-medium text-[#8C2F1E]">
                {saveError}
              </p>
            )}

            <div className="mt-5 flex flex-wrap items-center gap-3">
              {!hasReplied && onSubmitReply && (
                <button
                  type="button"
                  onClick={() => setReplyOpen((prev) => !prev)}
                  className="cursor-pointer inline-flex items-center gap-2 rounded-sm bg-[#253B56] px-5 py-2.5 text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#1B2C41]"
                >
                  <MessageSquare className="h-4 w-4" aria-hidden="true" />
                  <span>{replyOpen ? 'Close Reply' : 'Leave a Reply'}</span>
                </button>
              )}

              {onToggleSave && (
                <button
                  type="button"
                  onClick={handleSaveToggle}
                  disabled={savingToggle}
                  className={`cursor-pointer inline-flex items-center gap-2 rounded-sm border px-5 py-2.5 text-sm font-medium transition-colors ${
                    saved
                      ? 'border-[#253B56] bg-[#253B56]/8 text-[#253B56]'
                      : 'border-[#253B56]/25 bg-transparent text-[#253B56] hover:bg-[#253B56]/5'
                  }`}
                >
                  {saved ? (
                    <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Bookmark className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span>{saved ? 'Saved' : 'Save This Letter'}</span>
                </button>
              )}

              <button
                type="button"
                onClick={onBack}
                className="cursor-pointer px-3 py-2.5 text-sm font-medium text-[#56657A] transition-colors hover:text-[#253B56]"
              >
                {backLabel}
              </button>
            </div>

            {/* Inline Anonymous Reply Composer */}
            <AnimatePresence>
              {replyOpen && !hasReplied && (
                <motion.form
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: 'auto' }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                  onSubmit={handleSendReply}
                  className="overflow-hidden"
                >
                  <div className="mt-6 rounded-sm border border-[#D8C8AD] bg-[#FCF6E8]/85 p-4 sm:p-5">
                    <label htmlFor="anonymous-reply-input" className="sr-only">
                      Your anonymous reply
                    </label>
                    <textarea
                      id="anonymous-reply-input"
                      rows={3}
                      maxLength={MAX_REPLY_LENGTH}
                      value={replyText}
                      onChange={(e) => {
                        setReplyText(e.target.value);
                        if (replyError) setReplyError(null);
                      }}
                      placeholder="Write something kind. Someone might need it."
                      className="w-full resize-none border-0 bg-transparent text-sm sm:text-base leading-relaxed text-[#223044] placeholder:text-[#56657A]/65 focus:outline-none"
                    />
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3 pt-3 border-t border-[#D8C8AD]/60">
                      <span className="text-xs text-[#56657A] tabular-nums">
                        {replyText.length} / {MAX_REPLY_LENGTH} · Sent anonymously
                      </span>
                      <button
                        type="submit"
                        disabled={sendingReply || !replyText.trim()}
                        className="cursor-pointer rounded-sm bg-[#253B56] px-5 py-2 text-xs sm:text-sm font-medium text-[#F8FAFC] transition-colors hover:bg-[#1B2C41] disabled:opacity-45 disabled:cursor-not-allowed"
                      >
                        {sendingReply ? 'Sending…' : 'Send Anonymous Reply'}
                      </button>
                    </div>
                    {replyError && (
                      <p role="alert" className="mt-2.5 text-xs font-medium text-[#8C2F1E]">
                        {replyError}
                      </p>
                    )}
                  </div>
                </motion.form>
              )}
            </AnimatePresence>
          </div>
        )}
      </article>

      <AnimatePresence>
        {reportOpen && (
          <ReportDialog
            targetType="letter"
            onCancel={() => setReportOpen(false)}
            onSubmit={handleReportSubmit}
          />
        )}
      </AnimatePresence>
    </motion.div>
  );
}
