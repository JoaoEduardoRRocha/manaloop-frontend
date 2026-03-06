import React, { useState } from 'react'
import type { DeckModel } from '../../types/deck'
import { Modal } from '../Modal/Modal'
import { addDeck } from '../../data/deck-api'
import '../Modal/CardFormModal.css'

interface NewDeckModalProps {
  onClose: () => void
  onSuccess: (deck: DeckModel) => void
}

export const NewDeckModal: React.FC<NewDeckModalProps> = ({ onClose, onSuccess }) => {
  const [name, setName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const deck = await addDeck({
        name: name.trim() || 'Novo Deck',
        cardIds: []
      })
      onSuccess(deck)
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar deck.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Novo deck" onClose={onClose}>
      <form onSubmit={handleSubmit} className={loading ? 'modal-form-loading' : ''}>
        <div className="form-field">
          <label>Nome do deck *</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ex.: Deck principal, Arena..."
            autoFocus
          />
        </div>
        {error && <p className="modal-form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Criando…' : 'Criar deck'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
