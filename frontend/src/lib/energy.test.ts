import { expect, it } from 'vitest'
import { bodyNumbers, restingKcal } from './energy.ts'

const man = { sex: 'male', birthYear: 1996, heightCm: 175, activity: 'moderate', unit: 'kg', bodyweight: [{ w: 80 }, { w: 70 }] }

it('works out rest and day from the last weigh-in', () => {
  expect(restingKcal('male', 70, 175, 30)).toBe(1649)      // 700 + 1093.75 - 150 + 5
  expect(restingKcal('female', 55, 160, 30)).toBe(1239)    // 550 + 1000 - 150 - 161
  expect(bodyNumbers(man, 2026)).toMatchObject({ age: 30, weightKg: 70, bmr: 1649, tdee: 2560, bmi: 22.9, missing: [] })
})

it('reads pounds as pounds', () => {
  expect(bodyNumbers({ ...man, unit: 'lb', bodyweight: [{ w: 154.3 }] }, 2026).tdee).toBe(2560)
})

it('says what is missing instead of guessing', () => {
  expect(bodyNumbers({}, 2026)).toMatchObject({ tdee: null, bmi: null, missing: ['sex', 'age', 'height', 'weight', 'activity'] })
  expect(bodyNumbers({ ...man, activity: undefined }, 2026)).toMatchObject({ bmr: 1649, tdee: null, missing: ['activity'] })
  expect(bodyNumbers({ ...man, heightCm: 17 }, 2026)).toMatchObject({ bmi: null, missing: ['height'] })
})

it('gives nobody under 18 a calorie number', () => {
  expect(bodyNumbers({ ...man, birthYear: 2010 }, 2026)).toMatchObject({ minor: true, bmr: null, tdee: null, bmi: 22.9 })
})
