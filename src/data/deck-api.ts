import type { DeckModel, CreateDeckPayload, UpdateDeckPayload } from '../types/deck'
import { getBaseUrl } from './api-base'

interface ApiError {
  error: string
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = (data as ApiError).error ?? res.statusText ?? 'Request failed'
    throw new Error(message)
  }
  return data as T
}

/** GET /decks — list all decks */
export async function getAllDecks(): Promise<DeckModel[]> {
  const res = await fetch(`${getBaseUrl()}/decks`)
  return handleResponse<DeckModel[]>(res)
}

/** GET /decks/:id — get one deck */
export async function getDeck(id: string): Promise<DeckModel> {
  const res = await fetch(`${getBaseUrl()}/decks/${encodeURIComponent(id)}`)
  return handleResponse<DeckModel>(res)
}

/** POST /decks — create a deck (body: { cardIds: string[] }) */
export async function addDeck(data: CreateDeckPayload): Promise<DeckModel> {
  const res = await fetch(`${getBaseUrl()}/decks`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return handleResponse<DeckModel>(res)
}

/** PUT /decks/:id — update a deck (body: { cardIds: string[] }) */
export async function updateDeck(id: string, data: UpdateDeckPayload): Promise<DeckModel> {
  const res = await fetch(`${getBaseUrl()}/decks/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return handleResponse<DeckModel>(res)
}

/** DELETE /decks/:id — delete a deck */
export async function deleteDeck(id: string): Promise<{ message: string }> {
  const res = await fetch(`${getBaseUrl()}/decks/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  })
  return handleResponse<{ message: string }>(res)
}
