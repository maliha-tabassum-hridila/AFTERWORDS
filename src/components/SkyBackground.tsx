import { useEffect, useState } from 'react';
import { CloudLayer } from './CloudLayer';
import { PaperPlane } from './PaperPlane';

interface SkyBackgroundProps {
  /** Intensity of foreground clouds & distant ambient planes */
  variant?: 'hero' | 'explore' | 'calm';
  /** Optional class override for positioning */
  className?: string;
}

const DUST_PARTICLES = [
  { left: '11%', top: '24%', size: 3, dur: '15s', delay: '-2s' },
  { left: '26%', top: '58%', size: 2.5, dur: '18s', delay: '-6s' },
  { left: '38%', top: '18%', size: 3.5, dur: '14s', delay: '-4s' },
  { left: '53%', top: '42%', size: 2, dur: '16s', delay: '-8s' },
  { left: '66%', top: '29%', size: 3, dur: '19s', delay: '-1s' },
  { left: '78%', top: '64%', size: 2.5, dur: '13s', delay: '-5s' },
  { left: '89%', top: '22%', size: 3.5, dur: '17s', delay: '-9s' },
  { left: '18%', top: '76%', size: 2, dur: '16s', delay: '-3s' },
  { left: '61%', top: '71%', size: 2.5, dur: '20s', delay: '-7s' },
  { left: '44%', top: '67%', size: 2, dur: '15s', delay: '-11s' },
];

/**
 * Full-viewport atmospheric sky canvas with moving cloud layers,
 * warm golden-hour sunlight diffusion, drifting dust motes, and distant paper airplanes.
 */
export function SkyBackground({ variant = 'hero', className = '' }: SkyBackgroundProps) {
  const [parallax, setParallax] = useState({ x: 0, y: 0 });

  useEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReduced || variant === 'calm') return;

    let rafId = 0;
    const handleMove = (e: PointerEvent) => {
      if (e.pointerType !== 'mouse') return;
      const nx = (e.clientX / window.innerWidth - 0.5) * 2;
      const ny = (e.clientY / window.innerHeight - 0.5) * 2;
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => {
        setParallax({ x: nx, y: ny });
      });
    };

    window.addEventListener('pointermove', handleMove, { passive: true });
    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('pointermove', handleMove);
    };
  }, [variant]);

  const skyGradient =
    variant === 'calm'
      ? 'linear-gradient(180deg, #7FB4DF 0%, #A9D5F5 48%, #DDD9EC 84%, #F4E6D8 100%)'
      : 'linear-gradient(180deg, #609CCB 0%, #86BCE6 34%, #A9D5F5 62%, #D9D6ED 84%, #F6DFBE 100%)';

  return (
    <div
      className={`pointer-events-none absolute inset-0 overflow-hidden select-none ${className}`}
      style={{ background: skyGradient }}
      aria-hidden="true"
    >
      {/* Golden-hour atmospheric sun glow */}
      <div
        className="sun-glow absolute left-1/2 -translate-x-1/2 rounded-full"
        style={{
          bottom: variant === 'hero' ? '-18%' : '-22%',
          width: 'min(92vw, 1100px)',
          height: 'min(62vw, 680px)',
          background:
            'radial-gradient(ellipse at center, rgba(245, 201, 138, 0.58) 0%, rgba(247, 228, 196, 0.34) 36%, rgba(217, 214, 237, 0) 72%)',
          transform: `translate3d(${parallax.x * -10}px, ${parallax.y * -6}px, 0)`,
        }}
      />

      {/* Soft diagonal sun rays */}
      <div
        className="absolute inset-0 opacity-35"
        style={{
          background:
            'linear-gradient(125deg, rgba(255, 248, 232, 0.25) 0%, transparent 32%, rgba(245, 201, 138, 0.16) 52%, transparent 72%)',
        }}
      />

      {/* Distant upper cloud layer */}
      <div
        className="absolute inset-x-[-14%] top-[8%] transition-transform duration-700 ease-out"
        style={{ transform: `translate3d(${parallax.x * -8}px, ${parallax.y * -4}px, 0)` }}
      >
        <CloudLayer variant="high" opacity={variant === 'calm' ? 0.5 : 0.62} className="w-full cloud-drift-slow" />
      </div>

      {/* Streaming wisp clouds for continuous sky motion */}
      {variant !== 'calm' && (
        <>
          <div className="absolute left-0 top-[24%] w-[46vw] min-w-[340px] max-w-[640px] opacity-40 cloud-stream-a">
            <CloudLayer variant="high" opacity={0.85} className="w-full" />
          </div>
          <div
            className="hidden sm:block absolute left-0 top-[44%] w-[42vw] min-w-[320px] max-w-[580px] opacity-30 cloud-stream-b"
            style={{ animationDelay: '-54s' }}
          >
            <CloudLayer variant="mid" opacity={0.8} className="w-full" />
          </div>
        </>
      )}

      {/* Distant tiny ambient paper airplanes */}
      {variant !== 'calm' && (
        <>
          <div
            className="absolute top-[20%] left-0 distant-flight-ltr opacity-70"
            style={
              {
                '--flight-duration': '38s',
                '--flight-delay': '-8s',
              } as React.CSSProperties
            }
          >
            <PaperPlane className="w-8 h-5 md:w-10 md:h-6 opacity-65" variant="cloud" distant />
          </div>
          <div
            className="absolute top-[36%] left-0 distant-flight-rtl opacity-55"
            style={
              {
                '--flight-duration': '46s',
                '--flight-delay': '-21s',
              } as React.CSSProperties
            }
          >
            <PaperPlane className="w-7 h-4 md:w-9 md:h-5 opacity-55" variant="cloud" distant />
          </div>
          <div
            className="hidden md:block absolute top-[54%] left-0 distant-flight-ltr opacity-60"
            style={
              {
                '--flight-duration': '52s',
                '--flight-delay': '-32s',
              } as React.CSSProperties
            }
          >
            <PaperPlane className="w-7 h-4 opacity-50" variant="sunset" distant />
          </div>
        </>
      )}

      {/* Floating warm light / dust motes */}
      <div className="absolute inset-0">
        {DUST_PARTICLES.map((p, idx) => (
          <span
            key={idx}
            className={`dust-mote absolute rounded-full bg-[#FFFDF4] ${idx >= 6 ? 'hidden md:block' : ''}`}
            style={
              {
                left: p.left,
                top: p.top,
                width: `${p.size}px`,
                height: `${p.size}px`,
                '--duration': p.dur,
                '--delay': p.delay,
                boxShadow: '0 0 8px rgba(245, 201, 138, 0.7)',
              } as React.CSSProperties
            }
          />
        ))}
      </div>

      {/* Midground sunlit clouds */}
      <div
        className="absolute inset-x-[-10%] bottom-[12%] transition-transform duration-700 ease-out"
        style={{ transform: `translate3d(${parallax.x * -14}px, ${parallax.y * -8}px, 0)` }}
      >
        <CloudLayer variant="mid" opacity={variant === 'calm' ? 0.52 : 0.78} className="w-full cloud-drift-med" />
      </div>

      {/* Soft horizon cloud bank */}
      <div
        className="absolute inset-x-[-4%] bottom-0"
        style={{ transform: `translate3d(${parallax.x * -5}px, 0, 0)` }}
      >
        <CloudLayer variant="horizon" opacity={variant === 'hero' ? 0.94 : 0.82} className="w-full h-auto" />
      </div>
    </div>
  );
}
