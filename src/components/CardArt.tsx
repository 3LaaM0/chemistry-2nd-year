import React from 'react';

// Flat, literal illustrations (one per tool). Colors: white, a translucent tint, a translucent shade, and the
// card's own color (var(--c)) for details. Hover/focus on the parent card ("group") animates them.
const W = '#ffffff';
const TINT = 'rgba(255,255,255,0.4)';
const SHADE = 'rgba(0,0,0,0.22)';
const C = 'var(--c)';
const T = 'transition-all duration-500 ease-out [transform-box:fill-box]';
const font = { fontFamily: 'system-ui, sans-serif', fontWeight: 800 } as const;

const Arrow = ({ x = 0, y = 0 }: { x?: number; y?: number }) => (
  <g transform={`translate(${x} ${y})`} className={`${T} group-hover:translate-x-1`}>
    <path d="M0 0h16" stroke={W} strokeWidth={5} strokeLinecap="round" />
    <path d="M10 -7l8 7-8 7" fill="none" stroke={W} strokeWidth={5} strokeLinecap="round" strokeLinejoin="round" />
  </g>
);

const Photo = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`} className={`${T} group-hover:-rotate-3`}>
    <rect width={46} height={38} rx={5} fill={W} />
    <circle cx={34} cy={11} r={5} fill={C} opacity={0.55} />
    <path d="M4 34l14-17 9 10 6-6 9 13z" fill={C} />
  </g>
);

const Doc = ({ x, y, label }: { x: number; y: number; label: string }) => (
  <g transform={`translate(${x} ${y})`}>
    <path d="M0 4a4 4 0 0 1 4-4h22l12 12v38a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4z" fill={W} />
    <path d="M26 0l12 12H30a4 4 0 0 1-4-4z" fill={SHADE} />
    <rect x={5} y={24} width={28} height={12} rx={3} fill={C} />
    <text x={19} y={33.5} textAnchor="middle" fontSize={9} fill={W} style={font}>{label}</text>
    <rect x={7} y={42} width={24} height={3} rx={1.5} fill={C} opacity={0.35} />
  </g>
);

const Slide = ({ x, y }: { x: number; y: number }) => (
  <g transform={`translate(${x} ${y})`}>
    <rect width={52} height={36} rx={4} fill={W} />
    <rect x={4} y={5} width={30} height={5} rx={2.5} fill={C} />
    <rect x={4} y={14} width={18} height={4} rx={2} fill={C} opacity={0.4} />
    <rect x={4} y={21} width={22} height={4} rx={2} fill={C} opacity={0.4} />
    <circle cx={40} cy={22} r={7} fill={C} opacity={0.55} className={`${T} group-hover:scale-125`} />
    <rect x={24} y={37} width={4} height={6} fill={SHADE} />
    <rect x={14} y={43} width={24} height={4} rx={2} fill={W} />
    <text x={42} y={11} textAnchor="middle" fontSize={8} fill={C} style={font}>PPT</text>
  </g>
);

const art: Record<string, React.ReactNode> = {
  // Microphone
  lecture: (<>
    <g className={`${T} group-hover:scale-110 origin-center`}>
      <path d="M52 44a28 28 0 0 0 56 0" fill="none" stroke={W} strokeWidth={5} strokeLinecap="round" />
      <path d="M80 72v14M64 88h32" stroke={W} strokeWidth={5} strokeLinecap="round" />
      <rect x={64} y={8} width={32} height={54} rx={16} fill={W} />
      <path d="M64 28h32M64 38h32M64 48h32" stroke={C} strokeWidth={3} opacity={0.35} />
    </g>
    <path d="M36 28q-7 16 0 32M26 22q-12 22 0 44" fill="none" stroke={TINT} strokeWidth={4} strokeLinecap="round" className="origin-center animate-none group-hover:opacity-100 opacity-70 transition-opacity" />
    <path d="M124 28q7 16 0 32M134 22q12 22 0 44" fill="none" stroke={TINT} strokeWidth={4} strokeLinecap="round" className="group-hover:opacity-100 opacity-70 transition-opacity" />
  </>),
  // Paper with check/check/cross and a pencil
  quiz: (<>
    <g className={`${T} group-hover:-rotate-2 origin-center`}>
      <rect x={34} y={8} width={72} height={84} rx={7} fill={W} />
      <rect x={34} y={8} width={72} height={16} rx={7} fill={SHADE} />
      <path d="M44 38l5 5 9-10" fill="none" stroke={C} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={66} y={37} width={32} height={5} rx={2.5} fill={C} opacity={0.35} />
      <path d="M44 58l5 5 9-10" fill="none" stroke={C} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
      <rect x={66} y={57} width={26} height={5} rx={2.5} fill={C} opacity={0.35} />
      <path d="M45 74l11 11M56 74L45 85" stroke={SHADE} strokeWidth={4.5} strokeLinecap="round" />
      <rect x={66} y={77} width={30} height={5} rx={2.5} fill={C} opacity={0.35} />
    </g>
    <g className={`${T} group-hover:translate-y-1 group-hover:-translate-x-1`}>
      <path d="M112 30l12 12-34 34-15 3 3-15z" fill="#fbbf24" transform="translate(6 -6)" />
      <path d="M112 30l12 12 6-6a4 4 0 0 0 0-6l-6-6a4 4 0 0 0-6 0z" fill={W} transform="translate(6 -6)" />
      <path d="M78 74l-3 15 15-3z" fill={SHADE} transform="translate(6 -6)" />
    </g>
  </>),
  // Two sheets: Arabic letter and Latin letter, with a calendar tick
  bilingual: (<>
    <g className={`${T} group-hover:-rotate-3 origin-bottom`}>
      <rect x={24} y={14} width={64} height={78} rx={7} fill={W} />
      <text x={56} y={58} textAnchor="middle" fontSize={34} fill={C} style={font}>ع</text>
      <rect x={36} y={68} width={40} height={5} rx={2.5} fill={C} opacity={0.35} />
    </g>
    <g className={`${T} group-hover:rotate-3 origin-bottom`}>
      <rect x={74} y={22} width={64} height={78} rx={7} fill={TINT} />
      <rect x={74} y={22} width={64} height={78} rx={7} fill="none" stroke={W} strokeWidth={3} />
      <text x={106} y={66} textAnchor="middle" fontSize={34} fill={W} style={font}>A</text>
      <path d="M92 80l6 6 12-12" fill="none" stroke={W} strokeWidth={4.5} strokeLinecap="round" strokeLinejoin="round" />
    </g>
  </>),
  // Open book with Aa
  glossary: (<>
    <path d="M80 26C66 16 44 16 28 22v58c16-6 38-6 52 4z" fill={W} className={`${T} origin-right group-hover:-rotate-3`} />
    <path d="M80 26c14-10 36-10 52-4v58c-16-6-38-6-52 4z" fill={W} className={`${T} origin-left group-hover:rotate-3`} />
    <path d="M80 26v58" stroke={SHADE} strokeWidth={3} />
    <text x={52} y={60} textAnchor="middle" fontSize={26} fill={C} style={font}>Aa</text>
    <path d="M94 38q12-3 24 0M94 50q12-3 24 0M94 62q12-3 20 0" fill="none" stroke={C} strokeWidth={4} strokeLinecap="round" opacity={0.4} />
    <path d="M110 14v22l6-5 6 5V16z" fill="#fbbf24" className={`${T} group-hover:translate-y-1`} />
  </>),
  // Erlenmeyer flask with liquid and bubbles
  lab: (<>
    <defs><clipPath id="flaskc"><path d="M68 12h24v26l30 46a6 6 0 0 1-5 9H43a6 6 0 0 1-5-9l30-46z" /></clipPath></defs>
    <path d="M68 12h24v26l30 46a6 6 0 0 1-5 9H43a6 6 0 0 1-5-9l30-46z" fill={TINT} />
    <g clipPath="url(#flaskc)">
      <rect x={30} y={62} width={100} height={40} fill={W} className={`${T} group-hover:-translate-y-4`} />
      <circle cx={70} cy={74} r={4} fill={C} opacity={0.5} className={`${T} group-hover:-translate-y-8`} style={{ transitionDuration: '1s' }} />
      <circle cx={88} cy={80} r={3} fill={C} opacity={0.5} className={`${T} group-hover:-translate-y-10`} style={{ transitionDuration: '1.2s' }} />
      <circle cx={80} cy={86} r={5} fill={C} opacity={0.5} className={`${T} group-hover:-translate-y-12`} style={{ transitionDuration: '1.4s' }} />
    </g>
    <rect x={62} y={8} width={36} height={8} rx={4} fill={W} />
    <circle cx={104} cy={10} r={3} fill={W} className="opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
    <circle cx={110} cy={2} r={2} fill={W} className="opacity-0 group-hover:opacity-100 transition-opacity duration-1000" />
  </>),
  // Stack of flashcards with a question mark
  flashcards: (<>
    <rect x={38} y={18} width={84} height={60} rx={8} fill={TINT} className={`${T} origin-bottom group-hover:-rotate-12`} />
    <rect x={38} y={18} width={84} height={60} rx={8} fill={SHADE} className={`${T} origin-bottom group-hover:rotate-10`} />
    <g className={`${T} group-hover:-translate-y-2`}>
      <rect x={38} y={24} width={84} height={60} rx={8} fill={W} />
      <text x={80} y={68} textAnchor="middle" fontSize={44} fill={C} style={font}>?</text>
      <circle cx={50} cy={36} r={3.5} fill={C} opacity={0.4} />
      <circle cx={110} cy={72} r={3.5} fill={C} opacity={0.4} />
    </g>
  </>),
  // Calendar with ticked days
  planner: (<>
    <rect x={30} y={16} width={100} height={76} rx={8} fill={W} />
    <path d="M30 24a8 8 0 0 1 8-8h84a8 8 0 0 1 8 8v14H30z" fill={SHADE} />
    <rect x={52} y={6} width={7} height={18} rx={3.5} fill={W} stroke={C} strokeWidth={2} />
    <rect x={101} y={6} width={7} height={18} rx={3.5} fill={W} stroke={C} strokeWidth={2} />
    {Array.from({ length: 8 }).map((_, i) => {
      const x = 40 + (i % 4) * 22, y = 46 + Math.floor(i / 4) * 21;
      const done = [0, 1, 5].includes(i);
      return done ? (
        <g key={i}><rect x={x} y={y} width={16} height={15} rx={4} fill={C} />
          <path d={`M${x + 3.5} ${y + 8}l3.5 3.5 6-7`} fill="none" stroke={W} strokeWidth={3} strokeLinecap="round" strokeLinejoin="round" className="opacity-100" /></g>
      ) : (
        <rect key={i} x={x} y={y} width={16} height={15} rx={4} fill={C} opacity={0.22} className={`${T} group-hover:opacity-60`} style={{ transitionDelay: `${i * 60}ms` }} />
      );
    })}
  </>),
  pdf2ppt: (<>
    <g className={`${T} group-hover:-translate-x-1`}><Doc x={14} y={22} label="PDF" /></g>
    <Arrow x={62} y={50} />
    <Slide x={96} y={26} />
  </>),
  img2pdf: (<>
    <Photo x={10} y={28} />
    <Arrow x={62} y={50} />
    <g className={`${T} group-hover:translate-x-1`}><Doc x={104} y={22} label="PDF" /></g>
  </>),
  img2ppt: (<>
    <Photo x={10} y={28} />
    <Arrow x={66} y={50} />
    <Slide x={96} y={26} />
  </>),
  pdfmerge: (<>
    <g className={`${T} group-hover:translate-x-1`}><Doc x={8} y={14} label="PDF" /></g>
    <g className={`${T} group-hover:translate-x-1`}><Doc x={8} y={44} label="PDF" /></g>
    <Arrow x={56} y={50} />
    <g className={`${T} group-hover:-translate-x-1`}><Doc x={104} y={22} label="PDF" /></g>
  </>),
  pdfsplit: (<>
    <g className={`${T} group-hover:translate-x-1`}><Doc x={10} y={22} label="PDF" /></g>
    <Arrow x={56} y={50} />
    <g className={`${T} group-hover:-translate-y-1`}><Doc x={96} y={8} label="PDF" /></g>
    <g className={`${T} group-hover:translate-y-1`}><Doc x={96} y={46} label="PDF" /></g>
  </>),
  pdf2img: (<>
    <g className={`${T} group-hover:-translate-x-1`}><Doc x={14} y={22} label="PDF" /></g>
    <Arrow x={62} y={50} />
    <Photo x={100} y={28} />
  </>),
  compress: (<>
    <g className={`${T} group-hover:scale-90`}><Doc x={14} y={16} label="PDF" /></g>
    <Arrow x={62} y={50} />
    <g className={`${T} group-hover:scale-110`}><Doc x={108} y={34} label="PDF" /></g>
  </>),
};

export const CardArt: React.FC<{ id: string }> = ({ id }) => (
  <svg viewBox="0 0 160 100" className="w-full h-full transition-transform duration-300 ease-out group-hover:scale-105" role="img" aria-hidden="true">{art[id] ?? art.lecture}</svg>
);
