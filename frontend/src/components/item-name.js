// What a piece of clothing (lib/wardrobe.ts) is called, in the language of the app.
import { getLang } from '../lib/i18n-core.ts'
import { tl } from '../lib/local-build.js'
import { PRINTS, sloganOf } from '../lib/wardrobe.ts'

export const itemName = i => tl(i.name)
/** Its print and colour, '' for a piece with one look. */
export const itemLook = i => [i.cut === 'slogan' ? sloganOf(i.print).join(' ') : i.rarity !== 'legend' && i.print !== 'plain' && tl(PRINTS[i.print]), i.ink.name && tl(i.ink.name)].filter(Boolean).join(' · ')
const ERA = s => (getLang() === 'vi' ? s.replace(/^(\d{4})s$/, 'thập niên $1') : s)
/** Where and when it is from, '' when nobody can say. */
export const itemFrom = i => [i.place && tl(i.place), i.era && ERA(tl(i.era))].filter(Boolean).join(', ')
