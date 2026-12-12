/**
 * accent.js — the colour maths behind the easter egg (hooks/useAccentEgg.js).
 *
 * A company's brand colour is rarely usable as-is: yellow vanishes on the paper
 * background, navy vanishes on the dark one, and neither is safe behind text.
 * From one hex this derives, for each theme, the four tokens index.css reads:
 *
 *   --accent       decoration (dots, rules, borders): the brand colour, nudged
 *                  only if it would be too faint to see
 *   --accent-rgb   the same, as "r, g, b" for rgba()
 *   --accent-ink   the accent as small text: 4.6:1 or better on the background
 *   --acc-bg       solid blocks (quote card, contact): dark enough for their text
 */
const THEMES = {
  light: { bg: '#f4f1ea', blockText: '#fff4ec', accentMin: 1.9, inkMin: 4.6, blockMin: 4.6 },
  dark: { bg: '#0e0f0e', blockText: '#fff2e8', accentMin: 3, inkMin: 7, blockMin: 5.2 },
}

const HEX = /^#([0-9a-f]{3}|[0-9a-f]{6})$/i
export const isHex = (v) => typeof v === 'string' && HEX.test(v.trim())

function toRgb(hex) {
  let h = hex.trim().slice(1)
  if (h.length === 3) h = [...h].map((c) => c + c).join('')
  return [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16))
}
const toHex = (rgb) => '#' + rgb.map((v) => Math.round(v).toString(16).padStart(2, '0')).join('')

function toHsl([r, g, b]) {
  r /= 255
  g /= 255
  b /= 255
  const max = Math.max(r, g, b)
  const min = Math.min(r, g, b)
  const l = (max + min) / 2
  if (max === min) return [0, 0, l]
  const d = max - min
  const s = l > 0.5 ? d / (2 - max - min) : d / (max + min)
  const h = max === r ? (g - b) / d + (g < b ? 6 : 0) : max === g ? (b - r) / d + 2 : (r - g) / d + 4
  return [h / 6, s, l]
}
function fromHsl([h, s, l]) {
  if (s === 0) return [l * 255, l * 255, l * 255]
  const q = l < 0.5 ? l * (1 + s) : l + s - l * s
  const p = 2 * l - q
  const hue = (t) => {
    t = (t + 1) % 1
    if (t < 1 / 6) return p + (q - p) * 6 * t
    if (t < 1 / 2) return q
    if (t < 2 / 3) return p + (q - p) * (2 / 3 - t) * 6
    return p
  }
  return [hue(h + 1 / 3), hue(h), hue(h - 1 / 3)].map((v) => v * 255)
}

function luminance(rgb) {
  const [r, g, b] = rgb.map((v) => {
    v /= 255
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
  })
  return 0.2126 * r + 0.7152 * g + 0.0722 * b
}
/** WCAG contrast ratio between two hex colours. */
export function contrast(a, b) {
  const [hi, lo] = [luminance(toRgb(a)), luminance(toRgb(b))].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

/** Move a colour's lightness (keeping its hue) until it reaches `min` contrast against `against`. */
function reach(hex, against, min, direction) {
  const [h, s, l0] = toHsl(toRgb(hex))
  let out = hex
  for (let l = l0; contrast(out, against) < min && l > 0 && l < 1; ) {
    l = Math.min(1, Math.max(0, l + direction * 0.01))
    out = toHex(fromHsl([h, s, l]))
  }
  return out
}

/** { light: { accent, rgb, ink, block }, dark: { … } } for one brand colour. */
export function accentPalette(hex) {
  const out = {}
  for (const [theme, t] of Object.entries(THEMES)) {
    const away = theme === 'light' ? -1 : 1 // darker on paper, lighter on the dark theme
    const accent = reach(hex, t.bg, t.accentMin, away)
    out[theme] = {
      accent,
      rgb: toRgb(accent).join(', '),
      ink: reach(accent, t.bg, t.inkMin, away),
      block: reach(hex, t.blockText, t.blockMin, -1),
    }
  }
  return out
}

/** The palette as CSS that re-points the tokens while <html data-accent> is set. */
export function accentCss(hex) {
  const p = accentPalette(hex)
  const vars = (v) => `--accent:${v.accent};--accent-rgb:${v.rgb};--accent-ink:${v.ink};--acc-bg:${v.block}`
  // :root:root — these are appended after the stylesheet, but must not depend on it.
  return `:root:root[data-accent]{${vars(p.light)}}:root:root[data-accent][data-theme='dark']{${vars(p.dark)}}`
}

/** Roles that take part: every experience entry with an `id` and a hex `accent`. Longest name first, for matching. */
export function eggCompanies(experience) {
  return (Array.isArray(experience) ? experience : [])
    .filter((e) => e.id && e.company && isHex(e.accent))
    .map((e) => ({ id: e.id, company: e.company, color: e.accent.trim() }))
    .sort((a, b) => b.company.length - a.company.length)
}

/** The id of the company a piece of text names ("Security Research Intern · Harness" → "harness"), else undefined. */
export function eggIn(text, companies) {
  const s = String(text || '')
  return companies.find((c) => s.includes(c.company))?.id
}
