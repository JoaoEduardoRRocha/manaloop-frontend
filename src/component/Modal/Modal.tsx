import React, { useEffect } from 'react'
import './Modal.css'

interface ModalProps {
  children: React.ReactNode
  onClose: () => void
  title?: string
  /** Classe extra na caixa do modal (ex.: para largura maior) */
  modalBoxClassName?: string
}

export const Modal: React.FC<ModalProps> = ({ children, onClose, title, modalBoxClassName }) => {
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
    }
    document.addEventListener('keydown', handleEscape)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', handleEscape)
      document.body.style.overflow = ''
    }
  }, [onClose])

  return (
    <div className="modal-backdrop" onClick={onClose} role="dialog" aria-modal="true">
      <div className={`modal-box ${modalBoxClassName ?? ''}`.trim()} onClick={e => e.stopPropagation()}>
        <div className="modal-header">
          {title && <h2 className="modal-title">{title}</h2>}
          <button type="button" className="modal-close" onClick={onClose} aria-label="Fechar">
            ×
          </button>
        </div>
        <div className="modal-body">{children}</div>
      </div>
    </div>
  )
}
