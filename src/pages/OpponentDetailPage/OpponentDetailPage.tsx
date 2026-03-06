import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getOpponent, getOpponentAvatarUrl } from '../../data/opponent-api'
import { getDeck } from '../../data/deck-api'
import { getAllCards, mapCardApiToCard, getCardArtUrl } from '../../data/card-api'
import type { OpponentModel } from '../../types/opponent'
import type { Card } from '../../types/card'
import CardPreview from '../../component/CardPreview'
import './OpponentDetailPage.css'

const OpponentDetailPage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [opponent, setOpponent] = useState<OpponentModel | null>(null)
  const [deckName, setDeckName] = useState<string>('')
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)

  useEffect(() => {
    if (!id) {
      setError('ID do oponente não informado.')
      setLoading(false)
      return
    }

    setLoading(true)
    setError(null)

    getOpponent(id)
      .then(opp => {
        setOpponent(opp)
        return Promise.all([Promise.resolve(opp), getDeck(opp.deckId), getAllCards()])
      })
      .then(([_opp, deck, apiCards]) => {
        setDeckName(deck.name?.trim() || '')
        const ids = deck.cardIds ?? []
        const allCards = apiCards.map(mapCardApiToCard)
        const deckCards = ids
          .map(cardId => allCards.find(c => c.id === cardId))
          .filter((c): c is Card => c != null)
        setCards(deckCards)
      })
      .catch(err => {
        setError(err instanceof Error ? err.message : 'Erro ao carregar oponente.')
      })
      .finally(() => setLoading(false))
  }, [id])

  useEffect(() => {
    if (!selectedCard) return
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.preventDefault()
        setSelectedCard(null)
      }
    }
    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedCard])

  if (loading) {
    return (
      <div className="od-root">
        <div className="od-loading">
          <div className="od-loading-spinner" />
          <p>Carregando oponente...</p>
        </div>
      </div>
    )
  }

  if (error || !opponent) {
    return (
      <div className="od-root">
        <header className="od-header">
          <button type="button" className="od-back-btn" onClick={() => navigate('/oponentes')}>
            ← Voltar
          </button>
        </header>
        <p className="od-error-msg">{error ?? 'Oponente não encontrado.'}</p>
      </div>
    )
  }

  return (
    <div className="od-root">
      <header className="od-header">
        <button type="button" className="od-back-btn" onClick={() => navigate('/oponentes')}>
          ← Voltar
        </button>
        <div className="od-header-title">
          <h1>{opponent.name?.trim() || 'Oponente'}</h1>
          <span className="od-header-id">#{opponent.id.slice(0, 8)}</span>
        </div>
      </header>

      <main className={`od-body ${selectedCard ? 'od-body--has-preview' : ''}`}>
        <div className="od-main">
          <section className="od-opponent-info">
            <div className="od-opponent-avatar-wrap">
              {opponent.avatarURL ? (
                <img
                  src={getOpponentAvatarUrl(opponent.avatarURL)}
                  alt="Avatar do oponente"
                  className="od-opponent-avatar"
                />
              ) : (
                <div className="od-opponent-avatar-placeholder" />
              )}
            </div>
            <div className="od-opponent-meta">
              <p className="od-opponent-health">
                <strong>Vida inicial:</strong> {opponent.startingHealth}
              </p>
              <p className="od-opponent-deck">
                <strong>Deck:</strong>{' '}
                {deckName ? (
                  <>
                    {deckName}
                    <span className="od-opponent-deck-id"> #{opponent.deckId.slice(0, 8)}</span>
                  </>
                ) : (
                  `#${opponent.deckId.slice(0, 8)}`
                )}
              </p>
              <p className="od-deck-hint">
                O deck é gerenciado na página <button type="button" className="od-link" onClick={() => navigate('/decks')}>Decks</button>.
              </p>
            </div>
          </section>

          <section className="od-deck-section">
            <h2 className="od-deck-title">Cartas do deck ({cards.length})</h2>
            {cards.length === 0 ? (
              <p className="od-deck-empty">Este deck ainda não tem cartas.</p>
            ) : (
              <div className="od-deck-grid">
                {cards.map(card => {
                  const artUrl = getCardArtUrl(card.id)
                  const isSelected = selectedCard?.id === card.id
                  return (
                    <div
                      key={card.id}
                      role="button"
                      tabIndex={0}
                      className={`od-deck-card ${card.rarity} ${isSelected ? 'od-deck-card--selected' : ''}`}
                      onClick={() => setSelectedCard(c => (c?.id === card.id ? null : card))}
                      onKeyDown={e => {
                        if (e.key === 'Enter' || e.key === ' ') {
                          e.preventDefault()
                          setSelectedCard(c => (c?.id === card.id ? null : card))
                        }
                      }}
                      title={card.name}
                      aria-label={`Ver ${card.name}`}
                    >
                      <div className="od-deck-card-img-wrap">
                        <img
                          src={artUrl || card.image}
                          alt={card.name}
                          className="od-deck-card-img"
                        />
                      </div>
                      <div className="od-deck-card-info">
                        <div className="od-deck-card-header">
                          <span className="od-deck-card-name">{card.name}</span>
                          <span className={`od-deck-card-rarity ${card.rarity}`}>
                            {card.rarity === 'legendary' ? '★' : '○'}
                          </span>
                        </div>
                        <span className="od-deck-card-type">{card.type}</span>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>
        </div>

        {selectedCard && (
          <CardPreview
            card={selectedCard}
            onClose={() => setSelectedCard(null)}
            viewOnly
          />
        )}
      </main>
    </div>
  )
}

export default OpponentDetailPage
