import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiTrash2 } from 'react-icons/fi'
import { getAllDecks } from '../../data/deck-api'
import { getAllCards } from '../../data/card-api'
import type { DeckModel } from '../../types/deck'
import { DeleteDeckModal } from '../../component/DeleteDeckModal/DeleteDeckModal'
import { NewDeckModal } from '../../component/NewDeckModal/NewDeckModal'
import './DeckListPage.css'

// ---------- Sub-componentes ----------

interface DeckCardProps {
  deck: DeckModel
  index: number
  cardCount: number
  onSelect: () => void
  onDelete: (e: React.MouseEvent) => void
}

const DECK_GRADIENTS = [
  ['#1a0533', '#4a1080'],
  ['#031a2e', '#0a4a7a'],
  ['#1a1a03', '#4a4a0a'],
  ['#1a0a03', '#7a3010'],
  ['#03151a', '#0a4a50'],
]

const DeckCard: React.FC<DeckCardProps> = ({ deck, index, cardCount, onSelect, onDelete }) => {
  const [from, to] = DECK_GRADIENTS[index % DECK_GRADIENTS.length]

  return (
    <div className="dl-deck-card-wrap">
      <button
        type="button"
        className="dl-deck-card"
        onClick={onSelect}
        style={{ '--deck-grad-from': from, '--deck-grad-to': to } as React.CSSProperties}
      >
        <div className="dl-deck-card-visual">
          <div className="dl-deck-stack">
            <div className="dl-stack-layer dl-stack-layer-3" />
            <div className="dl-stack-layer dl-stack-layer-2" />
            <div className="dl-stack-layer dl-stack-layer-1" />
          </div>
          <div className="dl-deck-card-count-wrap">
            <span className="dl-deck-card-count">{cardCount}</span>
            <span className="dl-deck-card-count-label">
              carta{cardCount !== 1 ? 's' : ''}
            </span>
          </div>
        </div>
        <div className="dl-deck-card-info">
          <span className="dl-deck-card-name">{deck.name?.trim() || `Deck ${index + 1}`}</span>
          <span className="dl-deck-card-id">#{deck.id.slice(0, 8)}</span>
        </div>
      </button>
      <button
        type="button"
        className="dl-deck-card-delete"
        onClick={onDelete}
        title="Excluir deck"
        aria-label="Excluir deck"
      >
        <FiTrash2 size={18} />
      </button>
    </div>
  )
}

const AddDeckCard: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button className="dl-deck-card dl-deck-card-add" onClick={onClick}>
    <div className="dl-deck-card-visual dl-add-visual">
      <span className="dl-add-icon">+</span>
    </div>
    <div className="dl-deck-card-info">
      <span className="dl-deck-card-name">Novo Deck</span>
      <span className="dl-deck-card-id">Clique para criar</span>
    </div>
  </button>
)

// ---------- Componente principal ----------

const DeckListPage: React.FC = () => {
  const navigate = useNavigate()
  const [decks, setDecks] = useState<DeckModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [validCardIds, setValidCardIds] = useState<Set<string>>(new Set())
  const [deckToDelete, setDeckToDelete] = useState<DeckModel | null>(null)
  const [newDeckModalOpen, setNewDeckModalOpen] = useState(false)

  const loadDecks = () => {
    setLoading(true)
    getAllDecks()
      .then(data => setDecks(data))
      .catch(() => setError('Backend indisponível — mostrando estado vazio.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    loadDecks()
  }, [])

  // Carrega todas as cartas para saber quais IDs ainda existem de fato
  useEffect(() => {
    getAllCards()
      .then(cards => setValidCardIds(new Set(cards.map(c => c.id))))
      .catch(() => setValidCardIds(new Set()))
  }, [])

  return (
    <div className="dl-root">
      <header className="dl-header">
        <div className="dl-header-title">
          <h1>Meus Decks</h1>
          {decks.length > 0 && (
            <span className="dl-header-count">{decks.length} deck{decks.length !== 1 ? 's' : ''}</span>
          )}
        </div>
        <button className="dl-new-btn" onClick={() => setNewDeckModalOpen(true)}>
          + Novo Deck
        </button>
      </header>

      {error && <p className="dl-error-msg">{error}</p>}

      <main className="dl-body">
        {loading ? (
          <div className="dl-loading">
            <div className="dl-loading-spinner" />
            <p>Carregando decks...</p>
          </div>
        ) : decks.length === 0 ? (
          <div className="dl-empty-state">
            <div className="dl-deck-grid">
              <AddDeckCard onClick={() => setNewDeckModalOpen(true)} />
            </div>
          </div>
        ) : (
          <div className="dl-deck-grid">
            <AddDeckCard onClick={() => setNewDeckModalOpen(true)} />
            {decks.map((deck, i) => (
              <DeckCard
                key={deck.id}
                deck={deck}
                index={i}
                cardCount={(() => {
                  const ids = deck.cardIds ?? []
                  if (validCardIds.size === 0) {
                    return new Set(ids).size
                  }
                  const filtered = ids.filter(id => validCardIds.has(id))
                  return new Set(filtered).size
                })()}
                onSelect={() => navigate(`/decks/${deck.id}`)}
                onDelete={e => {
                  e.preventDefault()
                  e.stopPropagation()
                  setDeckToDelete(deck)
                }}
              />
            ))}
          </div>
        )}
      </main>

      {deckToDelete && (
        <DeleteDeckModal
          deck={deckToDelete}
          onClose={() => setDeckToDelete(null)}
          onSuccess={loadDecks}
        />
      )}

      {newDeckModalOpen && (
        <NewDeckModal
          onClose={() => setNewDeckModalOpen(false)}
          onSuccess={deck => {
            setNewDeckModalOpen(false)
            loadDecks()
            navigate(`/decks/${deck.id}`)
          }}
        />
      )}
    </div>
  )
}

export default DeckListPage
