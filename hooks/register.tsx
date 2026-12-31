import { atom, read, update } from 'claude-code'
import type { EngineInterface, Register } from 'claude-code'

import type { ClaudeStatus, Look, Pet, Rally } from '../types'
import { COURT_WIDTH, PET_HEIGHT, PET_WIDTH, courtSvg, petSvg } from './art'
import { follow, newPet, tick, touch } from './mood'
import type { Touch } from './mood'
import { hit, land, newRally, wait } from './rally'

const petState = atom({ plugin: 'pip-pet', key: 'pet' } as const, newPet(0))
const rallyState = atom({ plugin: 'pip-pet', key: 'rally' } as const, null)
const bestState = atom({ plugin: 'pip-pet', key: 'best' } as const, 0)
const hiddenState = atom({ plugin: 'pip-pet', key: 'isHidden' } as const, false)

const TICK_MS = 1_000
const STEP = 3
// The editor draws a button's label and nothing else, and ignores a picture inside it. So blank buttons lie
// over the picture, in a box of no height. The picture itself must never sit in such a box: the editor caps
// a picture at its parent's height. See docs/decisions/0004.
const BLANK = '\u2003'.repeat(5)
const ZONES = [['head', 'pet'], ['body', 'tickle'], ['feet', 'poke']] as const
const HELP = 'pet, tickle, poke, feed, split (or join), hit, hide, show'
/** Tools that stop and wait for the person. */
const ASKS = new Set(['AskUserQuestion', 'ExitPlanMode'])

type $ = EngineInterface

async function change($: $, fn: (pet: Pet, now: number) => Pet): Promise<void> {
  const now = await $.clock.now()
  const pet = await read($, petState)
  // A write redraws the band even when it changes nothing.
  if (fn(pet, now) !== pet) await update($, petState, current => fn(current, now))
}

const touchPet = ($: $, kind: Touch) => change($, (pet, now) => touch(pet, kind, now))
const followClaude = ($: $, claude: ClaudeStatus, isDone = false) =>
  change($, (pet, now) => follow(pet, claude, now, isDone))

async function play($: $, move: (rally: Rally, now: number) => Rally): Promise<void> {
  const now = await $.clock.now()
  const before = await read($, rallyState)
  if (before === null) return
  const rally = move(before, now)
  if (rally === before) return
  await update($, rallyState, current => (current?.flight === before.flight ? rally : current))
  const score = rally.score
  await update($, bestState, best => Math.max(best, score))
  const ms = wait(rally)
  if (ms !== null) {
    $.clock.after(ms, () => void play($, (current, at) => land(current, rally.flight, at)))
  }
}

async function split($: $): Promise<void> {
  await update($, rallyState, rally => (rally === null ? newRally() : null))
  await change($, (pet, now) => ({ ...pet, touchedAt: now }))
}

function twinLooks(rally: Rally): [left: Look, right: Look] {
  if (rally.phase === 'missed') return ['giggle', 'sad']
  return rally.phase === 'out' ? ['wave', 'happy'] : ['happy', 'idle']
}

function rallyText(rally: Rally, best: number): string {
  const score = `Rally ${rally.score} \u00b7 best ${best}`
  if (rally.phase === 'ready') return 'Hit the ball!'
  if (rally.phase === 'missed') return `Missed! ${score}`
  return score
}

