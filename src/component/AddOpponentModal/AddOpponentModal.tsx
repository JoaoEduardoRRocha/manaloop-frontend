import React, { useState, useEffect } from 'react'
import type { CreateOpponentPayload } from '../../types/opponent'
import type { DeckModel } from '../../types/deck'
import { Modal } from '../Modal/Modal'
import { addOpponent } from '../../data/opponent-api'
import { getAllDecks } from '../../data/deck-api'
import '../Modal/CardFormModal.css'

interface AddOpponentModalProps {
  onClose: () => void
  onSuccess: () => void
}

export const AddOpponentModal: React.FC<AddOpponentModalProps> = ({ onClose, onSuccess }) => {
  const [decks, setDecks] = useState<DeckModel[]>([])
  const [name, setName] = useState('')
  const [deckId, setDeckId] = useState('')
  const [startingHealthInput, setStartingHealthInput] = useState('0')
  const [avatarFile, setAvatarFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getAllDecks()
      .then(list => setDecks(list))
      .catch(() => setDecks([]))
  }, [])

  const startingHealth = (() => {
    const n = Number(startingHealthInput.replace(/\D/g, ''))
    return Number.isNaN(n) || n < 0 ? 0 : n
  })()

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!deckId.trim()) {
      setError('Escolha um deck.')
      return
    }
    if (!avatarFile) {
      setError('Envie uma imagem para o avatar.')
      return
    }
    setLoading(true)
    try {
      const data: CreateOpponentPayload = {
        name: name.trim() || 'Oponente',
        deckId: deckId.trim(),
        startingHealth
      }
      await addOpponent(data, avatarFile)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar oponente.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Novo oponente" onClose={onClose}>
      <form onSubmit={handleSubmit} className={loading ? 'modal-form-loading' : ''}>
        <div className="form-field">
          <label>Nome *</label>
          <input
            type="text"
            value={name}
            onChange={e => setName(e.target.value)}
            placeholder="Ex.: Medusa, Boss Final"
          />
        </div>
        <div className="form-field">
          <label>Deck *</label>
          <select
            value={deckId}
            onChange={e => setDeckId(e.target.value)}
            required
          >
            <option value="">— Selecione um deck —</option>
            {decks.map(d => (
              <option key={d.id} value={d.id}>
                {d.name?.trim() || `Deck #${d.id.slice(0, 8)}`} ({d.cardIds.length} cartas)
              </option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Vida inicial *</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={startingHealthInput}
            onChange={e => {
              const raw = e.target.value.replace(/\D/g, '')
              setStartingHealthInput(raw)
            }}
          />
        </div>
        <div className="form-field">
          <label>Avatar *</label>
          <div className="form-field-file-wrap">
            <input
              id="add-opponent-avatar"
              type="file"
              accept="image/*"
              className="form-field-file-input"
              onChange={e => setAvatarFile(e.target.files?.[0] ?? null)}
            />
            <label htmlFor="add-opponent-avatar" className="form-field-file-btn">
              {avatarFile ? avatarFile.name : 'Escolha a imagem'}
            </label>
          </div>
        </div>
        {error && <p className="modal-form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Salvando…' : 'Criar oponente'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
