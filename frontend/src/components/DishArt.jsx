// The picture of a dish or drink (views/Meals.jsx): a bowl, plate or glass drawn here, holding the
// ingredients that tell it from the next one. `art` in lib/meals-data.ts names them: 'bowl beef herb'.
// The ingredients in assets/food are Noto Emoji (Apache 2.0, NOTICE.md), redrawn with an ink outline.
const INK = '#160d2b'
const files = import.meta.glob('../assets/food/*.webp', { eager: true, query: '?url', import: 'default' })

// Drawn here, because the set has none.
const OWN = {
  pork: <><path d="M4 20Q8 6 24 8t18 14q-6 16-20 14T4 20Z" fill="#fff0e4" /><path d="M9 20q4-9 15-7t13 9q-5 9-15 8T9 20Z" fill="#e8a08c" stroke="none" /><path d="m17 17 4 7M26 17l3 6" stroke="#c97a68" strokeWidth="2" /></>,
  tofu: <><path d="M4 16 22 8l20 7-18 9Z" fill="#fffdf2" /><path d="m4 16 20 8v15L4 30Z" fill="#f6e7bd" /><path d="m42 15-18 9v15l18-9Z" fill="#e9d19a" /></>,
  balls: <><circle cx="15" cy="25" r="11" fill="#d9a184" /><circle cx="33" cy="21" r="11" fill="#e3b196" /><path d="M29 15q3-3 7-1M10 20q2-3 6-3" stroke="#fff" strokeWidth="2.500" fill="none" /></>,
  slices: <><path d="M15 12Q24 1 37 7t6 16q-7 8-18 4T15 12Z" fill="#fff0e4" /><path d="M19 13q7-8 17-4t4 13q-6 5-14 2T19 13Z" fill="#a85a3c" stroke="none" /><path d="M2 26Q7 13 20 17t11 17q-6 10-18 6T2 26Z" fill="#fff0e4" /><path d="M6 27q4-9 14-6t7 12q-5 6-13 3T6 27Z" fill="#b9694a" stroke="none" /><path d="m13 25 3 6M20 26l2 5M29 13l4 5" stroke="#7d3d27" strokeWidth="2" /></>,
  mushroom: <><path d="M17 24h12l2 15q-8 5-16 0Z" fill="#fff3dc" /><path d="M4 24Q6 6 23 6t19 18q-19 9-38 0Z" fill="#a9744a" /><path d="M13 16q3-5 8-5" stroke="#dcb48c" fill="none" /></>,
  bamboo: <><path d="M8 40Q8 18 30 4q10 18 2 38-12 4-24-2Z" fill="#f3e39a" /><path d="M30 4Q12 20 20 42M14 24q10-1 20 5M9 35q12-3 24 2" fill="none" strokeWidth="2" stroke="#b79a3e" /></>,
  flower: <>{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cx="23" cy="12" rx="7" ry="10" fill="#fff" transform={`rotate(${a} 23 23)`} />)}<circle cx="23" cy="23" r="5" fill="#f7d65a" /></>,
  leaves: <><path d="M4 40Q-1 16 22 8q8 22-18 32Z" fill="#4fae52" /><path d="M10 40q6-20 32-20-2 22-32 20Z" fill="#7cc75a" /><path d="M6 36 17 18M15 37l17-10" strokeWidth="2" /></>,
  dates: <><ellipse cx="15" cy="17" rx="10" ry="13" fill="#b3261e" transform="rotate(-20 15 17)" /><ellipse cx="31" cy="28" rx="10" ry="13" fill="#d23b2c" transform="rotate(25 31 28)" /><path d="m12 10 1 9M30 21l-2 9" stroke="#ff9d8a" strokeWidth="2" /></>,
  skewer: <><path d="M3 43 43 3" stroke="#160d2b" strokeWidth="6" /><path d="M3 43 43 3" stroke="#e2b06c" strokeWidth="2" /><path d="m6 31 8-8 9 9-8 8Z" fill="#c8743a" /><path d="m15 22 8-8 9 9-8 8Z" fill="#e0934e" /><path d="m24 13 8-8 9 9-8 8Z" fill="#c8743a" /></>,
  sashimi: <><path d="M4 22Q10 8 22 9l10 22q-10 1-16 8Z" fill="#e5484d" /><path d="M20 15Q26 3 36 5l8 20q-9 1-14 8Z" fill="#f0656a" /><path d="m12 18 8 17M17 13l8 17M28 11l8 17M33 8l7 15" stroke="#ffc2c0" strokeWidth="2" /></>,
  maki: <>{[[14, 15], [32, 17], [22, 32]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="11" fill="#1f4d3a" /><circle cx={x} cy={y} r="7.500" fill="#fffdf4" stroke="none" /><circle cx={x} cy={y} r="3.500" fill="#e5484d" stroke="none" /></g>)}</>,
  halfegg: <><ellipse cx="23" cy="23" rx="19" ry="16" fill="#fff" /><circle cx="24" cy="24" r="8.500" fill="#f7b32b" /></>,
}
export const hasPicture = name => name in OWN || `../assets/food/${name}.webp` in files

