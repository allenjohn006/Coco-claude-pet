import type { Look, Rally } from '../types'
import { INK, MOTIONS, PAPER, SHIFT, colorsOf } from './art'
import type { Coat } from './art'
import { SPRITES } from './sprites'
import type { Pose } from './sprites'

// The terminal's picture of Coco. It draws the poses of sprites.ts with block characters: see docs/decisions/0008.
// All lengths are in letters of a pose, unless a name says columns or rows.

/** big: one character shows 1 x 2 letters. small: 2 x 4. line: no picture, only words. */
export type Size = 'big' | 'small' | 'line'
type Drawn = Exclude<Size, 'line'>
const WIDE: Record<Drawn, 1 | 2> = { big: 1, small: 2 }

export const STAGE_HEIGHT = 24
export const stageRows = (size: Drawn) => STAGE_HEIGHT / (2 * WIDE[size])

/** Room at the pet's left for the laptop it holds up, and at its right for its longest leg. */
const LEFT_ROOM = 8
const PET_WIDTH = 32
const RIGHT_ROOM = 2
const PLACE = LEFT_ROOM + PET_WIDTH + RIGHT_ROOM
/** Rows left for the conversation decide the size, so Coco never fills a small window. */
const BIG_FROM_ROWS = 18
const SMALL_FROM_ROWS = 7
/** The ball needs some way to fly. */
const FLIGHT_ROOM = 16

export function sizeFor(maxRows: number, columns: number, isFullscreen: boolean, isRally: boolean): Size {
  // On the main screen the band may take the whole window; Coco asks for half of it.
  const rows = isFullscreen ? maxRows : Math.floor(maxRows / 2)
  const width = isRally ? 2 * PLACE + FLIGHT_ROOM : PLACE
  if (rows >= BIG_FROM_ROWS && columns >= width) return 'big'
  return rows >= SMALL_FROM_ROWS && columns * 2 >= width ? 'small' : 'line'
}

export type Actor = { look: Look; coat: Coat; says: string; from: number; to: number; walkMs: number }
/** What the terminal draws. A new `beat` starts the movement again. */
export type Scene = {
  size: Drawn
  columns: number
  beat: number
  actors: Actor[]
  ball: { phase: Rally['phase']; flightMs: number } | null
}

type Shift = { dx?: number; dy?: number; isGone?: boolean }
const STILL: Shift = {}

/** True in the second half of every `period`. */
const flips = (ms: number, period: number) => ms % period >= period / 2
const shake = (ms: number, period: number): Shift => ({ dx: [0, -1, 0, 1][Math.floor((4 * (ms % period)) / period)]! })
const hop = (ms: number, period: number, height: number): Shift => ({ dy: -Math.round(height * Math.sin((Math.PI * ms) / period)) })

/** How the whole pet moves, `ms` after its look began. */
function moveAll(look: Look, ms: number): Shift {
  switch (look) {
    case 'happy': return hop(ms % 600, 600, 3)
    case 'cheer': return hop(ms % 500, 500, 3)
    case 'giggle': return shake(ms, 300)
    case 'grumpy': return shake(ms, 400)
    case 'angry': return shake(ms, 250)
    case 'scream': return shake(ms, 200)
    case 'hurt': return ms < 700 ? hop(ms, 700, 4) : STILL
    case 'dead': return ms < 350 ? { dy: -Math.round(5 * (1 - ms / 350)) } : STILL
    default: return STILL
  }
}

const BREATH_MS: Partial<Record<Look, number>> = { idle: 2_400, working: 2_400, sleep: 4_000, eat: 350 }

