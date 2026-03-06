import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiChevronRight } from 'react-icons/fi'
import { GiCardRandom, GiCrossedSwords, GiDeathSkull } from 'react-icons/gi'
import { getAllOpponents, getOpponentAvatarUrl } from '../../data/opponent-api'
import { getAllDecks } from '../../data/deck-api'
import { getRun, setRun, clearRun, type RunState } from '../../data/run-storage'
import type { OpponentModel } from '../../types/opponent'
import type { DeckModel } from '../../types/deck'
import './PlayPage.css'

interface TrailNode {
  id: number
  type: 'shop' | 'enemy'
  title: string
  description: string
  icon: React.ComponentType<{ className?: string; size?: number }>
  colorClass: string
  bgGlow: string
}

const nodes: TrailNode[] = [
  {
    id: 0,
    type: 'shop',
    title: 'Loja de Cartas',
    description: 'Compre cartas para fortalecer seu deck',
    icon: GiCardRandom,
    colorClass: 'play-node--gold',
    bgGlow: 'rgba(212, 175, 55, 0.35)',
  },
  {
    id: 1,
    type: 'enemy',
    title: 'Primeiro Inimigo',
    description: 'Nível 1 • 30 HP',
    icon: GiCrossedSwords,
    colorClass: 'play-node--blue',
    bgGlow: 'rgba(74, 158, 255, 0.35)',
  },
  {
    id: 2,
    type: 'enemy',
    title: 'Segundo Inimigo',
    description: 'Nível 2 • 50 HP',
    icon: GiDeathSkull,
    colorClass: 'play-node--purple',
    bgGlow: 'rgba(157, 78, 221, 0.35)',
  },
]

