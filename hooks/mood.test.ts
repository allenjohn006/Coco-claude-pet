import { expect, test } from 'claude-code/testing'

import { AFTER_SCREAM, LAST_SPOT, SLEEP_AFTER_MS, STEP_MS, follow, irritationAt, newPet, send, tick, touch, type } from './mood'

test('poking on and on: hurt, annoyed, angry, a scream, plays dead, then is sad', () => {
  let pet = newPet(0)
  const looks = [1, 2, 3, 4, 5].map(i => (pet = touch(pet, 'poke', i * 100)).look)
  expect(looks).toEqual(['hurt', 'hurt', 'annoyed', 'angry', 'scream'])
  expect(pet.irritation).toBe(AFTER_SCREAM)
  expect(touch(pet, 'poke', 600).look).toBe('scream')
  pet = tick(pet, 3_000)
  expect(pet.look).toBe('dead')
  pet = tick(pet, 6_000)
  expect(pet.look).toBe('sad')
  expect(touch(pet, 'feed', 6_100).look).toBe('eat')
  expect(tick(pet, 11_000).look).toBe('idle')
})

test('irritation falls with time and never below zero', () => {
  const pet = touch(newPet(0), 'poke', 0)
  expect(irritationAt(pet, 2_000)).toBe(12)
  expect(irritationAt(pet, 60_000)).toBe(0)
})

test('left alone it sleeps, and waking it makes it grumpy', () => {
  const pet = newPet(0)
  expect(tick(pet, 2_900)).toBe(pet)
  const asleep = tick(pet, SLEEP_AFTER_MS)
  expect(asleep.look).toBe('sleep')
  expect(touch(asleep, 'pet', 30_000).look).toBe('grumpy')
})

test('it follows Claude: works, waves for an answer, cheers at the end, rests', () => {
  let pet = follow(newPet(0), 'working', 10)
  expect(pet.look).toBe('working')
  expect(follow(pet, 'working', 20)).toBe(pet)
  pet = follow(pet, 'waiting', 30)
  expect(pet.look).toBe('wave')
  pet = follow(pet, 'idle', 40, true)
  expect(pet.look).toBe('cheer')
  expect(tick(pet, 5_000).look).toBe('idle')
})

test('it walks the whole band, at rest and while Claude works, and never leaves it', () => {
  for (const start of [newPet(0), follow(newPet(0), 'working', 0)]) {
    let pet = start
    const spots = new Set<number>()
    for (let at = 1_000; at < 200_000; at += 1_000) {
      pet = tick({ ...pet, touchedAt: Math.max(pet.touchedAt, at - 10_000) }, at)
      spots.add(pet.spot)
    }
    expect(Math.min(...spots)).toBe(0)
    expect(Math.max(...spots)).toBe(LAST_SPOT)
  }
})

test('the laptop: out while you type, held up when you send, away after', () => {
  let pet = type(newPet(0), true, 100)
  expect(pet.look).toBe('typing')
  expect(type(pet, true, 200)).toBe(pet)
  expect(tick(pet, 90_000).look).toBe('typing')
  expect(type(pet, false, 300).look).toBe('idle')
  pet = send(pet, 400)
  expect(pet.look).toBe('proud')
  expect(tick(pet, 2_400).look).toBe('working')
})

test('typing waits for a passing look to end', () => {
  const pet = type(touch(newPet(0), 'poke', 0), true, 100)
  expect(pet.look).toBe('hurt')
  expect(tick(pet, 2_000).look).toBe('typing')
})

test('a touch stops the walk where the pet is by then', () => {
  let pet = tick(newPet(0), 3_000)
  expect([pet.from, pet.spot]).toEqual([0, 2])
  pet = touch(pet, 'pet', 3_000 + STEP_MS)
  expect([pet.from, pet.spot]).toEqual([1, 1])
})
