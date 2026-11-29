/**
 * Stacked bar colours from the Figma file (Desktop frame, Data Vis).
 * Bottom to top: two series are navy then pink; a third adds amber on top.
 * A single series is pink.
 */
export const CHART_NAVY = '#32344D'
export const CHART_PINK = '#F13B68' // Magenta
export const CHART_AMBER = '#FFA100'

export function stackColours(count: number): string[] {
  if (count <= 1) return [CHART_PINK]
  return [CHART_NAVY, CHART_PINK, CHART_AMBER].slice(0, count)
}
