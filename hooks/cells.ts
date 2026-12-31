import type { Look, Rally } from '../types'
import { INK, PAPER, colorsOf } from './art'
import type { Coat } from './art'
import { DRAWINGS, TINTS, WALK } from './mini'

// The terminal's picture of Coco, as small as Claude's own mascot: see docs/decisions/0008 and 0010.
// A character shows two points, one above the other. Lengths are in points, unless a name says rows.

const STAGE_HEIGHT = 8
export const STAGE_ROWS = STAGE_HEIGHT / 2
const PET_WIDTH = 12
const EDGE = 1
const PLACE = PET_WIDTH + 2 * EDGE
/** The ball needs some way to fly. */
const FLIGHT_ROOM = 8
/** With fewer free rows than this Coco is one line of text, so it never fills a small window. */
const PICTURE_FROM_ROWS = 6

/** Whether the window has room for the picture. */
export function hasRoom(maxRows: number, columns: number, isFullscreen: boolean, isRally: boolean): boolean {
  // On the main screen the band may take the whole window; Coco asks for half of it.
  const rows = isFullscreen ? maxRows : Math.floor(maxRows / 2)
  return rows >= PICTURE_FROM_ROWS && columns >= (isRally ? 2 * PLACE + FLIGHT_ROOM : PLACE)
}

export type Actor = { look: Look; coat: Coat; says: string; from: number; to: number; walkMs: number }
/** What the terminal draws. A new `beat` starts the movement again. */
export type Scene = {
  columns: number
  beat: number
  actors: Actor[]
  ball: { phase: Rally['phase']; flightMs: number } | null
}

type Place = { x: number; y: number }
const HOME: Place = { x: 0, y: 0 }

/** True in the second half of every `period`. */
const flips = (ms: number, period: number) => ms % period >= period / 2
const shake = (ms: number, period: number): Place => ({ x: [0, -1, 0, 1][Math.floor((4 * (ms % period)) / period)]!, y: 0 })
const hop = (ms: number, period: number, height: number): Place => ({ x: 0, y: -Math.round(height * Math.sin((Math.PI * ms) / period)) })

/** How the whole pet moves, `ms` after its look began. */
function sway(look: Look, ms: number): Place {
  switch (look) {
    case 'happy': return hop(ms % 600, 600, 1)
    case 'cheer': return hop(ms % 500, 500, 1)
    case 'giggle': return shake(ms, 300)
    case 'grumpy': return shake(ms, 400)
    case 'angry': return shake(ms, 250)
    case 'scream': return shake(ms, 200)
    case 'hurt': return ms < 700 ? hop(ms, 700, 2) : HOME
    case 'dead': return ms < 350 ? { x: 0, y: -Math.round(2 * (1 - ms / 350)) } : HOME
    default: return HOME
  }
}

/** One pet at one moment. `step` is the drawing on show: of its look, or of the walk. */
type Placed = { x: number; sway: Place; isWalking: boolean; step: number; isBlinking: boolean; dreams: number }

function placed({ from, to, walkMs, look }: Actor, columns: number, ms: number, isStill: boolean): Placed {
  const done = isStill || walkMs === 0 ? 1 : Math.min(1, ms / walkMs)
  const isWalking = done < 1 && from !== to
  const { frames, ms: each, isOnce, blinks } = DRAWINGS[look]
  const step = Math.floor(ms / each)
  return {
    x: EDGE + Math.round((columns - PLACE) * (from + (to - from) * done)),
    sway: isStill || isWalking ? HOME : sway(look, ms),
    isWalking,
    step: isStill ? 0 : isWalking ? Number(flips(ms, 400)) : isOnce ? Math.min(step, frames.length - 1) : step % frames.length,
    isBlinking: !isStill && !isWalking && blinks === true && ms % 4_000 >= 3_800,
    dreams: look !== 'sleep' ? 0 : isStill ? 2 : Math.floor(ms / 1_000) % 3,
  }
}

const drawingOf = ({ isWalking, step }: Placed, look: Look): readonly string[] =>
  isWalking ? WALK[step]! : DRAWINGS[look].frames[step]!
const topOf = (pet: Placed, look: Look) => STAGE_HEIGHT - drawingOf(pet, look).length

type Color = string
/** Rows of points; a missing one shows the terminal's own background. */
type Canvas = Map<number, Color>[]

function drawPet(canvas: Canvas, pet: Placed, { look, coat }: Actor): void {
  const colors = { ...colorsOf(look, coat), ...TINTS[coat] }
  const top = topOf(pet, look) + pet.sway.y
  drawingOf(pet, look).forEach((line, y) => [...line].forEach((letter, x) => {
    if (letter !== '.') canvas[top + y]?.set(pet.x + pet.sway.x + x, colors[letter === 'K' && pet.isBlinking ? 'B' : letter]!)
  }))
}

/** Letters laid over the picture. */
type Label = { column: number; row: number; text: string; color: Color; back?: Color }

/** The speech bubble: beside the pet, on the side with room for it. */
function bubble(says: string, x: number, top: number, columns: number): Label[] {
  if (says === '') return []
  const text = ` ${says} `
  const row = Math.floor(top / 2)
  const right = x + PET_WIDTH + 1
  const isRight = right + text.length <= columns
  const column = isRight ? right : Math.max(0, x - 1 - text.length)
  return [
    { column, row, text, color: INK, back: PAPER },
    { column: isRight ? column : column + text.length - 1, row: row + 1, text: isRight ? '\u2598' : '\u259d', color: PAPER },
  ]
}

