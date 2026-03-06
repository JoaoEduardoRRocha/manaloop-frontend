import { useNavigate, useParams } from 'react-router-dom'
import DeckBuilder from './DeckBuilder'

export default function DeckBuilderPage() {
  const navigate = useNavigate()
  const { id } = useParams<{ id: string }>()

  return (
    <DeckBuilder
      onBack={() => navigate('/decks')}
      deckId={id}
    />
  )
}
