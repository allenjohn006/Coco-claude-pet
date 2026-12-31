import type { Look } from '../types'
import type { Coat, Colors } from './art'

// Coco for the terminal, drawn by hand: one letter for each point, 12 points wide and at most 8 tall. Two points, one
// above the other, make one character, so a point is square. The letters are those of sprites.ts.
// Eyes never touch the edge of the head: on a black terminal they would look like holes.

const idle = [
  '..BBBBBBBB..',
  '..BKBBBBKB..',
  'A.BBBBBBBB.A',
  '.ABBBBBBBBA.',
  '..A.B..B.A..',
  '.A.A....A.A.',
]
const joy = [
  'A..........A',
  'A.BBBBBBBB.A',
  '.ABKBBBBKBA.',
  '..BPBBBBPB..',
  '..BBBBBBBB..',
  '..A.B..B.A..',
  '.A........A.',
]
const hurt = [
  '..BBBBBBBB..',
  '..BKKBBKKB..',
  'A.BBBKKBBB.A',
  '.ABBBBBBBBA.',
  '..A.B..B.A..',
  '.A.A....A.A.',
]
const angry = [
  '..H......H..',
  '..BBBBBBBB..',
  '..BKBBBBKB..',
  'A.BBKBBKBB.A',
  '.ABBBBBBBBA.',
  '..A.H..H.A..',
  '.A.A....A.A.',
]
const annoyed = [
  '..BBBBBBBB..',
  '..BKKBBKKB..',
  '..BWKBBKWB..',
  'AABBBBBBBBAA',
  '..A.B..B.A..',
  '.A.A....A.A.',
]

/** The two steps of a walk. */
export const WALK = [[
  '..BBBBBBBB..',
  '..BKBBBBKB..',
  'A.BBBBBBBB.A',
  '.ABBBBBBBBA.',
  '..A.B..B.A..',
  '..A.A..A..A.',
], [
  '..BBBBBBBB..',
  '..BKBBBBKB..',
  'A.BBBBBBBB.A',
  '.ABBBBBBBBA.',
  '..A.B..B.A..',
  '.A..A..A.A..',
]] as const

/** Drawings that take turns, `ms` each. With `isOnce` the last one stays. */
export type Drawing = { frames: readonly (readonly string[])[]; ms: number; isOnce?: true; blinks?: true }

export const DRAWINGS: Record<Look, Drawing> = {
  idle: { frames: [idle], ms: 1_000, blinks: true },
  working: { frames: [idle], ms: 1_000, blinks: true },
  happy: { frames: [joy], ms: 1_000 },
  cheer: { frames: [joy], ms: 1_000 },
  giggle: { frames: [joy], ms: 1_000 },
  hurt: { frames: [hurt], ms: 1_000 },
  angry: { frames: [angry], ms: 1_000 },
  scream: { frames: [angry], ms: 1_000 },
  sleep: { ms: 2_000, frames: [[
    '..BBBBBBBB..',
    '..BBBBBBBB..',
    '..BKKBBKKB..',
    'AABBBBBBBBAA',
  ], [
    '..BBBBBBBB..',
    '..BKKBBKKB..',
    'AABBBBBBBBAA',
  ]] },
  annoyed: { ms: 200, frames: [annoyed, [
    '..BBBBBBBB..',
    '..BKKBBKKB..',
    '..BWKBBKWB..',
    'AABBBBBBBBAA',
    '..A.B..B.AA.',
    '.A.A....A...',
  ]] },
  grumpy: { frames: [annoyed], ms: 1_000 },
  sad: { ms: 450, frames: [[
    '...BBBBBB...',
    '..BBKBBKBB..',
    '..BKBBBBKB..',
    '..BTBBBBBB..',
    '.ABBBDDBBBA.',
    'A.A......A.A',
  ], [
    '...BBBBBB...',
    '..BBKBBKBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB..',
    '.ATBBDDBBBA.',
    'A.A......A.A',
  ], [
    '...BBBBBB...',
    '..BBKBBKBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB..',
    '.ABBBDDBBBA.',
    'A.A......A.A',
  ]] },
  dead: { ms: 400, frames: [[
    '.A.A....A.A.',
    '..A.B..B.A..',
    '.ABBBBBBBBA.',
    'A.BBBBBBBB.A',
    '..BKKBBKKB..',
    '..BBBBBBBB..',
  ], [
    'A..A....A..A',
    '..A.B..B.A..',
    '.ABBBBBBBBA.',
    'A.BBBBBBBB.A',
    '..BKKBBKKB..',
    '..BBBBBBBB..',
  ]] },
  eat: { ms: 550, isOnce: true, frames: [[
    '..BBBBBBBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB..',
    '.ABBYYYYBBA.',
    '..AAyYYyAA..',
    '.A.A....A.A.',
  ], [
    '..BBBBBBBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB..',
    '.ABBYYYBBBA.',
    '..AAyYy.AA..',
    '.A.A....A.A.',
  ], [
    '..BBBBBBBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB..',
    '.ABBYYBBBBA.',
    '..AAyy..AA..',
    '.A.A....A.A.',
  ], [
    '..BBBBBBBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB..',
    '.ABBBBBBBBA.',
    '..A.B..B.A..',
    '.A.A....A.A.',
  ]] },
  wave: { ms: 250, blinks: true, frames: [[
    'A...........',
    'A.BBBBBBBB..',
    '.ABKBBBBKB..',
    '..BBBBBBBB.A',
    '..BBBBBBBBA.',
    '..A.B..B.A..',
    '.A.A....A.A.',
  ], [
    '.A..........',
    '.ABBBBBBBB..',
    '..BKBBBBKB..',
    '..BBBBBBBB.A',
    '..BBBBBBBBA.',
    '..A.B..B.A..',
    '.A.A....A.A.',
  ]] },
  typing: { ms: 150, blinks: true, frames: [[
    '...BBBBBBBD.',
    '...BKBBKBBD.',
    'G..BBBBBBBD.',
    '.G.BBBBBBBD.',
    '..GAAB..B.D.',
    '..ggg.A..A.A',
  ], [
    '...BBBBBBBD.',
    '...BKBBKBBD.',
    'G..BBBBBBBD.',
    '.G.BBBBBBBD.',
    '..G.AB..B.D.',
    '..ggg.A..A.A',
  ]] },
  proud: { ms: 250, blinks: true, frames: [[
    'GGGGG.......',
    '.A.A........',
    '.A.ABBBBBBD.',
    '..AABKBBKBD.',
    '...BBBBBBBD.',
    '...BBBBBBBDA',
    '...A.B..B.A.',
    '..A.A....A.A',
  ], [
    '............',
    'GGGGG.......',
    '.A.ABBBBBBD.',
    '..AABKBBKBD.',
    '...BBBBBBBD.',
    '...BBBBBBBDA',
    '...A.B..B.A.',
    '..A.A....A.A',
  ]] },
}

/** Colors that must stand out more here than in the editor's large picture: the blush, and an angry Coco's horns and fangs. */
export const TINTS: Record<Coat, Colors> = {
  red: { P: '#ff8a94', H: '#ff5a3c' },
  purple: { P: '#e29bee', H: '#c65be0' },
}