function Item({ name, x, y, s }) {
  if (OWN[name]) return <g transform={`translate(${x} ${y}) scale(${s / 46})`}>{OWN[name]}</g>
  return <image href={files[`../assets/food/${name}.webp`]} x={x} y={y} width={s} height={s} />
}
// Where one, two or three ingredients go: [x, y, size], the last on top.
const IN_BOWL = [[], [[23, 3, 42]], [[8, 6, 38], [42, 7, 36]], [[27, -1, 34], [6, 9, 34], [47, 9, 34]]]
const ON_PLATE = [[], [[16, 14, 56]], [[8, 16, 46], [44, 31, 36]], [[25, 8, 40], [8, 30, 36], [44, 30, 36]]]
const BY_RICE = [[], [[38, 22, 44]], [[44, 16, 38], [32, 39, 32]], [[46, 15, 36], [27, 41, 28], [53, 38, 29]]]
const put = (spots, items) => items.map((name, i) => { const [x, y, s] = spots[items.length][i]; return <Item key={name} name={name} x={x} y={y} s={s} /> })

const BOWL_BACK = <ellipse cx="44" cy="40" rx="38" ry="13" fill="var(--tint, #f7c56b)" />
const BOWL = <><path d="M6 41q38 21 76 0 0 24-22 33v5H28v-5Q6 65 6 41Z" fill="#4b8df0" /><path d="M14 58q30 14 60 0" fill="none" stroke="#fff" strokeWidth="4" /></>
const PLATE = <><ellipse cx="44" cy="58" rx="41" ry="21" fill="#fff" /><ellipse cx="44" cy="55" rx="31" ry="13" fill="#dfeaf7" strokeWidth="2" /></>

