import { expect, test } from 'claude-code/testing'

import { EARLY_MS, FASTEST_FLIGHT_MS, LATE_MS, hit, land, newRally } from './rally'

test('a hit in time scores and speeds the ball up', () => {
  let rally = hit(newRally(), 0)
  expect(rally.phase).toBe('out')
  rally = land(rally, rally.flight, rally.lands)
  expect(rally.phase).toBe('back')
  const { lands, flightMs } = rally
  expect(hit(rally, lands - EARLY_MS - 1)).toBe(rally)
  expect(hit(rally, lands + LATE_MS + 1)).toBe(rally)
  rally = hit(rally, lands)
  expect(rally.score).toBe(1)
  expect(rally.flightMs < flightMs).toBe(true)
})

test('an old timer does nothing; the real one ends the rally', () => {
  let rally = hit(newRally(), 0)
  rally = land(rally, rally.flight, 1_100)
  expect(land(rally, rally.flight - 1, 5_000)).toBe(rally)
  rally = land(rally, rally.flight, 5_000)
  expect(rally.phase).toBe('missed')
  expect(hit(rally, 6_000).score).toBe(0)
})

test('the ball never gets faster than the limit', () => {
  let rally = hit(newRally(), 0)
  for (let i = 0; i < 50; i++) {
    rally = land(rally, rally.flight, rally.lands)
    rally = hit(rally, rally.lands)
  }
  expect(rally.score).toBe(50)
  expect(rally.flightMs).toBe(FASTEST_FLIGHT_MS)
})
