import { afterAll, beforeAll, expect, it } from 'vitest'
import { _setLangState } from './i18n-core.ts'
import { EXDB, searchExercises } from './exercises.ts'
import names from '../exercise-names/vi.js'
import instr from '../instr/vi.js'

beforeAll(() => _setLangState('vi', {}, instr, names))
afterAll(() => _setLangState('en', {}, null, null))

// Vietnamese names carry the English title in brackets, which makes them longer than the English
// names nobody has translated. The exercises written out in Vietnamese still lead a search.
it.each([['hammer curl', '0313'], ['face pull', '5609']])('%s finds the common one first', (q, id) => {
  expect(searchExercises(EXDB, q)[0].id).toBe(id)
})
