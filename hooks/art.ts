import type { Look, Rally } from '../types'
import { SPRITES } from './sprites'
import type { Pose } from './sprites'

const CELL = 3
const GROUND = 72
export const PET_WIDTH = 96
export const PET_HEIGHT = GROUND + 2
export const WALK_MS = 2_000

export type Coat = 'red' | 'purple'
type Colors = Record<string, string>
const COATS: Record<Coat, Colors> = {
  red: { B: '#d42b2c', A: '#e63748', D: '#a92526', P: '#e8485a' },
  purple: { B: '#8a2ea2', A: '#8f33a8', D: '#5f2075', P: '#b247c9' },
}
const FURIOUS: Record<Coat, Colors> = {
  red: { B: '#b40000', A: '#aa0000', H: '#cc2222', S: '#960000' },
  purple: { B: '#54155f', A: '#54155f', H: '#722a7d', S: '#480f52' },
}
const FIXED: Colors = { K: '#160404', W: '#e07a50', T: '#8ab4dc', G: '#a3a3a1', g: '#666664', Y: '#e8a840', y: '#c07c2c' }

/** Cells to move a pose sideways, so its head stays over the same spot as the idle one's. */
const SHIFT: Partial<Record<Pose, number>> = { sad: 2, laptop: -4, proud: -8 }

/** Names the moving part a cell belongs to, or null for one that moves with the whole pet. */
type Part = (row: number, column: number, letter: string) => string | null
type Motion = { pose: Pose; css: string; part?: Part; isFurious?: boolean }

const upper = (row: number) => (row < 10 ? 'up' : null)
const breathe = (seconds: number) => `.up{animation:up ${seconds}s ease-in-out infinite}@keyframes up{50%{transform:translateY(2px)}}`
const blink = '.K{animation:k 4s steps(1) infinite}@keyframes k{95%{opacity:0}}'
const shake = (seconds: number) =>
  `.pet{animation:s ${seconds}s linear infinite}@keyframes s{25%{transform:translateX(-2px)}75%{transform:translateX(2px)}}`
const jump = (seconds: number) =>
  `.pet{animation:j ${seconds}s ease-out infinite}@keyframes j{0%,100%{transform:translateY(0)}45%,55%{transform:translateY(-9px)}}`
const tap = (name: string, seconds: number, delay = 0) =>
  `.${name}{animation:t ${seconds}s steps(1) ${delay}s infinite}@keyframes t{50%{transform:translateY(-3px)}}`

