import React from 'react'
import type { Card } from '../../types/card'
import './CardPreview.css'

const MAX_COPIES = 4

export interface CardPreviewProps {
  card: Card
  copiesInDeck?: number
  onAdd?: (id: string) => void
  onRemove?: (id: string) => void
  onClose: () => void
  /** Apenas visualização (imagem + botão Cancelar), sem adicionar/remover do deck */
  viewOnly?: boolean
}

const CardPreview: React.FC<CardPreviewProps> = ({
  card,
  copiesInDeck = 0,
  onAdd,
  onRemove,
  onClose,
  viewOnly = false,
}) => {
  const atMax = copiesInDeck >= MAX_COPIES

  return (
    <aside className="card-preview-panel">
      <div className={`card-preview-img-wrap ${card.rarity}`}>
        <img src={card.image} alt={card.name} className="card-preview-img" />
      </div>

      <div className="card-preview-actions">
        {!viewOnly && copiesInDeck > 0 && (
          <button
            className="card-preview-btn card-preview-remove"
            onClick={() => onRemove?.(card.id)}
            title="Remover uma cópia do deck"
          >
            ✕ Remover do deck
          </button>
        )}
        <button
          className="card-preview-btn card-preview-cancel"
          type="button"
          onClick={onClose}
        >
          {viewOnly ? 'Fechar' : 'Cancelar'}
        </button>
        {!viewOnly && (
          <button
            className="card-preview-btn card-preview-add"
            onClick={() => onAdd?.(card.id)}
            disabled={atMax}
          >
            {atMax ? '✓ Máximo' : '+ Adicionar ao Deck'}
          </button>
        )}
      </div>
    </aside>
  )
}

export default CardPreview
