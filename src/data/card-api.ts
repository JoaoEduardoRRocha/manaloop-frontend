import type { Card, CardApi, AddCardInput, UpdateCardInput, ApiError } from '../types/card'
import type { Element, Rarity, CardType } from '../types/card'
import { getBaseUrl } from './api-base'

const ELEMENTS: Element[] = ['neutral', 'fire', 'water', 'air', 'earth']

/** Mapeia CardApi (resposta da API) para Card (uso na UI). Exportado para DeckBuilder e outros. */
export function mapCardApiToCard(c: CardApi): Card {
  const rawIds = c.elementIdentityIds
  const ids = Array.isArray(rawIds) ? rawIds : (typeof rawIds === 'string' ? (() => { try { return JSON.parse(rawIds) } catch { return [] } })() : [])
  const firstNonNeutral = ids.find((id: string) => id !== 'neutral' && ELEMENTS.includes(id as Element))
  const element: Element = (firstNonNeutral as Element) ?? (ELEMENTS.includes(ids[0] as Element) ? (ids[0] as Element) : 'neutral')
  return {
    id: c.id,
    name: c.name,
    element,
    rarity: (c.rarity === 'legendary' ? 'legendary' : 'normal') as Rarity,
    type: c.type as CardType,
    description: c.description,
    image: getCardImageUrl(c.imageURL),
    manaCost: c.genericCost
  }
}

function getCardImagesBaseUrl(): string {
  const env = (import.meta as { env?: { VITE_CARD_IMAGES_BASE_URL?: string } }).env
  const base = env?.VITE_CARD_IMAGES_BASE_URL
  return typeof base === 'string' && base ? base.replace(/\/$/, '') : ''
}

/** Retorna a URL absoluta da imagem da carta (path da API + base R2/CDN ou proxy da API). */
export function getCardImageUrl(imageURL: string): string {
  if (!imageURL || typeof imageURL !== 'string') {
    return ''
  }
  const trimmed = imageURL.trim()
  const base = getCardImagesBaseUrl()
  if (/^https?:\/\//i.test(trimmed)) return trimmed
  const pathKey = trimmed.startsWith('/') ? trimmed.slice(1) : trimmed
  if (base) {
    const final = `${base}/${pathKey}`
    return final
  }
  const apiBase = getBaseUrl()
  const proxyUrl = `${apiBase}/cards/image?path=${encodeURIComponent(pathKey)}`
  return proxyUrl
}

/** Retorna a URL absoluta apenas da arte (imagem base) da carta. */
export function getCardArtUrl(cardId: string): string {
  if (!cardId) return ''
  const pathKey = `cards/art/${cardId}.png`
  const base = getCardImagesBaseUrl()
  if (base) {
    return `${base}/${pathKey}`
  }
  const apiBase = getBaseUrl()
  return `${apiBase}/cards/image?path=${encodeURIComponent(pathKey)}`
}

async function handleResponse<T>(res: Response): Promise<T> {
  const data = await res.json().catch(() => ({}))
  if (!res.ok) {
    const message = (data as ApiError).error ?? res.statusText ?? 'Request failed'
    throw new Error(message)
  }
  return data as T
}

function buildCardFormBody(data: AddCardInput | UpdateCardInput, imageFile?: File | null): FormData {
  const form = new FormData()
  const payload = data as Record<string, unknown>
  for (const key of Object.keys(payload)) {
    const value = payload[key]
    if (value === undefined || value === null) continue
    if (key === 'elementIdentityIds' && Array.isArray(value)) {
      form.append(key, JSON.stringify(value))
    } else if (key === 'cost' && Array.isArray(value)) {
      form.append(key, JSON.stringify(value))
    } else if (key === 'imageURL' && typeof value === 'string') {
      form.append(key, value)
    } else if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') {
      form.append(key, String(value))
    }
  }
  if (imageFile) {
    form.append('image', imageFile)
  }
  return form
}

/** Verifica se há pelo menos um campo para enviar no update (mesma regra do backend). */
function hasAtLeastOneUpdateField(data: UpdateCardInput, imageFile?: File | null): boolean {
  if (imageFile) return true
  const payload = data as Record<string, unknown>
  for (const key of Object.keys(payload)) {
    const value = payload[key]
    if (value === undefined || value === null) continue
    if (key === 'elementIdentityIds' && Array.isArray(value)) return true
    if (key === 'imageURL' && typeof value === 'string') return true
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') return true
  }
  return false
}

/** GET /cards — list all cards */
export async function getAllCards(): Promise<CardApi[]> {
  const res = await fetch(`${getBaseUrl()}/cards`)
  return handleResponse<CardApi[]>(res)
}

/** GET /cards/:id — get one card */
export async function getCard(id: string): Promise<CardApi> {
  const res = await fetch(`${getBaseUrl()}/cards/${encodeURIComponent(id)}`)
  return handleResponse<CardApi>(res)
}

/** POST /cards — create a card (image required: file or imageURL in body) */
export async function addCard(data: AddCardInput, imageFile?: File | null): Promise<CardApi> {
  const form = buildCardFormBody(data, imageFile ?? undefined)
  const res = await fetch(`${getBaseUrl()}/cards`, {
    method: 'POST',
    body: form
  })
  return handleResponse<CardApi>(res)
}

/** PUT /cards/:id — update a card. Nenhum campo é obrigatório, mas é preciso enviar pelo menos um. */
export async function updateCard(
  id: string,
  data: UpdateCardInput,
  imageFile?: File | null
): Promise<CardApi> {
  if (!hasAtLeastOneUpdateField(data, imageFile)) {
    throw new Error('At least one field must be provided to update the card')
  }
  const form = buildCardFormBody(data, imageFile ?? undefined)
  const res = await fetch(`${getBaseUrl()}/cards/${encodeURIComponent(id)}`, {
    method: 'PUT',
    body: form
  })
  return handleResponse<CardApi>(res)
}

/** DELETE /cards/:id — delete a card */
export async function deleteCard(id: string): Promise<{ message: string }> {
  const res = await fetch(`${getBaseUrl()}/cards/${encodeURIComponent(id)}`, {
    method: 'DELETE'
  })
  return handleResponse<{ message: string }>(res)
}
