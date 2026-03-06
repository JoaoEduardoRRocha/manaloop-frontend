import React, { useState } from 'react'
import type { AddCardInput } from '../../types/card'
import type { Element } from '../../types/card'
import { Modal } from '../Modal/Modal'
import { addCard } from '../../data/card-api'
import '../Modal/CardFormModal.css'

const ELEMENTS: Element[] = ['neutral', 'fire', 'water', 'air', 'earth']
const RARITIES = ['normal', 'legendary']
const TYPES = ['creature', 'spell', 'relic', 'token', 'seal']

interface AddCardModalProps {
  onClose: () => void
  onSuccess: () => void
}

const defaultForm: AddCardInput = {
  name: '',
  description: '',
  flavorText: '',
  attack: 0,
  defense: 0,
  rarity: 'normal',
  type: 'creature',
  isToken: false,
  genericCost: 0,
  elementIdentityIds: []
}

export const AddCardModal: React.FC<AddCardModalProps> = ({ onClose, onSuccess }) => {
  const [form, setForm] = useState<AddCardInput>({ ...defaultForm })
  const [imageFile, setImageFile] = useState<File | null>(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [attackInput, setAttackInput] = useState(String(defaultForm.attack))
  const [defenseInput, setDefenseInput] = useState(String(defaultForm.defense))
  const [genericCostInput, setGenericCostInput] = useState(String(defaultForm.genericCost))

  const update = (key: keyof AddCardInput, value: string | number | boolean | string[]) => {
    setForm(prev => ({ ...prev, [key]: value }))
    setError(null)
  }

  const handleNumericInput = (
    key: 'attack' | 'defense' | 'genericCost',
    setLocal: React.Dispatch<React.SetStateAction<string>>
  ) => (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value
    const digits = raw.replace(/\D/g, '')
    setLocal(digits)
    const num = digits === '' ? 0 : Number(digits)
    update(key, num)
  }

  const toggleElement = (el: Element) => {
    setForm(prev => ({
      ...prev,
      elementIdentityIds: prev.elementIdentityIds.includes(el)
        ? prev.elementIdentityIds.filter(e => e !== el)
        : [...prev.elementIdentityIds, el]
    }))
  }

  const hasImage = imageFile != null

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setError(null)
    if (!hasImage) {
      setError('Envie uma imagem (arquivo).')
      return
    }
    setLoading(true)
    try {
      const payload: AddCardInput = {
        ...form
      }
      await addCard(payload, imageFile ?? undefined)
      onSuccess()
      onClose()
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao criar carta.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <Modal title="Nova carta" onClose={onClose}>
      <form onSubmit={handleSubmit} className={loading ? 'modal-form-loading' : ''}>
        <div className="form-field">
          <label>Nome *</label>
          <input
            type="text"
            value={form.name}
            onChange={e => update('name', e.target.value)}
            required
          />
        </div>
        <div className="form-field">
          <label>Descrição *</label>
          <textarea
            value={form.description}
            onChange={e => update('description', e.target.value)}
            required
          />
        </div>
        <div className="form-field">
          <label>Flavor text *</label>
          <textarea
            value={form.flavorText}
            onChange={e => update('flavorText', e.target.value)}
            required
          />
        </div>
        <div className="form-field-row">
          <div className="form-field">
            <label>Ataque *</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={attackInput}
              onChange={handleNumericInput('attack', setAttackInput)}
            />
          </div>
          <div className="form-field">
            <label>Defesa *</label>
            <input
              type="text"
              inputMode="numeric"
              pattern="[0-9]*"
              value={defenseInput}
              onChange={handleNumericInput('defense', setDefenseInput)}
            />
          </div>
        </div>
        <div className="form-field">
          <label>Raridade *</label>
          <select
            value={form.rarity}
            onChange={e => update('rarity', e.target.value)}
          >
            {RARITIES.map(r => (
              <option key={r} value={r}>{r}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>Tipo *</label>
          <select
            value={form.type}
            onChange={e => update('type', e.target.value)}
          >
            {TYPES.map(t => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>
        </div>
        <div className="form-field">
          <label>É token (MTG)? *</label>
          <select
            value={form.isToken ? 'true' : 'false'}
            onChange={e => update('isToken', e.target.value === 'true')}
          >
            <option value="false">Não</option>
            <option value="true">Sim</option>
          </select>
        </div>
        <div className="form-field">
          <label>Custo genérico (mana) *</label>
          <input
            type="text"
            inputMode="numeric"
            pattern="[0-9]*"
            value={genericCostInput}
            onChange={handleNumericInput('genericCost', setGenericCostInput)}
          />
        </div>
        <div className="form-field">
          <label>Elementos</label>
          <div className="elements-checkboxes">
            {ELEMENTS.map(el => (
              <label key={el}>
                <input
                  type="checkbox"
                  checked={form.elementIdentityIds.includes(el)}
                  onChange={() => toggleElement(el)}
                />
                {el}
              </label>
            ))}
          </div>
        </div>
        <div className="form-field">
          <label>Imagem da arte *</label>
          <div className="form-field-file-wrap">
            <input
              id="add-card-image"
              type="file"
              accept="image/*"
              className="form-field-file-input"
              onChange={e => {
                const f = e.target.files?.[0]
                setImageFile(f ?? null)
              }}
            />
            <label htmlFor="add-card-image" className="form-field-file-btn">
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
            {loading ? 'Salvando…' : 'Criar carta'}
          </button>
        </div>
      </form>
    </Modal>
  )
}
