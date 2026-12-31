export type Look =
  | 'idle' | 'working' | 'sleep' | 'happy' | 'giggle' | 'hurt' | 'annoyed' | 'angry' | 'scream'
  | 'dead' | 'sad' | 'grumpy' | 'eat' | 'wave' | 'cheer' | 'typing' | 'proud'

/** What Claude is doing, as far as Coco knows. */
export type ClaudeStatus = 'idle' | 'working' | 'waiting'

export type Pet = {
  look: Look
  /** When a passing look ends; null for one that stays. */
  until: number | null
  /** What Coco says beside itself. */
  says: string
  /** 0 to 100, as of `irritatedAt`; it falls with time. */
  irritation: number
  irritatedAt: number
  touchedAt: number
  claude: ClaudeStatus
  /** The person is writing a prompt. What they write is never kept. */
  isTyping: boolean
  /** Where it stands or walks to, in steps from the left edge, and where that walk began. */
  spot: number
  from: number
  walkedAt: number
  heading: 1 | -1
  /** Grows with each reaction, so the same animation plays again. */
  beat: number
}

export type Rally = {
  /** ready: you hold the ball. out: it flies to the left twin. back: it flies to you. missed: it fell. */
  phase: 'ready' | 'out' | 'back' | 'missed'
  score: number
  /** When the ball reaches the twin it flies to. */
  lands: number
  flightMs: number
  /** Names the current flight, so an old timer does nothing. */
  flight: number
}

declare module 'claude-code' {
  interface PluginState {
    'coco-pet': { pet: Shaped<Pet>; rally: Rally | null; best: number; isHidden: boolean }
  }
}
