import { expect, test } from 'claude-code/testing'

import type { Look } from '../types'
import { MOTIONS } from './art'
import { FACES, frameOf, momentAt, sizeFor, stageRows, zoneAt } from './cells'
import type { Actor, Run, Scene } from './cells'
import { SPRITES } from './sprites'

const LOOKS = Object.keys(MOTIONS) as Look[]
const SIZES = ['big', 'small'] as const
const actor = (look: Look, more: Partial<Actor> = {}): Actor =>
  ({ look, coat: 'red', says: '', from: 0, to: 0, walkMs: 0, ...more })
const scene = (more: Partial<Scene> = {}): Scene =>
  ({ size: 'big', columns: 80, beat: 0, actors: [actor('idle')], ball: null, ...more })
const frameAt = (it: Scene, ms: number, isStill = false) => frameOf(it, momentAt(it, ms, isStill))
const lines = (frame: Run[][]) => frame.map(row => row.map(run => run.text).join(''))
const text = (frame: Run[][]) => lines(frame).join('\n')

for (const size of SIZES) {
  test(`${size}: every look fills the stage exactly, at every moment, even in a narrow window`, () => {
    for (const columns of [21, 80]) {
      for (const look of LOOKS) {
        for (const ms of columns === 21 ? [0] : [0, 150, 450, 900, 3_900]) {
          const frame = frameAt(scene({ size, columns, actors: [actor(look, { says: 'Hey! I was sleeping' })] }), ms)
          expect(frame.length).toBe(stageRows(size))
          for (const line of lines(frame)) expect(line.length).toBe(columns)
        }
      }
    }
  })
}

test('the big Coco is the pose of sprites.ts, letter for letter', () => {
  const frame = frameAt(scene(), 0, true)
  const filled = lines(frame).flatMap(line => [
    [...line].map(c => (c === '\u2580' || c === '\u2588' ? '#' : '.')).join(''),
    [...line].map(c => (c === '\u2584' || c === '\u2588' ? '#' : '.')).join(''),
  ])
  // Two colors in one character count as full: the eyes stand on whole rows, on skin.
  const pose = SPRITES.idle.map(row => row.replace(/[^.]/g, '#'))
  const shown = filled.slice(-pose.length).map(row => row.slice(8, 40))
  shown.forEach((row, y) => [...row].forEach((c, x) => { if (c === '#') expect(pose[y]![x]).toBe('#') }))
  expect(shown.at(-1)).toBe(pose.at(-1)!)
  expect(shown[0]).toBe(pose[0]!)
})

test('it walks from one end to the other, on moving legs', () => {
  const walk = scene({ actors: [actor('idle', { from: 0, to: 1, walkMs: 1_000 })] })
  const left = (ms: number) => Math.min(...lines(frameAt(walk, ms)).map(line => line.search(/\S/)).filter(x => x >= 0))
  expect(left(0)).toBe(8)
  expect(left(500) > left(0) && left(1_000) > left(500)).toBe(true)
  expect(left(1_000)).toBe(80 - 2 - 32)
  expect(left(9_000)).toBe(left(1_000))
})

test('the bubble stays inside the window and changes side at the right end', () => {
  const at = (to: number) => lines(frameAt(scene({ actors: [actor('idle', { says: 'Claude is done!', from: to, to })] }), 0))
    .find(line => line.includes('Claude is done!'))!
  expect(at(0).indexOf('Claude')).toBeGreaterThan(40)
  expect(at(1).indexOf('Claude')).toBeLessThan(40)
})

test('with less motion every look holds still, and the ball still changes sides', () => {
  for (const look of LOOKS) {
    const still = scene({ actors: [actor(look)] })
    expect(text(frameAt(still, 0, true))).toBe(text(frameAt(still, 3_900, true)))
  }
  const rally = scene({ columns: 110, actors: [], ball: { phase: 'back', flightMs: 1_000 } })
  const ball = (ms: number) => Math.max(...lines(frameAt(rally, ms, true)).map(line => line.search(/\S/)))
  expect(ball(100)).toBe(ball(400))
  expect(ball(900)).toBeGreaterThan(ball(400))
})

test('the ball keeps its shape on its way', () => {
  for (const [size, points] of [['big', 12], ['small', 8]] as const) {
    for (let ms = 0; ms <= 1_000; ms += 50) {
      const rally = scene({ size, columns: 110, actors: [], ball: { phase: 'out', flightMs: 1_000 } })
      const shown = [...text(frameAt(rally, ms)).replace(/\s/g, '')]
      // Points in each character: full blocks, halves and single quarters.
      const full = size === 'big' ? 2 : 4
      const count = (c: string) => (c === '\u2588' ? full : '\u2580\u2584\u258c\u2590'.includes(c) ? full / 2 : 1)
      expect(shown.reduce((sum, c) => sum + count(c), 0)).toBe(points)
    }
  }
})

test('a click finds the head, body and feet, and nothing beside the pet', () => {
  const at = (column: number, row: number) => zoneAt(scene(), momentAt(scene(), 0), column, row)
  expect([4, 7, 11].map(row => at(20, row))).toEqual(['head', 'body', 'feet'])
  expect(at(70, 7)).toBe(null)
  expect(at(20, 0)).toBe(null)
})

test('the size follows the room there is', () => {
  expect(sizeFor(20, 100, true, false)).toBe('big')
  expect(sizeFor(10, 100, true, false)).toBe('small')
  expect(sizeFor(4, 100, true, false)).toBe('line')
  expect(sizeFor(24, 100, false, false)).toBe('small')
  expect(sizeFor(40, 100, false, false)).toBe('big')
  expect(sizeFor(40, 80, true, true)).toBe('small')
  expect(sizeFor(40, 15, true, false)).toBe('line')
  expect(Object.keys(FACES).sort()).toEqual([...LOOKS].sort())
})

test('a resting Coco is drawn a few times in a breath, not at every tick', () => {
  const moments = new Set<string>()
  let changes = 0
  for (let ms = 0, last = ''; ms < 2_400; ms += 50) {
    const now = JSON.stringify(momentAt(scene(), ms))
    if (now !== last) changes++
    last = now
    moments.add(now)
  }
  expect(moments.size).toBe(2)
  expect(changes).toBe(2)
})
