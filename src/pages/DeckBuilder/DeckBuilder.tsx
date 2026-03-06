import React, { useState, useMemo, useEffect } from 'react'
import type { Card, Element, Rarity, CardType } from '../../types/card'
import { getAllCards, mapCardApiToCard, getCardArtUrl } from '../../data/card-api'
import { getDeck, addDeck, updateDeck } from '../../data/deck-api'
import CardPreview from '../../component/CardPreview'
import './DeckBuilder.css'

const ELEMENT_ICONS: Record<Element, string> = {
  neutral: '◇',
  fire: '🔥',
  water: '💧',
  air: '🌪️',
  earth: '⛰️',
}

const MAX_COPIES = 4

function countById(cardIds: string[]): Map<string, number> {
  const counts = new Map<string, number>()
  for (const id of cardIds) {
    counts.set(id, (counts.get(id) ?? 0) + 1)
  }
  return counts
}

// ─────────────────────────────────────────────
// LibraryCard — card pequeno com hover de add
// ─────────────────────────────────────────────

interface LibraryCardProps {
  card: Card
  copiesInDeck: number
  isSelected: boolean
  onSelect: (card: Card) => void
  onQuickAdd: (id: string) => void
  onRemove: (id: string) => void
}

const LibraryCard: React.FC<LibraryCardProps> = ({
  card,
  copiesInDeck,
  isSelected,
  onSelect,
  onQuickAdd,
  onRemove,
}) => {
  const atMax = copiesInDeck >= MAX_COPIES
  const artUrl = getCardArtUrl(card.id)

  return (
    <div
      className={`db-library-card ${card.rarity} ${atMax ? 'at-max' : ''} ${isSelected ? 'selected' : ''}`}
      onClick={() => onSelect(card)}
    >
      <div className="db-library-card-img-wrap">
        <img src={artUrl || card.image} alt={card.name} className="db-library-card-img" />

        {/* Overlay de quick-add */}
        <div className="db-library-card-overlay">
          <button
            className="db-add-btn"
            onClick={e => { e.stopPropagation(); onQuickAdd(card.id) }}
            disabled={atMax}
            title={atMax ? `Máximo de ${MAX_COPIES} cópias` : 'Adicionar ao deck'}
          >
            {atMax ? '✓ Max' : '+ Add'}
          </button>
        </div>

        {/* X para remover do deck */}
        {copiesInDeck > 0 && (
          <button
            className="db-remove-x"
            onClick={e => { e.stopPropagation(); onRemove(card.id) }}
            title="Remover uma cópia do deck"
          >
            ✕
          </button>
        )}

        {copiesInDeck > 0 && (
          <span className="db-in-deck-badge">{copiesInDeck}×</span>
        )}
      </div>
      <div className="db-library-card-info">
        <div className="db-library-card-header">
          <span className="db-library-card-name">{card.name}</span>
          <span className={`db-library-card-rarity ${card.rarity}`}>
            {card.rarity === 'legendary' ? '★' : '○'}
          </span>
        </div>
        <span className="db-library-card-type">{card.type}</span>
      </div>
    </div>
  )
}

// ─────────────────────────────────────────────
// DeckBuilder — componente principal
// ─────────────────────────────────────────────

interface DeckBuilderProps {
  onBack: () => void
  deckId?: string
}

type SaveStatus = 'idle' | 'saving' | 'success' | 'error'

