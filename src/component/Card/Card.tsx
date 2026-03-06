import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiEdit2, FiTrash2 } from 'react-icons/fi'
import type { Card, Element, Rarity, CardType } from '../../types/card'
import type { CardApi } from '../../types/card'
import { getAllCards, mapCardApiToCard } from '../../data/card-api'
import Navbar from '../Navbar/Navbar'
import { AddCardModal } from '../AddCardModal/AddCardModal'
import { EditCardModal } from '../EditCardModal/EditCardModal'
import { DeleteCardModal } from '../DeleteCardModal/DeleteCardModal'
import { CardSliderModal } from '../CardSlider/CardSliderModal'
import './Card.css'

// ============================================
// COMPONENTE: CARD ITEM
// ============================================

interface CardItemProps {
  card: Card
  cardApi: CardApi
  onEdit: () => void
  onDelete: () => void
  onPreview?: (card: Card) => void
}

const CardItem: React.FC<CardItemProps> = ({ card, onEdit, onDelete, onPreview }) => {
  return (
    <div className={`card-item ${card.rarity}`}>
      <div
        className={`card-image-container ${onPreview ? 'card-image-container--clickable' : ''}`}
        role={onPreview ? 'button' : undefined}
        tabIndex={onPreview ? 0 : undefined}
        onClick={() => onPreview?.(card)}
        onKeyDown={e => { if (onPreview && (e.key === 'Enter' || e.key === ' ')) { e.preventDefault(); onPreview(card) } }}
        aria-label={onPreview ? `Visualizar ${card.name}` : undefined}
      >
        <img
          src={card.image}
          alt={card.name}
          className="card-image"
        />
        <div className="card-item-actions">
          <button
            type="button"
            className="card-action-btn card-action-edit"
            onClick={(e) => { e.stopPropagation(); onEdit() }}
            title="Editar"
            aria-label="Editar carta"
          >
            <FiEdit2 />
          </button>
          <button
            type="button"
            className="card-action-btn card-action-delete"
            onClick={(e) => { e.stopPropagation(); onDelete() }}
            title="Excluir"
            aria-label="Excluir carta"
          >
            <FiTrash2 />
          </button>
        </div>
      </div>
    </div>
  )
}

// ============================================
// COMPONENTE PRINCIPAL: CARD LIBRARY
// ============================================

interface CardLibraryProps {
  onDeckBuilder?: () => void
  contentScrollTop?: number
}

const CardLibrary: React.FC<CardLibraryProps> = ({ onDeckBuilder, contentScrollTop = 0 }) => {
  const navigate = useNavigate()
  const [cards, setCards] = useState<CardApi[]>([])
  const [loading, setLoading] = useState(true)
  const [loadError, setLoadError] = useState<string | null>(null)
  const [searchTerm, setSearchTerm] = useState('')
  const [selectedElements, setSelectedElements] = useState<Element[]>([])
  const [selectedRarities, setSelectedRarities] = useState<Rarity[]>([])
  const [selectedTypes, setSelectedTypes] = useState<CardType[]>([])
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [editCard, setEditCard] = useState<CardApi | null>(null)
  const [deleteCardState, setDeleteCardState] = useState<CardApi | null>(null)
  const [sliderOpen, setSliderOpen] = useState(false)
  const [sliderInitialIndex, setSliderInitialIndex] = useState(0)

  const loadCards = async () => {
    setLoading(true)
    setLoadError(null)
    try {
      const list = await getAllCards()
      setCards(list)
    } catch (err) {
      setLoadError(err instanceof Error ? err.message : 'Erro ao carregar cartas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    loadCards()
  }, [])

  const toggleElement = (element: Element) => {
    setSelectedElements(prev =>
      prev.includes(element) ? prev.filter(e => e !== element) : [...prev, element]
    )
  }

  const toggleRarity = (rarity: Rarity) => {
    setSelectedRarities(prev =>
      prev.includes(rarity) ? prev.filter(r => r !== rarity) : [...prev, rarity]
    )
  }

  const toggleType = (type: CardType) => {
    setSelectedTypes(prev =>
      prev.includes(type) ? prev.filter(t => t !== type) : [...prev, type]
    )
  }

  const clearFilters = () => {
    setSearchTerm('')
    setSelectedElements([])
    setSelectedRarities([])
    setSelectedTypes([])
  }

  const hasActiveFilters =
    searchTerm.trim() !== '' ||
    selectedElements.length > 0 ||
    selectedRarities.length > 0 ||
    selectedTypes.length > 0

  const filteredCards = cards
    .map(c => ({ card: mapCardApiToCard(c), cardApi: c }))
    .filter(({ card }) => {
      const matchesSearch =
        !searchTerm.trim() ||
        card.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        card.description.toLowerCase().includes(searchTerm.toLowerCase())
      const matchesElement =
        selectedElements.length === 0 || selectedElements.includes(card.element)
      const matchesRarity =
        selectedRarities.length === 0 || selectedRarities.includes(card.rarity)
      const matchesType =
        selectedTypes.length === 0 || selectedTypes.includes(card.type)
      return matchesSearch && matchesElement && matchesRarity && matchesType
    })

  return (
    <div className="card-library">
      <Navbar
        searchTerm={searchTerm}
        onSearchChange={setSearchTerm}
        selectedElements={selectedElements}
        selectedRarities={selectedRarities}
        selectedTypes={selectedTypes}
        onToggleElement={toggleElement}
        onToggleRarity={toggleRarity}
        onToggleType={toggleType}
        onDeckBuilder={onDeckBuilder ?? (() => navigate('/decks'))}
        onAddCard={() => setAddModalOpen(true)}
        onClearFilters={clearFilters}
        hasActiveFilters={hasActiveFilters}
        contentScrollTop={contentScrollTop}
      />

      <main className="cards-main">
        {loading && <p className="cards-loading">Carregando cartas…</p>}
        {loadError && <p className="cards-error">{loadError}</p>}
        {!loading && !loadError && (
          <>
            <div className="cards-grid">
              {filteredCards.map(({ card, cardApi }) => (
                <CardItem
                  key={card.id}
                  card={card}
                  cardApi={cardApi}
                  onEdit={() => setEditCard(cardApi)}
                  onDelete={() => setDeleteCardState(cardApi)}
                  onPreview={(c) => {
                    const idx = filteredCards.findIndex(({ card: x }) => x.id === c.id)
                    if (idx >= 0) {
                      setSliderInitialIndex(idx)
                      setSliderOpen(true)
                    }
                  }}
                />
              ))}
            </div>
            {filteredCards.length === 0 && (
              <p className="cards-empty-msg">
                Nenhuma carta encontrada com os filtros selecionados.
              </p>
            )}
          </>
        )}
      </main>

      {addModalOpen && (
        <AddCardModal
          onClose={() => setAddModalOpen(false)}
          onSuccess={loadCards}
        />
      )}
      {editCard != null && (
        <EditCardModal
          card={editCard}
          onClose={() => setEditCard(null)}
          onSuccess={() => { loadCards(); setEditCard(null) }}
        />
      )}
      {deleteCardState != null && (
        <DeleteCardModal
          card={deleteCardState}
          onClose={() => setDeleteCardState(null)}
          onSuccess={() => { loadCards(); setDeleteCardState(null) }}
        />
      )}
      {sliderOpen && (
        <CardSliderModal
          cards={filteredCards.map(({ card }) => card)}
          initialIndex={sliderInitialIndex}
          onClose={() => setSliderOpen(false)}
        />
      )}
    </div>
  )
}

export default CardLibrary
