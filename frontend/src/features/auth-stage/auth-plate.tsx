/**
 * The auth stage's backdrop: a hand-drawn editorial still life — open
 * book, closed stack, pen, pressed sprig — rendered as inline SVG so it
 * inherits the theme tokens (the panel's pine/paper swap in dark mode
 * flips the whole print with it). Flat shapes only: no gradients, no
 * baked colours, no raster assets. Decorative by contract — aria-hidden
 * and pointer-transparent — so it can never reach the tab order.
 *
 * Canvas is 1172×714 (the panel's widest, finale state); the panel
 * crops it with a slice, and the composition is kept inside the central
 * 300..872 band so the narrow login/signup crop never clips the subject.
 */
export function AuthPlate() {
  const leaves: { x: number; y: number; r: number; s: number }[] = [
    { x: 566, y: 186, r: -46, s: 1 },
    { x: 596, y: 178, r: 42, s: 0.94 },
    { x: 552, y: 216, r: -58, s: 0.9 },
    { x: 584, y: 210, r: 30, s: 1.04 },
    { x: 540, y: 248, r: -64, s: 0.84 },
    { x: 572, y: 244, r: 24, s: 0.92 },
    { x: 534, y: 278, r: -70, s: 0.74 },
  ];

  return (
    <svg
      viewBox="0 0 1172 714"
      preserveAspectRatio="xMidYMid slice"
      className="h-full w-full"
      aria-hidden="true"
      focusable="false"
    >
      <defs>
        <pattern id="plate-dots" width="46" height="46" patternUnits="userSpaceOnUse">
          <circle cx="2" cy="2" r="1.3" fill="var(--paper)" opacity="0.07" />
        </pattern>
      </defs>

      {/* paper grain across the whole print */}
      <rect width="1172" height="714" fill="url(#plate-dots)" />

      {/* wide-mode side furniture */}
      <circle cx="140" cy="357" r="118" fill="none" stroke="var(--paper)" strokeWidth="1.5" opacity="0.12" />
      <circle cx="1032" cy="357" r="118" fill="none" stroke="var(--paper)" strokeWidth="1.5" opacity="0.12" />
      <circle cx="140" cy="357" r="6" fill="var(--amber)" opacity="0.75" />
      <circle cx="1032" cy="357" r="6" fill="var(--amber)" opacity="0.75" />

      {/* the spotlight */}
      <circle cx="586" cy="306" r="214" fill="var(--paper)" opacity="0.05" />
      <circle cx="586" cy="306" r="214" fill="none" stroke="var(--paper)" strokeWidth="1.5" opacity="0.16" />

      {/* hanging sprig */}
      <g opacity="0.78">
        <path
          d="M586 132 C 578 176 566 220 542 268"
          fill="none"
          stroke="var(--paper)"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {leaves.map((leaf, i) => (
          <ellipse
            key={i}
            cx={leaf.x}
            cy={leaf.y}
            rx={11 * leaf.s}
            ry={4.6 * leaf.s}
            fill="var(--paper)"
            transform={`rotate(${leaf.r} ${leaf.x} ${leaf.y})`}
          />
        ))}
      </g>

      {/* sparkles */}
      <g fill="var(--amber)">
        <path d="M452 172 Q454 179 461 181 Q454 183 452 190 Q450 183 443 181 Q450 179 452 172 Z" opacity="0.9" />
        <path d="M724 158 Q726 164 732 166 Q726 168 724 174 Q722 168 716 166 Q722 164 724 158 Z" opacity="0.8" />
        <path d="M836 252 Q838 258 844 260 Q838 262 836 268 Q834 262 828 260 Q834 258 836 252 Z" opacity="0.7" />
        <path d="M336 262 Q338 267 343 269 Q338 271 336 276 Q334 271 329 269 Q334 267 336 262 Z" opacity="0.65" />
      </g>

      {/* loose sheet, behind the book */}
      <g transform="rotate(6 763 402)">
        <rect x="700" y="330" width="126" height="144" rx="3" fill="var(--paper)" opacity="0.45" />
        <g stroke="var(--pine)" strokeWidth="3" strokeLinecap="round" opacity="0.3">
          <line x1="718" y1="360" x2="808" y2="360" />
          <line x1="718" y1="384" x2="808" y2="384" />
          <line x1="718" y1="408" x2="784" y2="408" />
          <line x1="718" y1="432" x2="800" y2="432" />
        </g>
      </g>

      {/* closed book stack */}
      <g>
        <rect x="310" y="440" width="140" height="28" rx="3" fill="var(--paper)" opacity="0.92" />
        <rect x="310" y="440" width="15" height="28" rx="3" fill="var(--amber)" />
        <rect x="322" y="414" width="130" height="26" rx="3" fill="var(--paper)" opacity="0.76" />
        <rect x="322" y="414" width="14" height="26" rx="3" fill="var(--clay)" opacity="0.9" />
        <rect x="314" y="390" width="124" height="24" rx="3" fill="var(--amber)" opacity="0.95" />
        <rect x="314" y="390" width="13" height="24" rx="3" fill="var(--pine)" />
        {/* bookmark ribbon with a cut notch */}
        <path d="M356 414 L366 414 L366 466 L361 458 L356 466 Z" fill="var(--amber)" />
      </g>

      {/* the open book */}
      <g>
        <polygon points="446,372 586,398 586,464 446,444" fill="var(--paper)" opacity="0.94" />
        <polygon points="726,372 586,398 586,464 726,444" fill="var(--paper)" opacity="0.86" />
        <rect x="582" y="396" width="8" height="68" fill="var(--pine)" />
        <g stroke="var(--pine)" strokeWidth="3.5" strokeLinecap="round" opacity="0.32">
          <line x1="470" y1="404" x2="566" y2="412" />
          <line x1="466" y1="424" x2="566" y2="430" />
          <line x1="462" y1="444" x2="566" y2="448" />
          <line x1="606" y1="412" x2="702" y2="404" />
          <line x1="606" y1="430" x2="706" y2="424" />
          <line x1="606" y1="448" x2="710" y2="444" />
        </g>
      </g>

      {/* the pen */}
      <g>
        <line x1="806" y1="452" x2="864" y2="388" stroke="var(--paper)" strokeWidth="7" strokeLinecap="round" opacity="0.2" />
        <line x1="798" y1="446" x2="858" y2="382" stroke="var(--paper)" strokeWidth="9" strokeLinecap="round" />
        <line x1="816" y1="426" x2="846" y2="394" stroke="var(--amber)" strokeWidth="4" strokeLinecap="round" />
        <circle cx="798" cy="446" r="5" fill="var(--amber)" />
      </g>

      {/* desk + far rule */}
      <line x1="252" y1="474" x2="920" y2="474" stroke="var(--paper)" strokeWidth="2" opacity="0.4" />
      <line x1="200" y1="566" x2="972" y2="566" stroke="var(--paper)" strokeWidth="1.5" opacity="0.12" />
    </svg>
  );
}
