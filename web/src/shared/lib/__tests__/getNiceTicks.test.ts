import { expect, test } from 'vitest'

import { getNiceTicks } from '../getNiceTicks.ts'

test('ticks are round and cover the range', () => {
  expect(getNiceTicks(0, 187)).toEqual([0, 50, 100, 150, 200])
})

test('ticks include zero when values cross it', () => {
  expect(getNiceTicks(-30, 90)).toEqual([-50, 0, 50, 100])
})

test('an empty range gives a single tick', () => {
  expect(getNiceTicks(0, 0)).toEqual([0])
})
