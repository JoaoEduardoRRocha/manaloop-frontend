import React, { useState } from 'react'
import type { DeckModel } from '../../types/deck'
import { Modal } from '../Modal/Modal'
import { deleteDeck } from '../../data/deck-api'
import '../Modal/CardFormModal.css'
import './DeleteDeckModal.css'

interface DeleteDeckModalProps {
  deck: DeckModel
  onClose: () => void
  onSuccess: () => void
}

export const DeleteDeckModal: React.FC<DeleteDeckModalProps> = ({ deck, onClose, onSuccess }) => {
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const displayName = deck.name?.trim() || `Deck #${deck.id.slice(0, 8)}`

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      await deleteDeck(deck.id)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir deck.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Excluir deck" onClose={onClose}>
      <div className="delete-deck-content">
        <p className="delete-deck-message">
          Tem certeza que deseja excluir o deck <strong>{displayName}</strong>? Esta ação não pode ser desfeita.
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
              {loading ? 'Excluindo…' : 'Excluir deck'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
