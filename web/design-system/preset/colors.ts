import type { SemanticTokens } from '@pandacss/dev'

const themed = (light: string, dark: string) => ({ value: { base: light, _dark: dark } })

export const colors: SemanticTokens['colors'] = {
  bg: {
    DEFAULT: themed('#ffffff', '#202127'),
    canvas: themed('#eceef3', '#0f1014'),
    pane: themed('#f6f7fa', '#17181d'),
    panel: themed('#ffffff', '#202127'),
    subtle: themed('#f2f3f7', '#26272e'),
    muted: themed('#e6e8ef', '#2f3039'),
    emphasized: themed('#d6d9e3', '#3d3f4a'),
  },
  fg: {
    DEFAULT: themed('#1c1d26', '#f1f2f6'),
    muted: themed('#5d6072', '#a9acba'),
    subtle: themed('#6e7184', '#8f92a1'),
    error: themed('#b42a35', '#f28b91'),
  },
  border: {
    DEFAULT: themed('rgba(28, 29, 38, 0.09)', 'rgba(255, 255, 255, 0.09)'),
    field: themed('#898ea2', '#757a8c'),
    emphasized: themed('#5f74e0', '#7c8ff0'),
    error: themed('#d5404b', '#f28b91'),
    subtle: themed('rgba(28, 29, 38, 0.06)', 'rgba(255, 255, 255, 0.06)'),
  },
  accent: {
    main: themed('#5468d4', '#5264d0'),
    heavy: themed('#4557bd', '#4557bd'),
    second: themed('#5468d4', '#a3b0f7'),
    dark2: themed('#4557bd', '#b4bffa'),
    light2: themed('#e7eafb', '#2b3052'),
    light3: themed('#f1f3fd', '#252946'),
    light3Darken: themed('#dfe3fa', '#353b63'),
    light4: themed('#eef0fc', '#262a45'),
  },
  tone: {
    positive: themed('#1c6b34', '#74d08f'),
    positiveBg: themed('#e3f5e6', '#1c3324'),
    negative: themed('#b42a35', '#f28b91'),
    negativeBg: themed('#fdebec', '#3d2226'),
    warning: themed('#7a4d00', '#f0bf62'),
    warningBg: themed('#fcf1da', '#372b14'),
  },
  chart: {
    revenue: themed('#7b8197', '#9b9fb0'),
    profit: themed('#5f74e0', '#7c8ff0'),
    cost: themed('#f47230', '#e76624'),
    commission: themed('#00b894', '#00a888'),
    logistics: themed('#f2a600', '#d28e05'),
    advertising: themed('#ee7fac', '#e24d8b'),
    storage: themed('#008a17', '#0aac23'),
    otherFees: themed('#a8329b', '#a94fc0'),
    uncosted: themed('#b9bdca', '#565965'),
    grid: themed('#eceef3', '#2f3039'),
    axis: themed('#c3c7d3', '#565965'),
  },
}