/** How one part of the pet moves. The parts are named in art.ts. */
function movePart(part: string | null, look: Look, ms: number): Shift {
  switch (part) {
    case 'K': return { isGone: ms % 4_000 >= 3_800 }
    case 'up': return { dy: flips(ms, BREATH_MS[look] ?? 2_400) ? 1 : 0 }
    case 'foot': return { dy: flips(ms, 400) ? -1 : 0 }
    case 'far': return { dy: flips(ms, 300) ? -1 : 0 }
    case 'near': return { dy: flips(ms, 300) ? 0 : -1 }
    case 'arm': return { dx: flips(ms, 500) ? -1 : 0 }
    case 'lift': return { dy: flips(ms, 500) ? 1 : 0 }
    case 'legs': {
      const at = ((ms - 500) % 1_100) / 1_100
      return { dy: ms >= 500 && (at < 0.12 || (at >= 0.24 && at < 0.36)) ? 1 : 0 }
    }
    case 'T': {
      const fallen = (ms % 1_400) / 1_400
      return { dy: Math.round(fallen * 7), isGone: fallen > 0.85 }
    }
    case 'b1': return { isGone: ms >= 700 }
    case 'b2': return { isGone: ms >= 1_400 }
    case 'b3': return { isGone: ms >= 2_100 }
    default: return STILL
  }
}

type Color = string
/** Points of color, `width` x `height`; a missing one shows the terminal's own background. `used` has the columns drawn in, by row. */
type Canvas = { width: number; height: number; tall: 1 | 2; points: (Color | undefined)[]; used: Set<number>[] }

function dot(canvas: Canvas, x: number, y: number, color: Color): void {
  const row = Math.floor(y / canvas.tall)
  if (x < 0 || x >= canvas.width || row < 0 || row >= canvas.height) return
  canvas.points[row * canvas.width + x] = color
  canvas.used[row]!.add(Math.floor(x / canvas.tall))
}

/** Where a pose stands, before it moves. */
type Spot = { pose: Pose; left: number; top: number; right: number }

function spotOf(pose: Pose, x: number): Spot {
  const rows: readonly string[] = SPRITES[pose]
  const left = x + (SHIFT[pose] ?? 0)
  return { pose, left, top: STAGE_HEIGHT - rows.length, right: left + Math.max(...rows.map(row => row.length)) }
}

type Point = { row: number; column: number; letter: string }
const pointsOf = new Map<Pose, Point[]>()

/** The filled letters of a pose, eyes and tear last, over everything that moves with them. Read once: this runs for every frame. */
function points(pose: Pose): Point[] {
  const known = pointsOf.get(pose)
  if (known !== undefined) return known
  const all = SPRITES[pose].flatMap((line, row) =>
    [...line].map((letter, column) => ({ row, column, letter })).filter(({ letter }) => letter !== '.'))
  const sorted = [...all.filter(it => !isDetail(it.letter)), ...all.filter(it => isDetail(it.letter))]
  pointsOf.set(pose, sorted)
  return sorted
}
const isDetail = (letter: string) => letter === 'K' || letter === 'T'

/** The moving parts each look has, by their names in art.ts. */
const partsOf = new Map<Look, string[]>()

function parts(look: Look): string[] {
  const known = partsOf.get(look)
  if (known !== undefined) return known
  const { pose, part } = MOTIONS[look]
  const names = new Set(points(pose).flatMap(({ row, column, letter }) => [part?.(row, column, letter), part?.(row, column, 'B')]))
  const list = [...names].filter(name => typeof name === 'string')
  partsOf.set(look, list)
  return list
}

/** Where one pet and its parts are at one moment. */
type Placed = { spot: Spot; all: Shift; own: Record<string, Shift>; dreams: number }

function placed(actor: Actor, width: number, ms: number, isStill: boolean): Placed {
  const { from, to, walkMs, look } = actor
  const done = isStill || walkMs === 0 ? 1 : Math.min(1, ms / walkMs)
  const isWalking = done < 1 && from !== to
  const pose = isWalking ? (flips(ms, 400) ? 'walkB' : 'walkA') : MOTIONS[look].pose
  const spot = spotOf(pose, LEFT_ROOM + Math.round((width - PLACE) * (from + (to - from) * done)))
  const dreams = look !== 'sleep' ? 0 : isStill ? 3 : Math.floor(ms / 1_000) % 4
  if (isStill || isWalking) return { spot, all: STILL, own: {}, dreams }
  return { spot, all: moveAll(look, ms), own: Object.fromEntries(parts(look).map(name => [name, movePart(name, look, ms)])), dreams }
}

