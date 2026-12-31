import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const BAND = {
  hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 100,
  scroll: { offset: 0, bodyRows: 12 }, view: {},
}
const mounted = (surface: string) =>
  ({ plugin: 'pip-pet', component: 'AbovePrompt', requestId: 'above-prompt', surface, props: BAND }) as never

/** The engine beneath the mod. */
function engine(on: On) {
  const clock = mock.clock(on, { now: 1_000_000 })
  on('command.register', () => ({ value: { command: 'pip' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine</Text>
  })
  return clock
}
const START = { cwd: '/', surface: 'vscode', isInteractive: true } as never

test('a press on the head, body or feet reaches Pip', async ($, on) => {
  const clock = engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(mounted('vscode'))
  for (const [key, says] of [['head', /purr/], ['body', /Hehehe/], ['feet', /Ow!/]] as const) {
    await ui.press({ key })
    expect(await ui.find({ type: 'Text', text: says })).toBeDefined()
    await clock.advance(30_000)
  }
  await ui.unmount()
})

test('split, play a point, miss the next, join', async ($, on) => {
  const clock = engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(mounted('vscode'))
  await ui.press({ key: 'split' })
  await ui.press({ key: 'hit' })
  await clock.advance(1_100)
  await clock.advance(1_100)
  await ui.press({ key: 'body' })
  expect(await ui.find({ type: 'Text', text: /Rally 1/ })).toBeDefined()
  await clock.advance(1_045)
  await clock.advance(3_000)
  expect(await ui.find({ type: 'Text', text: /Missed! Rally 1 . best 1/ })).toBeDefined()
  await ui.press({ key: 'split' })
  expect(await ui.find({ key: 'feed' })).toBeDefined()
  await ui.unmount()
})

test('Pip follows the main turn and not a subagent', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(mounted('vscode'))
  const end = { answer: 'ok', durationMs: 5, isAborted: false, reason: 'answer' }
  await $.turn.start({ text: 'hi', turnId: 't1' } as never)
  await $.turn.complete({ ...end, turnId: 'a1', agentId: 'x' } as never)
  expect(await ui.find({ type: 'Text', text: /Claude is done/ })).toBeUndefined()
  await $.turn.complete({ ...end, turnId: 't1' } as never)
  expect(await ui.find({ type: 'Text', text: /Claude is done/ })).toBeDefined()
  await ui.unmount()
})

test('other surfaces are left alone', async ($, on) => {
  engine(on)
  await $.session.start(START)
  for (const surface of ['terminal', 'desktop']) {
    const ui = await $.ui.mount(mounted(surface))
    expect(await ui.find({ type: 'Text', text: /engine/ })).toBeDefined()
    await ui.unmount()
  }
})