const DeckBuilder: React.FC<DeckBuilderProps> = ({ onBack, deckId }) => {
  const [allCards, setAllCards] = useState<Card[]>([])
  const [cardsLoading, setCardsLoading] = useState(true)
  const [cardsError, setCardsError] = useState<string | null>(null)
  const [deckName, setDeckName] = useState('')
  const [deckCardIds, setDeckCardIds] = useState<string[]>([])
  const [deckLoading, setDeckLoading] = useState(!!deckId)
  const [selectedCard, setSelectedCard] = useState<Card | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [activeElements, setActiveElements] = useState<Element[]>([])
  const [activeRarities, setActiveRarities] = useState<Rarity[]>([])
  const [activeTypes, setActiveTypes] = useState<CardType[]>([])
  const [saveStatus, setSaveStatus] = useState<SaveStatus>('idle')
  const [saveError, setSaveError] = useState('')

  // Carregar todas as cartas da API (biblioteca)
  useEffect(() => {
    setCardsLoading(true)
    setCardsError(null)
    getAllCards()
      .then(apiCards => setAllCards(apiCards.map(mapCardApiToCard)))
      .catch(() => setCardsError('Não foi possível carregar as cartas. Verifique o backend.'))
      .finally(() => setCardsLoading(false))
  }, [])

  // Carregar deck existente ao editar
  useEffect(() => {
    if (!deckId) return
    setDeckLoading(true)
    setSaveError('')
    getDeck(deckId)
      .then(deck => {
        setDeckName(deck.name ?? '')
        setDeckCardIds(deck.cardIds)
      })
      .catch(() => {
        setSaveError('Não foi possível carregar o deck.')
        setSaveStatus('error')
      })
      .finally(() => setDeckLoading(false))
  }, [deckId])

  // ESC fecha o preview apenas nesta página
  useEffect(() => {
    if (!selectedCard) return

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') {
        event.preventDefault()
        setSelectedCard(null)
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => window.removeEventListener('keydown', handleKeyDown)
  }, [selectedCard])

  const deckCounts = useMemo(() => countById(deckCardIds), [deckCardIds])
  const totalCards = deckCardIds.length

  const filteredCards = useMemo(() => {
    return allCards.filter(card => {
      const matchesSearch = card.name.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesElement = activeElements.length === 0 || activeElements.includes(card.element)
      const matchesRarity = activeRarities.length === 0 || activeRarities.includes(card.rarity)
      const matchesType = activeTypes.length === 0 || activeTypes.includes(card.type)
      return matchesSearch && matchesElement && matchesRarity && matchesType
    })
  }, [allCards, searchTerm, activeElements, activeRarities, activeTypes])

  // Cartas ordenadas: já no deck primeiro (ordem do deck), depois as demais
  const { cardsInDeck, cardsNotInDeck } = useMemo(() => {
    const inDeckIds = new Set(deckCardIds)
    const orderOfFirstAppearance: string[] = []
    for (const id of deckCardIds) {
      if (!orderOfFirstAppearance.includes(id)) orderOfFirstAppearance.push(id)
    }
    const inDeck: Card[] = []
    const notInDeck: Card[] = []
    for (const card of filteredCards) {
      if (inDeckIds.has(card.id)) inDeck.push(card)
      else notInDeck.push(card)
    }
    inDeck.sort((a, b) => orderOfFirstAppearance.indexOf(a.id) - orderOfFirstAppearance.indexOf(b.id))
    return { cardsInDeck: inDeck, cardsNotInDeck: notInDeck }
  }, [filteredCards, deckCardIds])

  // ── Handlers ──

  const addCard = (id: string) => {
    if ((deckCounts.get(id) ?? 0) >= MAX_COPIES) return
    setDeckCardIds(prev => [...prev, id])
  }

  const removeCard = (id: string) => {
    const idx = deckCardIds.lastIndexOf(id)
    if (idx === -1) return
    setDeckCardIds(prev => prev.filter((_, i) => i !== idx))
  }

  const selectCard = (card: Card) => {
    setSelectedCard(prev => (prev?.id === card.id ? null : card))
  }

  const closePreview = () => setSelectedCard(null)

  const toggleFilter = <T,>(
    value: T,
    _active: T[],
    setActive: React.Dispatch<React.SetStateAction<T[]>>
  ) => {
    setActive(prev =>
      prev.includes(value) ? prev.filter(v => v !== value) : [...prev, value]
    )
  }

  const saveDeck = async () => {
    setSaveStatus('saving')
    setSaveError('')
    const name = deckName.trim() || 'Novo Deck'
    try {
      if (deckId) {
        await updateDeck(deckId, { name, cardIds: deckCardIds })
      } else {
        await addDeck({ name, cardIds: deckCardIds })
      }
      setSaveStatus('success')
      setTimeout(() => setSaveStatus('idle'), 2500)
    } catch (err) {
      setSaveStatus('error')
      setSaveError(err instanceof Error ? err.message : 'Erro desconhecido')
    }
  }

  // ── Render ──

  return (
    <div className="db-root">

      {/* Topo */}
      <header className="db-header">
        {deckId != null && (
          <button className="db-back-btn" onClick={onBack} title="Voltar para Meus Decks">
            ← Voltar
          </button>
        )}
        {deckId == null && <div className="db-header-spacer" />}
        <div className="db-header-title">
          <input
            type="text"
            className="db-header-name-input"
            value={deckName}
            onChange={e => setDeckName(e.target.value)}
            placeholder={deckId ? 'Nome do deck' : 'Nome do novo deck'}
            aria-label="Nome do deck"
          />
          <span className="db-header-count">
            {totalCards} carta{totalCards !== 1 ? 's' : ''}
          </span>
        </div>
        <button
          className={`db-save-btn ${saveStatus}`}
          onClick={saveDeck}
          disabled={saveStatus === 'saving' || totalCards === 0}
        >
          {saveStatus === 'saving' && 'Salvando...'}
          {saveStatus === 'success' && '✓ Salvo!'}
          {saveStatus === 'error' && '✗ Erro'}
          {saveStatus === 'idle' && 'Salvar Deck'}
        </button>
      </header>

      {saveStatus === 'error' && (
        <div className="db-error-banner">
          {saveError || 'Não foi possível salvar. Verifique se o backend está rodando.'}
        </div>
      )}

      <div className={`db-body ${selectedCard ? 'has-preview' : ''}`}>

        {/* Loading ao carregar deck para edição */}
        {deckLoading && (
          <div className="db-deck-loading">
            <div className="db-deck-loading-spinner" />
            <p>Carregando deck...</p>
          </div>
        )}

        {/* Erro ao carregar cartas */}
        {cardsError && (
          <div className="db-error-banner">
            {cardsError}
          </div>
        )}

        {/* ══ PAINEL ESQUERDO: biblioteca (cartas no deck vs disponíveis) ══ */}
        {!deckLoading && (
        <>
        <section className="db-library-panel">
          {cardsLoading ? (
            <div className="db-deck-loading">
              <div className="db-deck-loading-spinner" />
              <p>Carregando cartas...</p>
            </div>
          ) : (
          <>
          <div className="db-library-controls">
            <div className="db-search-wrap">
              <svg className="db-search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                className="db-search"
                type="text"
                placeholder="Buscar carta..."
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
              />
            </div>

            <div className="db-filters">
              <div className="db-filter-group">
                {(['fire', 'water', 'air', 'earth', 'neutral'] as Element[]).map(el => (
                  <button
                    key={el}
                    className={`db-filter-chip element-chip ${el} ${activeElements.includes(el) ? 'active' : ''}`}
                    onClick={() => toggleFilter(el, activeElements, setActiveElements)}
                  >
                    {ELEMENT_ICONS[el]}
                  </button>
                ))}
              </div>
              <div className="db-filter-group">
                {(['normal', 'legendary'] as Rarity[]).map(r => (
                  <button
                    key={r}
                    className={`db-filter-chip rarity-chip ${r} ${activeRarities.includes(r) ? 'active' : ''}`}
                    onClick={() => toggleFilter(r, activeRarities, setActiveRarities)}
                  >
                    {r === 'legendary' ? '★' : '○'} {r}
                  </button>
                ))}
              </div>
              <div className="db-filter-group">
                {(['creature', 'spell', 'relic', 'token', 'seal'] as CardType[]).map(t => (
                  <button
                    key={t}
                    className={`db-filter-chip type-chip ${activeTypes.includes(t) ? 'active' : ''}`}
                    onClick={() => toggleFilter(t, activeTypes, setActiveTypes)}
                  >
                    {t}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <p className="db-library-count">
            {cardsInDeck.length + cardsNotInDeck.length} carta{cardsInDeck.length + cardsNotInDeck.length !== 1 ? 's' : ''}
            {selectedCard && (
              <span className="db-library-count-hint"> · clique para trocar preview</span>
            )}
          </p>

          <div className="db-library-scroll">
            {/* Seção: cartas que já estão no deck (explícito para o usuário) */}
            {cardsInDeck.length > 0 && (
              <div className="db-library-section">
                <h2 className="db-library-section-title db-library-section-in-deck">
                  Cartas no deck ({deckCardIds.length} cópia{deckCardIds.length !== 1 ? 's' : ''})
                </h2>
                <div className="db-library-grid">
                  {cardsInDeck.map(card => (
                    <LibraryCard
                      key={card.id}
                      card={card}
                      copiesInDeck={deckCounts.get(card.id) ?? 0}
                      isSelected={selectedCard?.id === card.id}
                      onSelect={selectCard}
                      onQuickAdd={addCard}
                      onRemove={removeCard}
                    />
                  ))}
                </div>
              </div>
            )}

            {/* Separador visual entre seções */}
            {cardsInDeck.length > 0 && cardsNotInDeck.length > 0 && (
              <div className="db-library-divider" aria-hidden="true" />
            )}

            {/* Seção: cartas ainda não no deck (explícito para o usuário) */}
            <div className="db-library-section">
              <h2 className="db-library-section-title db-library-section-available">
                {cardsInDeck.length > 0 ? `Cartas disponíveis para adicionar (${cardsNotInDeck.length})` : 'Escolha as cartas para o deck'}
              </h2>
              <div className="db-library-grid">
                {cardsNotInDeck.map(card => (
                  <LibraryCard
                    key={card.id}
                    card={card}
                    copiesInDeck={deckCounts.get(card.id) ?? 0}
                    isSelected={selectedCard?.id === card.id}
                    onSelect={selectCard}
                    onQuickAdd={addCard}
                    onRemove={removeCard}
                  />
                ))}
                {cardsNotInDeck.length === 0 && cardsInDeck.length === 0 && (
                  <p className="db-empty-msg">Nenhuma carta encontrada.</p>
                )}
                {cardsNotInDeck.length === 0 && cardsInDeck.length > 0 && (
                  <p className="db-empty-msg db-empty-msg-small">Nenhuma outra carta nos filtros.</p>
                )}
              </div>
            </div>
          </div>
          </>
          )}
        </section>

        {/* ══ PAINEL DIREITO: preview (condicional) ══ */}
        {selectedCard && (
          <CardPreview
            card={selectedCard}
            copiesInDeck={deckCounts.get(selectedCard.id) ?? 0}
            onAdd={addCard}
            onRemove={removeCard}
            onClose={closePreview}
          />
        )}
        </>
        )}
      </div>
    </div>
  )
}

export default DeckBuilder
