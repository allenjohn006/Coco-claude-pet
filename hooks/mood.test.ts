import { expect, test } from 'claude-code/testing'

import { AFTER_SCREAM, LAST_SPOT, SLEEP_AFTER_MS, follow, irritationAt, newPet, tick, touch } from './mood'

test('poking on and on: hurt, annoyed, angry, a scream, then a sulk', () => {
  let pet = newPet(0)
  const looks = [1, 2, 3, 4, 5].map(i => (pet = touch(pet, 'poke', i * 100)).look)
  expect(looks).toEqual(['dizzy', 'dizzy', 'annoyed', 'angry', 'scream'])
  expect(pet.irritation).toBe(AFTER_SCREAM)
  expect(touch(pet, 'poke', 600).look).toBe('scream')
  pet = tick(pet, 3_000)
  expect(pet.look).toBe('sulk')
  expect(touch(pet, 'feed', 3_100).look).toBe('eat')
  expect(tick(pet, 10_000).look).toBe('idle')
})

test('irritation falls with time and never below zero', () => {
  const pet = touch(newPet(0), 'poke', 0)
  expect(irritationAt(pet, 2_000)).toBe(12)
  expect(irritationAt(pet, 60_000)).toBe(0)
})

test('left alone it sleeps, and waking it makes it grumpy', () => {
  const pet = newPet(0)
  expect(tick(pet, SLEEP_AFTER_MS - 1)).toBe(pet)
  const asleep = tick(pet, SLEEP_AFTER_MS)
  expect(asleep.look).toBe('sleep')
  expect(touch(asleep, 'pet', 50_000).look).toBe('grumpy')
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

test('it strolls only while Claude works, inside its patch', () => {
  let pet = follow(newPet(0), 'working', 0)
  const spots = new Set<number>()
  for (let at = 1_000; at < 60_000; at += 1_000) {
    pet = tick(pet, at)
    spots.add(pet.spot)
  }
  expect(Math.min(...spots)).toBe(0)
  expect(Math.max(...spots)).toBe(LAST_SPOT)
})
