import React, { useState } from 'react'
import type { CardApi } from '../../types/card'
import { Modal } from '../Modal/Modal'
import { deleteCard } from '../../data/card-api'
import '../Modal/CardFormModal.css'
import './DeleteCardModal.css'

const CONFIRM_TEXT = 'SIM'

interface DeleteCardModalProps {
  card: CardApi
  onClose: () => void
  onSuccess: () => void
}

export const DeleteCardModal: React.FC<DeleteCardModalProps> = ({ card, onClose, onSuccess }) => {
  const [confirmValue, setConfirmValue] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const canDelete = confirmValue === CONFIRM_TEXT

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!canDelete) return
    setError(null)
    setLoading(true)
    try {
      await deleteCard(card.id)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao excluir carta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Excluir carta" onClose={onClose}>
      <div className="delete-card-content">
        <p className="delete-card-message">
          Tem certeza que deseja excluir a carta <strong>{card.name}</strong>? Esta ação não pode ser desfeita.
        </p>
        <p className="delete-card-hint">
          Digite <strong>{CONFIRM_TEXT}</strong> em maiúsculas para confirmar.
        </p>
        <form onSubmit={handleDelete}>
          <div className="form-field">
            <label>Confirmação</label>
            <input
              type="text"
              value={confirmValue}
              onChange={e => setConfirmValue(e.target.value.toUpperCase())}
              placeholder={CONFIRM_TEXT}
              className="delete-confirm-input"
              autoComplete="off"
            />
          </div>
          {error && <p className="modal-form-error">{error}</p>}
          <div className="form-actions">
            <button type="button" className="btn-secondary" onClick={onClose}>
              Cancelar
            </button>
            <button
              type="submit"
              className="btn-danger"
              disabled={!canDelete || loading}
            >
              {loading ? 'Excluindo…' : 'Excluir carta'}
            </button>
          </div>
        </form>
      </div>
    </Modal>
  )
}
