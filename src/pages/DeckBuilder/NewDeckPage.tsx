import { useNavigate } from 'react-router-dom'
import DeckBuilder from './DeckBuilder'

export default function NewDeckPage() {
  const navigate = useNavigate()

  return (
    <DeckBuilder
      onBack={() => navigate('/decks')}
    />
  )
}
