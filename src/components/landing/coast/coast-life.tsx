// Small signs of life drawn over the artwork, in its own coordinates (960 by 400).

export function SeaLife() {
  return (
    <svg viewBox="0 0 960 400" className="coast-far size-full">
      <g className="coast-boat">
        <g className="coast-bob">
          <path d="M640 342h19m2 0h5m-21 2h9" stroke="#bef7ff" />
          <path d="M639 338h18l-3 4h-11z" fill="#123880" />
          <path d="M640 338h16v2h-14z" fill="#ff944c" />
          <path d="M648 320v18" stroke="#205092" />
          <path d="M647 322v15h-9z" fill="#fffbe8" />
          <path d="M649 325v12h6z" fill="#ffe099" />
        </g>
      </g>
      {Array.from({ length: 16 }, (_, i) => (
        <path
          key={i}
          className="coast-spark"
          d="M-2 0h4M0-2v4"
          transform={`translate(${434 + ((i * 37) % 178)} ${322 + ((i * 23) % 26)})`}
          style={{ animationDelay: `-${i * 0.43}s` }}
          stroke="white"
        />
      ))}
    </svg>
  )
}

const FIREFLIES = [[60, 344], [182, 371], [374, 381], [492, 362], [559, 377], [626, 345], [705, 384], [805, 334], [846, 362], [912, 340]]

export function MeadowLife({ defs = true }: { defs?: boolean }) {
  return (
    <svg viewBox="0 0 960 400" className="coast-near size-full">
      {defs && (
        <defs>
          <radialGradient id="screen-light" cx="0%" cy="100%" r="95%">
            <stop stopColor="#ce8778" />
            <stop offset="0.55" stopColor="#655491" />
            <stop offset="1" stopColor="#233e99" />
          </radialGradient>
        </defs>
      )}
      <g className="coast-blink">
        <rect x="724" y="318" width="20" height="17" rx="4" />
        <path d="M726 327h4m8 0h4" stroke="white" strokeWidth="2" strokeLinecap="round" />
      </g>
      {[0, 1, 2].map((i) => (
        <path key={i} className="coast-note" style={{ animationDelay: `-${i * 1.45}s` }} d="M788 308v-4h4v-9h2v2h3v3h-3v7h-2v1z" fill="currentColor" />
      ))}
      {FIREFLIES.map(([x, y], i) => (
        <circle key={x} className="coast-firefly" cx={x} cy={y} r="1.6" style={{ animationDelay: `-${i * 1.73}s` }} />
      ))}
    </svg>
  )
}
