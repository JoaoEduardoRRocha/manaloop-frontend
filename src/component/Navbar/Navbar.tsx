import React, { useState, useEffect, useRef } from 'react'
import type { Element, Rarity, CardType } from '../../types/card'
import './Navbar.css'

export type { Element, Rarity, CardType }

interface ElementFilterProps {
  selected: Element[]
  onToggle: (element: Element) => void
}

const ElementFilter: React.FC<ElementFilterProps> = ({ selected, onToggle }) => {
  const elements: Element[] = ['neutral', 'fire', 'water', 'air', 'earth']
  const getElementIcon = (element: Element) => {
    const icons: Record<Element, string> = {
      neutral: '◇',
      fire: '🔥',
      water: '💧',
      air: '🌪️',
      earth: '⛰️'
    }
    return icons[element]
  }
  return (
    <div className="filter-group">
      <label className="filter-label">Element</label>
      <div className="filter-buttons">
        {elements.map(element => (
          <button
            key={element}
            className={`filter-btn element-btn ${selected.includes(element) ? 'active' : ''} ${element}`}
            onClick={() => onToggle(element)}
          >
            <span className="filter-icon">{getElementIcon(element)}</span>
            <span className="filter-text">{element}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

interface RarityFilterProps {
  selected: Rarity[]
  onToggle: (rarity: Rarity) => void
}

const RarityFilter: React.FC<RarityFilterProps> = ({ selected, onToggle }) => {
  const rarities: Rarity[] = ['normal', 'legendary']
  return (
    <div className="filter-group">
      <label className="filter-label">Rarity</label>
      <div className="filter-buttons">
        {rarities.map(rarity => (
          <button
            key={rarity}
            className={`filter-btn rarity-btn ${selected.includes(rarity) ? 'active' : ''} ${rarity}`}
            onClick={() => onToggle(rarity)}
          >
            <span className="filter-icon">{rarity === 'legendary' ? '★' : '○'}</span>
            <span className="filter-text">{rarity}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

interface TypeFilterProps {
  selected: CardType[]
  onToggle: (type: CardType) => void
}

const TypeFilter: React.FC<TypeFilterProps> = ({ selected, onToggle }) => {
  const types: CardType[] = ['creature', 'spell', 'relic', 'token', 'seal']
  return (
    <div className="filter-group">
      <label className="filter-label">Type</label>
      <div className="filter-buttons">
        {types.map(type => (
          <button
            key={type}
            className={`filter-btn type-btn ${selected.includes(type) ? 'active' : ''}`}
            onClick={() => onToggle(type)}
          >
            <span className="filter-text">{type}</span>
          </button>
        ))}
      </div>
    </div>
  )
}

const SCROLL_THRESHOLD = 60

interface NavbarProps {
  searchTerm: string
  onSearchChange: (value: string) => void
  selectedElements: Element[]
  selectedRarities: Rarity[]
  selectedTypes: CardType[]
  onToggleElement: (element: Element) => void
  onToggleRarity: (rarity: Rarity) => void
  onToggleType: (type: CardType) => void
  onDeckBuilder?: () => void
  onAddCard?: () => void
  onClearFilters?: () => void
  hasActiveFilters?: boolean
  contentScrollTop?: number
}

const Navbar: React.FC<NavbarProps> = ({
  searchTerm,
  onSearchChange,
  selectedElements,
  selectedRarities,
  selectedTypes,
  onToggleElement,
  onToggleRarity,
  onToggleType,
  onDeckBuilder,
  onAddCard,
  onClearFilters,
  hasActiveFilters,
  contentScrollTop: _contentScrollTop,
}) => {
  const [filtersVisible, setFiltersVisible] = useState(true)
  const [navbarHeight, setNavbarHeight] = useState(0)
  const headerRef = useRef<HTMLElement>(null)

  useEffect(() => {
    const handleScroll = () => {
      setFiltersVisible(window.scrollY <= SCROLL_THRESHOLD)
    }
    window.addEventListener('scroll', handleScroll, { passive: true })
    return () => window.removeEventListener('scroll', handleScroll)
  }, [])

  useEffect(() => {
    const el = headerRef.current
    if (!el) return
    const ro = new ResizeObserver(() => {
      setNavbarHeight(el.offsetHeight)
    })
    ro.observe(el)
    setNavbarHeight(el.offsetHeight)
    return () => ro.disconnect()
  }, [filtersVisible])

  return (
    <>
      <nav className="navbar">
        <header
          ref={headerRef}
          className={`library-header ${!filtersVisible ? 'navbar-filters-hidden' : ''}`}
        >
          <div className="header-content">
          <div className="search-container">
            <div className="search-input-wrapper">
              <svg className="search-icon" viewBox="0 0 24 24" fill="none" stroke="currentColor">
                <circle cx="11" cy="11" r="8" strokeWidth="2" />
                <path d="m21 21-4.35-4.35" strokeWidth="2" strokeLinecap="round" />
              </svg>
              <input
                type="text"
                className="search-input"
                placeholder="Search cards..."
                value={searchTerm}
                onChange={e => onSearchChange(e.target.value)}
              />
            </div>
            {onDeckBuilder != null && (
              <button className="deck-builder-btn" type="button" onClick={onDeckBuilder}>
                <span className="add-icon">⊞</span>
                <span>Deck Builder</span>
              </button>
            )}
            {onAddCard != null && (
              <button className="deck-builder-btn add-card-btn" type="button" onClick={onAddCard}>
                <span className="add-icon">+</span>
                <span>Nova carta</span>
              </button>
            )}
          </div>
          <div className="filters-container">
            <ElementFilter selected={selectedElements} onToggle={onToggleElement} />
            <RarityFilter selected={selectedRarities} onToggle={onToggleRarity} />
            <TypeFilter selected={selectedTypes} onToggle={onToggleType} />
            {onClearFilters != null && hasActiveFilters && (
              <button
                type="button"
                className="filter-clear-btn"
                onClick={onClearFilters}
                title="Limpar todos os filtros"
              >
                Limpar filtros
              </button>
            )}
          </div>
          </div>
        </header>
      </nav>
      <div className="navbar-spacer" style={{ height: navbarHeight }} aria-hidden="true" />
    </>
  )
}

export default Navbar
