import { expect, test } from 'vitest'

import { parseRubles } from '../parseRubles.ts'

test('rubles with a comma, a point or spaces become kopecks', () => {
  expect(parseRubles('1 250,5')).toBe(125_050)
  expect(parseRubles('19.99')).toBe(1_999)
})

test('text that is not an amount is rejected', () => {
  for (const text of ['', '-5', '1,234', '12 руб']) expect(parseRubles(text)).toBeNull()
})