const standing: Motion = {
  pose: 'idle', css: breathe(2.4) + blink, part: (row, _, letter) => (letter === 'K' ? 'K' : upper(row)),
}
const MOTIONS: Record<Look, Motion> = {
  idle: standing,
  working: standing,
  sleep: { pose: 'sleep', css: breathe(4), part: row => (row < 9 ? 'up' : null) },
  happy: { pose: 'joy', css: jump(0.6) },
  cheer: { pose: 'joy', css: jump(0.5) },
  giggle: { pose: 'joy', css: shake(0.3) },
  hurt: {
    pose: 'hurt',
    css: '.pet{transform-box:fill-box;transform-origin:50% 100%;animation:h .7s ease-out both}' +
      '@keyframes h{0%{transform:translateY(0)}35%{transform:translateY(-12px) rotate(6deg)}100%{transform:translateY(0) rotate(0)}}',
  },
  annoyed: { pose: 'annoyed', css: tap('foot', 0.4), part: (row, column) => (row >= 14 && column >= 22 && column < 24 ? 'foot' : null) },
  grumpy: { pose: 'annoyed', css: shake(0.4) },
  angry: { pose: 'angry', css: shake(0.25), isFurious: true },
  scream: { pose: 'angry', css: shake(0.1), isFurious: true },
  dead: {
    pose: 'dead',
    css: '.pet{animation:f .35s ease-in both}@keyframes f{from{transform:translateY(-15px)}}' +
      '.legs{animation:l 1.1s steps(1) .5s infinite}@keyframes l{0%{transform:translateY(3px)}12%{transform:translateY(0)}24%{transform:translateY(3px)}36%{transform:translateY(0)}}',
    part: row => (row < 8 ? 'legs' : null),
  },
  sad: {
    pose: 'sad',
    css: '.T{animation:d 1.4s ease-in infinite}@keyframes d{70%{opacity:1}100%{transform:translateY(20px);opacity:0}}',
    part: (_, __, letter) => (letter === 'T' ? 'T' : null),
  },
  eat: {
    pose: 'eat',
    css: '.up{animation:up .35s steps(1) infinite}@keyframes up{50%{transform:translateY(3px)}}' +
      '.b1,.b2,.b3{animation:b .7s steps(1) both}.b2{animation-delay:.7s}.b3{animation-delay:1.4s}@keyframes b{to{opacity:0}}',
    part: (row, column, letter) =>
      letter === 'Y' || letter === 'y' ? (column >= 14 ? 'b1' : column >= 12 ? 'b2' : 'b3') : upper(row),
  },
  wave: {
    pose: 'wave',
    css: blink + '.arm{animation:a .5s steps(1) infinite}@keyframes a{50%{transform:translateX(-3px)}}',
    part: (row, column, letter) => (letter === 'K' ? 'K' : row < 4 && column < 6 ? 'arm' : null),
  },
  typing: {
    pose: 'laptop',
    css: tap('far', 0.3) + tap('near', 0.3, 0.15) + blink,
    part: (row, column, letter) =>
      letter === 'K' ? 'K' : letter === 'G' || letter === 'g' || row < 10 ? null : column < 9 ? 'far' : column < 15 ? 'near' : null,
  },
  proud: {
    pose: 'proud',
    css: blink + '.lift{animation:p .5s ease-in-out infinite}@keyframes p{50%{transform:translateY(4px)}}',
    part: (row, column, letter) => (letter === 'K' ? 'K' : row < 13 && column < 15 ? 'lift' : null),
  },
}

const rect = (x: number, y: number, width: number, height: number, color: string) =>
  `<rect x="${x}" y="${y}" width="${width}" height="${height}" fill="${color}"/>`

/** A pose standing on the ground. Runs of one color become one rectangle, which keeps the picture small. */
function poseSvg(pose: Pose, colors: Colors, part: Part = () => null): string {
  const rows: readonly string[] = SPRITES[pose]
  const top = GROUND - rows.length * CELL
  const groups = new Map<string, string>()
  const add = (name: string, shape: string) => groups.set(name, (groups.get(name) ?? '') + shape)
  rows.forEach((row, y) => {
    let x = 0
    while (x < row.length) {
      const letter = row[x]!
      const name = part(y, x, letter)
      let end = x + 1
      while (row[end] === letter && part(y, end, letter) === name) end++
      if (letter !== '.') {
        const draw = (color: string) =>
          rect((x + (SHIFT[pose] ?? 0)) * CELL, top + y * CELL, (end - x) * CELL, CELL, color)
        // Skin lies under the eyes and the tear, for when they blink or fall.
        if (letter === 'K' || letter === 'T') add(part(y, x, 'B') ?? '', draw(colors.B!))
        add(name ?? '', draw(colors[letter]!))
      }
      x = end
    }
  })
  // Eyes last, over everything that moves with them.
  return [...groups].sort(([a], [b]) => Number(a === 'K') - Number(b === 'K'))
    .map(([name, shapes]) => (name === '' ? shapes : `<g class="${name}">${shapes}</g>`)).join('')
}

