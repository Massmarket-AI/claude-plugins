// (0.7.171) The dark money card on top of the side panel, drawn from the dashboard's own part. Rob, 2026-12-25, of the trial of it:
// "I like the side panel a lot. We can roll it out." It draws only what OW put in the answer. ⛔ No cash or runway is ever in it.
import type { MmHqPart } from '../types'
import { DOTS } from './hqdots'

const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')

/** One line in the headline font: a single path of round dots. `y` is the baseline, `pitch` the distance between dots. */
export function dotted(text: string, x: number, y: number, pitch: number): { d: string; width: number } {
  let at = 0
  let d = ''
  for (const ch of text) {
    const glyph = DOTS[ch]
    if (!glyph) {
      at += 5
      continue
    }
    const [advance, low, rows] = glyph
    for (let r = 0; r * 4 < rows.length; r++) {
      const bits = parseInt(rows.slice(r * 4, r * 4 + 4), 16)
      for (let c = 0; c < 16; c++)
        if (bits & (1 << c)) d += `M${+(x + (at + c - 1 + 0.5) * pitch).toFixed(1)} ${+(y - (low + r + 0.5) * pitch).toFixed(1)}h0`
    }
    at += advance
  }
  return { d, width: at * pitch }
}

const W = 440
const SANS = "Inter,-apple-system,'SF Pro Text','Segoe UI',sans-serif"
const MONO = "'JetBrains Mono',ui-monospace,Menlo,Consolas,monospace"
const SHADES = ['#ffffff', '#a8a29a', '#6b665f', '#474340']

/** The card on top: this month's money, where it came from, and what is expected. Dark in both modes, as on the website. */
export function moneyCard(part: MmHqPart, clock: string): { svg: string; alt: string } {
  const found = /^(\$[\d,.]+K?)\s+(.*)$/.exec(part.title)
  const amount = found?.[1] ?? part.title
  const when = found?.[2] ?? ''
  const sources = part.rows.filter(r => typeof r.level === 'number' && r.value).slice(0, 4)
  const total = sources.reduce((n, r) => n + (r.level ?? 0), 0) || 1
  const facts = part.rows.filter(r => typeof r.level !== 'number' && r.value).slice(0, 3)
  const pitch = Math.min(5, (W - 48) / Math.max(1, dotted(amount, 0, 0, 1).width))
  const head = dotted(amount, 24, 112, pitch)
  let x = 24
  const wide = W - 48 - (sources.length - 1) * 3
  const bar = sources
    .map((r, n) => {
      const w = Math.max(4, ((r.level ?? 0) / total) * wide)
      const one = `<rect x="${x.toFixed(1)}" y="152" width="${w.toFixed(1)}" height="8" rx="2" fill="${SHADES[n]}"/>`
      x += w + 3
      return one
    })
    .join('')
  const col = (W - 48) / Math.max(1, sources.length)
  const names = sources
    .map(
      (r, n) =>
        `<rect x="${24 + n * col}" y="178" width="7" height="7" rx="1.5" fill="${SHADES[n]}"/><text x="${24 + n * col + 13}" y="185" font-size="11.5" fill="#b9b3a9">${esc(short(r.label))}</text><text x="${24 + n * col}" y="205" font-size="15" font-weight="600" fill="#fff">${esc(r.value ?? '')}</text>`,
    )
    .join('')
  const line = facts
    .map((r, n) => {
      const y = 240 + n * 23
      const color = r.tone === 'warn' || r.tone === 'down' ? '#ff6a3d' : '#ffffff'
      return `<text x="24" y="${y}" font-size="12.5" fill="#b9b3a9">${esc(r.label)}</text><text x="${W - 24}" y="${y}" font-size="13" font-weight="600" text-anchor="end" fill="${color}">${esc(r.value ?? '')}</text>`
    })
    .join('')
  const H = 230 + facts.length * 23 + (facts.length ? 4 : -8)
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" font-family="${SANS}">
<defs>
<radialGradient id="a"><stop offset="0" stop-color="#ff3d00" stop-opacity=".62"/><stop offset=".5" stop-color="#b32b00" stop-opacity=".22"/><stop offset="1" stop-color="#b32b00" stop-opacity="0"/></radialGradient>
<radialGradient id="b"><stop offset="0" stop-color="#5b5148" stop-opacity=".6"/><stop offset="1" stop-color="#5b5148" stop-opacity="0"/></radialGradient>
<pattern id="g" width="22" height="22" patternUnits="userSpaceOnUse"><path d="M22 0H0V22" fill="none" stroke="#fff" stroke-opacity=".05"/></pattern>
<clipPath id="c"><rect width="${W}" height="${H}" rx="14"/></clipPath>
<style>@media (prefers-reduced-motion:no-preference){.m{animation:m 26s ease-in-out infinite alternate}.n{animation:n 34s ease-in-out infinite alternate}}@keyframes m{to{transform:translate(-120px,46px)}}@keyframes n{to{transform:translate(90px,-30px)}}</style>
</defs>
<g clip-path="url(#c)"><rect width="${W}" height="${H}" fill="#0a0a0a"/><circle class="m" cx="${W - 40}" cy="10" r="190" fill="url(#a)"/><circle class="n" cx="60" cy="${H}" r="180" fill="url(#b)"/><rect width="${W}" height="${H}" fill="url(#g)"/></g>
<text x="24" y="36" font-family="${MONO}" font-size="11" letter-spacing="1.2" fill="#e9e4da">MASSMARKET HQ</text><text x="${W - 24}" y="36" font-family="${MONO}" font-size="11" text-anchor="end" fill="#e9e4da">${esc(clock)}</text>
<path d="${head.d}" stroke="#fff" stroke-width="${(pitch * 0.96).toFixed(2)}" stroke-linecap="round" fill="none"/>
<text x="24" y="141" font-size="13" fill="#d6d0c5">${esc(when)}</text>
${bar}${names}${line}
</svg>`
  const alt = `${part.title}. ${[...sources, ...facts].map(r => `${r.label}: ${r.value}`).join('. ')}.`
  return { svg, alt }
}

/** The names under the bar are narrow: the last word or two carries them. */
const short = (label: string) => label.replace(/^HighLevel /, '').replace(/ clients$/, '').replace(/^Affiliate.*/, 'Affiliate')