const PlayPage: React.FC = () => {
  const navigate = useNavigate()
  const [run, setRunState] = useState<RunState | null>(() => getRun())
  const [decks, setDecks] = useState<DeckModel[]>([])
  const [decksLoading, setDecksLoading] = useState(false)
  const [selectedDeckId, setSelectedDeckId] = useState('')
  const [currentNode, setCurrentNode] = useState(() => (getRun()?.currentNode ?? 0))
  const [completed, setCompleted] = useState<number[]>(() => getRun()?.completedNodes ?? [])
  const [opponents, setOpponents] = useState<OpponentModel[]>([])

  useEffect(() => {
    let cancelled = false
    getAllOpponents()
      .then((list) => { if (!cancelled) setOpponents(list) })
      .catch(() => { if (!cancelled) setOpponents([]) })
    return () => { cancelled = true }
  }, [])

  useEffect(() => {
    if (run !== null) return
    let cancelled = false
    setDecksLoading(true)
    getAllDecks()
      .then((list) => { if (!cancelled) setDecks(list) })
      .catch(() => { if (!cancelled) setDecks([]) })
      .finally(() => { if (!cancelled) setDecksLoading(false) })
    return () => { cancelled = true }
  }, [run])

  useEffect(() => {
    if (run) {
      setCurrentNode(run.currentNode)
      setCompleted(run.completedNodes)
    }
  }, [run])

  const handleStartJourney = () => {
    const deckId = selectedDeckId.trim()
    if (!deckId) return
    const newRun: RunState = {
      deckId,
      currentNode: 0,
      completedNodes: [],
      startedAt: Date.now()
    }
    setRun(newRun)
    setRunState(newRun)
    setCurrentNode(0)
    setCompleted([])
  }

  const handleAbandonRun = () => {
    clearRun()
    setRunState(null)
    setCurrentNode(0)
    setCompleted([])
    setSelectedDeckId('')
  }

  const handleNodeClick = (nodeId: number) => {
    if (nodeId <= currentNode) {
      setCurrentNode(nodeId)
    }
  }

  const completeNode = (e: React.MouseEvent) => {
    e.stopPropagation()
    const newCompleted = completed.includes(currentNode) ? completed : [...completed, currentNode]
    const newCurrent = currentNode < nodes.length - 1 ? currentNode + 1 : currentNode
    setCompleted(newCompleted)
    setCurrentNode(newCurrent)
    if (run) {
      const updated: RunState = { ...run, completedNodes: newCompleted, currentNode: newCurrent }
      setRun(updated)
      setRunState(updated)
    }
  }

  const showPicker = run === null

  return (
    <div className="play-page">
      {showPicker ? (
        <div className="play-deck-picker-wrap">
          <header className="play-trail-header">
            <h1 className="play-trail-title">ManaLoop</h1>
            <p className="play-trail-subtitle">
              Escolha o deck para esta jornada
            </p>
          </header>
          {decksLoading && <p className="play-deck-picker-loading">Carregando decks…</p>}
          {!decksLoading && decks.length === 0 && (
            <p className="play-deck-picker-empty">
              Você ainda não tem nenhum deck. <button type="button" className="play-deck-picker-link" onClick={() => navigate('/decks')}>Crie um deck</button> para começar.
            </p>
          )}
          {!decksLoading && decks.length > 0 && (
            <div className="play-deck-picker">
              <label htmlFor="play-deck-select" className="play-deck-picker-label">
                Deck da jornada
              </label>
              <select
                id="play-deck-select"
                className="play-deck-picker-select"
                value={selectedDeckId}
                onChange={(e) => setSelectedDeckId(e.target.value)}
              >
                <option value="">Selecione um deck</option>
                {decks.map((d) => (
                  <option key={d.id} value={d.id}>
                    {d.name?.trim() || `Deck ${d.id.slice(0, 8)}`}
                  </option>
                ))}
              </select>
              <button
                type="button"
                className="play-deck-picker-btn"
                onClick={handleStartJourney}
                disabled={!selectedDeckId.trim()}
              >
                Iniciar jornada
              </button>
            </div>
          )}
        </div>
      ) : (
      <div className="play-trail-wrap">
        <header className="play-trail-header">
          <h1 className="play-trail-title">ManaLoop</h1>
          <p className="play-trail-subtitle">
            Em breve você poderá jogar por aqui
          </p>
        </header>

        <div className="play-trail">
          <svg
            className="play-trail-path-svg"
            viewBox="0 0 1000 140"
            preserveAspectRatio="none"
            aria-hidden
          >
            <defs>
              <linearGradient id="playPathGradient" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="var(--color-gold)" stopOpacity="0.7" />
                <stop offset="50%" stopColor="var(--color-blue)" stopOpacity="0.7" />
                <stop offset="100%" stopColor="var(--color-purple)" stopOpacity="0.7" />
              </linearGradient>
              <filter id="playPathGlow">
                <feGaussianBlur stdDeviation="2" result="coloredBlur" />
                <feMerge>
                  <feMergeNode in="coloredBlur" />
                  <feMergeNode in="SourceGraphic" />
                </feMerge>
              </filter>
            </defs>
            <path
              d="M 80 70 Q 350 30, 500 70 T 920 70"
              stroke="url(#playPathGradient)"
              strokeWidth="4"
              fill="none"
              strokeDasharray="10 6"
              filter="url(#playPathGlow)"
              className="play-trail-path-line"
            />
          </svg>

          <div className="play-trail-nodes">
            {nodes.map((node, index) => {
              const Icon = node.icon
              const isActive = currentNode === index
              const isCompleted = completed.includes(index)
              const isLocked = index > currentNode
              const opponentIndex = index === 1 ? 0 : index === 2 ? 1 : -1
              const opponent: OpponentModel | undefined = opponentIndex >= 0 ? opponents[opponentIndex] : undefined
              const displayTitle = opponent ? (opponent.name?.trim() || node.title) : node.title
              const displayDesc = opponent ? `${opponent.startingHealth} HP` : node.description
              const avatarUrl = opponent?.avatarURL ? getOpponentAvatarUrl(opponent.avatarURL) : ''

              return (
                <div
                  key={node.id}
                  className={`play-trail-node-wrap ${isLocked ? 'play-trail-node-wrap--locked' : ''}`}
                  style={{ animationDelay: `${index * 0.3}s` }}
                  onClick={() => handleNodeClick(index)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault()
                      handleNodeClick(index)
                    }
                  }}
                  role="button"
                  tabIndex={isLocked ? -1 : 0}
                  aria-label={displayTitle}
                >
                  <div className="play-trail-node">
                    {isActive && (
                      <div
                        className="play-trail-node-glow"
                        style={{ background: node.bgGlow }}
                        aria-hidden
                      />
                    )}
                    <div
                      className={`
                        play-trail-node-circle
                        ${node.colorClass}
                        ${isActive ? 'play-trail-node-circle--active' : ''}
                        ${isLocked ? 'play-trail-node-circle--locked' : ''}
                        ${isCompleted ? 'play-trail-node-circle--completed' : ''}
                      `}
                    >
                      {avatarUrl ? (
                        <div className="play-trail-node-avatar-wrap">
                          <img
                            src={avatarUrl}
                            alt=""
                            className="play-trail-node-avatar"
                            aria-hidden
                          />
                        </div>
                      ) : (
                        <>
                          <div className={`play-trail-node-inner ${node.colorClass}`} />
                          <Icon
                            className={`play-trail-node-icon ${isActive ? 'play-trail-node-icon--active' : ''}`}
                            size={isActive ? 36 : 32}
                            aria-hidden
                          />
                        </>
                      )}
                      {isCompleted && (
                        <span className="play-trail-node-check" aria-hidden>
                          ✓
                        </span>
                      )}
                      {isLocked && (
                        <span className="play-trail-node-lock" aria-hidden>
                          🔒
                        </span>
                      )}
                    </div>
                    {isActive && (
                      <>
                        <div className="play-trail-node-ring play-trail-node-ring--ping" aria-hidden />
                        <div className="play-trail-node-ring play-trail-node-ring--spin" aria-hidden />
                      </>
                    )}
                  </div>

                  <div
                    className={`
                      play-trail-card
                      ${isActive ? 'play-trail-card--active' : ''}
                      ${isLocked ? 'play-trail-card--locked' : ''}
                    `}
                  >
                    <h3 className="play-trail-card-title">{displayTitle}</h3>
                    <p className="play-trail-card-desc">{displayDesc}</p>
                    {isActive && !isCompleted && !isLocked && (
                      <button
                        type="button"
                        className={`play-trail-card-btn ${node.colorClass}`}
                        onClick={
                          node.type === 'shop'
                            ? () => navigate('/play/comecar')
                            : opponent?.id
                              ? () => navigate(`/play/oponente/${opponent.id}`)
                              : completeNode
                        }
                        aria-label={node.type === 'shop' ? 'Começar' : 'Duelar'}
                      >
                        {node.type === 'shop' ? 'Começar' : 'Duelar'}
                        <FiChevronRight className="play-trail-card-btn-icon" aria-hidden />
                      </button>
                    )}
                    {isCompleted && (
                      <p className="play-trail-card-done">✓ Concluído</p>
                    )}
                  </div>
                </div>
              )
            })}
          </div>
        </div>

        <div className="play-progress-wrap">
          <div className="play-progress-track">
            <div
              className="play-progress-fill"
              style={{ width: `${(completed.length / nodes.length) * 100}%` }}
            >
              <span className="play-progress-shimmer" aria-hidden />
            </div>
          </div>
          <p className="play-progress-label">
            Progresso: {completed.length} / {nodes.length} completos
          </p>
        </div>
      </div>
      )}

      <div className="play-page-actions">
        {run && (
          <button
            type="button"
            className="play-page-abandon-btn"
            onClick={handleAbandonRun}
            aria-label="Nova jornada"
          >
            Nova jornada
          </button>
        )}
        <button
          type="button"
          className="play-page-back-btn play-page-back-btn-floating"
          onClick={() => navigate('/')}
          aria-label="Voltar à página inicial"
        >
          ← Voltar
        </button>
      </div>
    </div>
  )
}

export default PlayPage
