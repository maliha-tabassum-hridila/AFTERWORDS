import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { AlertCircle, AlignLeft, FileText } from 'lucide-react';
import { SkyBackground } from './SkyBackground';
import { PaperPlane } from './PaperPlane';
import { PaperFoldAnimation } from './PaperFoldAnimation';
import { PlaneReleaseAnimation } from './PlaneReleaseAnimation';
import { repository } from '../lib/repository';
import { countWords, detectPossiblePersonalInfo } from '../lib/utils';
import {
  MAX_LETTER_WORDS,
  MAX_TITLE_LENGTH,
  MOOD_OPTIONS,
  type AppRoute,
  type LetterMood,
} from '../types/afterwords';

interface WriteLetterPageProps {
  onNavigate: (route: AppRoute) => void;
  onLetterCreated: () => void;
}

type WriteStep = 'writing' | 'folding' | 'released';

export function WriteLetterPage({ onNavigate, onLetterCreated }: WriteLetterPageProps) {
  const [step, setStep] = useState<WriteStep>('writing');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [mood, setMood] = useState<LetterMood | null>(null);
  const [ruled, setRuled] = useState(true);
  const [validationError, setValidationError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const wordCount = useMemo(() => countWords(body), [body]);
  const overWordLimit = wordCount > MAX_LETTER_WORDS;
  const piiWarning = useMemo(() => detectPossiblePersonalInfo(`${title}\n${body}`), [title, body]);

  const handleStartFold = () => {
    setValidationError(null);
    setSaveError(null);
    if (!body.trim()) {
      setValidationError('Write a few words before folding your letter.');
      return;
    }
    if (overWordLimit) {
      setValidationError(`Please keep your letter within ${MAX_LETTER_WORDS} words.`);
      return;
    }
    setStep('folding');
  };

  const handleRelease = async () => {
    setIsSaving(true);
    setSaveError(null);
    try {
      await repository.createLetter({
        title: title.trim() || undefined,
        body: body.trim(),
        mood,
      });
      onLetterCreated();
      setStep('released');
    } catch (err) {
      setSaveError(
        err instanceof Error
          ? err.message
          : 'We could not release your letter just now. Your draft is safe—please try again.'
      );
    } finally {
      setIsSaving(false);
    }
  };

  const handleSendAnother = () => {
    setTitle('');
    setBody('');
    setMood(null);
    setValidationError(null);
    setSaveError(null);
    setStep('writing');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden pt-20 pb-20">
      <SkyBackground variant={step === 'released' ? 'hero' : 'calm'} />

      <div className="relative z-10 mx-auto max-w-4xl px-4 sm:px-8">
        {step === 'writing' && (
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.65, ease: [0.16, 1, 0.3, 1] }}
            className="flex flex-col items-center"
          >
            {/* Header */}
            <div className="mb-8 flex flex-col items-center text-center">
              <div className="mb-3 opacity-90">
                <PaperPlane className="h-9 w-16" variant="cream" shadow={false} />
              </div>
              <h1 className="font-serif text-3xl sm:text-5xl text-[#253B56] [text-wrap:balance]">
                What have you never said?
              </h1>
              <p className="mt-3 max-w-lg text-sm sm:text-base leading-relaxed text-[#253B56]/80">
                Take your time. Someone out there might need to hear these words.
              </p>
            </div>

            {/* Warm Cream Stationery Sheet */}
            <div className="paper-surface relative w-full max-w-[740px] rounded-[3px] px-6 py-8 sm:px-12 sm:py-12">
              {/* Top Paper Controls */}
              <div className="flex flex-wrap items-center justify-between gap-3 pb-6 border-b border-[#D8C8AD]/70">
                <span className="font-hand text-xl text-[#253B56]/70">
                  Anonymous letter
                </span>

                <div className="flex items-center gap-4 text-xs font-medium text-[#56657A]">
                  <button
                    type="button"
                    onClick={() => setRuled((prev) => !prev)}
                    className="cursor-pointer inline-flex items-center gap-1.5 transition-colors hover:text-[#253B56]"
                    aria-pressed={ruled}
                  >
                    {ruled ? (
                      <AlignLeft className="h-3.5 w-3.5" aria-hidden="true" />
                    ) : (
                      <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                    )}
                    <span>{ruled ? 'Ruled paper' : 'Blank paper'}</span>
                  </button>
                  <span
                    className={`tabular-nums ${overWordLimit ? 'text-[#A03421] font-semibold' : ''}`}
                    aria-live="polite"
                  >
                    {wordCount} / {MAX_LETTER_WORDS} words
                  </span>
                </div>
              </div>

              {/* Optional Title */}
              <div className="mt-6">
                <label htmlFor="letter-title" className="sr-only">
                  Optional letter title
                </label>
                <input
                  id="letter-title"
                  type="text"
                  value={title}
                  maxLength={MAX_TITLE_LENGTH}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Title (optional)"
                  className="w-full border-0 bg-transparent font-serif text-2xl sm:text-3xl text-[#253B56] placeholder:text-[#253B56]/35 focus:outline-none"
                />
              </div>

              {/* Main Letter Body */}
              <div className="mt-5">
                <label htmlFor="letter-body" className="sr-only">
                  Your unsent letter
                </label>
                <textarea
                  id="letter-body"
                  value={body}
                  onChange={(e) => {
                    setBody(e.target.value);
                    if (validationError) setValidationError(null);
                  }}
                  placeholder="Dear stranger, or someone I still think about…"
                  rows={11}
                  className={`w-full resize-y border-0 bg-transparent text-base sm:text-[1.0625rem] leading-[36px] text-[#223044] placeholder:text-[#253B56]/38 focus:outline-none ${
                    ruled ? 'paper-ruled' : ''
                  }`}
                />
              </div>

              {/* Mood Selector */}
              <div className="mt-8 pt-6 border-t border-[#D8C8AD]/70">
                <p className="text-xs font-medium tracking-[0.08em] text-[#56657A]">
                  How does this feel right now? (optional)
                </p>
                <div className="mt-3 flex flex-wrap gap-2" role="group" aria-label="Letter mood">
                  {MOOD_OPTIONS.map((option) => {
                    const selected = mood === option;
                    return (
                      <button
                        key={option}
                        type="button"
                        aria-pressed={selected}
                        onClick={() => setMood(selected ? null : option)}
                        className={`cursor-pointer rounded-sm px-3 py-1.5 text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                          selected
                            ? 'bg-[#253B56] text-[#F8FAFC]'
                            : 'bg-[#253B56]/6 text-[#253B56]/80 hover:bg-[#253B56]/12 hover:text-[#253B56]'
                        }`}
                      >
                        {option}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Privacy / PII Warning */}
              {piiWarning && (
                <div
                  role="status"
                  className="mt-6 flex items-start gap-2.5 rounded-sm bg-[#F5C98A]/25 px-4 py-3 text-xs sm:text-sm text-[#5B4016]"
                >
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                  <p>{piiWarning}</p>
                </div>
              )}

              {/* Validation Error */}
              {validationError && (
                <p role="alert" className="mt-5 text-sm font-medium text-[#8C2F1E]">
                  {validationError}
                </p>
              )}

              {/* Bottom Action Bar */}
              <div className="mt-8 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-4 pt-6 border-t border-[#D8C8AD]/70">
                <p className="text-xs leading-relaxed text-[#56657A] max-w-sm">
                  Please do not include phone numbers, home addresses, passwords, or private names.
                </p>
                <button
                  type="button"
                  onClick={handleStartFold}
                  disabled={overWordLimit}
                  className="cursor-pointer rounded-sm bg-[#253B56] px-8 py-3 text-xs sm:text-sm font-medium tracking-[0.12em] text-[#F8FAFC] shadow-[0_10px_24px_-10px_rgba(37,59,86,0.45)] transition-all hover:bg-[#1B2C41] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-45 disabled:cursor-not-allowed whitespace-nowrap"
                >
                  FOLD MY LETTER
                </button>
              </div>
            </div>
          </motion.div>
        )}

        {step === 'folding' && (
          <PaperFoldAnimation
            title={title}
            body={body}
            mood={mood}
            onRelease={handleRelease}
            onUnfold={() => setStep('writing')}
            isSaving={isSaving}
            saveError={saveError}
          />
        )}

        {step === 'released' && (
          <PlaneReleaseAnimation
            onSendAnother={handleSendAnother}
            onNavigate={onNavigate}
          />
        )}
      </div>
    </div>
  );
}
