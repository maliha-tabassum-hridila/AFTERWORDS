import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { PaperPlane } from './PaperPlane';
import { soundFX } from '../lib/sound';
import type { AppRoute } from '../types/afterwords';

interface PlaneReleaseAnimationProps {
  onSendAnother: () => void;
  onNavigate: (route: AppRoute) => void;
}

/**
 * Diagonal soaring ascent into the clouds, leaving a delicate wind trail,
 * followed by the quiet confirmation message once the letter is safely saved.
 */
export function PlaneReleaseAnimation({
  onSendAnother,
  onNavigate,
}: PlaneReleaseAnimationProps) {
  const [released, setReleased] = useState(false);

  useEffect(() => {
    soundFX.playPlaneRelease();
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const timer = window.setTimeout(() => setReleased(true), prefersReduced ? 120 : 1850);
    return () => window.clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex min-h-[70vh] w-full flex-col items-center justify-center overflow-hidden px-5 py-16">
      {/* Flight Path Animation */}
      {!released && (
        <div className="pointer-events-none relative h-[360px] w-full max-w-4xl overflow-visible" aria-hidden="true">
          {/* Tapered wind trail SVG */}
          <svg
            viewBox="0 0 800 360"
            className="absolute inset-0 h-full w-full"
            fill="none"
          >
            <motion.path
              d="M210 270 Q390 210 530 132 T740 24"
              stroke="rgba(255, 253, 246, 0.72)"
              strokeWidth="2.5"
              strokeLinecap="round"
              strokeDasharray="6 8"
              initial={{ pathLength: 0, opacity: 0 }}
              animate={{ pathLength: 1, opacity: [0, 0.85, 0.35, 0] }}
              transition={{ duration: 1.85, ease: [0.22, 1, 0.36, 1] }}
            />
          </svg>

          {/* Ascending plane shrinking into clouds */}
          <motion.div
            initial={{ x: '-22vw', y: '18vh', scale: 1.15, rotate: -10, opacity: 1 }}
            animate={{
              x: ['-22vw', '-6vw', '16vw', '36vw'],
              y: ['18vh', '8vh', '-14vh', '-34vh'],
              scale: [1.15, 0.96, 0.48, 0.16],
              rotate: [-10, -18, -22, -26],
              opacity: [1, 1, 0.85, 0],
            }}
            transition={{ duration: 1.85, ease: [0.25, 0.9, 0.35, 1] }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2"
          >
            <PaperPlane className="h-32 w-56 sm:h-36 sm:w-64" variant="cream" shadow />
          </motion.div>
        </div>
      )}

      {/* Confirmation Message */}
      {released && (
        <motion.div
          initial={{ opacity: 0, y: 18 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.75, ease: [0.16, 1, 0.3, 1] }}
          className="relative z-10 mx-auto flex max-w-lg flex-col items-center text-center"
        >
          <div className="gentle-bob mb-6 opacity-90">
            <PaperPlane className="h-12 w-20" variant="cloud" distant />
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl leading-[1.14] text-[#253B56] [text-wrap:balance]">
            Your words are out there now.
          </h2>
          <p className="mt-4 text-base sm:text-lg leading-relaxed text-[#253B56]/80">
            Somewhere in the world, someone might find them.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-3.5 w-full sm:w-auto">
            <button
              type="button"
              onClick={onSendAnother}
              className="cursor-pointer w-full sm:w-auto min-w-[172px] rounded-sm bg-[#253B56] px-7 py-3 text-sm font-medium tracking-[0.06em] text-[#F8FAFC] transition-all hover:bg-[#1B2C41] whitespace-nowrap"
            >
              Send Another
            </button>
            <button
              type="button"
              onClick={() => onNavigate('home')}
              className="cursor-pointer w-full sm:w-auto min-w-[172px] rounded-sm border border-[#253B56]/30 bg-[#FCF6E8]/80 px-7 py-3 text-sm font-medium text-[#253B56] transition-colors hover:bg-[#FCF6E8] whitespace-nowrap"
            >
              Back to Home
            </button>
          </div>
        </motion.div>
      )}
    </div>
  );
}