export const register: Register = on => {
  // A background agent can outlive the turn, so its tools do not mean that Claude is busy.
  let isTurnRunning = false
  const status = (): ClaudeStatus => (isTurnRunning ? 'working' : 'idle')

  on('session.start', async ($, e, next) => {
    const started = await next(e)
    const now = await $.clock.now()
    // A reload keeps the state but not the timers: put Pip and the ball down where they are.
    await update($, petState, pet => (pet.touchedAt === 0 ? newPet(now) : pet))
    await update($, rallyState, rally => (rally === null ? null : newRally(rally.flight + 1)))
    await $.command.register({
      name: 'pip', description: 'Play with Pip', argumentHint: '[pet|tickle|poke|feed|split|hit|hide|show]', immediate: true,
    })
    $.clock.every(TICK_MS, () => void change($, tick))
    return started
  }).catch(($, e, next) => next(e))

  on('command.run', { command: 'pip' }, async ($, e) => {
    const word = e.args.trim().toLowerCase()
    switch (word) {
      case 'pet': case 'tickle': case 'poke': case 'feed':
        await touchPet($, word)
        return { text: `Pip: ${(await read($, petState)).says}` }
      case 'split': case 'join':
        await split($)
        return { text: (await read($, rallyState)) === null ? 'One Pip again.' : 'Two Pips! /pip hit to play.' }
      case 'hit':
        await play($, hit)
        return { text: (await read($, rallyState)) === null ? 'Split Pip first: /pip split' : 'Hit!' }
      case 'hide': case 'show':
        await update($, hiddenState, () => word === 'hide')
        return { text: word === 'hide' ? 'Pip is hidden. /pip show brings it back.' : 'Pip is back.' }
      default:
        return { text: `Try /pip with one of: ${HELP}` }
    }
  })

  on('turn.start', async ($, e, next) => {
    if (e.agentId === undefined) {
      isTurnRunning = true
      await followClaude($, 'working')
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('turn.complete', async ($, e, next) => {
    if (e.agentId === undefined) {
      isTurnRunning = false
      await followClaude($, 'idle', e.reason === 'answer')
    }
    return next(e)
  }).catch(($, e, next) => next(e))

  on('classic.PermissionRequest', async ($, e, next) => {
    await followClaude($, 'waiting')
    return next(e)
  }).catch(($, e, next) => next(e))

  // `tool.run` comes after the permission is given, so Claude no longer waits, unless the tool itself asks.
  on('tool.run', async ($, e, next) => {
    if (e.agentId === undefined) isTurnRunning = true
    await followClaude($, ASKS.has(e.tool) ? 'waiting' : status())
    const ran = await next(e)
    if (ASKS.has(e.tool)) await followClaude($, status())
    return ran
  }).catch(($, e, next) => next(e))

  on('ui.render', { component: 'AbovePrompt' }, async ($, e, next) => {
    if (e.surface !== 'vscode' || e.props.hasSurvey || (await read($, hiddenState))) return next(e)
    const pet = await read($, petState)
    const rally = await read($, rallyState)
    const best = await read($, bestState)
    const { Box, Button, Svg, Text } = $.ui.resolve(e)

    // `flex-end` in a box of no height pushes the buttons up, over the picture. They come after it, so they get the clicks.
    const touchable = (source: string, alt: string, press: (kind: Touch) => Promise<void>) => (
      <Box flexDirection="column">
        <Svg source={source} width={PET_WIDTH} height={PET_HEIGHT} alt={alt} />
        <Box flexDirection="column" height={0} justifyContent="flex-end">
          <Box flexDirection="column">
            {ZONES.map(([key, kind]) => <Button key={key} plain label={BLANK} onPress={() => press(kind)} />)}
          </Box>
        </Box>
      </Box>
    )
    const action = (key: string, label: string, press: () => Promise<void>) => (
      <Button key={key} plain dimColor label={label} onPress={press} />
    )

    if (rally !== null) {
      const [left, right] = twinLooks(rally)
      const isNews = pet.look === 'cheer' || pet.look === 'wave'
      return (
        <Box flexDirection="column">
          <Box flexDirection="row" flexWrap="nowrap">
            <Svg source={petSvg(left, 'peach', rally.flight)} width={PET_WIDTH} height={PET_HEIGHT} alt="Pip's twin" />
            <Svg source={courtSvg(rally)} width={COURT_WIDTH} height={PET_HEIGHT} alt="The ball" />
            {touchable(petSvg(right, 'mint', rally.flight), 'Pip', () => play($, hit))}
          </Box>
          <Box flexDirection="row" gap={1} alignItems="center">
            <Text>{isNews ? pet.says : rallyText(rally, best)}</Text>
            {action('hit', 'Hit', () => play($, hit))}
            {action('split', 'Join', () => split($))}
          </Box>
        </Box>
      )
    }

    return (
      <Box flexDirection="row" flexWrap="nowrap" alignItems="center">
        <Box flexDirection="column" marginLeft={pet.spot * STEP}>
          {touchable(petSvg(pet.look, 'mint', pet.beat), `Pip: ${pet.look}`, kind => touchPet($, kind))}
        </Box>
        <Box flexDirection="column">
          <Text bold={pet.look === 'scream' || pet.look === 'wave'}>{pet.says === '' ? ' ' : pet.says}</Text>
          <Box flexDirection="row" flexWrap="nowrap" gap={1}>
            {action('feed', 'Feed', () => touchPet($, 'feed'))}
            {action('split', 'Split', () => split($))}
          </Box>
        </Box>
      </Box>
    )
  }).catch(($, e, next) => next(e))

  // Pip stands on top of the other plugins' rows.
  on('ui.render', { component: 'AbovePromptList' }, ($, e, next) => {
    const isPip = (row: { plugin: string }) => row.plugin === 'pip-pet'
    const rows = [...e.props.rows.filter(isPip), ...e.props.rows.filter(row => !isPip(row))]
    return next({ ...e, props: { ...e.props, rows } })
  }).catch(($, e, next) => next(e))
}
