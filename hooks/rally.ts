import type { Rally } from '../types'

export const FIRST_FLIGHT_MS = 1_100
export const FASTEST_FLIGHT_MS = 600
const FASTER = 0.95
/** How early and how late a hit still counts. Wide, because the editor draws a little after the clock. */
export const EARLY_MS = 450
export const LATE_MS = 400

export function newRally(flight = 0): Rally {
  return { phase: 'ready', score: 0, lands: 0, flightMs: FIRST_FLIGHT_MS, flight }
}

function fly(rally: Rally, phase: 'out' | 'back', now: number): Rally {
  return { ...rally, phase, lands: now + rally.flightMs, flight: rally.flight + 1 }
}

/** You hit the ball. Too early changes nothing: you may try again. */
export function hit(rally: Rally, now: number): Rally {
  if (rally.phase === 'ready') return fly(rally, 'out', now)
  if (rally.phase === 'missed') return fly(newRally(rally.flight), 'out', now)
  if (rally.phase === 'back' && now >= rally.lands - EARLY_MS && now <= rally.lands + LATE_MS) {
    const flightMs = Math.max(FASTEST_FLIGHT_MS, Math.round(rally.flightMs * FASTER))
    return fly({ ...rally, flightMs, score: rally.score + 1 }, 'out', now)
  }
  return rally
}

/** The timer of flight `flight` ran out: the left twin returns the ball, or you missed it. */
export function land(rally: Rally, flight: number, now: number): Rally {
  if (rally.flight !== flight) return rally
  if (rally.phase === 'out') return fly(rally, 'back', now)
  if (rally.phase === 'back') return { ...rally, phase: 'missed' }
  return rally
}

/** How long until `land` should be called for the flight under way; null with no ball in the air. */
export function wait(rally: Rally): number | null {
  if (rally.phase === 'out') return rally.flightMs
  if (rally.phase === 'back') return rally.flightMs + LATE_MS
  return null
}
