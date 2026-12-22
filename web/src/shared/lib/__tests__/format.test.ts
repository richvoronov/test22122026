import { expect, test } from 'vitest'

import { formatExactRubles, formatRubles, formatShare, NO_VALUE } from '../format.ts'

const plain = (text: string) => text.replaceAll(/\s/g, ' ')

test('kopecks are shown as whole rubles', () => {
  expect(plain(formatRubles(123_456_78))).toBe('123 457 ₽')
  expect(plain(formatRubles(-1_500_00))).toBe('−1 500 ₽')
})

test('an exact amount keeps kopecks', () => {
  expect(plain(formatExactRubles(250_50))).toBe('250,50 ₽')
  expect(plain(formatExactRubles(-1_800_00))).toBe('−1 800 ₽')
})

test('a tiny loss is not shown as minus zero', () => {
  expect(plain(formatRubles(-20))).toBe('0 ₽')
  expect(plain(formatShare(-0.0001))).toBe('0 %')
})

test('a share is shown as a percentage', () => {
  expect(plain(formatShare(0.2906))).toBe('29,1 %')
})

test('an unknown value is a dash, not zero', () => {
  expect(formatRubles(null)).toBe(NO_VALUE)
  expect(formatShare(null)).toBe(NO_VALUE)
})
