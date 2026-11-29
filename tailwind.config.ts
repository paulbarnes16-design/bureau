import type { Config } from 'tailwindcss'

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Bureau design tokens, from the Figma file (bureau, Desktop page)
        background:   '#F7F6F5',
        elevated:     '#FFFFFF',
        'elevated-2': '#F5F5F5',
        subdued:      '#949494',
        irn:          '#FF5E6C',
        blue:         '#3E5AD5',
        'sky-blue':   'rgba(255, 94, 108, 0.3)',
      },
      boxShadow: {
        // 'Lighting' effect plus the 6% hairline border cards have in Figma
        card: '0 0 0 1px rgba(0,0,0,0.06), 6px 5px 30px rgba(0,0,0,0.04)', // Lighting token + 1px 6% border
      },
      fontFamily: {
        // Fonts as used in the Figma file:
        // Monument Wide Bold: page title (24), card titles (15), logo
        wide:      ['var(--font-wide)', 'sans-serif'],
        // Monument Narrow Bold: big result numbers (41)
        condensed: ['var(--font-narrow)', 'sans-serif'],
        // DM Sans: input values, FAQs, Privacy Policy, chart y-axis
        sans:      ['var(--font-dm)', 'sans-serif'],
        // IBM Plex Sans: the results sentence
        plex:      ['var(--font-plex)', 'sans-serif'],
        // Monument Normal: buttons, hints (Marginal 11), tables, legends, popovers
        ui:        ['var(--font-ui)', 'sans-serif'],
        // Fraktion Mono: Body Small (12/1.3) labels and tabs, nav, footer, tags
        mono:      ['var(--font-fraktion)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [],
}

export default config
