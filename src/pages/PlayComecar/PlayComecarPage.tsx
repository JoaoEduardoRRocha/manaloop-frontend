import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { getAllCards, mapCardApiToCard } from '../../data/card-api'
import { getDeck, updateDeck } from '../../data/deck-api'
import { getRun, setRun } from '../../data/run-storage'
import type { Card } from '../../types/card'
import './PlayComecarPage.css'

function pickRandom<T>(arr: T[], count: number): T[] {
  if (arr.length <= count) return [...arr]
  const shuffled = [...arr].sort(() => Math.random() - 0.5)
  return shuffled.slice(0, count)
}

const PlayComecarPage: React.FC = () => {
  const navigate = useNavigate()
  const [cards, setCards] = useState<Card[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [addingCardId, setAddingCardId] = useState<string | null>(null)

  useEffect(() => {
    const run = getRun()
    if (!run?.deckId) {
      navigate('/play', { replace: true })
      return
    }
  }, [navigate])

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    setError(null)
    getAllCards()
      .then((list) => {
        if (cancelled) return
        const mapped = list.map(mapCardApiToCard)
        const three = pickRandom(mapped, 3)
        setCards(three)
      })
      .catch((err) => {
        if (!cancelled) setError(err instanceof Error ? err.message : 'Erro ao carregar cartas.')
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => { cancelled = true }
  }, [])

  const handlePickCard = async (card: Card) => {
    const run = getRun()
    if (!run?.deckId) {
      navigate('/play', { replace: true })
      return
    }
    setAddingCardId(card.id)
    setError(null)
    try {
      const deck = await getDeck(run.deckId)
      const newCardIds = [...(deck.cardIds ?? []), card.id]
      await updateDeck(run.deckId, { cardIds: newCardIds })
      const updatedRun = {
        ...run,
        completedNodes: [...run.completedNodes, 0],
        currentNode: 1
      }
      setRun(updatedRun)
      navigate('/play', { replace: true })
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao adicionar carta ao deck.')
    } finally {
      setAddingCardId(null)
    }
  }

  return (
    <div className="play-comecar-page">
      <div className="play-comecar-wrap">
        <header className="play-comecar-header">
          <h1 className="play-comecar-title">ESCOLHA UMA CARTA</h1>
          <p className="play-comecar-subtitle">
            Pense bem, talvez você nunca mais veja essas cartas novamente
          </p>
        </header>

        {loading && (
          <p className="play-comecar-loading">Carregando cartas…</p>
        )}
        {error && (
          <p className="play-comecar-error">{error}</p>
        )}
        {!loading && !error && cards.length > 0 && (
          <div className="play-comecar-grid">
            {cards.map((card) => (
              <div
                key={card.id}
                className="play-comecar-card"
                onClick={() => addingCardId === null && handlePickCard(card)}
                onKeyDown={(e) => {
                  if ((e.key === 'Enter' || e.key === ' ') && addingCardId === null) {
                    e.preventDefault()
                    handlePickCard(card)
                  }
                }}
                role="button"
                tabIndex={0}
                aria-label={`Escolher ${card.name}`}
                aria-busy={addingCardId === card.id}
              >
                <div className="play-comecar-card-inner">
                  <img
                    src={card.image}
                    alt={card.name}
                    className="play-comecar-card-img"
                  />
                </div>
                {addingCardId === card.id && (
                  <p className="play-comecar-card-adding">Adicionando…</p>
                )}
              </div>
            ))}
          </div>
        )}
        {!loading && !error && cards.length === 0 && (
          <p className="play-comecar-empty">Nenhuma carta disponível.</p>
        )}
      </div>

      <button
        type="button"
        className="play-comecar-back-btn"
        onClick={() => navigate('/play')}
        aria-label="Voltar"
      >
        ← Voltar
      </button>
    </div>
  )
}

export default PlayComecarPage
