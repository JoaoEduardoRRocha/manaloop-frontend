/** Estado da jornada (run) persistido no localStorage — sem login. */

const RUN_STORAGE_KEY = 'manaloop_run'

export interface RunState {
  deckId: string
  currentNode: number
  completedNodes: number[]
  startedAt?: number
}

function parseRun(raw: string | null): RunState | null {
  if (!raw || typeof raw !== 'string') return null
  try {
    const data = JSON.parse(raw) as unknown
    if (!data || typeof data !== 'object') return null
    const o = data as Record<string, unknown>
    const deckId = typeof o.deckId === 'string' ? o.deckId : ''
    const currentNode = typeof o.currentNode === 'number' ? o.currentNode : 0
    const completedNodes = Array.isArray(o.completedNodes)
      ? (o.completedNodes as unknown[]).filter((n): n is number => typeof n === 'number')
      : []
    const startedAt = typeof o.startedAt === 'number' ? o.startedAt : undefined
    if (!deckId) return null
    return { deckId, currentNode, completedNodes, startedAt }
  } catch {
    return null
  }
}

/** Retorna o estado da run atual ou null se não houver. */
export function getRun(): RunState | null {
  if (typeof window === 'undefined' || !window.localStorage) return null
  return parseRun(window.localStorage.getItem(RUN_STORAGE_KEY))
}

/** Persiste o estado da run no localStorage. */
export function setRun(state: RunState): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  window.localStorage.setItem(RUN_STORAGE_KEY, JSON.stringify(state))
}

/** Remove a run (nova jornada / abandonar). */
export function clearRun(): void {
  if (typeof window === 'undefined' || !window.localStorage) return
  window.localStorage.removeItem(RUN_STORAGE_KEY)
}
