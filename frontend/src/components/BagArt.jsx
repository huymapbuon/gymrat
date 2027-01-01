// A blind bag, drawn in the inks of the lifter: on Home, in the wardrobe and opened by MysteryBag.jsx.

/** The bag: foil with a crimped edge at both ends. `part` is the strip that tears off, or the rest. */
export default function BagArt({ part }) {
  const zig = (y, up) => Array.from({ length: 13 }, (_, i) => `L${10 + i * 10} ${y + (i % 2 ? up : 0)}`).join('')
  return <svg className={'bag-art ' + (part || '')} viewBox="0 0 140 190" aria-hidden="true">
    {part !== 'body' && <g stroke="#160d2b" strokeWidth="4" strokeLinejoin="round"><path fill="var(--m1,#e5192f)" d={`M10 8${zig(8, -5)}L130 34L10 34Z`} /><path d="M12 15H128M12 22H128M12 29H128" strokeWidth="2" opacity=".45" /></g>}
    {part !== 'strip' && <g stroke="#160d2b" strokeWidth="4" strokeLinejoin="round">
      <path fill="#e5192f" d={`M10 34H130C124 70 124 120 130 160L130 182${Array.from({ length: 13 }, (_, i) => `L${130 - i * 10} ${182 + (i % 2 ? 5 : 0)}`).join('')}L10 160C16 120 16 70 10 34Z`} />
      <path fill="#17131f" stroke="none" d="M108 36H128C122 70 122 120 128 158H112C118 120 118 70 108 36Z" />
      <path fill="none" stroke="#fff1dc" strokeWidth="3.500" strokeLinecap="round" d="M24 46C29 76 29 112 25 146" />
      <path d="M12 166H128M12 173H128" strokeWidth="2" opacity=".45" />
      <circle cx="68" cy="98" r="37" fill="#17131f" /><circle cx="68" cy="98" r="29" fill="none" stroke="#fff1dc" strokeWidth="2.500" />
      <text x="68" y="116" textAnchor="middle" className="medal-div" fontSize="50" fill="#fff1dc" stroke="none">?</text>
    </g>}
  </svg>
}
