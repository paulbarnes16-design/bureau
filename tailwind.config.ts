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
        card: '0 0 0 1px rgba(0,0,0,0.06), 6px 5px 30px rgba(0,0,0,0.04)',
      },
      fontFamily: {
        writer:    ['var(--font-writer)', 'serif'],
        mamoth:    ['var(--font-mamoth)', 'serif'],
        // Titles: PP Monument Wide Bold. Labels and small UI text: PP Monument Normal.
        // Page title: PP Monument Extended Black
        title:     ['var(--font-title)', 'sans-serif'],
        wide:      ['var(--font-wide)', 'sans-serif'],
        ui:        ['var(--font-ui)', 'sans-serif'],
        // Big result numbers: PP Monument Narrow Bold
        condensed: ['var(--font-narrow)', 'var(--font-pangram-condensed)', 'sans-serif'],
        mono:      ['var(--font-fraktion)', 'ui-monospace', 'Menlo', 'monospace'],
        sans:      ['var(--font-pangram-sans)', 'system-ui', '-apple-system', 'sans-serif'],
      },
    },
  },
  plugins: [],
}

export default config
