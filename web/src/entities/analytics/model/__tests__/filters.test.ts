import { expect, test } from 'vitest'

import { parseFilters } from '../parseFilters.ts'
import { serializeFilters } from '../serializeFilters.ts'

const parse = (query: string) => parseFilters(new URLSearchParams(query))

test('filters survive a round trip through the address', () => {
  for (const query of ['days=7&marketplace=ozon', 'from=2026-12-01&to=2026-12-05'])
    expect(serializeFilters(parse(query))).toBe(query)
})

test('a malformed address opens the default period', () => {
  for (const query of [
    '',
    'days=7.5',
    'days=0',
    'days=Infinity',
    'days=abc',
    'days=367',
    'from=abc&to=2026-12-05',
    'from=2026-02-31&to=2026-12-05',
    'from=2026-12-05&to=2026-12-01',
    'from=2026-12-01',
    'marketplace=amazon',
  ])
    expect(serializeFilters(parse(query))).toBe('days=30')
})
