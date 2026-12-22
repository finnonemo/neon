// The ink an avatar's initials take on any background colour: Core's white ink or its dark ink,
// whichever gives the higher WCAG 2 contrast. A port of the contrast math of scripts/contrast.mjs
// (scripts/lib/colors.mjs: luminance, contrast, and a translucent ink drawn over its background).
//
// Both inks are Core's, not chosen here:
//   white  Text/text-on-color, White/100 (#ffffff), the initials of Core's Avatar in every Color
//          (core/components/avatar.md, Theme tokens)
//   dark   Text/text-primary in Light, Black/85A (#000000d9), the ink of Core's Avatar at
//          Color=Neutral (core/components/avatar.md); it is a Core color in both modes
//          (theme/tokens/colors.json), so it does not follow Dark's white Text/text-primary
// A tie goes to white, Core's Default ink.

const WHITE = { rgb: [255, 255, 255], alpha: 1 }
const DARK = { rgb: [0, 0, 0], alpha: 0xd9 / 255 }

type Rgb = [number, number, number]

/** `#rgb` or `#rrggbb` as [r, g, b]; null for anything else (a keyword, a translucent or CSS-variable color). */
export function parseHex(value: string): Rgb | null {
  const hex = value.trim().match(/^#([0-9a-f]{3}|[0-9a-f]{6})$/i)?.[1]
  if (!hex) return null
  const full = hex.length === 3 ? [...hex].map((c) => c + c).join("") : hex
  return [0, 2, 4].map((i) => parseInt(full.slice(i, i + 2), 16)) as Rgb
}

const luminance = (rgb: Rgb) =>
  rgb
    .map((v) => v / 255)
    .map((v) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4))
    .reduce((sum, v, i) => sum + v * [0.2126, 0.7152, 0.0722][i], 0)

/** WCAG 2 contrast ratio of two opaque colors. */
export function contrast(a: Rgb, b: Rgb) {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi + 0.05) / (lo + 0.05)
}

// Ink that is not opaque is drawn over the background, as roleContrast does.
const over = ({ rgb, alpha }: { rgb: number[]; alpha: number }, under: Rgb) =>
  rgb.map((channel, i) => channel * alpha + under[i] * (1 - alpha)) as Rgb

/**
 * The ink for initials on an opaque `#rgb` / `#rrggbb` background: `ink` as CSS color text and its
 * contrast `ratio`. Null when the background is not such a hex, since nothing then says which ink reads.
 */
export function markInk(background: string): { ink: string; ratio: number } | null {
  const bg = parseHex(background)
  if (!bg) return null
  const white = contrast(over(WHITE, bg), bg)
  const dark = contrast(over(DARK, bg), bg)
  return dark > white
    ? { ink: "rgba(0, 0, 0, 0.851)", ratio: dark }
    : { ink: "rgb(255, 255, 255)", ratio: white }
}