function drawPose(canvas: Canvas, { spot, all, own }: Placed, { look, coat }: Actor): void {
  const colors = colorsOf(look, coat)
  const part = MOTIONS[look].pose === spot.pose ? MOTIONS[look].part : undefined
  const x = spot.left + (all.dx ?? 0)
  const y = spot.top + (all.dy ?? 0)
  const put = (row: number, column: number, letter: string, color: Color) => {
    const shift = own[part?.(row, column, letter) ?? ''] ?? STILL
    if (!shift.isGone) dot(canvas, x + column + (shift.dx ?? 0), y + row + (shift.dy ?? 0), color)
  }
  for (const { row, column, letter } of points(spot.pose)) {
    // Skin lies under the eyes and the tear, for when they blink or fall.
    if (isDetail(letter)) put(row, column, 'B', colors.B!)
    put(row, column, letter, colors[letter]!)
  }
}

/** Letters laid over the picture, placed in characters. */
type Label = { column: number; row: number; text: string; color: Color; back?: Color }

/** The speech bubble: beside the pet, on the side with room for it. */
function bubble(says: string, spot: Spot, size: Drawn, columns: number): Label[] {
  if (says === '') return []
  const text = ` ${says} `
  const row = Math.floor(spot.top / (2 * WIDE[size]))
  const right = Math.ceil(spot.right / WIDE[size]) + 1
  const left = Math.floor(spot.left / WIDE[size]) - 1 - text.length
  const isRight = right + text.length <= columns
  const column = isRight ? right : Math.max(0, left)
  return [
    { column, row, text, color: INK, back: PAPER },
    { column: isRight ? column : column + text.length - 1, row: row + 1, text: isRight ? '\u2598' : '\u259d', color: PAPER },
  ]
}

function dreams(spot: Spot, size: Drawn, count: number): Label[] {
  const column = Math.floor((spot.left + 6) / WIDE[size])
  const row = Math.floor(spot.top / (2 * WIDE[size]))
  return ['z', 'z', 'Z'].slice(0, count)
    .map((text, i) => ({ column: column - i, row: row - 1 - i, text, color: '#e9cfc0' }))
}

const BALL = ['.YY.', 'YYYY', 'YYYY', '.YY.']

type Place = { x: number; y: number }

function ballAt(ball: NonNullable<Scene['ball']>, width: number, tall: number, ms: number, isStill: boolean): Place {
  const near = PLACE - 1
  const far = width - PLACE - 3
  const ground = STAGE_HEIGHT - BALL.length
  if (ball.phase === 'ready') return { x: far, y: ground }
  if (ball.phase === 'missed') return { x: Math.round(width * 0.7), y: ground }
  const time = Math.min(1, ms / ball.flightMs)
  // With less motion the ball is on one side, then on the other, so the game can still be played.
  const done = isStill ? Math.round(time) : time
  const [from, to] = ball.phase === 'out' ? [far, near] : [near, far]
  const y = ground - 4 - 48 * done * (1 - done)
  // Whole points only, or the small ball loses its shape.
  return { x: Math.round(from + (to - from) * done), y: Math.round(y / tall) * tall }
}

function drawBall(canvas: Canvas, { x, y }: Place): void {
  BALL.forEach((line, row) => [...line].forEach((letter, column) => {
    if (letter !== '.') dot(canvas, x + column, y + row, '#e8a840')
  }))
}

/** A piece of one row in one style. */
export type Run = { text: string; color?: Color; back?: Color }
/** What a click can hit. */
export type Zone = 'head' | 'body' | 'feet'

// The four quarters of a character as bits: upper left 1, upper right 2, lower left 4, lower right 8.
const QUARTERS = ' \u2598\u259d\u2580\u2596\u258c\u259e\u259b\u2597\u259a\u2590\u259c\u2584\u2599\u259f\u2588'

