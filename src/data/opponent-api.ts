import type { OpponentModel, CreateOpponentPayload, UpdateOpponentPayload } from '../types/opponent'
import { getBaseUrl } from './api-base'

function getImagesBaseUrl(): string {
  const env = (import.meta as { env?: { VITE_CARD_IMAGES_BASE_URL?: string } }).env
  const base = env?.VITE_CARD_IMAGES_BASE_URL
  return typeof base === 'string' && base ? base.replace(/\/$/, '') : ''
}

/** Retorna a URL absoluta do avatar do oponente (base R2 ou proxy da API). */
export function getOpponentAvatarUrl(avatarURL: string): string {
  if (!avatarURL || typeof avatarURL !== 'string') return ''
  const trimmed = avatarURL.trim()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const pathKey = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed
  const base = getImagesBaseUrl()
  if (base) return `${base}/${pathKey}`
  return `${getBaseUrl()}/opponents/image?path=${encodeURIComponent(pathKey)}`
}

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

/** GET /opponents — list all opponents */
export async function getAllOpponents(): Promise<OpponentModel[]> {
  const res = await fetch(`${getBaseUrl()}/opponents`)
  return handleResponse<OpponentModel[]>(res)
}

/** GET /opponents/:id — get one opponent */
export async function getOpponent(id: string): Promise<OpponentModel> {
  const res = await fetch(`${getBaseUrl()}/opponents/${encodeURIComponent(id)}`)
  return handleResponse<OpponentModel>(res)
}

/** POST /opponents — create an opponent (multipart: name, deckId, startingHealth + file field "avatar") */
export async function addOpponent(
  data: CreateOpponentPayload,
  avatarFile: File
): Promise<OpponentModel> {
  const form = new FormData()
  form.append('name', data.name ?? '')
  form.append('deckId', data.deckId)
  form.append('startingHealth', String(data.startingHealth))
  form.append('avatar', avatarFile)

  const res = await fetch(`${getBaseUrl()}/opponents`, {
    method: 'POST',
    body: form
  })
  return handleResponse<OpponentModel>(res)
}

/** PUT /opponents/:id — update an opponent. Send JSON or FormData (with optional "avatar" file). */
export async function updateOpponent(
  id: string,
  data: UpdateOpponentPayload,
  avatarFile?: File | null
): Promise<OpponentModel> {
  if (avatarFile) {
    const form = new FormData()
    if (data.name !== undefined) form.append('name', data.name)
    if (data.deckId !== undefined) form.append('deckId', data.deckId)
    if (data.startingHealth !== undefined) form.append('startingHealth', String(data.startingHealth))
    form.append('avatar', avatarFile)

    const res = await fetch(`${getBaseUrl()}/opponents/${encodeURIComponent(id)}`, {
      method: 'PUT',
      body: form
    })
    return handleResponse<OpponentModel>(res)
  }

  const hasFields =
    data.name !== undefined || data.deckId !== undefined || data.startingHealth !== undefined
  if (!hasFields) {
    throw new Error('At least one field (name, deckId or startingHealth) must be provided when not sending a new avatar')
  }

  const res = await fetch(`${getBaseUrl()}/opponents/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data)
  })
  return handleResponse<OpponentModel>(res)
}

/** DELETE /opponents/:id — delete an opponent */
export async function deleteOpponent(id: string): Promise<{ message: string }> {
  const res = await fetch(`${getBaseUrl()}/opponents/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  })
  return handleResponse<{ message: string }>(res)
}
