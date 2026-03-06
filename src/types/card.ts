export type Element = 'neutral' | 'fire' | 'water' | 'air' | 'earth'
export type Rarity = 'normal' | 'legendary'
export type CardType = 'creature' | 'spell' | 'relic' | 'token' | 'seal'

/** Card as used in the UI (e.g. mock or mapped from API) */
export interface Card {
  id: string
  name: string
  element: Element
  rarity: Rarity
  type: CardType
  description: string
  image: string
  manaCost: number
}

/** Card as returned by the backend API (CardModel) */
export interface CardApi {
  id: string
  name: string
  description: string
  flavorText: string
  attack: number
  defense: number
  rarity: string
  type: string
  isToken: boolean
  genericCost: number
  elementIdentityIds: string[]
  imageURL: string
  triggerAbilities: string[]
  activatedAbilities: string[]
}

/** Payload for POST /cards (add card). Send image via FormData field "image" or set imageURL in body. */
export interface AddCardInput {
  name: string
  description: string
  flavorText: string
  attack: number
  defense: number
  rarity: string
  type: string
  isToken: boolean
  genericCost: number
  elementIdentityIds: string[]
  /** Optional: URL of art image if not sending file */
  imageURL?: string
  /** Optional: cost breakdown; if omitted backend uses genericCost as neutral */
  cost?: Array<{ type: string; amount: number }>
}

/** Payload for PUT /cards/:id (update card). All fields optional except id in URL. */
export interface UpdateCardInput {
  name?: string
  description?: string
  flavorText?: string
  attack?: number
  defense?: number
  rarity?: string
  type?: string
  isToken?: boolean
  genericCost?: number
  elementIdentityIds?: string[]
  imageURL?: string
}

/** Error shape from backend (e.g. 400/404/500) */
export interface ApiError {
  error: string
}
