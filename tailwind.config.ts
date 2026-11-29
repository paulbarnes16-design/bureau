import type { Config } from 'tailwindcss'
import plugin from 'tailwindcss/plugin'

/**
 * Text styles, named and defined exactly as in the Figma file ("bureau", Components page).
 * Components use these classes (e.g. `text-body-small`) rather than raw sizes, so a change
 * to a style in Figma is a one-line change here.
 */
const TEXT_STYLES: Record<string, Record<string, string>> = {
  // Monument Wide Bold
  '.text-subtitle':       { fontFamily: 'var(--font-wide)', fontWeight: '700', fontSize: '24px', lineHeight: '1' },
  '.text-subtitle-sm':    { fontFamily: 'var(--font-wide)', fontWeight: '700', fontSize: '18px', lineHeight: '1.2' },
  '.text-card-title':     { fontFamily: 'var(--font-wide)', fontWeight: '700', fontSize: '15px', lineHeight: '1' },
  '.text-logo':           { fontFamily: 'var(--font-wide)', fontWeight: '700', fontSize: '12px', lineHeight: '1' },
  // Monument Narrow Bold
  '.text-number':         { fontFamily: 'var(--font-narrow)', fontWeight: '700', fontSize: '41px', lineHeight: '1' },
  // Monument Normal
  '.text-body-small':     { fontFamily: 'var(--font-ui)', fontWeight: '400', fontSize: '13px', lineHeight: '1.4' },
  '.text-body-small-bold':{ fontFamily: 'var(--font-ui)', fontWeight: '700', fontSize: '13px', lineHeight: '1.2' },
  '.text-data':           { fontFamily: 'var(--font-ui)', fontWeight: '400', fontSize: '11px', lineHeight: 'normal' }, // graph and table figures
  '.text-data-bold':      { fontFamily: 'var(--font-ui)', fontWeight: '700', fontSize: '11px', lineHeight: 'normal' }, // table headers
  // Fraktion Mono
  '.text-marginal':       { fontFamily: 'var(--font-fraktion)', fontWeight: '400', fontSize: '11px', lineHeight: 'normal' },
  '.text-marginal-bold':  { fontFamily: 'var(--font-fraktion)', fontWeight: '700', fontSize: '11px', lineHeight: 'normal' },
  '.text-super-marginal': { fontFamily: 'var(--font-fraktion)', fontWeight: '700', fontSize: '9px', lineHeight: 'normal', textTransform: 'uppercase' },
  '.text-nav':            { fontFamily: 'var(--font-fraktion)', fontWeight: '400', fontSize: '13px', lineHeight: '16px' },
}

const config: Config = {
  content: [
    './app/**/*.{js,ts,jsx,tsx,mdx}',
    './components/**/*.{js,ts,jsx,tsx,mdx}',
  ],
  theme: {
    extend: {
      colors: {
        // Colour tokens from the Figma file
        background:   '#F7F6F5',
        elevated:     '#FFFFFF',
        'elevated-2': '#F5F5F5',
        subdued:      '#5D5D5D',
        irn:          '#F13B68', // Magenta
        // Stacked bar chart colours (lib/chart-colours.ts)
        'chart-navy': '#32344D',
        'chart-amber':'#FFA100',
      },
      boxShadow: {
        // 'Lighting' effect plus the cards' 1px 6% border
        card: '0 0 0 1px rgba(0,0,0,0.06), 6px 5px 30px rgba(0,0,0,0.04)',
      },
      fontFamily: {
        // Only PP Monument and PP Fraktion. Prefer the named text styles above.
        wide:      ['var(--font-wide)', 'sans-serif'],
        condensed: ['var(--font-narrow)', 'sans-serif'],
        sans:      ['var(--font-ui)', 'sans-serif'],
        ui:        ['var(--font-ui)', 'sans-serif'],
        mono:      ['var(--font-fraktion)', 'ui-monospace', 'monospace'],
      },
    },
  },
  plugins: [plugin(({ addComponents }) => addComponents(TEXT_STYLES))],
}

export default config
