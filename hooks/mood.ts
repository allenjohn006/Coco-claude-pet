import type { ClaudeStatus, Look, Pet } from '../types'

// Every number that shapes Coco's temper is here.
export const SLEEP_AFTER_MS = 20_000
export const CALM_PER_SECOND = 4
export const ANNOYED_AT = 40
export const ANGRY_AT = 70
export const SCREAM_AT = 95
/** Irritation left after a scream: still cross, but not screaming at every touch. */
export const AFTER_SCREAM = 55
/** Coco stands still this long after a touch, so it does not walk away from the next one. */
export const STAY_AFTER_TOUCH_MS = 3_000
/** The band is this many steps wide, whatever its size. */
export const LAST_SPOT = 10
export const STEP_MS = 1_200
export const REST_AFTER_WALK_MS = 2_000

export type Touch = 'pet' | 'tickle' | 'poke' | 'feed'

const IRRITATES: Record<Touch, number> = { pet: -15, tickle: 10, poke: 20, feed: -30 }
const SCREAM_MS = 1_800
const DEAD_MS = 3_000
const SAD_MS = 4_000
const PROUD_MS = 2_000

export function newPet(now: number): Pet {
  return {
    look: 'idle', until: null, says: '', irritation: 0, irritatedAt: now,
    touchedAt: now, claude: 'idle', isTyping: false, spot: 0, from: 0, walkedAt: now, heading: 1, beat: 0,
  }
}

export function irritationAt(pet: Pet, now: number): number {
  const calmed = (Math.max(0, now - pet.irritatedAt) / 1000) * CALM_PER_SECOND
  return Math.max(0, pet.irritation - calmed)
}

export const walkMs = (pet: Pet) => Math.abs(pet.spot - pet.from) * STEP_MS

/** The same pet, stopped where its walk has brought it by now. */
function halt(pet: Pet, now: number): Pet {
  if (pet.from === pet.spot) return pet
  const done = Math.min(1, Math.max(0, (now - pet.walkedAt) / walkMs(pet)))
  const spot = Math.round((pet.from + (pet.spot - pet.from) * done) * 100) / 100
  return { ...pet, spot, from: spot, walkedAt: now }
}

function show(pet: Pet, look: Look, says: string, until: number | null): Pet {
  return { ...pet, look, says, until, beat: pet.beat + 1 }
}

/** The look Coco goes back to when nothing special is happening. */
function rest(pet: Pet): Pet {
  if (pet.claude === 'waiting') return show(pet, 'wave', 'Claude needs you!', null)
  if (pet.isTyping) return show(pet, 'typing', '', null)
  if (pet.claude === 'working') return show(pet, 'working', '', null)
  return show(pet, 'idle', '', null)
}

export function touch(before: Pet, kind: Touch, now: number): Pet {
  const pet = { ...halt(before, now), touchedAt: now }
  // Screaming, playing dead or sad, Coco ignores everything but food.
  if (['scream', 'dead', 'sad'].includes(before.look) && kind !== 'feed') return pet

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
    : show(next, 'hurt', 'Ow!', now + 1_400)
}

/** The person began or stopped writing a prompt. A passing look ends first. */
export function type(pet: Pet, isTyping: boolean, now: number): Pet {
  if (pet.isTyping === isTyping) return pet
  const next = { ...halt(pet, now), isTyping, touchedAt: now }
  return pet.until === null ? rest(next) : next
}

/** The prompt is on its way to Claude. */
export function send(pet: Pet, now: number): Pet {
  return show({ ...halt(pet, now), isTyping: false, claude: 'working', touchedAt: now }, 'proud', 'On it!', now + PROUD_MS)
}

/** Claude started, stopped or asked for something. `isDone` is a finished answer, not an interruption. */
export function follow(pet: Pet, claude: ClaudeStatus, now: number, isDone = false): Pet {
  if (pet.claude === claude && !isDone) return pet
  const next = { ...halt(pet, now), claude, touchedAt: now }
  if (isDone) return show(next, 'cheer', 'Claude is done!', now + 4_000)
  return rest(next)
}

/** One second has passed. Answers the same object when nothing changed, so nothing is redrawn. */
export function tick(pet: Pet, now: number): Pet {
  if (pet.until !== null) {
    if (now < pet.until) return pet
    if (pet.look === 'scream') return show(pet, 'dead', '...', now + DEAD_MS)
    if (pet.look === 'dead') return show(pet, 'sad', 'You are mean', now + SAD_MS)
    return rest(pet)
  }
  if (pet.look !== 'idle' && pet.look !== 'working') return pet
  if (pet.from !== pet.spot) return now - pet.walkedAt < walkMs(pet) ? pet : halt(pet, now)
  const quietFor = now - pet.touchedAt
  if (pet.look === 'idle' && quietFor >= SLEEP_AFTER_MS) return show(pet, 'sleep', '', null)
  if (quietFor < STAY_AFTER_TOUCH_MS || now - pet.walkedAt < REST_AFTER_WALK_MS) return pet
  return walk(pet, now)
}

/** Two to four steps, turning back at the ends. The length follows from `beat`, so a test can repeat it. */
function walk(pet: Pet, now: number): Pet {
  const heading = pet.spot >= LAST_SPOT ? -1 : pet.spot <= 0 ? 1 : pet.heading
  const spot = Math.min(LAST_SPOT, Math.max(0, pet.spot + heading * (2 + (pet.beat % 3))))
  return { ...pet, heading, from: pet.spot, spot, walkedAt: now, beat: pet.beat + 1 }
}
