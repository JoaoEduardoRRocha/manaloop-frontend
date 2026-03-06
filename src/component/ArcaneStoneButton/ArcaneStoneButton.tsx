import React from 'react'
import './ArcaneStoneButton.css'

export interface ArcaneStoneButtonProps {
  label: string
  onClick: () => void
  rune?: string
  className?: string
}

const ArcaneStoneButton: React.FC<ArcaneStoneButtonProps> = ({
  label,
  onClick,
  rune = '◇',
  className = '',
}) => {
  return (
    <button
      type="button"
      className={`arcane-stone-btn ${className}`}
      onClick={onClick}
      aria-label={label}
    >
      <span className="arcane-stone-btn-inner">
        <span className="arcane-stone-btn-rune" aria-hidden="true">
          {rune}
        </span>
        <span className="arcane-stone-btn-label">{label}</span>
      </span>
    </button>
  )
}

export default ArcaneStoneButton