const svg = (width: number, beat: number, css: string, inside: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${PET_HEIGHT}" viewBox="0 0 ${width} ${PET_HEIGHT}" ` +
  `shape-rendering="crispEdges" data-beat="${beat}"><style>${css}` +
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>' +
  rect(0, GROUND, width, 2, '#80808066') + inside + '</svg>'

function dreams(): string {
  const z = (x: number, y: number, size: number, delay: number) =>
    `<path class="z" style="animation-delay:${delay}s" transform="translate(${x} ${y})" d="M0 1H${size}L0 ${size}H${size + 1}" ` +
    'fill="none" stroke="#e9cfc0" stroke-width="2"/>'
  return z(16, 26, 6, 0) + z(6, 14, 8, 1) + z(18, 3, 6, 2)
}
const DREAM_CSS = '.z{animation:z 3s ease-in-out infinite backwards}@keyframes z{0%{opacity:0}40%{opacity:1}100%{opacity:0}}'

/** Where the pet is in its picture, in pixels, and where it walks from. */
export type Place = { width: number; x: number; from: number }
const ALONE: Place = { width: PET_WIDTH, x: 0, from: 0 }

/** `beat` changes the source, so the editor starts the animation again for the same look. */
export function petSvg(look: Look, coat: Coat, beat: number, { width, x, from }: Place = ALONE): string {
  const { pose, css, part, isFurious } = MOTIONS[look]
  const colors = { ...COATS[coat], ...FIXED, ...(isFurious && FURIOUS[coat]) }
  const still = `<g class="pet">${poseSvg(pose, colors, part)}</g>${look === 'sleep' ? dreams() : ''}`
  const at = (inside: string) => `<g transform="translate(${x} 0)">${inside}</g>`
  if (look !== 'working' || from === x) return svg(width, beat, css + (look === 'sleep' ? DREAM_CSS : ''), at(still))
  // One picture holds the whole walk: two leg positions take turns on the way, then the pet stands.
  const time = `${WALK_MS}ms`
  const walk =
    `.go{animation:go ${time} linear both}@keyframes go{from{transform:translateX(${from - x}px)}}` +
    `.wa,.wb{opacity:0;animation:wa .4s steps(1) ${WALK_MS / 400}}.wb{animation-name:wb}` +
    '@keyframes wa{0%{opacity:1}50%{opacity:0}}@keyframes wb{0%{opacity:0}50%{opacity:1}}' +
    `.still{animation:still ${time} steps(1)}@keyframes still{0%,to{opacity:0}}`
  return svg(width, beat, css + walk, at(
    `<g class="go"><g class="wa">${poseSvg('walkA', colors)}</g><g class="wb">${poseSvg('walkB', colors)}</g></g>` +
    `<g class="still">${still}</g>`,
  ))
}

/** The space between the twins, with the ball in it. */
export function courtSvg(rally: Rally, width: number): string {
  const right = width - 8
  const ball = rect(-6, -4, 12, 8, '#e8a840') + rect(-4, -6, 8, 12, '#e8a840') + rect(-4, -4, 4, 4, '#fbe3b0')
  if (rally.phase === 'ready' || rally.phase === 'missed') {
    const x = rally.phase === 'ready' ? right : Math.round(width * 0.7)
    return svg(width, rally.flight, '', `<g transform="translate(${x} ${GROUND - 6})">${ball}</g>`)
  }
  const [from, to] = rally.phase === 'out' ? [right, 8] : [8, right]
  const time = `${rally.flightMs}ms`
  // Sideways at an even speed, up and down along a curve: an arc from two simple moves.
  const css =
    `.x{animation:x ${time} linear both}.y{animation:y ${time} both}` +
    `@keyframes x{from{transform:translateX(${from}px)}to{transform:translateX(${to}px)}}` +
    '@keyframes y{0%{transform:translateY(50px);animation-timing-function:ease-out}' +
    '50%{transform:translateY(12px);animation-timing-function:ease-in}100%{transform:translateY(50px)}}'
  return svg(width, rally.flight, css, `<g class="x"><g class="y">${ball}</g></g>`)
}
