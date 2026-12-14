/** Axonometric plan of the starting glider. Local coordinates are millimetres
 * from the nose (x) and centreline (y), before projection. */
export function GliderDrawing() {
  return (
    <svg
      viewBox="0 0 500 262"
      role="img"
      aria-label="Starting glider with a 500 mm wing, a 420 mm fuselage and a 160 mm tail"
      className="w-full"
    >
      <defs>
        <pattern id="draft-grid" width="24" height="24" patternUnits="userSpaceOnUse">
          <path d="M0 24V0H24" stroke="currentColor" fill="none" opacity=".12" />
        </pattern>
        <pattern id="balsa-grain" width="13" height="74" patternUnits="userSpaceOnUse">
          <rect width="13" height="74" fill="#d9b579" />
          <path d="M2 0v74M6 12Q5 28 7 70M10 0q1 24 0 37" stroke="#96652e" opacity=".35" />
        </pattern>
        <linearGradient id="wing-light" x2="0.3" y2="1">
          <stop stopColor="#fff5d0" stopOpacity=".25" />
          <stop offset="1" stopColor="#895323" stopOpacity=".24" />
        </linearGradient>
      </defs>
      <rect width="500" height="262" fill="url(#draft-grid)" />
      <g transform="matrix(.84 -.23 .46 .37 62 170)" strokeLinejoin="round">
        <g fill="none" stroke="currentColor" strokeWidth="1.5" opacity=".6" strokeDasharray="7 6">
          <path d="M-40 0H480M120 -280V280M210 -280V280M165 -300V300" />
        </g>
        <g stroke="#815629" strokeWidth="1.5" fill="#9a6c3c">
          <path d="M0 -6h420v12H0z" transform="translate(-10 18)" />
          <path d="M0 6h420l-10 18H-10z" />
          <path d="M0 -6v12l-10 18V12z" />
          <path d="M0 -6h420v12H0z" fill="#f4d8a4" />
          <path d="M120 -250h90v500h-90zM370 -80h50V80h-50z" transform="translate(-4 7)" />
          <path
            d="M120 -250h90v500h-90zM370 -80h50V80h-50z"
            fill="url(#balsa-grain)"
            stroke="#f9d498"
          />
          <path
            d="M120 -250h90v500h-90zM370 -80h50V80h-50z"
            fill="url(#wing-light)"
            stroke="none"
          />
        </g>
        <path
          d="M135 -250v500M197 -250v500M382 -80V80"
          fill="none"
          stroke="#774717"
          opacity=".55"
        />
        <path d="M120 0h90M370 0h50" stroke="#774717" strokeWidth="2" strokeDasharray="6 6" />
      </g>
      <g fill="none" stroke="var(--color-brass)" strokeWidth="1.3">
        <path d="M151 93 197 35h56M294 107l33 63h104M408 88l19 -44h45" />
        {[
          [151, 93],
          [294, 107],
          [408, 88],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r="4" fill="var(--color-hangar)" />
        ))}
      </g>
      <g fontSize="16" className="fill-bone font-mono">
        <text x="197" y="27">
          Wing · 500 mm
        </text>
        <text x="319" y="189">
          Fuselage · 420 mm
        </text>
        <text x="472" y="36" textAnchor="end">
          Tail · 160 mm
        </text>
      </g>
    </svg>
  );
}
