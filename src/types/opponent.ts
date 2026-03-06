/** Opponent as returned by the API (GET /opponents, GET /opponents/:id) */
export interface OpponentModel {
  id: string
  name: string
  deckId: string
  avatarURL: string
  startingHealth: number
}

/** Payload for POST /opponents — avatar is sent as multipart file (field "avatar") */
export interface CreateOpponentPayload {
  name: string
  deckId: string
  startingHealth: number
}

/** Payload for PUT /opponents/:id — all optional; avatar via multipart file (field "avatar") when updating image */
export interface UpdateOpponentPayload {
  name?: string
  deckId?: string
  startingHealth?: number
}
