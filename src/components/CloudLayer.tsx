interface CloudLayerProps {
  className?: string;
  opacity?: number;
  variant?: 'high' | 'mid' | 'horizon';
}

/**
 * Soft sculpted atmospheric clouds rendered cleanly with SVG gradients and paths.
 */
export function CloudLayer({
  className = '',
  opacity = 0.85,
  variant = 'mid',
}: CloudLayerProps) {
  if (variant === 'high') {
    return (
      <svg
        viewBox="0 0 1200 220"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ opacity }}
        aria-hidden="true"
        preserveAspectRatio="xMidYMid slice"
      >
        <defs>
          <linearGradient id="cloudHighGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.95" />
            <stop offset="100%" stopColor="#E6F1FA" stopOpacity="0.35" />
          </linearGradient>
        </defs>
        <path
          d="M-40 165C20 120 95 112 162 128C194 94 252 80 302 104C350 70 434 78 470 116C528 106 588 124 624 165H-40Z"
          fill="url(#cloudHighGrad)"
        />
        <path
          d="M660 155C708 112 782 108 830 126C874 78 966 64 1030 98C1092 84 1164 102 1230 155H660Z"
          fill="url(#cloudHighGrad)"
          opacity="0.72"
        />
      </svg>
    );
  }

  if (variant === 'horizon') {
    return (
      <svg
        viewBox="0 0 1440 280"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className={className}
        style={{ opacity }}
        aria-hidden="true"
        preserveAspectRatio="xMidYMax slice"
      >
        <defs>
          <linearGradient id="cloudHorizonGrad" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stopColor="#FFFDF8" stopOpacity="0.92" />
            <stop offset="52%" stopColor="#F5EAE0" stopOpacity="0.72" />
            <stop offset="100%" stopColor="#F8FAFC" stopOpacity="0.98" />
          </linearGradient>
        </defs>
        <path
          d="M-80 280V195C20 142 120 140 205 162C258 102 365 92 442 132C510 88 625 94 690 146C768 110 874 112 945 154C1022 96 1152 86 1234 134C1318 112 1404 128 1520 182V280H-80Z"
          fill="url(#cloudHorizonGrad)"
        />
      </svg>
    );
  }

  return (
    <svg
      viewBox="0 0 1280 260"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      style={{ opacity }}
      aria-hidden="true"
      preserveAspectRatio="xMidYMid slice"
    >
      <defs>
        <linearGradient id="cloudMidGrad" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" stopOpacity="0.96" />
          <stop offset="68%" stopColor="#EEF5FC" stopOpacity="0.7" />
          <stop offset="100%" stopColor="#D9D6ED" stopOpacity="0.2" />
        </linearGradient>
        <linearGradient id="cloudGoldEdge" x1="0" y1="1" x2="1" y2="0">
          <stop offset="0%" stopColor="#F5C98A" stopOpacity="0.28" />
          <stop offset="60%" stopColor="#FFFFFF" stopOpacity="0" />
        </linearGradient>
      </defs>
      <path
        d="M40 210C90 156 178 148 242 168C288 104 396 86 472 132C528 110 606 130 644 176C682 164 734 176 760 210H40Z"
        fill="url(#cloudMidGrad)"
      />
      <path
        d="M40 210C90 156 178 148 242 168C288 104 396 86 472 132C528 110 606 130 644 176C682 164 734 176 760 210H40Z"
        fill="url(#cloudGoldEdge)"
      />
      <path
        d="M780 185C826 136 896 132 946 150C986 98 1068 88 1126 124C1178 106 1236 128 1272 185H780Z"
        fill="url(#cloudMidGrad)"
        opacity="0.78"
      />
    </svg>
  );
}
