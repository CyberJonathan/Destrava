type BeamDepth = 'rear' | 'front'

function LighthouseBody() {
  return (
    <svg
      className="lighthouse-body"
      viewBox="0 0 128 128"
      aria-hidden="true"
      focusable="false"
    >
      <g
        fill="#101613"
        stroke="#22c55e"
        strokeLinejoin="round"
        strokeWidth="2.5"
        className="lighthouse-outline"
      >
        <path d="M37 118 Q64 108 91 118 L96 124 H32 Z" />
        <path d="M50 58 H78 L88 111 Q64 119 40 111 Z" />
        <path d="M46 109 H82" fill="none" stroke="#35463a" strokeWidth="2" />
        <path d="M54 63 L58 108 M74 63 L70 108" fill="none" stroke="#1b271f" />
        <path d="M57 83 Q64 79 71 83 V95 H57 Z" fill="#080d0a" />
        <path d="M39 54 H89 V59 H39 Z" />
        <path d="M42 49 V55 M51 49 V54 M77 49 V54 M86 49 V55" fill="none" />
        <path d="M39 49 H89" fill="none" strokeWidth="3" />
        <path d="M47 25 H81 V49 H47 Z" />
        <path d="M42 26 L48 20 H80 L86 26 Z" />
        <path d="M46 22 Q48 11 64 10 Q80 11 82 22 Z" />
        <path d="M64 10 V5" fill="none" strokeWidth="2.5" />
      </g>
    </svg>
  )
}

function LighthouseLens() {
  return (
    <svg
      className="lighthouse-lens"
      viewBox="0 0 128 128"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <linearGradient id="lighthouse-lens-glass" x1="0" y1="0" x2="0" y2="1">
          <stop offset="0" stopColor="#fff5c8" />
          <stop offset="1" stopColor="#d8c17c" />
        </linearGradient>
      </defs>
      <rect
        x="51"
        y="27"
        width="26"
        height="20"
        rx="1"
        fill="url(#lighthouse-lens-glass)"
      />
      <path
        d="M60 27 V47 M68 27 V47 M49 25 V49 M79 25 V49"
        fill="none"
        stroke="#22c55e"
        strokeWidth="3"
        strokeOpacity="0.25"
        className="lighthouse-lens-outline"
      />
    </svg>
  )
}

function LighthouseGlow() {
  return (
    <svg
      className="lighthouse-glow"
      viewBox="0 0 128 128"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <radialGradient id="lighthouse-glow-gradient">
          <stop offset="0" stopColor="#86efac" stopOpacity="0.15" />
          <stop offset="0.45" stopColor="#4ade80" stopOpacity="0.05" />
          <stop offset="1" stopColor="#22c55e" stopOpacity="0" />
        </radialGradient>
      </defs>
      <circle cx="64" cy="37" r="20" fill="url(#lighthouse-glow-gradient)" />
    </svg>
  )
}

function LighthouseBeam({ depth }: { depth: BeamDepth }) {
  return (
    <span
      className={`lighthouse-beam lighthouse-beam--${depth}`}
      aria-hidden="true"
    >
      <svg viewBox="0 0 128 128" focusable="false">
        <defs>
          <linearGradient
            id={`lighthouse-beam-gradient-${depth}`}
            x1="64"
            y1="37"
            x2="190"
            y2="37"
            gradientUnits="userSpaceOnUse"
          >
            <stop offset="0" stopColor="#bbf7d0" stopOpacity="0.45" />
            <stop offset="0.3" stopColor="#4ade80" stopOpacity="0.3" />
            <stop offset="1" stopColor="#22c55e" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <path
          d="M64 37 L190 14 Q202 37 190 60 Z"
          fill={`url(#lighthouse-beam-gradient-${depth})`}
        />
      </svg>
    </span>
  )
}

export default function LighthouseMark() {
  return (
    <span className="lighthouse-mark">
      <span className="lighthouse-scene">
        <LighthouseBeam depth="rear" />
        <LighthouseBody />
        <LighthouseGlow />
        <LighthouseBeam depth="front" />
        <LighthouseLens />
      </span>
    </span>
  )
}
