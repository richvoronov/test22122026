import { action, atom, effect, reatomMediaQuery } from '@reatom/core'

export type Theme = 'light' | 'dark'

const STORAGE_KEY = 'expim-theme'

const readSavedTheme = (): Theme | null => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY)
    return saved === 'light' || saved === 'dark' ? saved : null
  } catch {
    return null
  }
}

const isSystemDarkAtom = reatomMediaQuery('(prefers-color-scheme: dark)')
const savedThemeAtom = atom(readSavedTheme(), 'theme.saved')

export const getTheme = (): Theme => savedThemeAtom() ?? (isSystemDarkAtom() ? 'dark' : 'light')

export const toggleThemeAction = action(() => {
  const next = getTheme() === 'dark' ? 'light' : 'dark'
  savedThemeAtom.set(next)
  try {
    localStorage.setItem(STORAGE_KEY, next)
  } catch {
    return
  }
}, 'theme.toggle')

effect(() => {
  document.documentElement.className = getTheme()
}, 'theme.applyToDocument')
