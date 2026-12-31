import { useCallback, useEffect, useMemo, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { SkyBackground } from './SkyBackground';
import { FlyingPlane } from './FlyingPlane';
import { PaperPlane } from './PaperPlane';
import { LetterReader } from './LetterReader';
import { EmptyState } from './EmptyState';
import { repository } from '../lib/repository';
import { hashSeed } from '../lib/utils';
import {
  AfterwordsError,
  DAILY_READ_LIMIT,
  type AppRoute,
  type DailyReadStatus,
  type ReadableLetter,
  type SkyPlaneSummary,
} from '../types/afterwords';

interface ExploreSkyPageProps {
  onNavigate: (route: AppRoute) => void;
  refreshToken: number;
}

const PLANE_SLOTS = [
  { x: 20, y: 31, scale: 0.96, rotation: -12, variant: 'cream' as const },
  { x: 52, y: 24, scale: 0.84, rotation: -6, variant: 'cloud' as const },
  { x: 80, y: 34, scale: 1.04, rotation: -16, variant: 'sunset' as const },
  { x: 28, y: 58, scale: 1.08, rotation: -9, variant: 'cloud' as const },
  { x: 64, y: 52, scale: 0.9, rotation: -14, variant: 'cream' as const },
  { x: 82, y: 69, scale: 0.82, rotation: -11, variant: 'cream' as const },
  { x: 16, y: 74, scale: 0.78, rotation: -7, variant: 'sunset' as const },
  { x: 46, y: 72, scale: 0.95, rotation: -15, variant: 'cloud' as const },
];

export function ExploreSkyPage({ onNavigate, refreshToken }: ExploreSkyPageProps) {
  const [planes, setPlanes] = useState<SkyPlaneSummary[]>([]);
  const [status, setStatus] = useState<DailyReadStatus>({
    readsUsed: 0,
    dailyLimit: DAILY_READ_LIMIT,
    readDate: '',
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [catchingId, setCatchingId] = useState<string | null>(null);
  const [activeLetter, setActiveLetter] = useState<ReadableLetter | null>(null);
  const [limitBanner, setLimitBanner] = useState<string | null>(null);
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  const loadSky = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [skyPlanes, readStatus] = await Promise.all([
        repository.getSkyPlanes(),
        repository.getDailyReadStatus(),
      ]);
      setPlanes(skyPlanes);
      setStatus(readStatus);
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : 'We could not load the sky right now. Please try again.'
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadSky();
  }, [loadSky, refreshToken]);

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced) return;

    let rafId = 0;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => setParallax({ x: nx, y: ny }));
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
    };
  }, []);

  const placedPlanes = useMemo(() => {
    return planes.slice(0, PLANE_SLOTS.length).map((plane, idx) => {
      const slot = PLANE_SLOTS[idx];
      const seed = hashSeed(plane.id);
      const jitterX = ((seed % 7) - 3) * 0.9;
      const jitterY = (((seed >> 3) % 7) - 3) * 0.8;
      return {
        plane,
        x: slot.x + jitterX,
        y: slot.y + jitterY,
        scale: slot.scale,
        rotation: slot.rotation + ((seed % 5) - 2),
        variant: slot.variant,
        duration: 6.5 + (seed % 4),
        delay: -((seed % 6) * 0.9),
      };
    });
  }, [planes]);

  const limitReached = status.readsUsed >= status.dailyLimit;

  const handleCatch = async (planeId: string) => {
    if (catchingId || activeLetter) return;
    setLimitBanner(null);

    const target = planes.find((p) => p.id === planeId);
    if (limitReached && target && !target.alreadyReadToday) {
      setLimitBanner(
        'The sky is quiet for today. Come back tomorrow. There are more stories waiting.'
      );
      return;
    }

    setCatchingId(planeId);

    try {
      const [result] = await Promise.all([
        repository.openLetter(planeId),
        new Promise((resolve) => window.setTimeout(resolve, 680)),
      ]);
      setStatus(result.status);
      setPlanes((prev) =>
        prev.map((p) => (p.id === planeId ? { ...p, alreadyReadToday: true } : p))
      );
      setActiveLetter(result.letter);
    } catch (err) {
      if (err instanceof AfterwordsError && err.code === 'DAILY_LIMIT_REACHED') {
        setLimitBanner(err.message);
      } else {
        setError(err instanceof Error ? err.message : 'Unable to unfold this letter right now.');
      }
    } finally {
      setCatchingId(null);
    }
  };

  const handleToggleSave = async (letterId: string, shouldSave: boolean) => {
    await repository.toggleSaveLetter(letterId, shouldSave);
    setPlanes((prev) =>
      prev.map((p) => (p.id === letterId ? { ...p, isSaved: shouldSave } : p))
    );
  };

  const handleSubmitReply = async (letterId: string, body: string) => {
    await repository.submitReply(letterId, body);
  };

  const handleReport = async (letterId: string, reason: string) => {
    await repository.reportContent('letter', letterId, reason);
    setPlanes((prev) => prev.filter((p) => p.id !== letterId));
    setActiveLetter(null);
  };

  const hasSamplePlanes = planes.some((p) => p.isSample);

  return (
    <div className="relative min-h-screen w-full overflow-hidden pt-16">
      <SkyBackground variant="explore" />

      {/* Reader overlay mode */}
      <AnimatePresence mode="wait">
        {activeLetter ? (
          <div key="reader-view" className="relative z-20 pt-4 pb-16">
            <LetterReader
              letter={activeLetter}
              backLabel="Back to Sky"
              onBack={() => setActiveLetter(null)}
              onToggleSave={handleToggleSave}
              onSubmitReply={handleSubmitReply}
              onReport={handleReport}
            />
          </div>
        ) : (
          <motion.div
            key="sky-view"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.35 }}
            className="relative z-10 flex min-h-[calc(100vh-4rem)] flex-col"
          >
            {/* Subtle Sky Header */}
            <div className="mx-auto flex w-full max-w-6xl flex-col items-center px-5 pt-8 text-center sm:px-8">
              <p className="font-hand text-2xl text-[#253B56]/80">
                Choose a plane drifting past
              </p>
              <h1 className="mt-1 font-serif text-3xl sm:text-4xl text-[#253B56]">
                The shared sky
              </h1>
              <p className="mt-2 text-xs sm:text-sm font-medium text-[#253B56]/75 tabular-nums">
                {status.readsUsed} of {status.dailyLimit} planes discovered today
                {hasSamplePlanes && repository.mode === 'demo' && (
                  <span> · Sample demo planes</span>
                )}
              </p>
            </div>

            {/* Catching center-approach animation overlay */}
            <AnimatePresence>
              {catchingId && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="pointer-events-none fixed inset-0 z-30 flex items-center justify-center bg-[#A9D5F5]/20 backdrop-blur-[1px]"
                >
                  <motion.div
                    initial={{ scale: 0.7, y: 40, x: -30, rotate: -18 }}
                    animate={{ scale: 1.55, y: 0, x: 0, rotate: -4 }}
                    transition={{ duration: 0.68, ease: [0.16, 1, 0.3, 1] }}
                    className="flex flex-col items-center"
                  >
                    <PaperPlane className="h-32 w-56 sm:h-40 sm:w-64" variant="cream" shadow />
                    <span className="mt-4 font-serif text-xl text-[#253B56]">
                      Unfolding letter…
                    </span>
                  </motion.div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Open Sky Interactive Field */}
            <div className="relative mx-auto flex-1 w-full max-w-6xl min-h-[540px] sm:min-h-[600px] px-4 py-10">
              {loading && (
                <div className="flex h-[420px] flex-col items-center justify-center text-center">
                  <div className="gentle-bob">
                    <PaperPlane className="h-14 w-24 opacity-80" variant="cloud" />
                  </div>
                  <p className="mt-4 text-sm font-medium text-[#253B56]/75">
                    Looking up at the sky…
                  </p>
                </div>
              )}

              {!loading && error && (
                <div className="flex h-[440px] items-center justify-center">
                  <EmptyState
                    tone="sky"
                    title="The wind shifted for a moment."
                    description={error}
                    actionLabel="Try Again"
                    onAction={loadSky}
                    secondaryLabel="Back to Home"
                    onSecondaryAction={() => onNavigate('home')}
                  />
                </div>
              )}

              {!loading && !error && planes.length === 0 && (
                <div className="flex h-[440px] items-center justify-center">
                  <EmptyState
                    tone="sky"
                    title="No planes are drifting through right now."
                    description="The horizon is completely still. Fold the first letter of the day and let it begin its journey."
                    actionLabel="Send a Plane"
                    onAction={() => onNavigate('write')}
                    secondaryLabel="Back to Home"
                    onSecondaryAction={() => onNavigate('home')}
                  />
                </div>
              )}

              {!loading && !error && planes.length > 0 && (
                <>
                  {/* If daily limit is reached, display serene message while letting user re-read caught letters */}
                  {limitReached && (
                    <div className="mx-auto mb-6 max-w-lg rounded-sm bg-[#FCF6E8]/92 px-6 py-5 text-center shadow-sm">
                      <h2 className="font-serif text-2xl text-[#253B56]">
                        The sky is quiet for today.
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#3E5166]">
                        Come back tomorrow. There are more stories waiting. You can still reopen the planes you caught today or visit your saved letters.
                      </p>
                    </div>
                  )}

                  {limitBanner && !limitReached && (
                    <p
                      role="status"
                      className="mx-auto mb-6 max-w-md rounded-sm bg-[#FCF6E8]/92 px-5 py-3 text-center text-sm text-[#253B56] shadow-sm"
                    >
                      {limitBanner}
                    </p>
                  )}

                  {/* Desktop/Tablet open sky scatter */}
                  <div className="hidden sm:block relative h-[520px] md:h-[580px] w-full">
                    {placedPlanes.map(({ plane, x, y, scale, rotation, variant, duration, delay }) => {
                      const canOpen = !limitReached || plane.alreadyReadToday;
                      return (
                        <FlyingPlane
                          key={plane.id}
                          id={plane.id}
                          xPercent={x}
                          yPercent={y}
                          scale={scale}
                          rotation={rotation}
                          floatDuration={duration}
                          floatDelay={delay}
                          variant={variant}
                          interactive
                          disabled={Boolean(catchingId) || !canOpen}
                          alreadyRead={plane.alreadyReadToday}
                          sublabel={
                            plane.alreadyReadToday
                              ? 'Caught today'
                              : plane.mood
                                ? plane.mood
                                : undefined
                          }
                          label={
                            plane.alreadyReadToday
                              ? 'Reopen this letter caught today'
                              : 'Catch this paper airplane to read an anonymous letter'
                          }
                          onSelect={handleCatch}
                          parallaxOffset={parallax}
                        />
                      );
                    })}
                  </div>

                  {/* Mobile touch-friendly sky grid (no awkward overlap, clear tap targets) */}
                  <div className="sm:hidden grid grid-cols-2 gap-4 py-4">
                    {placedPlanes.map(({ plane, variant }) => {
                      const canOpen = !limitReached || plane.alreadyReadToday;
                      return (
                        <button
                          key={plane.id}
                          type="button"
                          onClick={() => handleCatch(plane.id)}
                          disabled={Boolean(catchingId) || !canOpen}
                          className={`cursor-pointer flex min-h-[126px] flex-col items-center justify-center rounded-sm bg-[#FCF6E8]/45 px-3 py-5 text-center backdrop-blur-[2px] transition-all active:scale-[0.98] disabled:opacity-50 ${
                            plane.alreadyReadToday ? 'opacity-70' : ''
                          }`}
                        >
                          <div className="gentle-bob">
                            <PaperPlane className="h-12 w-20" variant={variant} shadow />
                          </div>
                          <span className="mt-2.5 text-xs font-medium text-[#253B56]">
                            {plane.alreadyReadToday ? 'Read again' : 'Catch this one'}
                          </span>
                          {plane.mood && (
                            <span className="mt-0.5 text-[11px] text-[#3E5166]">
                              {plane.mood}
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
