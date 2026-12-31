import { useId } from 'react';

interface PaperPlaneProps {
  className?: string;
  variant?: 'cloud' | 'cream' | 'sunset';
  shadow?: boolean;
  /** Tilt of the underside shading for distant vs foreground planes */
  distant?: boolean;
  ariaHidden?: boolean;
}

/**
 * Custom 2.5D folded-paper airplane rendered with layered origami facets,
 * warm cream paper gradients, crisp crease highlights, and directional cast shadow.
 */
export function PaperPlane({
  className = 'w-20 h-14',
  variant = 'cream',
  shadow = true,
  distant = false,
  ariaHidden = true,
}: PaperPlaneProps) {
  const uid = useId().replace(/:/g, '');

  const palette = {
    cloud: {
      topWingStart: '#FFFFFF',
      topWingEnd: '#EEF4FA',
      farWingStart: '#F5F9FD',
      farWingEnd: '#DDE8F3',
      keelLight: '#D5E1EC',
      keelDark: '#B3C6D9',
      foldEdge: 'rgba(255,255,255,0.92)',
      stroke: 'rgba(37,59,86,0.16)',
    },
    cream: {
      topWingStart: '#FFFDF7',
      topWingEnd: '#F5E8CE',
      farWingStart: '#FBF2E1',
      farWingEnd: '#E5D3B3',
      keelLight: '#DFCEAF',
      keelDark: '#BEA886',
      foldEdge: 'rgba(255,253,248,0.9)',
      stroke: 'rgba(37,59,86,0.18)',
    },
    sunset: {
      topWingStart: '#FFF9ED',
      topWingEnd: '#F6DFBC',
      farWingStart: '#FBEBD1',
      farWingEnd: '#E6C99E',
      keelLight: '#DCBC8D',
      keelDark: '#BE9868',
      foldEdge: 'rgba(255,248,232,0.92)',
      stroke: 'rgba(37,59,86,0.18)',
    },
  }[variant];

  return (
    <svg
      viewBox="0 0 160 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-hidden={ariaHidden}
      role={ariaHidden ? undefined : 'img'}
    >
      <defs>
        <linearGradient id={`${uid}-top`} x1="15" y1="30" x2="150" y2="18" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.topWingStart} />
          <stop offset="100%" stopColor={palette.topWingEnd} />
        </linearGradient>
        <linearGradient id={`${uid}-far`} x1="12" y1="12" x2="148" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.farWingStart} />
          <stop offset="100%" stopColor={palette.farWingEnd} />
        </linearGradient>
        <linearGradient id={`${uid}-keel`} x1="48" y1="42" x2="146" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.keelLight} />
          <stop offset="100%" stopColor={palette.keelDark} />
        </linearGradient>
        <linearGradient id={`${uid}-inner`} x1="48" y1="62" x2="96" y2="52" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor={palette.keelDark} stopOpacity="0.88" />
          <stop offset="100%" stopColor={palette.farWingEnd} stopOpacity="0.7" />
        </linearGradient>
        {shadow && (
          <filter id={`${uid}-shadow`} x="-20%" y="-20%" width="140%" height="165%">
            <feDropShadow
              dx={distant ? '0' : '2'}
              dy={distant ? '5' : '11'}
              stdDeviation={distant ? '3.5' : '7'}
              floodColor="#253B56"
              floodOpacity={distant ? '0.14' : '0.22'}
            />
          </filter>
        )}
      </defs>

      <g filter={shadow ? `url(#${uid}-shadow)` : undefined}>
        {/* Far (upper/rear) wing */}
        <path
          d="M150 18L10 38L52 49L150 18Z"
          fill={`url(#${uid}-far)`}
          stroke={palette.stroke}
          strokeWidth={distant ? '0.45' : '0.65'}
          strokeLinejoin="round"
        />

        {/* Deep underside keel valley */}
        <path
          d="M150 18L52 49L61 81L150 18Z"
          fill={`url(#${uid}-keel)`}
          stroke={palette.stroke}
          strokeWidth={distant ? '0.4' : '0.6'}
          strokeLinejoin="round"
        />

        {/* Inner folded pocket flap */}
        <path
          d="M61 81L86 60L70 55L61 81Z"
          fill={`url(#${uid}-inner)`}
          stroke={palette.stroke}
          strokeWidth={distant ? '0.35' : '0.5'}
          strokeLinejoin="round"
        />

        {/* Near (foreground) crisp wing */}
        <path
          d="M150 18L70 55L114 78L150 18Z"
          fill={`url(#${uid}-top)`}
          stroke={palette.stroke}
          strokeWidth={distant ? '0.45' : '0.7'}
          strokeLinejoin="round"
        />

        {/* Subtle spine highlight along the leading fold */}
        {!distant && (
          <>
            <path
              d="M149 18.6L70.5 54.6"
              stroke={palette.foldEdge}
              strokeWidth="1.2"
              strokeLinecap="round"
            />
            <path
              d="M149 18.6L52.6 48.6"
              stroke={palette.foldEdge}
              strokeWidth="0.8"
              strokeOpacity="0.65"
              strokeLinecap="round"
            />
            {/* Delicate handwritten letter ink lines faintly visible inside the wing */}
            <path
              d="M42 38.5L68 35M46 42.5L65 40"
              stroke="#609CCB"
              strokeOpacity="0.16"
              strokeWidth="0.9"
              strokeLinecap="round"
            />
          </>
        )}
      </g>
    </svg>
  );
}
