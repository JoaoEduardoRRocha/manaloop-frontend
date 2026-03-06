import React from 'react'
import { useNavigate } from 'react-router-dom'
import { FiPlay, FiGrid } from 'react-icons/fi'
import './HomePage.css'

const HomePage: React.FC = () => {
  const navigate = useNavigate()
  return (
    <div className="home-page">
      <div className="home-page-content">
        <div className="home-page-buttons">
          <button
            type="button"
            className="home-page-btn"
            onClick={() => navigate('/play')}
            aria-label="Jogar"
          >
            <FiPlay className="home-page-btn-icon" aria-hidden />
            <span className="home-page-btn-label">Jogar</span>
          </button>
          <button
            type="button"
            className="home-page-btn"
            onClick={() => navigate('/decks')}
            aria-label="Decks"
          >
            <FiGrid className="home-page-btn-icon" aria-hidden />
            <span className="home-page-btn-label">Decks</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default HomePage
