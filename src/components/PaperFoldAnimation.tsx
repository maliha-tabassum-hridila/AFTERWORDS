import { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { PaperPlane } from './PaperPlane';
import { soundFX } from '../lib/sound';

interface PaperFoldAnimationProps {
  title: string;
  body: string;
  mood: string | null;
  onRelease: () => void;
  onUnfold: () => void;
  isSaving: boolean;
  saveError: string | null;
}

/**
 * Multi-stage 3D perspective origami folding animation.
 * Stages:
 *  0 — Open letter sheet on desk
 *  1 — Center crease forms down the spine
 *  2 — Top-left and top-right corners fold inward diagonally
 *  3 — Outer dart flanks fold tightly inward toward the center
 *  4 — Sheet folds in half along the keel and morphs into a lifting 2.5D airplane
 *  5 — Airplane hovers with anticipation, ready to release
 */
export function PaperFoldAnimation({
  title,
  body,
  mood,
  onRelease,
  onUnfold,
  isSaving,
  saveError,
}: PaperFoldAnimationProps) {
  const [stage, setStage] = useState<number>(0);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setStage(5);
      return;
    }

    const timers: number[] = [];
    timers.push(
      window.setTimeout(() => {
        setStage(1);
        soundFX.playPaperFold();
      }, 280)
    );
    timers.push(
      window.setTimeout(() => {
        setStage(2);
        soundFX.playPaperFold();
      }, 980)
    );
    timers.push(
      window.setTimeout(() => {
        setStage(3);
        soundFX.playPaperFold();
      }, 1780)
    );
    timers.push(
      window.setTimeout(() => {
        setStage(4);
        soundFX.playPaperFold();
      }, 2560)
    );
    timers.push(
      window.setTimeout(() => {
        setStage(5);
      }, 3320)
    );

    return () => {
      timers.forEach((t) => window.clearTimeout(t));
    };
  }, []);

  const stageCaption = [
    'Smoothing the page…',
    'Creasing the center line…',
    'Folding the top corners…',
    'Shaping the wings…',
    'Lifting from the desk…',
    'Ready to let it go?',
  ][stage];

  const previewLines = body
    .split('\n')
    .filter((l) => l.trim().length > 0)
    .slice(0, 7);

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col items-center px-4 py-8 sm:py-12">
      {/* Folding Stage Viewport */}
      <div className="perspective-stage relative flex h-[340px] sm:h-[400px] w-full max-w-[440px] items-center justify-center">
        {/* Soft cast shadow on desk surface beneath paper */}
        <motion.div
          animate={{
            scale: stage >= 4 ? 0.68 : stage >= 2 ? 0.88 : 1,
            y: stage >= 4 ? 86 : 12,
            opacity: stage >= 4 ? 0.24 : 0.18,
          }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="absolute bottom-6 h-12 w-72 rounded-[50%] bg-[#253B56] blur-2xl"
          aria-hidden="true"
        />

        {/* Physical Folding Paper Sheet (stages 0 -> 4) */}
        <AnimatePresence>
          {stage < 4 && (
            <motion.div
              key="folding-sheet"
              initial={{ opacity: 1, rotateX: 0, scale: 1 }}
              animate={{
                rotateX: stage === 0 ? 0 : stage === 1 ? 16 : stage === 2 ? 26 : 36,
                rotateZ: stage === 3 ? -8 : 0,
                scale: stage === 3 ? 0.74 : stage === 2 ? 0.92 : 1,
                scaleX: stage === 3 ? 0.62 : 1,
                opacity: 1,
              }}
              exit={{
                scaleX: 0.14,
                scaleY: 0.56,
                rotateX: 64,
                rotateZ: -16,
                opacity: 0,
                transition: { duration: 0.45, ease: [0.4, 0, 0.2, 1] },
              }}
              transition={{ duration: 0.68, ease: [0.22, 1, 0.36, 1] }}
              className="preserve-3d relative h-[320px] w-[240px] sm:h-[360px] sm:w-[276px] origin-center"
            >
              {/* Base Cream Paper Sheet */}
              <div
                className="paper-surface absolute inset-0 overflow-hidden rounded-[2px] p-5 sm:p-6 transition-all duration-700"
                style={{
                  clipPath:
                    stage >= 3
                      ? 'polygon(50% 0%, 100% 96%, 50% 82%, 0% 96%)'
                      : stage >= 2
                        ? 'polygon(50% 0%, 100% 34%, 100% 100%, 0% 100%, 0% 34%)'
                        : 'polygon(0% 0%, 100% 0%, 100% 100%, 0% 100%)',
                }}
              >
                {/* Faint written words resting inside the letter */}
                <div
                  className="transition-opacity duration-500"
                  style={{ opacity: stage >= 2 ? 0.26 : stage === 1 ? 0.68 : 0.85 }}
                >
                  {mood && (
                    <p className="text-[9px] tracking-[0.12em] text-[#56657A] uppercase">
                      {mood}
                    </p>
                  )}
                  <p className="mt-1 font-serif text-sm text-[#253B56] line-clamp-2">
                    {title || 'Untitled Letter'}
                  </p>
                  <div className="mt-3 space-y-1.5 text-[10px] leading-relaxed text-[#3E5166]/85">
                    {previewLines.map((line, i) => (
                      <p key={i} className="truncate">
                        {line}
                      </p>
                    ))}
                  </div>
                </div>

                {/* Vertical center crease shadow */}
                <motion.div
                  animate={{ opacity: stage >= 1 ? 1 : 0 }}
                  transition={{ duration: 0.45 }}
                  className="pointer-events-none absolute inset-y-0 left-1/2 w-[3px] -translate-x-1/2"
                  style={{
                    background:
                      'linear-gradient(90deg, rgba(37,59,86,0) 0%, rgba(37,59,86,0.18) 50%, rgba(255,253,245,0.6) 100%)',
                  }}
                />
              </div>

              {/* Left upper corner triangular flap folding inward */}
              <motion.div
                initial={false}
                animate={{
                  opacity: stage >= 2 ? 1 : 0,
                  rotateY: stage >= 2 ? 0 : -155,
                  rotateZ: stage >= 2 ? 0 : -18,
                }}
                transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute left-0 top-0 h-[42%] w-1/2 origin-bottom-right"
                style={{
                  background: 'linear-gradient(135deg, #FCF6E8 0%, #E7D6B8 100%)',
                  clipPath: 'polygon(100% 0%, 0% 82%, 100% 82%)',
                  boxShadow: 'inset -1px -1px 0 rgba(37,59,86,0.12)',
                }}
              />

              {/* Right upper corner triangular flap folding inward */}
              <motion.div
                initial={false}
                animate={{
                  opacity: stage >= 2 ? 1 : 0,
                  rotateY: stage >= 2 ? 0 : 155,
                  rotateZ: stage >= 2 ? 0 : 18,
                }}
                transition={{ duration: 0.6, delay: 0.06, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute right-0 top-0 h-[42%] w-1/2 origin-bottom-left"
                style={{
                  background: 'linear-gradient(225deg, #FBF2E1 0%, #DFCCA9 100%)',
                  clipPath: 'polygon(0% 0%, 100% 82%, 0% 82%)',
                  boxShadow: 'inset 1px -1px 0 rgba(37,59,86,0.14)',
                }}
              />

              {/* Left long dart wing fold (stage 3) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: stage >= 3 ? 0.96 : 0,
                  rotateY: stage >= 3 ? 12 : -140,
                }}
                transition={{ duration: 0.58, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 left-0 w-1/2 origin-right"
                style={{
                  background: 'linear-gradient(125deg, #FFFDF7 0%, #EFE0C4 85%)',
                  clipPath: 'polygon(100% 0%, 18% 95%, 100% 82%)',
                  boxShadow: 'inset -1px 0 0 rgba(37,59,86,0.16)',
                }}
              />

              {/* Right long dart wing fold (stage 3) */}
              <motion.div
                initial={false}
                animate={{
                  opacity: stage >= 3 ? 0.96 : 0,
                  rotateY: stage >= 3 ? -12 : 140,
                }}
                transition={{ duration: 0.58, delay: 0.05, ease: [0.22, 1, 0.36, 1] }}
                className="pointer-events-none absolute inset-y-0 right-0 w-1/2 origin-left"
                style={{
                  background: 'linear-gradient(235deg, #F7EBD5 0%, #DFCCA8 85%)',
                  clipPath: 'polygon(0% 0%, 82% 95%, 0% 82%)',
                  boxShadow: 'inset 1px 0 0 rgba(37,59,86,0.18)',
                }}
              />
            </motion.div>
          )}
        </AnimatePresence>

        {/* Finished Lifting 2.5D Paper Airplane (stage >= 4) */}
        <AnimatePresence>
          {stage >= 4 && (
            <motion.div
              key="folded-airplane"
              initial={{ opacity: 0, scale: 0.62, y: 24, rotate: -34 }}
              animate={{
                opacity: 1,
                scale: stage === 5 ? 1.14 : 1,
                y: stage === 5 ? -18 : -6,
                rotate: stage === 5 ? -11 : -14,
              }}
              transition={{ duration: 0.72, ease: [0.16, 1, 0.3, 1] }}
              className="relative"
            >
              <motion.div
                animate={
                  stage === 5
                    ? {
                        y: [0, -8, 0],
                        rotate: [0, 1.8, -1, 0],
                      }
                    : undefined
                }
                transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}
              >
                <PaperPlane
                  className="h-32 w-56 sm:h-40 sm:w-64"
                  variant="cream"
                  shadow
                />
              </motion.div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Stage Copy & Actions */}
      <div className="mt-4 flex min-h-[124px] flex-col items-center text-center">
        <motion.h2
          key={stageCaption}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.35 }}
          className={`font-serif text-[#253B56] ${
            stage === 5 ? 'text-3xl sm:text-4xl' : 'text-xl sm:text-2xl opacity-80'
          }`}
        >
          {stageCaption}
        </motion.h2>

        {stage === 5 && (
          <motion.div
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, delay: 0.1 }}
            className="mt-6 flex flex-col items-center gap-3"
          >
            {saveError && (
              <p
                role="alert"
                className="mb-1 max-w-md rounded-sm bg-[#FFF3EE] px-4 py-2.5 text-sm text-[#8C2F1E] border border-[#E6B8AA]"
              >
                {saveError}
              </p>
            )}

            <button
              type="button"
              onClick={onRelease}
              disabled={isSaving}
              className="cursor-pointer rounded-sm bg-[#253B56] px-9 py-3.5 text-xs sm:text-sm font-medium tracking-[0.12em] text-[#F8FAFC] shadow-[0_12px_28px_-10px_rgba(37,59,86,0.45)] transition-all hover:bg-[#1B2C41] hover:-translate-y-0.5 active:translate-y-0 disabled:opacity-60 disabled:cursor-wait"
            >
              {isSaving ? 'RELEASING…' : saveError ? 'TRY RELEASING AGAIN' : 'RELEASE INTO THE SKY'}
            </button>

            <button
              type="button"
              onClick={onUnfold}
              disabled={isSaving}
              className="cursor-pointer py-1.5 text-sm font-medium text-[#253B56]/70 underline underline-offset-4 transition-colors hover:text-[#253B56] disabled:opacity-50"
            >
              Unfold and keep editing
            </button>
          </motion.div>
        )}
      </div>
    </div>
  );
}
