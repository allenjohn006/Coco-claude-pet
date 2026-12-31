import type { ClaudeStatus, Look, Pet } from '../types'

// Every number that shapes Pip's temper is here.
export const SLEEP_AFTER_MS = 45_000
export const CALM_PER_SECOND = 4
export const ANNOYED_AT = 40
export const ANGRY_AT = 70
export const SCREAM_AT = 95
/** Irritation left after a scream: still cross, but not screaming at every touch. */
export const AFTER_SCREAM = 55
/** Pip stands still this long after a touch, so it does not walk away from the next one. */
export const STAY_AFTER_TOUCH_MS = 6_000
export const LAST_SPOT = 5

export type Touch = 'pet' | 'tickle' | 'poke' | 'feed'

const IRRITATES: Record<Touch, number> = { pet: -15, tickle: 10, poke: 20, feed: -30 }
const SCREAM_MS = 1_800
const SULK_MS = 3_500

export function newPet(now: number): Pet {
  return {
    look: 'idle', until: null, says: '', irritation: 0, irritatedAt: now,
    touchedAt: now, claude: 'idle', spot: 0, heading: 1, beat: 0,
  }
}

export function irritationAt(pet: Pet, now: number): number {
  const calmed = (Math.max(0, now - pet.irritatedAt) / 1000) * CALM_PER_SECOND
  return Math.max(0, pet.irritation - calmed)
}

function show(pet: Pet, look: Look, says: string, until: number | null): Pet {
  return { ...pet, look, says, until, beat: pet.beat + 1 }
}

/** The look Pip goes back to when nothing special is happening. */
function rest(pet: Pet): Pet {
  if (pet.claude === 'waiting') return show(pet, 'wave', 'Claude needs you!', null)
  if (pet.claude === 'working') return show(pet, 'working', '', null)
  return show(pet, 'idle', '', null)
}

export function touch(before: Pet, kind: Touch, now: number): Pet {
  const pet = { ...before, touchedAt: now }
  // Screaming or sulking, Pip ignores everything but food.
  if ((before.look === 'scream' || before.look === 'sulk') && kind !== 'feed') return pet

  const irritation = Math.min(100, Math.max(0, irritationAt(before, now) + IRRITATES[kind]))
  const next = { ...pet, irritation, irritatedAt: now }
  if (kind === 'feed') return show(next, 'eat', 'Nom nom nom', now + 2_200)
  if (before.look === 'sleep') return show(next, 'grumpy', 'Hey! I was sleeping', now + 2_500)
  if (irritation >= SCREAM_AT) {
    return show({ ...next, irritation: AFTER_SCREAM }, 'scream', 'AAAAARGH!!!', now + SCREAM_MS)
  }
  if (kind === 'pet') {
    return irritation >= ANGRY_AT
      ? show(next, 'annoyed', 'Hmph. Keep going', now + 1_500)
      : show(next, 'happy', '\u2665 purr', now + 1_800)
  }
  if (irritation >= ANGRY_AT) return show(next, 'angry', 'STOP IT!', now + 1_800)
  if (irritation >= ANNOYED_AT) return show(next, 'annoyed', 'Quit it', now + 1_500)
  return kind === 'tickle'
    ? show(next, 'giggle', 'Hehehe', now + 1_400)
    : show(next, 'dizzy', 'Ow!', now + 1_400)
}

/** Claude started, stopped or asked for something. `isDone` is a finished answer, not an interruption. */
export function follow(pet: Pet, claude: ClaudeStatus, now: number, isDone = false): Pet {
  if (pet.claude === claude && !isDone) return pet
  const next = { ...pet, claude, touchedAt: now }
  if (isDone) return show(next, 'cheer', 'Claude is done!', now + 4_000)
  return rest(next)
}

/** One second has passed. Answers the same object when nothing changed, so nothing is redrawn. */
export function tick(pet: Pet, now: number): Pet {
  if (pet.until !== null) {
    if (now < pet.until) return pet
    if (pet.look === 'scream') return show(pet, 'sulk', '...', now + SULK_MS)
    return rest(pet)
  }
  const quietFor = now - pet.touchedAt
  if (pet.look === 'idle' && quietFor >= SLEEP_AFTER_MS) return show(pet, 'sleep', 'zzz', null)
  if (pet.look === 'working' && quietFor >= STAY_AFTER_TOUCH_MS) {
    const heading = pet.spot >= LAST_SPOT ? -1 : pet.spot <= 0 ? 1 : pet.heading
    return { ...pet, heading, spot: pet.spot + heading, beat: pet.beat + 1 }
  }
  return pet
}
