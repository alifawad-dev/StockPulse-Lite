function NeonWave() {
  return (
    <svg
      viewBox="0 0 500 300"
      preserveAspectRatio="none"
      className="absolute inset-0 w-full h-full pointer-events-none"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="waveGradient" x1="0" x2="1">
          <stop offset="0%" stopColor="#0099ff" />
          <stop offset="35%" stopColor="#00eeff" />
          <stop offset="70%" stopColor="#4466ff" />
          <stop offset="100%" stopColor="#b84dff" />
        </linearGradient>
      </defs>

      {Array.from({ length: 45 }, (_, i) => (
        <path
          key={i}
          d={`
            M -20 ${220 + i * 1.7}
            C 100 ${100 + i * 3},
              220 ${350 - i * 2},
              330 ${180 + i}
            S 450 ${20 + i * 2},
              530 ${40 + i * 3}
          `}
          fill="none"
          stroke="url(#waveGradient)"
          strokeWidth="0.8"
          opacity={0.12 + i * 0.013}
        >
          <animate
            attributeName="d"
            dur={`${8 + i * 0.06}s`}
            repeatCount="indefinite"
            values={`
              M -20 ${220 + i * 1.7}
              C 100 ${100 + i * 3},
              220 ${350 - i * 2},
              330 ${180 + i}
              S 450 ${20 + i * 2},
              530 ${40 + i * 3};

              M -20 ${200 + i * 1.7}
              C 100 ${150 + i * 2},
              220 ${280 - i},
              330 ${160 + i}
              S 450 ${80 + i},
              530 ${60 + i * 2};

              M -20 ${220 + i * 1.7}
              C 100 ${100 + i * 3},
              220 ${350 - i * 2},
              330 ${180 + i}
              S 450 ${20 + i * 2},
              530 ${40 + i * 3}
            `}
          />
        </path>
      ))}
    </svg>
  );
}

export default NeonWave;