const VESSEL = {
  bowl: items => <>
    <path d="M58 30 78 4M64 33 86 11" stroke="#b5622d" strokeWidth="4" />
    {BOWL_BACK}{put(IN_BOWL, items)}
    <path d="M10 44q6-8 12 0t11 1 11 0 11-1 11 0 12-1" fill="none" strokeWidth="8" /><path d="M10 44q6-8 12 0t11 1 11 0 11-1 11 0 12-1" fill="none" stroke="#fff6dd" strokeWidth="4" />
    {BOWL}
  </>,
  soup: items => <>
    <path d="M66 34 82 10" strokeWidth="8" /><path d="M66 34 82 10" stroke="#dfeaf7" strokeWidth="4" />
    {BOWL_BACK}{put(IN_BOWL, items)}{BOWL}
  </>,
  rice: items => <>{PLATE}<path d="M9 55q1-29 22-29t22 29q-22 11-44 0Z" fill="#fffdf4" /><path d="M20 40l3-2M29 34l3 1M27 45l4-1M38 40l3 2M18 50l3 1" stroke="#cfc6a8" strokeWidth="2" />{put(BY_RICE, items)}</>,
  pasta: items => <>{PLATE}<path d="M10 55q0-24 24-25t30 20q-4 16-28 15T10 55Z" fill="#f7cf62" /><path d="M16 53q4-16 18-16t20 12M22 57q3-12 13-12t13 9M30 59q3-6 9-3" fill="none" stroke="#c98f22" strokeWidth="2" />{put(BY_RICE, items)}</>,
  plate: items => <>{PLATE}{put(ON_PLATE, items)}</>,
  bread: items => <>
    <path d="M7 55Q15 33 45 25T81 34q1 10-9 18L20 71Q6 70 7 55Z" fill="#c9743a" />
    <path d="M14 57q8-7 14-5t12-6 13-3 12-7 13-2l-3 10-55 22Z" fill="#4fae52" /><path d="m22 58 45-18" stroke="#f7c56b" strokeWidth="6" />
    <path d="M10 52Q18 29 46 20t33 9q-6 8-32 16T10 52Z" fill="#eda650" /><path d="m30 33 7 7M44 26l7 8M59 22l6 8" stroke="#fff0c9" />
    {put([[], [[48, 42, 38]], [[28, 48, 32], [54, 42, 34]]], items)}
  </>,
  roll: items => <>
    <ellipse cx="44" cy="64" rx="40" ry="15" fill="#4b8df0" />
    {[[0, 4], [20, 9]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>
      <path d="M12 46 40 20q9-3 13 5t-2 13L25 60q-9 4-13-2t0-12Z" fill="var(--tint, #f4fbf2)" />
      <path d="m24 46 16-15" stroke="#f0805e" strokeWidth="7" /><path d="m31 51 15-13" stroke="#4fae52" strokeWidth="4" />
    </g>)}
    {put([[], [[50, 2, 36]], [[4, 0, 32], [54, 2, 34]]], items)}
  </>,
  glass: items => <>
    <path d="M36 30 46 4l10-2" fill="none" strokeWidth="7" /><path d="M36 30 46 4l10-2" fill="none" strokeWidth="3" stroke="#e5533f" />
    <path d="M14 20h48l-6 60H20Z" fill="#e8f5ff" /><path d="M16 34h44l-4.500 46h-35Z" fill="var(--tint, #f7b32b)" stroke="none" />
    <path d="m23 40 11-3 3 11-11 3ZM40 47l10-3 3 10-10 3Z" fill="#ffffffb0" strokeWidth="2" /><path d="M14 20h48l-6 60H20Z" fill="none" />
    {put([[], [[44, 34, 42]], [[46, 6, 34], [46, 42, 38]]], items)}
  </>,
  cup: items => <>
    <path className="dish-steam" d="M26 24q-5-5 0-9t0-8M42 24q-5-5 0-9t0-8" stroke="var(--label-3)" fill="none" />
    <ellipse cx="38" cy="72" rx="34" ry="8" fill="#fff" /><path d="M60 42q17-2 15 10T56 62" fill="none" strokeWidth="5" />
    <path d="M10 36h52q0 34-18 36H28Q10 70 10 36Z" fill="#fff" /><path d="M13 52q23 9 46 0" stroke="#4b8df0" strokeWidth="4" fill="none" />
    <ellipse cx="36" cy="37" rx="26" ry="7" fill="var(--tint, #b9c94a)" />
    {put([[], [[46, 38, 42]], [[0, 44, 34], [48, 40, 38]]], items)}
  </>,
}

export default function DishArt({ art, tint, size = 96 }) {
  const [vessel, ...items] = art.split(' ')
  return <svg style={tint && { '--tint': tint }} className="dish-art" viewBox="0 -2 88 86" width={size} height={Math.round(size * 86 / 88)} aria-hidden="true" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{VESSEL[vessel](items)}</svg>
}
