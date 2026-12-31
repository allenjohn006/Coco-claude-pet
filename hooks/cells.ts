import type { Look, Rally } from '../types'
import { INK, MOTIONS, PAPER, SHIFT, colorsOf } from './art'
import type { Coat } from './art'
import { SPRITES } from './sprites'
import type { Pose } from './sprites'

// The terminal's picture of Coco, as small as Claude's own mascot. It draws the poses of sprites.ts with block
// characters: see docs/decisions/0008 and 0009. A character shows 2 x 2 points, and a point stands for 2 x 3 letters of a pose.
// Lengths are in points, unless a name says columns, rows or letters.
const LETTERS_ACROSS = 2
const LETTERS_DOWN = 3

const STAGE_HEIGHT = 8
export const STAGE_ROWS = STAGE_HEIGHT / 2

/** Room at the pet's left for the laptop it holds up, and at its right for its longest leg. */
const LEFT_ROOM = 4
const PET_WIDTH = 16
const RIGHT_ROOM = 1
const PLACE = LEFT_ROOM + PET_WIDTH + RIGHT_ROOM
/** The ball needs some way to fly. */
const FLIGHT_ROOM = 16
/** With fewer free rows than this Coco is one line of text, so it never fills a small window. */
const PICTURE_FROM_ROWS = 6

/** Whether the window has room for the picture. */
export function hasRoom(maxRows: number, columns: number, isFullscreen: boolean, isRally: boolean): boolean {
  // On the main screen the band may take the whole window; Coco asks for half of it.
  const rows = isFullscreen ? maxRows : Math.floor(maxRows / 2)
  return rows >= PICTURE_FROM_ROWS && columns * 2 >= (isRally ? 2 * PLACE + FLIGHT_ROOM : PLACE)
}

export type Actor = { look: Look; coat: Coat; says: string; from: number; to: number; walkMs: number }
/** What the terminal draws. A new `beat` starts the movement again. */
export type Scene = {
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
    case 'happy': return hop(ms % 600, 600, 1)
    case 'cheer': return hop(ms % 500, 500, 1)
    case 'giggle': return shake(ms, 300)
    case 'grumpy': return shake(ms, 400)
    case 'angry': return shake(ms, 250)
    case 'scream': return shake(ms, 200)
    case 'hurt': return ms < 700 ? hop(ms, 700, 2) : STILL
    case 'dead': return ms < 350 ? { dy: -Math.round(2 * (1 - ms / 350)) } : STILL
    default: return STILL
  }
}

/** One point is a sixth of Coco, so only sleep and chewing move it that far. Awake, a blink is enough. */
const BREATH_MS: Partial<Record<Look, number>> = { sleep: 4_000, eat: 350 }

/** How one part of the pet moves. The parts are named in art.ts. */
function movePart(part: string | null, look: Look, ms: number): Shift {
  switch (part) {
    case 'K': return { isGone: ms % 4_000 >= 3_800 }
    case 'up': {
      const period = BREATH_MS[look]
      return { dy: period !== undefined && flips(ms, period) ? 1 : 0 }
    }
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
      return { dy: Math.round(fallen * 2), isGone: fallen > 0.85 }
    }
    case 'b1': return { isGone: ms >= 700 }
    case 'b2': return { isGone: ms >= 1_400 }
    case 'b3': return { isGone: ms >= 2_100 }
    default: return STILL
  }
}

type Color = string
/** Points of color, `width` across; a missing one shows the terminal's own background. `used` has the columns drawn in, by row of points. */
type Canvas = { width: number; points: (Color | undefined)[]; used: Set<number>[] }

function dot(canvas: Canvas, x: number, y: number, color: Color): void {
  if (x < 0 || x >= canvas.width || y < 0 || y >= STAGE_HEIGHT) return
  canvas.points[y * canvas.width + x] = color
  canvas.used[y]!.add(Math.floor(x / 2))
}

/** Where a pose stands, before it moves. */
type Spot = { pose: Pose; left: number; top: number; right: number }

function spotOf(pose: Pose, x: number): Spot {
  const left = x + (SHIFT[pose] ?? 0) / LETTERS_ACROSS
  const { width, height } = miniOf(pose)
  return { pose, left, top: STAGE_HEIGHT - height, right: left + width }
}

