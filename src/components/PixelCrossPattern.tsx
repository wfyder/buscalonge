export function PixelCrossPattern({ className = "" }: { className?: string }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 360 72"
      fill="none"
      className={className}
    >
      {[0, 36, 72, 108, 144, 216, 252, 288, 324].map((x) => (
        <g key={`row1-${x}`} transform={`translate(${x}, 4)`}>
          <path
            d="M4 4L18 18M18 4L4 18"
            stroke="#D7DC04"
            strokeWidth="4.5"
            strokeLinecap="square"
          />
        </g>
      ))}
      {[0, 36, 108, 144, 180, 252, 288, 324].map((x) => (
        <g key={`row2-${x}`} transform={`translate(${x}, 40)`}>
          <path
            d="M4 4L18 18M18 4L4 18"
            stroke="#D7DC04"
            strokeWidth="4.5"
            strokeLinecap="square"
          />
        </g>
      ))}
    </svg>
  );
}
