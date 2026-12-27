/** Small, dependency-free color helpers. Input: #rgb, #rrggbb, #rrggbbaa or oklch(). */
export type Rgb = { r: number; g: number; b: number; a: number }
export type Oklch = { l: number; c: number; h: number; a: number }

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const toGamma = (v: number) => (v <= 0.0031308 ? v * 12.92 : 1.055 * v ** (1 / 2.4) - 0.055)
const clamp = (v: number) => Math.min(1, Math.max(0, v))

export function oklchToRgb({ l, c, h, a }: Oklch): Rgb {
  const hr = (h * Math.PI) / 180
  const A = c * Math.cos(hr)
  const B = c * Math.sin(hr)
  const L = (l + 0.3963377774 * A + 0.2158037573 * B) ** 3
  const M = (l - 0.1055613458 * A - 0.0638541728 * B) ** 3
  const S = (l - 0.0894841775 * A - 1.291485548 * B) ** 3
  return {
    r: clamp(toGamma(4.0767416621 * L - 3.3077115913 * M + 0.2309699292 * S)),
    g: clamp(toGamma(-1.2684380046 * L + 2.6097574011 * M - 0.3413193965 * S)),
    b: clamp(toGamma(-0.0041960863 * L - 0.7034186147 * M + 1.707614701 * S)),
    a,
  }
}

export function rgbToOklch({ r, g, b, a }: Rgb): Oklch {
  const [lr, lg, lb] = [toLinear(r), toLinear(g), toLinear(b)]
  const L = Math.cbrt(0.4122214708 * lr + 0.5363325363 * lg + 0.0514459929 * lb)
  const M = Math.cbrt(0.2119034982 * lr + 0.6806995451 * lg + 0.1073969566 * lb)
  const S = Math.cbrt(0.0883024619 * lr + 0.2817188376 * lg + 0.6299787005 * lb)
  const l = 0.2104542553 * L + 0.793617785 * M - 0.0040720468 * S
  const A = 1.9779984951 * L - 2.428592205 * M + 0.4505937099 * S
  const B = 0.0259040371 * L + 0.7827717662 * M - 0.808675766 * S
  const c = Math.hypot(A, B)
  return { l, c, h: c < 0.0005 ? 0 : ((Math.atan2(B, A) * 180) / Math.PI + 360) % 360, a }
}

export function parseColor(input: string): Rgb | null {
  const s = input.trim().toLowerCase()
  const hex = /^#([0-9a-f]{3}|[0-9a-f]{6}|[0-9a-f]{8})$/.exec(s)?.[1]
  if (hex) {
    const full = hex.length === 3 ? [...hex].map((x) => x + x).join("") : hex
    const at = (i: number) => parseInt(full.slice(i, i + 2), 16) / 255
    return { r: at(0), g: at(2), b: at(4), a: full.length === 8 ? at(6) : 1 }
  }
  const ok = /^oklch\(\s*([\d.]+)(%?)\s+([\d.]+)\s+(-?[\d.]+)(?:deg)?\s*(?:\/\s*([\d.]+)(%?)\s*)?\)$/.exec(s)
  if (!ok) return null
  const l = Number(ok[1]) / (ok[2] ? 100 : 1)
  const a = ok[5] === undefined ? 1 : Number(ok[5]) / (ok[6] ? 100 : 1)
  if (![l, a].every((v) => v >= 0 && v <= 1)) return null
  return oklchToRgb({ l, c: Number(ok[3]), h: Number(ok[4]), a })
}

export function toHex(input: string): string {
  const c = parseColor(input)
  if (!c) throw new Error(`Invalid color: ${input}`)
  const p = (v: number) =>
    Math.round(v * 255)
      .toString(16)
      .padStart(2, "0")
  return `#${p(c.r)}${p(c.g)}${p(c.b)}${c.a < 1 ? p(c.a) : ""}`
}

export function toOklch(input: string): string {
  const c = parseColor(input)
  if (!c) throw new Error(`Invalid color: ${input}`)
  const o = rgbToOklch(c)
  const n = (v: number, d: number) => String(Number(v.toFixed(d)))
  return `oklch(${n(o.l, 4)} ${n(o.c, 4)} ${n(o.h, 2)}${c.a < 1 ? ` / ${n(c.a, 3)}` : ""})`
}

function luminance(c: Rgb) {
  return 0.2126 * toLinear(c.r) + 0.7152 * toLinear(c.g) + 0.0722 * toLinear(c.b)
}

/** WCAG 2.x contrast ratio. Translucent foregrounds are composited on the background first. */
export function contrastRatio(foreground: string, background: string): number {
  const f = parseColor(foreground)
  const b = parseColor(background)
  if (!f || !b) return Number.NaN
  const mix = (x: number, y: number) => x * f.a + y * (1 - f.a)
  const [l1, l2] = [luminance({ r: mix(f.r, b.r), g: mix(f.g, b.g), b: mix(f.b, b.b), a: 1 }), luminance(b)]
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05)
}

/** Black or white, whichever reads better on the given color. */
export function readableOn(background: string): string {
  return contrastRatio("#ffffff", background) >= contrastRatio("#111111", background) ? "#ffffff" : "#111111"
}
