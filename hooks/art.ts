import type { Look, Rally } from '../types'

// Pip is an original creature: a round sprout with a leaf on its head.
const BODY = [
  '......LL........',
  '.....LLL.LL.....',
  '.......LLL......',
  '.....BBBBBB.....',
  '...BBBBBBBBBB...',
  '..BBBBBBBBBBBB..',
  '..BBBBBBBBBBBB..',
  '.BBBBBBBBBBBBBB.',
  '.BBBBBBBBBBBBBB.',
  '.BBBBBBBBBBBBBB.',
  '..BBBBBBBBBBBB..',
  '...BBBBBBBBBB...',
  '...FFF....FFF...',
]
const PIXEL = 4
export const PET_WIDTH = 80
export const PET_HEIGHT = 72
export const COURT_WIDTH = 170

export type Coat = 'mint' | 'peach'
type Colors = Record<string, string>
const COATS: Record<Coat, Colors> = {
  mint: { L: '#4f9d4a', B: '#5cc8b0', F: '#3a9a86' },
  peach: { L: '#4f9d4a', B: '#f2a48c', F: '#c9745c' },
}
const RED = '#e5484d'
const INK = '#22302d'
const BLUSH = '#f29a9a'

type Spot = readonly [x: number, y: number, width: number, height: number, color?: string]

// Tall eyes with the shine at the same side: a shine at the outer corners reads as a glare.
const OPEN: Spot[] = [[4, 5, 2, 3], [10, 5, 2, 3], [4, 5, 1, 1, '#fff'], [10, 5, 1, 1, '#fff'], [2, 8, 2, 1, BLUSH], [12, 8, 2, 1, BLUSH]]
const SHUT: Spot[] = [[4, 7, 2, 1], [10, 7, 2, 1]]
const GLAD: Spot[] = [[3, 7, 1, 1], [4, 6, 2, 1], [6, 7, 1, 1], [9, 7, 1, 1], [10, 6, 2, 1], [12, 7, 1, 1], [2, 8, 2, 1, BLUSH], [12, 8, 2, 1, BLUSH]]
const CROSS: Spot[] = [[3, 5, 1, 1], [4, 6, 2, 2], [11, 6, 2, 2], [13, 5, 1, 1], [4, 5, 1, 1], [12, 5, 1, 1]]
const SPUN: Spot[] = [[3, 5, 1, 1], [5, 5, 1, 1], [4, 6, 1, 1], [3, 7, 1, 1], [5, 7, 1, 1], [10, 5, 1, 1], [12, 5, 1, 1], [11, 6, 1, 1], [10, 7, 1, 1], [12, 7, 1, 1]]
const SMILE: Spot[] = [[6, 8, 1, 1], [7, 9, 2, 1], [9, 8, 1, 1]]
const FLAT: Spot[] = [[7, 9, 2, 1]]
const FROWN: Spot[] = [[6, 9, 1, 1], [7, 8, 2, 1], [9, 9, 1, 1]]
const LAUGH: Spot[] = [[6, 8, 4, 1], [7, 9, 2, 1, RED]]
const YELL: Spot[] = [[6, 8, 4, 3], [7, 9, 2, 2, RED]]

type Move = 'breathe' | 'bounce' | 'shake' | 'wobble' | 'jump' | 'none'
type Style = { face: Spot[]; move: Move; seconds: number; body?: string }

const STYLES: Record<Look, Style> = {
  idle: { face: [...OPEN, ...SMILE], move: 'breathe', seconds: 2.4 },
  working: { face: [...OPEN, ...LAUGH], move: 'bounce', seconds: 1 },
  sleep: { face: [...SHUT, ...FLAT], move: 'breathe', seconds: 4 },
  happy: { face: [...GLAD, ...SMILE], move: 'bounce', seconds: 0.6 },
  giggle: { face: [...GLAD, ...LAUGH], move: 'wobble', seconds: 0.3 },
  dizzy: { face: [...SPUN, ...FROWN], move: 'wobble', seconds: 0.7 },
  annoyed: { face: [...SHUT, ...FROWN], move: 'breathe', seconds: 1.2 },
  angry: { face: [...CROSS, ...FROWN], move: 'shake', seconds: 0.25, body: '#e8806b' },
  scream: { face: [...CROSS, ...YELL], move: 'shake', seconds: 0.12, body: RED },
  // Turned away: no face.
  sulk: { face: [], move: 'breathe', seconds: 3 },
  grumpy: { face: [...SHUT, ...FROWN], move: 'shake', seconds: 0.4 },
  eat: { face: [...GLAD, ...LAUGH], move: 'bounce', seconds: 0.4 },
  wave: { face: [...OPEN, ...LAUGH], move: 'jump', seconds: 0.8 },
  cheer: { face: [...GLAD, ...LAUGH], move: 'jump', seconds: 0.5 },
  sad: { face: [...SHUT, ...FROWN], move: 'none', seconds: 1 },
}

