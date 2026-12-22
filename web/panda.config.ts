import { defineConfig } from '@pandacss/dev'

import { expimPreset } from './design-system/preset.ts'

export default defineConfig({
  preflight: true,
  jsxFramework: 'react',
  presets: [expimPreset],
  include: ['./src/**/*.{ts,tsx}'],
  importMap: '#styled-system',
  outdir: 'src/shared/styled-system',
  globalCss: {
    '.light': { colorScheme: 'light' },
    '.dark': { colorScheme: 'dark' },
    html: { scrollBehavior: 'smooth' },
    body: { bg: 'bg.canvas', color: 'fg', fontSizePx: 15, lineHeight: '1.4' },
  },
})