const dreams = (x: number, top: number, count: number): Label[] =>
  ['z', 'Z'].slice(0, count).map((text, i) => ({ column: x + 3 - i, row: Math.floor(top / 2) - 1 - i, text, color: '#e9cfc0' }))

const BALL = 2

function ballAt(ball: NonNullable<Scene['ball']>, columns: number, ms: number, isStill: boolean): Place {
  const near = PLACE
  const far = columns - PLACE - BALL
  const ground = STAGE_HEIGHT - BALL
  if (ball.phase === 'ready') return { x: far, y: ground }
  if (ball.phase === 'missed') return { x: Math.round(columns * 0.7), y: ground }
  const time = Math.min(1, ms / ball.flightMs)
  // With less motion the ball is on one side, then on the other, so the game can still be played.
  const done = isStill ? Math.round(time) : time
  const [from, to] = ball.phase === 'out' ? [far, near] : [near, far]
  return { x: Math.round(from + (to - from) * done), y: Math.round(ground - 1 - 20 * done * (1 - done)) }
}

/** A piece of one row in one style. */
export type Run = { text: string; color?: Color; back?: Color }
const BLANK: Run = { text: ' ' }

function character(upper: Color | undefined, lower: Color | undefined): Run {
  if (upper === undefined) return lower === undefined ? BLANK : { text: '\u2584', color: lower }
  if (upper === lower) return { text: '\u2588', color: upper }
  return { text: '\u2580', color: upper, ...(lower !== undefined && { back: lower }) }
}

function joined(cells: Run[]): Run[] {
  const runs: Run[] = []
  for (const cell of cells) {
    const last = runs.at(-1)
    if (last !== undefined && last.color === cell.color && last.back === cell.back) last.text += cell.text
    else runs.push({ ...cell })
  }
  return runs
}

/** Where everything is at one moment. Cheap, so the terminal asks for it at every tick and draws only when it changed. */
export type Moment = { pets: Placed[]; ball: Place | null }

/** The scene `ms` after its beat began. With `isStill` nothing moves by itself. */
export function momentAt({ columns, actors, ball }: Scene, ms: number, isStill = false): Moment {
  return {
    pets: actors.map(actor => placed(actor, columns, ms, isStill)),
    ball: ball === null ? null : ballAt(ball, columns, ms, isStill),
  }
}

export function frameOf({ columns, actors }: Scene, { pets, ball }: Moment): Run[][] {
  const canvas: Canvas = Array.from({ length: STAGE_HEIGHT }, () => new Map<number, Color>())
  pets.forEach((pet, i) => drawPet(canvas, pet, actors[i]!))
  if (ball !== null) {
    for (let i = 0; i < BALL * BALL; i++) canvas[ball.y + Math.floor(i / BALL)]?.set(ball.x + (i % BALL), '#e8a840')
  }
  const grid = Array.from({ length: STAGE_ROWS }, (_, row) => {
    const cells: Run[] = new Array(columns).fill(BLANK)
    const [upper, lower] = [canvas[row * 2]!, canvas[row * 2 + 1]!]
    for (const x of [...upper.keys(), ...lower.keys()]) if (x >= 0 && x < columns) cells[x] = character(upper.get(x), lower.get(x))
    return cells
  })
  const labels = pets.flatMap((pet, i) => {
    const top = topOf(pet, actors[i]!.look)
    return [...dreams(pet.x, top, pet.dreams), ...bubble(actors[i]!.says, pet.x, top, columns)]
  })
  for (const { column, row, text, color, back } of labels) {
    ;[...text].forEach((letter, i) => {
      if (grid[row]?.[column + i] !== undefined) grid[row]![column + i] = { text: letter, color, ...(back !== undefined && { back }) }
    })
  }
  return grid.map(joined)
}

/** What a click can hit. */
export type Zone = 'head' | 'body' | 'feet'

/** What a click on a character of the stage hits. */
export function zoneAt({ actors }: Scene, { pets }: Moment, column: number, row: number): Zone | null {
  for (const [i, pet] of pets.entries()) {
    const top = topOf(pet, actors[i]!.look)
    if (column < pet.x || column >= pet.x + PET_WIDTH || row * 2 + 2 <= top) continue
    const share = (row * 2 + 1 - top) / (STAGE_HEIGHT - top)
    return share < 1 / 3 ? 'head' : share < 2 / 3 ? 'body' : 'feet'
  }
  return null
}

/** Coco in one line, for a window with no room for a picture. */
export const FACES: Record<Look, string> = {
  idle: '(o_o)', working: '(o_o)', sleep: '(-_-) zZ', happy: '(^o^)', giggle: '(^w^)', hurt: '(>_<)', annoyed: '(-_-)',
  angry: '(\u00f2_\u00f3)', scream: '(\u00f2O\u00f3)', dead: '(x_x)', sad: '(T_T)', grumpy: '(-_-)', eat: '(^~^)', wave: '(^o^)/',
  cheer: '\\(^o^)/', typing: '(o_o)[=]', proud: '(^_^)[=]',
}
