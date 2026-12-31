import { expect, mock, test } from 'claude-code/testing'
import type { On } from 'claude-code'

const BAND = {
  hasSurvey: false, isCollapsed: false, isWorking: false, maxRows: 12, bodyColumns: 100,
  scroll: { offset: 0, bodyRows: 12 }, view: {},
}
const mounted = (surface: string) =>
  ({ plugin: 'pip-pet', component: 'AbovePrompt', requestId: 'above-prompt', surface, props: BAND }) as never

/** What stands in the prompt box; a test changes it. */
const draft = { text: '' }

/** The engine beneath the mod. */
function engine(on: On) {
  draft.text = ''
  const clock = mock.clock(on, { now: 1_000_000 })
  on('prompt.read', () => ({ value: { text: draft.text, cursor: 0 } }))
  on('command.register', () => ({ value: { command: 'pip' } }))
  on('session.start', (_, e) => ({ cwd: e.cwd }))
  on('turn.start', (_, e) => ({ turnId: e.turnId }))
  on('turn.complete', (_, e) => ({ text: e.answer }))
  on('tool.run', () => ({ result: {} }) as never)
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

type Node = { type?: string; props?: { height?: unknown }; children?: unknown[] }

/** The pictures of a tree, each with the nearest height set around it. */
function pictures(node: unknown, height?: unknown): unknown[] {
  const { type, props, children = [] } = (node ?? {}) as Node
  if (type === 'Svg') return [height]
  return children.flatMap(child => pictures(child, props?.height ?? height))
}

// The editor caps a picture at its parent's height, so in a box of no height it is never painted.
test('no picture sits in a box with a height, alone or split', async ($, on) => {
  engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(mounted('vscode'))
  expect(pictures(await ui.drawn())).toEqual([undefined])
  await ui.press({ key: 'split' })
  expect(pictures(await ui.drawn())).toEqual([undefined, undefined, undefined])
  await ui.unmount()
})

test("a background agent's tool leaves a resting Pip alone; Claude's own wakes it", async ($, on) => {
  engine(on)
  await $.session.start(START)
  const ui = await $.ui.mount(mounted('vscode'))
  const looks = async () => JSON.stringify(await ui.drawn()).match(/Pip: (\w+)/)?.[1]
  await $.tool.run({ tool: 'Bash', tool_use_id: 'u1', command: 'ls', agentId: 'a1' } as never)
  expect(await looks()).toBe('idle')
  await $.tool.run({ tool: 'Bash', tool_use_id: 'u2', command: 'ls' } as never)
  expect(await looks()).toBe('working')
  await ui.unmount()
})

test('typing brings the laptop out, a pause puts it away, and the text stays out of the state', async ($, on) => {
  const written: unknown[] = []
  const clock = engine(on)
  on('state.set', (_, e, next) => { written.push(e); return next(e) })
  await $.session.start(START)
  const ui = await $.ui.mount(mounted('vscode'))
  const look = async () => JSON.stringify(await ui.drawn()).match(/Pip: (\w+)/)?.[1]
  await clock.advance(1_000)
  expect(await look()).toBe('idle')
  draft.text = 'my secret plan'
  await clock.advance(1_000)
  expect(await look()).toBe('typing')
  await clock.advance(5_000)
  expect(await look()).toBe('idle')
  expect(JSON.stringify(written).includes('secret')).toBe(false)
  expect(JSON.stringify(await ui.drawn()).includes('secret')).toBe(false)
  await $.turn.start({ text: 'my secret plan', turnId: 't1' } as never)
  expect(await look()).toBe('proud')
  await ui.unmount()
})
