import React, { useState, useEffect } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { getOpponent, getOpponentAvatarUrl } from '../../data/opponent-api'
import type { OpponentModel } from '../../types/opponent'
import './PlayOponentePage.css'

const PlayOponentePage: React.FC = () => {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()
  const [opponent, setOpponent] = useState<OpponentModel | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    if (!id) {
      setError('Oponente não informado.')
      setLoading(false)
      return
    }
    setLoading(true)
    setError(null)
    getOpponent(id)
      .then((opp) => setOpponent(opp))
      .catch((err) => setError(err instanceof Error ? err.message : 'Erro ao carregar oponente.'))
      .finally(() => setLoading(false))
  }, [id])

  if (loading) {
    return (
      <div className="play-oponente-page">
        <div className="play-oponente-loading">
          <p>Carregando oponente…</p>
        </div>
        <button
          type="button"
          className="play-oponente-back-btn"
          onClick={() => navigate('/play')}
          aria-label="Voltar"
        >
          ← Voltar
        </button>
      </div>
    )
  }

  if (error || !opponent) {
    return (
      <div className="play-oponente-page">
        <div className="play-oponente-error">
          <p>{error ?? 'Oponente não encontrado.'}</p>
        </div>
        <button
          type="button"
          className="play-oponente-back-btn"
          onClick={() => navigate('/play')}
          aria-label="Voltar"
        >
          ← Voltar
        </button>
      </div>
    )
  }

  const avatarUrl = opponent.avatarURL ? getOpponentAvatarUrl(opponent.avatarURL) : ''

  return (
    <div className="play-oponente-page">
      <header className="play-oponente-header">
        <button
          type="button"
          className="play-oponente-back-btn play-oponente-back-btn-header"
          onClick={() => navigate('/play')}
          aria-label="Voltar à trilha"
        >
          ← Voltar
        </button>
        <div className="play-oponente-hero">
          <div className="play-oponente-avatar-wrap">
            {avatarUrl ? (
              <img
                src={avatarUrl}
                alt=""
                className="play-oponente-avatar"
              />
            ) : (
              <div className="play-oponente-avatar-placeholder" aria-hidden />
            )}
          </div>
          <div className="play-oponente-info">
            <h1 className="play-oponente-title">{opponent.name?.trim() || 'Oponente'}</h1>
            <p className="play-oponente-hp">{opponent.startingHealth} HP</p>
          </div>
        </div>
      </header>

      <main className="play-oponente-main">
        <section className="play-oponente-arena">
          <h2 className="play-oponente-arena-title">Arena do duelo</h2>
          <p className="play-oponente-arena-placeholder">
            Em breve você poderá duelar aqui. Só avança de fase ao vencer o oponente.
          </p>
        </section>
      </main>

      <button
        type="button"
        className="play-oponente-back-btn play-oponente-back-btn-floating"
        onClick={() => navigate('/play')}
        aria-label="Voltar à trilha"
      >
        ← Voltar à trilha
      </button>
    </div>
  )
}

export default PlayOponentePage
