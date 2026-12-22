import type { Marketplace } from '#entities/analytics/index.ts'

export type ImportResult = {
  added: number
  updated: number
  unchanged: number
  rejected: number
  errors: { line: number; message: string }[]
}

export type ImportRecord = {
  id: number
  importedAtUtc: string
  marketplace: Marketplace
  fileName: string
  added: number
  updated: number
  unchanged: number
  rejected: number
}
