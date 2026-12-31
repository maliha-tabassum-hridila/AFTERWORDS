import { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { ChevronDown } from 'lucide-react';
import { SkyBackground } from './SkyBackground';
import { FlyingPlane } from './FlyingPlane';
import { PaperPlane } from './PaperPlane';
import type { AppRoute } from '../types/afterwords';

interface LandingPageProps {
  onNavigate: (route: AppRoute) => void;
}

function StepIllustrationWrite() {
  return (
    <svg viewBox="0 0 180 128" fill="none" className="h-28 w-40" aria-hidden="true">
      <rect x="28" y="16" width="112" height="96" rx="3" fill="#F7EBD5" stroke="#D8C8AD" strokeWidth="1.2" />
      <path d="M46 40H118M46 56H112M46 72H122M46 88H92" stroke="#253B56" strokeOpacity="0.22" strokeWidth="1.5" strokeLinecap="round" />
      <path d="M118 28L150 60L106 104L96 106L98 96L118 28Z" fill="#253B56" fillOpacity="0.06" />
      {/* Fountain pen diagonal */}
      <g transform="translate(116 74) rotate(-42)">
        <rect x="-4" y="-34" width="8" height="36" rx="2" fill="#253B56" />
        <path d="M-4 2L0 14L4 2H-4Z" fill="#F5C98A" stroke="#253B56" strokeWidth="0.9" />
        <line x1="0" y1="2" x2="0" y2="10" stroke="#253B56" strokeWidth="0.8" />
      </g>
    </svg>
  );
}

function StepIllustrationFold() {
  return (
    <svg viewBox="0 0 180 128" fill="none" className="h-28 w-40" aria-hidden="true">
      <path d="M36 96L90 18L144 96L90 80L36 96Z" fill="#FCF6E8" stroke="#D8C8AD" strokeWidth="1.2" />
      <path d="M90 18V80" stroke="#609CCB" strokeWidth="1.3" strokeDasharray="4 4" />
      <path d="M90 18L60 88L90 80" fill="#F7EBD5" stroke="#253B56" strokeOpacity="0.18" strokeWidth="1" />
      <path d="M90 18L120 88L90 80" fill="#EFE0C6" stroke="#253B56" strokeOpacity="0.18" strokeWidth="1" />
      <path d="M26 70C38 56 54 50 66 52" stroke="#609CCB" strokeWidth="1.2" strokeDasharray="3 3" strokeLinecap="round" />
      <path d="M62 47L68 52L61 56" stroke="#609CCB" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function StepIllustrationFind() {
  return (
    <svg viewBox="0 0 180 128" fill="none" className="h-28 w-40" aria-hidden="true">
      <ellipse cx="90" cy="96" rx="68" ry="18" fill="#A9D5F5" fillOpacity="0.28" />
      <path d="M24 88C52 68 78 66 108 74C132 58 152 62 162 84" stroke="#609CCB" strokeOpacity="0.35" strokeWidth="1.2" strokeLinecap="round" />
      <path d="M18 92C52 84 74 58 98 46" stroke="#253B56" strokeOpacity="0.28" strokeWidth="1.2" strokeDasharray="3 5" strokeLinecap="round" />
      <g transform="translate(88 20) rotate(-6) scale(0.45)">
        <path d="M150 18L10 38L52 49L150 18Z" fill="#FBF2E1" stroke="#253B56" strokeOpacity="0.22" strokeWidth="1.6" />
        <path d="M150 18L52 49L61 81L150 18Z" fill="#DFCEAF" stroke="#253B56" strokeOpacity="0.22" strokeWidth="1.6" />
        <path d="M150 18L70 55L114 78L150 18Z" fill="#FFFDF7" stroke="#253B56" strokeOpacity="0.22" strokeWidth="1.6" />
      </g>
      <circle cx="136" cy="30" r="9" fill="#F5C98A" fillOpacity="0.58" />
    </svg>
  );
}

export function LandingPage({ onNavigate }: LandingPageProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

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

  const scrollToAbout = () => {
    const el = document.getElementById('about');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative w-full">
      {/* HERO — Full-viewport animated sky */}
      <section className="relative flex min-h-screen w-full flex-col items-center justify-center overflow-hidden px-5 pt-20 pb-20 sm:px-8">
        <SkyBackground variant="hero" />

        {/* Closer ambient foreground paper airplanes */}
        <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
          <FlyingPlane
            id="hero-plane-left"
            xPercent={14}
            yPercent={32}
            scale={0.92}
            rotation={-14}
            floatDuration={8.5}
            floatDelay={-1}
            variant="cream"
            parallaxOffset={parallax}
          />
          <FlyingPlane
            id="hero-plane-right"
            xPercent={85}
            yPercent={28}
            scale={0.78}
            rotation={-18}
            floatDuration={9.8}
            floatDelay={-4}
            variant="sunset"
            parallaxOffset={parallax}
          />
          <div className="hidden lg:block">
            <FlyingPlane
              id="hero-plane-low"
              xPercent={78}
              yPercent={68}
              scale={1.08}
              rotation={-9}
              floatDuration={7.6}
              floatDelay={-2.5}
              variant="cloud"
              parallaxOffset={parallax}
            />
          </div>
        </div>

        {/* Centerpiece Hero Content */}
        <div className="relative z-10 mx-auto flex max-w-3xl flex-col items-center text-center">
          <motion.p
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
            className="font-hand text-2xl sm:text-3xl text-[#253B56]/85"
          >
            Your words deserve somewhere to go.
          </motion.p>

          <motion.h1
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
            className="mt-4 font-serif text-[#253B56] leading-[1.06] tracking-[-0.015em] [text-wrap:balance]"
            style={{ fontSize: 'clamp(2.75rem, 6.2vw, 5rem)' }}
          >
            Somewhere,
            <br />
            someone will understand.
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mt-6 max-w-xl text-base sm:text-lg leading-relaxed text-[#253B56]/85"
          >
            Write what you never sent. Fold it into a plane. Let it find someone who needs to read it.
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.34, ease: [0.16, 1, 0.3, 1] }}
            className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4 w-full sm:w-auto"
          >
            <button
              type="button"
              onClick={() => onNavigate('write')}
              className="cursor-pointer w-full sm:w-auto min-w-[196px] rounded-sm bg-[#253B56] px-8 py-3.5 text-xs sm:text-sm font-medium tracking-[0.12em] text-[#F8FAFC] shadow-[0_12px_28px_-10px_rgba(37,59,86,0.45)] transition-all hover:bg-[#1B2C41] hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
            >
              SEND A PLANE
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="cursor-pointer w-full sm:w-auto min-w-[196px] rounded-sm border border-[#253B56]/30 bg-[#FCF6E8]/78 backdrop-blur-[2px] px-8 py-3.5 text-xs sm:text-sm font-medium tracking-[0.12em] text-[#253B56] transition-all hover:bg-[#FCF6E8] hover:border-[#253B56]/55 hover:-translate-y-0.5 active:translate-y-0 whitespace-nowrap"
            >
              CATCH A PLANE
            </button>
          </motion.div>
        </div>

        {/* Scroll Indicator */}
        <motion.button
          type="button"
          onClick={scrollToAbout}
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 1, delay: 0.7 }}
          aria-label="Scroll to learn more about AFTERWORDS"
          className="cursor-pointer absolute bottom-7 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-1 text-xs font-medium tracking-[0.12em] text-[#253B56]/70 transition-colors hover:text-[#253B56]"
        >
          <span>Scroll</span>
          <ChevronDown className="h-4 w-4 animate-bounce" aria-hidden="true" />
        </motion.button>
      </section>

      {/* ABOUT SECTION — Editorial warm paper band */}
      <section
        id="about"
        className="relative z-10 bg-[#FCF6E8] px-5 py-24 sm:px-8 sm:py-32"
      >
        <div className="mx-auto max-w-5xl">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-12 lg:items-center lg:gap-16">
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-5"
            >
              <p className="text-xs font-medium tracking-[0.14em] text-[#56657A]">
                About AFTERWORDS
              </p>
              <h2 className="mt-4 font-serif text-3xl sm:text-4xl lg:text-[2.75rem] leading-[1.15] text-[#253B56] [text-wrap:balance]">
                A quiet sky for the things we carry unspoken.
              </h2>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, amount: 0.3 }}
              transition={{ duration: 0.7, delay: 0.1, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-7 space-y-5 text-base sm:text-[1.0625rem] leading-[1.8] text-[#3E5166]"
            >
              <p>
                Most of us keep drafts we never press send on: apologies that arrived too late, gratitude we felt too shy to speak aloud, quiet hopes meant for no particular inbox.
              </p>
              <p>
                AFTERWORDS removes the audience. There are no public profiles, no follower counts, no hearts to chase, and no feed asking you to perform. Every letter is written anonymously, folded by hand into paper, and released into a shared sky where a stranger can happen upon it by chance.
              </p>
              <p className="font-hand text-2xl sm:text-[1.75rem] leading-snug text-[#253B56] pt-2">
                No name required. No reply expected. Just honesty given room to breathe.
              </p>
            </motion.div>
          </div>
        </div>
      </section>

      {/* HOW IT WORKS — Three illustrated editorial steps */}
      <section
        id="how-it-works"
        className="relative z-10 border-y border-[#253B56]/10 bg-[#F7EBD5] px-5 py-24 sm:px-8 sm:py-32"
      >
        <div className="mx-auto max-w-5xl">
          <div className="max-w-xl">
            <p className="text-xs font-medium tracking-[0.14em] text-[#56657A]">
              How it works
            </p>
            <h2 className="mt-4 font-serif text-3xl sm:text-4xl leading-[1.16] text-[#253B56] [text-wrap:balance]">
              Three gentle steps from your desk to the horizon.
            </h2>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-12 md:grid-cols-3 md:gap-10">
            {[
              {
                num: '01',
                title: 'Write your unsent words.',
                copy: 'Take as long as you need on a quiet sheet of cream paper. Add a title or mood if it helps, or leave the page bare.',
                illustration: <StepIllustrationWrite />,
              },
              {
                num: '02',
                title: 'Fold and release your plane.',
                copy: 'Watch your letter crease into a paper airplane right in front of you. When it feels ready, let the wind carry it away.',
                illustration: <StepIllustrationFold />,
              },
              {
                num: '03',
                title: 'Someone, somewhere, finds your letter.',
                copy: 'Up to five planes can be caught each day. A stranger may read yours, keep it close, or send a short anonymous reply back.',
                illustration: <StepIllustrationFind />,
              },
            ].map((step, index) => (
              <motion.article
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.25 }}
                transition={{
                  duration: 0.65,
                  delay: index * 0.1,
                  ease: [0.16, 1, 0.3, 1],
                }}
                className="flex flex-col border-t border-[#253B56]/15 pt-7"
              >
                <span className="font-serif text-lg tabular-nums text-[#609CCB]">
                  {step.num}
                </span>
                <div className="my-5 flex items-center">{step.illustration}</div>
                <h3 className="font-serif text-2xl leading-snug text-[#253B56]">
                  {step.title}
                </h3>
                <p className="mt-3 text-sm sm:text-[0.95rem] leading-[1.75] text-[#3E5166]">
                  {step.copy}
                </p>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* FINAL EMOTIONAL CLOSING */}
      <section className="relative overflow-hidden px-5 py-28 sm:px-8 sm:py-36">
        <SkyBackground variant="calm" />
        <div className="relative z-10 mx-auto flex max-w-2xl flex-col items-center text-center">
          <div className="gentle-bob mb-8">
            <PaperPlane className="h-16 w-28" variant="sunset" shadow />
          </div>
          <h2 className="font-serif text-4xl sm:text-5xl leading-[1.12] text-[#253B56] [text-wrap:balance]">
            Not every letter needs an address.
          </h2>
          <p className="mt-5 max-w-lg text-base sm:text-lg leading-relaxed text-[#253B56]/80">
            Leave something lighter behind today, or step outside and see whose words happen to drift past.
          </p>
          <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
            <button
              type="button"
              onClick={() => onNavigate('write')}
              className="cursor-pointer min-w-[186px] rounded-sm bg-[#253B56] px-8 py-3.5 text-xs sm:text-sm font-medium tracking-[0.12em] text-[#F8FAFC] transition-all hover:bg-[#1B2C41] whitespace-nowrap"
            >
              SEND A PLANE
            </button>
            <button
              type="button"
              onClick={() => onNavigate('explore')}
              className="cursor-pointer min-w-[186px] rounded-sm border border-[#253B56]/30 bg-[#FCF6E8]/80 px-8 py-3.5 text-xs sm:text-sm font-medium tracking-[0.12em] text-[#253B56] transition-colors hover:bg-[#FCF6E8] whitespace-nowrap"
            >
              CATCH A PLANE
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