/** One point of a small pose. `from` is the letter it stands for, by which art.ts names its part. */
type Point = { x: number; y: number; letter: string; from: { row: number; column: number } }
type Mini = { width: number; height: number; points: Point[] }
const minis = new Map<Pose, Mini>()
const isDetail = (letter: string) => letter === 'K' || letter === 'T'

/** A pose made small, eyes and tear last, over everything that moves with them. Made once: this is asked for every frame. */
function miniOf(pose: Pose): Mini {
  const known = minis.get(pose)
  if (known !== undefined) return known
  const lines: readonly string[] = SPRITES[pose]
  const width = Math.ceil(Math.max(...lines.map(line => line.length)) / LETTERS_ACROSS)
  const height = Math.ceil(lines.length / LETTERS_DOWN)
  // The feet stand on the ground, so spare room goes to the top.
  const spare = height * LETTERS_DOWN - lines.length
  const points: Point[] = []
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const point = pointOf(lines, y * LETTERS_DOWN - spare, x * LETTERS_ACROSS)
      if (point !== null) points.push({ x, y, ...point })
    }
  }
  points.sort((a, b) => Number(isDetail(a.letter)) - Number(isDetail(b.letter)))
  const mini = { width, height, points }
  minis.set(pose, mini)
  return mini
}

/** The letter that stands for a block of them. Eyes and the tear win early, for they make the face. */
function pointOf(lines: readonly string[], top: number, left: number): Pick<Point, 'letter' | 'from'> | null {
  const found = new Map<string, { count: number; from: Point['from'] }>()
  let filled = 0
  for (let row = Math.max(0, top); row < top + LETTERS_DOWN; row++) {
    for (let column = left; column < left + LETTERS_ACROSS; column++) {
      const letter = lines[row]?.[column] ?? '.'
      if (letter === '.') continue
      filled++
      const known = found.get(letter)
      found.set(letter, { count: (known?.count ?? 0) + 1, from: known?.from ?? { row, column } })
    }
  }
  const third = (LETTERS_ACROSS * LETTERS_DOWN) / 3
  if (filled < third) return null
  const common = [...found].sort(([, a], [, b]) => b.count - a.count)[0]!
  const letter = found.has('T') ? 'T' : (found.get('K')?.count ?? 0) >= third ? 'K' : common[0]
  return { letter, from: found.get(letter)!.from }
}

/** The moving parts each look has, by their names in art.ts. */
const partsOf = new Map<Look, string[]>()

function parts(look: Look): string[] {
  const known = partsOf.get(look)
  if (known !== undefined) return known
  const { pose, part } = MOTIONS[look]
  const names = new Set(miniOf(pose).points.flatMap(({ letter, from: { row, column } }) =>
    [part?.(row, column, letter), part?.(row, column, 'B')]))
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
  const dreams = look !== 'sleep' ? 0 : isStill ? 2 : Math.floor(ms / 1_000) % 3
  if (isStill || isWalking) return { spot, all: STILL, own: {}, dreams }
  return { spot, all: moveAll(look, ms), own: Object.fromEntries(parts(look).map(name => [name, movePart(name, look, ms)])), dreams }
}

function drawPose(canvas: Canvas, { spot, all, own }: Placed, { look, coat }: Actor): void {
  const colors = colorsOf(look, coat)
  const part = MOTIONS[look].pose === spot.pose ? MOTIONS[look].part : undefined
  const x = spot.left + (all.dx ?? 0)
  const y = spot.top + (all.dy ?? 0)
  const put = (point: Point, letter: string, color: Color) => {
    const shift = own[part?.(point.from.row, point.from.column, letter) ?? ''] ?? STILL
    if (!shift.isGone) dot(canvas, x + point.x + (shift.dx ?? 0), y + point.y + (shift.dy ?? 0), color)
  }
  for (const point of miniOf(spot.pose).points) {
    // Skin lies under the eyes and the tear, for when they blink or fall.
    if (isDetail(point.letter)) put(point, 'B', colors.B!)
    put(point, point.letter, colors[point.letter]!)
  }
}

/** Letters laid over the picture, placed in characters. */
type Label = { column: number; row: number; text: string; color: Color; back?: Color }

