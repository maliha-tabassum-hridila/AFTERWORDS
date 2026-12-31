import { motion } from 'framer-motion';
import { PaperPlane } from './PaperPlane';

interface FlyingPlaneProps {
  id: string;
  xPercent: number;
  yPercent: number;
  scale?: number;
  rotation?: number;
  floatDuration?: number;
  floatDelay?: number;
  variant?: 'cloud' | 'cream' | 'sunset';
  label?: string;
  sublabel?: string;
  alreadyRead?: boolean;
  onSelect?: (id: string) => void;
  interactive?: boolean;
  disabled?: boolean;
  parallaxOffset?: { x: number; y: number };
}

/**
 * Interactive or foreground paper airplane gliding gracefully through the sky.
 * Supports hover lift, keyboard focus, and direct touch selection.
 */
export function FlyingPlane({
  id,
  xPercent,
  yPercent,
  scale = 1,
  rotation = -10,
  floatDuration = 7,
  floatDelay = 0,
  variant = 'cream',
  label,
  sublabel,
  alreadyRead = false,
  onSelect,
  interactive = false,
  disabled = false,
  parallaxOffset = { x: 0, y: 0 },
}: FlyingPlaneProps) {
  const driftX = 12 * scale;
  const driftY = 14 * scale;
  const tx = parallaxOffset.x * (16 * scale);
  const ty = parallaxOffset.y * (10 * scale);

  const innerContent = (
    <motion.div
      animate={{
        x: [0, driftX, -driftX * 0.6, 0],
        y: [0, -driftY, driftY * 0.5, 0],
        rotate: [rotation, rotation + 3.5, rotation - 2.5, rotation],
      }}
      transition={{
        duration: floatDuration,
        delay: floatDelay,
        repeat: Infinity,
        ease: 'easeInOut',
      }}
      whileHover={
        interactive && !disabled
          ? {
              scale: 1.12,
              rotate: rotation + 6,
              transition: { duration: 0.25, ease: [0.16, 1, 0.3, 1] },
            }
          : undefined
      }
      whileTap={interactive && !disabled ? { scale: 0.98 } : undefined}
      className="relative flex flex-col items-center"
    >
      <div
        className={`relative transition-all duration-300 ${
          alreadyRead ? 'opacity-65' : 'opacity-100'
        } ${interactive && !disabled ? 'group-hover:drop-shadow-[0_18px_22px_rgba(37,59,86,0.28)]' : ''}`}
      >
        <PaperPlane
          className="w-24 h-14 sm:w-28 sm:h-16 md:w-32 md:h-20"
          variant={variant}
          shadow
          distant={scale < 0.72}
        />
      </div>

      {interactive && (
        <span
          className={`mt-1.5 whitespace-nowrap rounded-sm px-2.5 py-0.5 text-xs font-medium tracking-wide transition-all duration-200 ${
            disabled
              ? 'opacity-0'
              : 'bg-[#FCF6E8]/90 text-[#253B56] shadow-sm opacity-90 sm:opacity-0 sm:translate-y-1 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 sm:group-focus-visible:opacity-100 sm:group-focus-visible:translate-y-0'
          }`}
        >
          {alreadyRead ? 'Read again' : 'Catch this one'}
        </span>
      )}

      {interactive && sublabel && (
        <span className="mt-0.5 whitespace-nowrap text-[11px] font-medium text-[#253B56]/75 opacity-80 sm:opacity-0 sm:group-hover:opacity-100 sm:group-focus-visible:opacity-100 transition-opacity duration-200">
          {sublabel}
        </span>
      )}
    </motion.div>
  );

  return (
    <div
      className="absolute -translate-x-1/2 -translate-y-1/2 transition-transform duration-700 ease-out"
      style={{
        left: `${xPercent}%`,
        top: `${yPercent}%`,
        zIndex: Math.round(scale * 20),
        transform: `translate3d(calc(-50% + ${tx}px), calc(-50% + ${ty}px), 0) scale(${scale})`,
      }}
    >
      {interactive ? (
        <button
          type="button"
          onClick={() => onSelect?.(id)}
          disabled={disabled}
          aria-label={label ?? 'Catch this paper airplane'}
          className="group relative cursor-pointer rounded-lg p-2 focus-visible:outline-2 focus-visible:outline-[#253B56] focus-visible:outline-offset-4 disabled:cursor-default"
        >
          {innerContent}
        </button>
      ) : (
        innerContent
      )}
    </div>
  );
}