const FRAMES: Record<Move, string> = {
  breathe: '50%{transform:scale(1.03,.96)}',
  bounce: '50%{transform:translateY(-7px)}',
  shake: '25%{transform:translateX(-3px)}75%{transform:translateX(3px)}',
  wobble: '25%{transform:rotate(-7deg)}75%{transform:rotate(7deg)}',
  jump: '40%{transform:translateY(-12px)}60%{transform:translateY(-12px)}',
  none: '',
}

const rect = (x: number, y: number, w: number, h: number, color: string) =>
  `<rect x="${x * PIXEL}" y="${y * PIXEL}" width="${w * PIXEL}" height="${h * PIXEL}" fill="${color}"/>`

/** Runs of one color become one rectangle, which keeps the picture small. */
function bodySvg(colors: Colors): string {
  return BODY.map((row, y) =>
    [...row.matchAll(/([A-Z])\1*/g)].map(run => rect(run.index, y, run[0].length, 1, colors[run[1]!]!)).join(''),
  ).join('')
}

const svg = (width: number, beat: number, css: string, inside: string) =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${PET_HEIGHT}" viewBox="0 0 ${width} ${PET_HEIGHT}" ` +
  `shape-rendering="crispEdges" data-beat="${beat}"><style>${css}` +
  '@media (prefers-reduced-motion:reduce){*{animation:none!important}}</style>' + inside + '</svg>'

/** `beat` changes the source, so the editor starts the animation again for the same look. */
export function petSvg(look: Look, coat: Coat, beat: number): string {
  const { face, move, seconds, body } = STYLES[look]
  const colors: Colors = { ...COATS[coat], ...(body && { B: body }) }
  const css =
    `.pet{transform-box:fill-box;transform-origin:50% 100%;animation:m ${seconds}s ease-in-out infinite}` +
    `@keyframes m{${FRAMES[move]}}`
  const marks = face
    .map(([x, y, w, h, color]) => rect(x, y, w, h, color ?? INK)).join('')
  return svg(PET_WIDTH, beat, css, `<g transform="translate(8 18)"><g class="pet">${bodySvg(colors)}${marks}</g></g>`)
}

/** The space between the twins, with the ball in it. */
export function courtSvg(rally: Rally): string {
  const right = COURT_WIDTH - 12
  const ball = '<circle r="7" fill="#f5c542"/><path d="M-7 0H7M0 -7V7" stroke="#b98a1c" stroke-width="2"/>'
  if (rally.phase === 'ready' || rally.phase === 'missed') {
    const x = rally.phase === 'ready' ? right : COURT_WIDTH * 0.7
    return svg(COURT_WIDTH, rally.flight, '', `<g transform="translate(${x} 60)">${ball}</g>`)
  }
  const [from, to] = rally.phase === 'out' ? [right, 12] : [12, right]
  const time = `${rally.flightMs}ms`
  // Sideways at an even speed, up and down along a curve: an arc from two simple moves.
  const css =
    `.x{animation:x ${time} linear both}.y{animation:y ${time} both}` +
    `@keyframes x{from{transform:translateX(${from}px)}to{transform:translateX(${to}px)}}` +
    '@keyframes y{0%{transform:translateY(50px);animation-timing-function:ease-out}' +
    '50%{transform:translateY(12px);animation-timing-function:ease-in}100%{transform:translateY(50px)}}'
  return svg(COURT_WIDTH, rally.flight, css, `<g class="x"><g class="y">${ball}</g></g>`)
}
