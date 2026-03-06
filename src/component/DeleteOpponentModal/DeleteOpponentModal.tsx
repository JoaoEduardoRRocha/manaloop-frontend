import React, { useState } from 'react'
import type { OpponentModel } from '../../types/opponent'
import { Modal } from '../Modal/Modal'
import { deleteOpponent } from '../../data/opponent-api'
import '../Modal/CardFormModal.css'
import './DeleteOpponentModal.css'

interface DeleteOpponentModalProps {
  opponent: OpponentModel
  onClose: () => void
  onSuccess: () => void
}

export const DeleteOpponentModal: React.FC<DeleteOpponentModalProps> = ({ opponent, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayName = opponent.name?.trim() || `Oponente #${opponent.id.slice(0, 8)}`

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await deleteOpponent(opponent.id)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir oponente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Excluir oponente" onClose={onClose}>
      <div className="delete-opponent-content">
        <p className="delete-opponent-message">
          Tem certeza que deseja excluir o oponente <strong>{displayName}</strong>? Esta ação não pode ser desfeita.
        </p>
        <form onSubmit={handleDelete}>
          {error && <p className="modal-form-error">{error}</p>}
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-danger"
              disabled={loading}
            >
              {loading ? 'Excluindo…' : 'Excluir oponente'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
