import React, { useState, useEffect } from 'react'
import { FiChevronLeft, FiChevronRight } from 'react-icons/fi'
import type { Card } from '../../types/card'
import './CardSlider.css'

export interface CardSliderProps {
  cards: Card[]
  initialIndex?: number
  onClose?: () => void
}

const CardSlider: React.FC<CardSliderProps> = ({
  cards,
  initialIndex = 0,
}) => {
  const [index, setIndex] = useState(() =>
    Math.min(Math.max(0, initialIndex), Math.max(0, cards.length - 1))
  )

  useEffect(() => {
    const next = Math.min(Math.max(0, initialIndex), Math.max(0, cards.length - 1))
    setIndex(next)
  }, [cards.length, initialIndex])

  const goPrev = () => {
    setIndex((i) => (i <= 0 ? cards.length - 1 : i - 1))
  }

  const goNext = () => {
    setIndex((i) => (i >= cards.length - 1 ? 0 : i + 1))
  }

  useEffect(() => {
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'ArrowLeft') {
        e.preventDefault()
        setIndex((i) => (i <= 0 ? cards.length - 1 : i - 1))
      } else if (e.key === 'ArrowRight') {
        e.preventDefault()
        setIndex((i) => (i >= cards.length - 1 ? 0 : i + 1))
      }
    }
    window.addEventListener('keydown', handleKey)
    return () => window.removeEventListener('keydown', handleKey)
  }, [cards.length])

  if (cards.length === 0) {
    return (
      <div className="card-slider card-slider-empty">
        <p>Nenhuma carta para exibir.</p>
      </div>
    )
  }

  const card = cards[index]

  return (
    <div className="card-slider">
      <button
        type="button"
        className="card-slider-arrow card-slider-prev"
        onClick={goPrev}
        aria-label="Carta anterior"
        title="Anterior (←)"
      >
        <FiChevronLeft />
      </button>

      <div className="card-slider-stage">
        <div className="card-slider-card-wrap">
          <img
            src={card.image}
            alt={card.name}
            className="card-slider-card-img"
          />
        </div>
        <p className="card-slider-counter" aria-live="polite">
          {index + 1} / {cards.length}
        </p>
      </div>

      <button
        type="button"
        className="card-slider-arrow card-slider-next"
        onClick={goNext}
        aria-label="Próxima carta"
        title="Próxima (→)"
      >
        <FiChevronRight />
      </button>
    </div>
  )
}

export default CardSlider
