/** Two seconds of silent 8 kHz mono WAV, so players work without a network or bundled media. */
const samples = 16_000
const header = (s: string) => [...s].map((c) => c.charCodeAt(0))
const le = (n: number, bytes: number) => Array.from({ length: bytes }, (_, i) => (n >> (8 * i)) & 255)
const bytes = [
  ...header("RIFF"),
  ...le(36 + samples, 4),
  ...header("WAVEfmt "),
  ...le(16, 4),
  ...le(1, 2),
  ...le(1, 2),
  ...le(8000, 4),
  ...le(8000, 4),
  ...le(1, 2),
  ...le(8, 2),
  ...header("data"),
  ...le(samples, 4),
]
export const silence = `data:audio/wav;base64,${btoa(String.fromCharCode(...bytes) + "\x80".repeat(samples))}`
