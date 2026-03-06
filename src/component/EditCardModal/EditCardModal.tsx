import React, { useState } from 'react'
import type { CardApi, UpdateCardInput } from '../../types/card'
import type { Element } from '../../types/card'
import { Modal } from '../Modal/Modal'
import { updateCard } from '../../data/card-api'
import '../Modal/CardFormModal.css'

const ELEMENTS: Element[] = ['neutral', 'fire', 'water', 'air', 'earth']
const RARITIES = ['normal', 'legendary']
const TYPES = ['creature', 'spell', 'relic', 'token', 'seal']

interface EditCardModalProps {
  card: CardApi
  onClose: () => void
  onSuccess: () => void
}

export const EditCardModal: React.FC<EditCardModalProps> = ({ card, onClose, onSuccess }) => {
  const [form, setForm] = useState<UpdateCardInput>({
    name: card.name,
    description: card.description,
    flavorText: card.flavorText,
    attack: card.attack,
    defense: card.defense,
    rarity: card.rarity,
    type: card.type,
    isToken: card.isToken,
    genericCost: card.genericCost,
    elementIdentityIds: [...card.elementIdentityIds]
  })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const update = (key: keyof UpdateCardInput, value: string | number | boolean | string[] | undefined) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setError(null)
  }

  const toggleElement = (el: Element) => {
    setForm(prev => ({
      ...prev,
      elementIdentityIds: prev.elementIdentityIds?.includes(el)
        ? (prev.elementIdentityIds?.filter(e => e !== el) ?? [])
        : [...(prev.elementIdentityIds ?? []), el]
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    setLoading(true)
    try {
      const payload: UpdateCardInput = { ...form }
      await updateCard(card.id, payload, imageFile ?? undefined)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao atualizar carta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Editar carta" onClose={onClose}>
      <form onSubmit={handleSubmit} className={loading ? 'modal-form-loading' : ''}>
        <div className="form-field">
          <label>Nome</label>
          <input
            type="text"
            value={form.name ?? ''}
            onChange={e => update('name', e.target.value)}
          />
        </div>
        <div className="form-field">
          <label>Descrição</label>
          <textarea
            value={form.description ?? ''}
            onChange={e => update('description', e.target.value)}
          />
        </div>
        <div className="form-field">
          <label>Flavor text</label>
          <textarea
            value={form.flavorText ?? ''}
            onChange={e => update('flavorText', e.target.value)}
          />
        </div>
        <div className="form-field-row">
          <div className="form-field">
            <label>Ataque</label>
            <input
              type="number"
              min={0}
              value={form.attack ?? 0}
              onChange={e => update('attack', Number(e.target.value))}
            />
          </div>
          <div className="form-field">
            <label>Defesa</label>
            <input
              type="number"
              min={0}
              value={form.defense ?? 0}
              onChange={e => update('defense', Number(e.target.value))}
            />
          </div>
        </div>
        <div className="form-field">
          <label>Raridade</label>
          <select
            value={form.rarity ?? 'normal'}
            onChange={e => update('rarity', e.target.value)}
          >
            {RARITIES.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Tipo</label>
          <select
            value={form.type ?? 'creature'}
            onChange={e => update('type', e.target.value)}
          >
            {TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>É token (MTG)?</label>
          <select
            value={form.isToken ? 'true' : 'false'}
            onChange={e => update('isToken', e.target.value === 'true')}
          >
            <option value="false">Não</option>
            <option value="true">Sim</option>
          </select>
        </div>
        <div className="form-field">
          <label>Custo genérico (mana)</label>
          <input
            type="number"
            min={0}
            value={form.genericCost ?? 0}
            onChange={e => update('genericCost', Number(e.target.value))}
          />
        </div>
        <div className="form-field">
          <label>Elementos</label>
          <div className="elements-checkboxes">
            {ELEMENTS.map(el => (
              <label key={el}>
                <input
                  type="checkbox"
                  checked={form.elementIdentityIds?.includes(el) ?? false}
                  onChange={() => toggleElement(el)}
                />
                {el}
              </label>
            ))}
          </div>
        </div>
        <div className="form-field">
          <label>Nova imagem (opcional)</label>
          <div className="form-field-file-wrap">
            <input
              id="edit-card-image"
              type="file"
              accept="image/*"
              className="form-field-file-input"
              onChange={e => setImageFile(e.target.files?.[0] ?? null)}
            />
            <label htmlFor="edit-card-image" className="form-field-file-btn">
              {imageFile ? imageFile.name : 'Escolha a Arte'}
            </label>
          </div>
        </div>
        {error && <p className="modal-form-error">{error}</p>}
        <div className="form-actions">
          <button type="button" className="btn-secondary" onClick={onClose}>
            Cancelar
          </button>
          <button type="submit" className="btn-primary" disabled={loading}>
            {loading ? 'Salvando…' : 'Salvar'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
