import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { FiTrash2 } from 'react-icons/fi'
import { getAllOpponents, getOpponentAvatarUrl } from '../../data/opponent-api'
import type { OpponentModel } from '../../types/opponent'
import { AddOpponentModal } from '../../component/AddOpponentModal/AddOpponentModal'
import { DeleteOpponentModal } from '../../component/DeleteOpponentModal/DeleteOpponentModal'
import './OpponentListPage.css'

interface OpponentCardProps {
  opponent: OpponentModel
  index: number
  onSelect: () => void
  onDelete: (e: React.MouseEvent) => void
}

const OpponentCard: React.FC<OpponentCardProps> = ({ opponent, index, onSelect, onDelete }) => (
  <div className="ol-opponent-card-wrap">
    <button type="button" className="ol-opponent-card" onClick={onSelect}>
      <div className="ol-opponent-card-visual">
        {opponent.avatarURL ? (
          <img
            src={getOpponentAvatarUrl(opponent.avatarURL)}
            alt=""
            className="ol-opponent-card-avatar"
          />
        ) : (
          <div className="ol-opponent-card-placeholder" />
        )}
        <div className="ol-opponent-card-badge">
          <span className="ol-opponent-card-health">{opponent.startingHealth}</span>
          <span className="ol-opponent-card-health-label">vida</span>
        </div>
      </div>
      <div className="ol-opponent-card-info">
        <span className="ol-opponent-card-name">{opponent.name?.trim() || `Oponente ${index + 1}`}</span>
        <span className="ol-opponent-card-id">#{opponent.id.slice(0, 8)}</span>
      </div>
    </button>
    <button
      type="button"
      className="ol-opponent-card-delete"
      onClick={onDelete}
      title="Excluir oponente"
      aria-label="Excluir oponente"
    >
      <FiTrash2 size={18} />
    </button>
  </div>
)

const AddOpponentCard: React.FC<{ onClick: () => void }> = ({ onClick }) => (
  <button type="button" className="ol-opponent-card ol-opponent-card-add" onClick={onClick}>
    <div className="ol-opponent-card-visual ol-add-visual">
      <span className="ol-add-icon">+</span>
    </div>
    <div className="ol-opponent-card-info">
      <span className="ol-opponent-card-name">Novo Oponente</span>
      <span className="ol-opponent-card-id">Clique para criar</span>
    </div>
  </button>
)

const OpponentListPage: React.FC = () => {
  const navigate = useNavigate()
  const [opponents, setOpponents] = useState<OpponentModel[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addModalOpen, setAddModalOpen] = useState(false)
  const [opponentToDelete, setOpponentToDelete] = useState<OpponentModel | null>(null)

  const load = () => {
    setLoading(true)
    getAllOpponents()
      .then(data => setOpponents(data))
      .catch(() => setError('Backend indisponível — mostrando estado vazio.'))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
  }, [])

  return (
    <div className="ol-root">
      <header className="ol-header">
        <div className="ol-header-title">
          <h1>Oponentes</h1>
          {opponents.length > 0 && (
            <span className="ol-header-count">
              {opponents.length} oponente{opponents.length !== 1 ? 's' : ''}
            </span>
          )}
        </div>
        <button type="button" className="ol-new-btn" onClick={() => setAddModalOpen(true)}>
          + Novo Oponente
        </button>
      </header>

      {error && <p className="ol-error-msg">{error}</p>}

      <main className="ol-body">
        {loading ? (
          <div className="ol-loading">
            <div className="ol-loading-spinner" />
            <p>Carregando oponentes...</p>
          </div>
        ) : opponents.length === 0 ? (
          <div className="ol-empty-state">
            <div className="ol-opponent-grid">
              <AddOpponentCard onClick={() => setAddModalOpen(true)} />
            </div>
          </div>
        ) : (
          <div className="ol-opponent-grid">
            <AddOpponentCard onClick={() => setAddModalOpen(true)} />
            {opponents.map((opponent, i) => (
              <OpponentCard
                key={opponent.id}
                opponent={opponent}
                index={i}
                onSelect={() => navigate(`/oponentes/${opponent.id}`)}
                onDelete={e => {
                  e.preventDefault()
                  e.stopPropagation()
                  setOpponentToDelete(opponent)
                }}
              />
            ))}
          </div>
        )}
      </main>

      {addModalOpen && (
        <AddOpponentModal
          onClose={() => setAddModalOpen(false)}
          onSuccess={load}
        />
      )}

      {opponentToDelete && (
        <DeleteOpponentModal
          opponent={opponentToDelete}
          onClose={() => setOpponentToDelete(null)}
          onSuccess={load}
        />
      )}
    </div>
  )
}

export default OpponentListPage
