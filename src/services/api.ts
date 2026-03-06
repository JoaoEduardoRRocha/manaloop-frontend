import type { DeckModel, CreateDeckPayload, UpdateDeckPayload } from '../types/deck'

const BASE_URL = 'http://localhost:3000/api'

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const response = await fetch(`${BASE_URL}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  })

  if (!response.ok) {
    const errorText = await response.text()
    throw new Error(`${response.status}: ${errorText}`)
  }

  return response.json() as Promise<T>
}

export const deckApi = {
  getAll: () =>
    request<DeckModel[]>('/decks'),

  getById: (id: string) =>
    request<DeckModel>(`/decks/${id}`),

  create: (payload: CreateDeckPayload) =>
    request<DeckModel>('/decks', {
      method: 'POST',
      body: JSON.stringify(payload),
    }),

  update: (id: string, payload: UpdateDeckPayload) =>
    request<DeckModel>(`/decks/${id}`, {
      method: 'PUT',
      body: JSON.stringify(payload),
    }),

  delete: (id: string) =>
    request<{ message: string }>(`/decks/${id}`, { method: 'DELETE' }),
}
