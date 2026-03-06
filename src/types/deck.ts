export interface DeckModel {
  id: string
  name: string
  cardIds: string[]
}

export interface CreateDeckPayload {
  name: string
  cardIds: string[]
}

export interface UpdateDeckPayload {
  name?: string
  cardIds?: string[]
}
