import { reatomComponent } from '@reatom/react'
import { MoonIcon, SunIcon } from 'lucide-react'

import { IconButton } from '#shared/ui/index.ts'

import { getTheme, toggleThemeAction } from '../model/theme.ts'

export const ThemeToggle = reatomComponent(() => {
  const isDark = getTheme() === 'dark'
  return (
    <IconButton
      label={isDark ? 'Включить светлую тему' : 'Включить тёмную тему'}
      icon={isDark ? <SunIcon size="1.25rem" /> : <MoonIcon size="1.25rem" />}
      variant="surface"
      onClick={() => toggleThemeAction()}
    />
  )
}, 'ThemeToggle')