/** The speech bubble: beside the pet, on the side with room for it. */
function bubble(says: string, spot: Spot, columns: number): Label[] {
  if (says === '') return []
  const text = ` ${says} `
  const row = Math.floor(spot.top / 2)
  const right = Math.ceil(spot.right / 2) + 1
  const left = Math.floor(spot.left / 2) - 1 - text.length
  const isRight = right + text.length <= columns
  const column = isRight ? right : Math.max(0, left)
  return [
    { column, row, text, color: INK, back: PAPER },
    { column: isRight ? column : column + text.length - 1, row: row + 1, text: isRight ? '\u2598' : '\u259d', color: PAPER },
  ]
}

function dreams(spot: Spot, count: number): Label[] {
  const column = Math.floor((spot.left + 3) / 2)
  const row = Math.floor(spot.top / 2)
  return ['z', 'Z'].slice(0, count)
    .map((text, i) => ({ column: column - i, row: row - 1 - i, text, color: '#e9cfc0' }))
}

/** The ball looks square, for a point is twice as tall as it is wide. */
const BALL = { width: 4, height: 2 }

type Place = { x: number; y: number }

function ballAt(ball: NonNullable<Scene['ball']>, width: number, ms: number, isStill: boolean): Place {
  const near = PLACE - 1
  const far = width - PLACE - BALL.width + 1
  const ground = STAGE_HEIGHT - BALL.height
  if (ball.phase === 'ready') return { x: far, y: ground }
  if (ball.phase === 'missed') return { x: Math.round(width * 0.7), y: ground }
  const time = Math.min(1, ms / ball.flightMs)
  // With less motion the ball is on one side, then on the other, so the game can still be played.
  const done = isStill ? Math.round(time) : time
  const [from, to] = ball.phase === 'out' ? [far, near] : [near, far]
  return { x: Math.round(from + (to - from) * done), y: Math.round(ground - 1 - 20 * done * (1 - done)) }
}

function drawBall(canvas: Canvas, { x, y }: Place): void {
  for (let i = 0; i < BALL.width * BALL.height; i++) {
    dot(canvas, x + (i % BALL.width), y + Math.floor(i / BALL.width), '#e8a840')
  }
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
export function momentAt({ columns, actors, ball }: Scene, ms: number, isStill = false): Moment {
  const width = columns * 2
  return {
    pets: actors.map(actor => placed(actor, width, ms, isStill)),
    ball: ball === null ? null : ballAt(ball, width, ms, isStill),
  }
}

export function frameOf({ columns, actors }: Scene, { pets, ball }: Moment): Run[][] {
  const width = columns * 2
  const canvas: Canvas = {
    width, points: new Array(width * STAGE_HEIGHT).fill(undefined), used: Array.from({ length: STAGE_HEIGHT }, () => new Set<number>()),
  }
  pets.forEach((pet, i) => drawPose(canvas, pet, actors[i]!))
  if (ball !== null) drawBall(canvas, ball)
  const labels = pets.flatMap((pet, i) =>
    [...dreams(pet.spot, pet.dreams), ...bubble(actors[i]!.says, pet.spot, columns)])

  const grid: Run[][] = []
  for (let row = 0; row < STAGE_ROWS; row++) {
    const cells: Run[] = new Array(columns).fill(BLANK)
    const upper = row * 2 * width
    const lower = upper + width
    // Only where something was drawn: most of the stage is empty.
    for (const column of new Set([...canvas.used[row * 2]!, ...canvas.used[row * 2 + 1]!])) {
      const [left, right] = [column * 2, column * 2 + 1]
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
export function zoneAt({ pets }: Moment, column: number, row: number): Zone | null {
  const spot = pets.map(pet => pet.spot).find(it => column * 2 + 2 > it.left && column * 2 < it.right && row * 2 + 2 > it.top)
  if (spot === undefined) return null
  const share = (row * 2 + 1 - spot.top) / (STAGE_HEIGHT - spot.top)
  return share < 1 / 3 ? 'head' : share < 2 / 3 ? 'body' : 'feet'
}

/** Coco in one line, for a window with no room for a picture. */
export const FACES: Record<Look, string> = {
  idle: '(o_o)', working: '(o_o)', sleep: '(-_-) zZ', happy: '(^o^)', giggle: '(^w^)', hurt: '(>_<)', annoyed: '(-_-)',
  angry: '(\u00f2_\u00f3)', scream: '(\u00f2O\u00f3)', dead: '(x_x)', sad: '(T_T)', grumpy: '(-_-)', eat: '(^~^)', wave: '(^o^)/',
  cheer: '\\(^o^)/', typing: '(o_o)[=]', proud: '(^_^)[=]',
}