/** The character that shows up to four points. It has two colors, so a third gives way to the commoner of the two. */
function character(quarters: readonly (Color | undefined)[]): Run {
  const [first] = quarters
  if (quarters.every(color => color === first)) return first === undefined ? BLANK : { text: QUARTERS[15]!, color: first }
  const counts = new Map<Color, number>()
  for (const color of quarters) if (color !== undefined) counts.set(color, (counts.get(color) ?? 0) + 1)
  const [color, second] = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)!)
  const back = quarters.includes(undefined) ? undefined : second
  const bits = quarters.reduce((sum, it, i) => sum + (it !== undefined && it !== back ? 1 << i : 0), 0)
  return { text: QUARTERS[bits]!, color: color!, ...(back !== undefined && { back }) }
}
const BLANK: Run = { text: ' ' }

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
export function momentAt({ size, columns, actors, ball }: Scene, ms: number, isStill = false): Moment {
  const width = columns * WIDE[size]
  return {
    pets: actors.map(actor => placed(actor, width, ms, isStill)),
    ball: ball === null ? null : ballAt(ball, width, WIDE[size], ms, isStill),
  }
}

export function frameOf({ size, columns, actors }: Scene, { pets, ball }: Moment): Run[][] {
  const wide = WIDE[size]
  const rows = stageRows(size)
  const canvas: Canvas = {
    width: columns * wide, height: rows * 2, tall: wide,
    points: new Array(columns * wide * rows * 2).fill(undefined), used: Array.from({ length: rows * 2 }, () => new Set<number>()),
  }
  pets.forEach((pet, i) => drawPose(canvas, pet, actors[i]!))
  if (ball !== null) drawBall(canvas, ball)
  const labels = pets.flatMap((pet, i) =>
    [...dreams(pet.spot, size, pet.dreams), ...bubble(actors[i]!.says, pet.spot, size, columns)])

  const grid: Run[][] = []
  for (let row = 0; row < rows; row++) {
    const cells: Run[] = new Array(columns).fill(BLANK)
    const upper = row * 2 * canvas.width
    const lower = upper + canvas.width
    // Only where something was drawn: most of the stage is empty.
    for (const column of new Set([...canvas.used[row * 2]!, ...canvas.used[row * 2 + 1]!])) {
      const [left, right] = [column * wide, column * wide + wide - 1]
      cells[column] = character([
        canvas.points[upper + left], canvas.points[upper + right], canvas.points[lower + left], canvas.points[lower + right],
      ])
    }
    grid.push(cells)
  }
  for (const { column, row, text, color, back } of labels) {
    ;[...text].forEach((letter, i) => {
      if (grid[row]?.[column + i] !== undefined) grid[row]![column + i] = { text: letter, color, ...(back !== undefined && { back }) }
    })
  }
  return grid.map(joined)
}

/** What a click on a character of the stage hits. */
export function zoneAt({ size }: Scene, { pets }: Moment, column: number, row: number): Zone | null {
  const wide = WIDE[size]
  const x = column * wide
  const y = row * 2 * wide
  const spot = pets.map(pet => pet.spot).find(it => x + wide > it.left && x < it.right && y + 2 * wide > it.top)
  if (spot === undefined) return null
  const share = (y + wide - spot.top) / (STAGE_HEIGHT - spot.top)
  return share < 1 / 3 ? 'head' : share < 2 / 3 ? 'body' : 'feet'
}

/** Coco in one line, for a window with no room for a picture. */
export const FACES: Record<Look, string> = {
  idle: '(o_o)', working: '(o_o)', sleep: '(-_-) zZ', happy: '(^o^)', giggle: '(^w^)', hurt: '(>_<)', annoyed: '(-_-)',
  angry: '(\u00f2_\u00f3)', scream: '(\u00f2O\u00f3)', dead: '(x_x)', sad: '(T_T)', grumpy: '(-_-)', eat: '(^~^)', wave: '(^o^)/',
  cheer: '\\(^o^)/', typing: '(o_o)[=]', proud: '(^_^)[=]',
}
