// Four small drawings for the meal cards (views/Meals.jsx): a bowl, a plate, a bánh mì, rolls.
// Flat colour in an ink outline, our own, so nothing here needs a photo licence.
const INK = '#160d2b'
const ART = {
  bowl: <>
    <path d="M50 26 74 6M56 30 82 13" stroke="#b5622d" strokeWidth="4" />
    <path className="dish-steam" d="M26 20q-5-5 0-9t0-8M39 18q-5-5 0-9t0-8" stroke="var(--label-3)" strokeWidth="3" fill="none" />
    <ellipse cx="44" cy="38" rx="36" ry="13" fill="#f7c56b" />
    <path d="M18 38q7-8 14 0t14 0 14 0" fill="none" stroke="#fff6dd" strokeWidth="5" />
    <path d="M44 31q10-5 17 2-6 7-17 3Z" fill="#d8574a" /><circle cx="27" cy="33" r="3.500" fill="#4fae52" stroke="none" /><circle cx="37" cy="44" r="3" fill="#4fae52" stroke="none" />
    <path d="M8 39q36 21 72 0 0 24-20 34v5H28v-5Q8 63 8 39Z" fill="#4b8df0" />
    <path d="M16 56q28 13 56 0" fill="none" stroke="#fff" strokeWidth="4" />
  </>,
  plate: <>
    <ellipse cx="44" cy="54" rx="40" ry="24" fill="#fff" /><ellipse cx="44" cy="51" rx="29" ry="15" fill="#dfeaf7" strokeWidth="2" />
    <path d="M17 49q2-23 19-23t17 23q-18 9-36 0Z" fill="#fff8e6" />
    <path d="M43 50q3-16 19-13 13 4 7 13-10 11-26 0Z" fill="#c9743a" /><path d="m52 43 5 8M60 41l4 8" strokeWidth="2.500" />
    <path d="M24 57q8-7 15 0-7 7-15 0Z" fill="#4fae52" /><path d="M41 60q8-6 14 0-6 6-14 0Z" fill="#e5533f" />
  </>,
  bread: <>
    <path d="M7 55Q15 33 45 25T81 34q1 10-9 18L20 71Q6 70 7 55Z" fill="#c9743a" />
    <path d="M14 57q8-7 14-5t12-6 13-3 12-7 13-2l-3 10-55 22Z" fill="#4fae52" /><path d="m22 58 45-18" stroke="#f7c56b" strokeWidth="6" />
    <path d="M10 52Q18 29 46 20t33 9q-6 8-32 16T10 52Z" fill="#eda650" />
    <path d="m30 33 7 7M44 26l7 8M59 22l6 8" stroke="#fff0c9" />
  </>,
  roll: <>
    <ellipse cx="44" cy="62" rx="39" ry="14" fill="#4b8df0" />
    {[[0, 0], [22, 5]].map(([x, y]) => <g key={x} transform={`translate(${x} ${y})`}>
      <path d="M12 46 40 20q9-3 13 5t-2 13L25 60q-9 4-13-2t0-12Z" fill="#f4fbf2" />
      <path d="m24 46 16-15" stroke="#f0805e" strokeWidth="7" /><path d="m31 51 15-13" stroke="#4fae52" strokeWidth="4" />
    </g>)}
  </>,
}
export default function DishArt({ shape }) {
  return <svg className="dish-art" viewBox="0 0 88 84" width="76" height="73" aria-hidden="true" stroke={INK} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">{ART[shape]}</svg>
}
