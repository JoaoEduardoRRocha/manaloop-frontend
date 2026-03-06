import { Routes, Route } from 'react-router-dom'
import './App.css'
import LayoutWithSidebar from './component/LayoutWithSidebar/LayoutWithSidebar'
import CardLibrary from './component/Card/Card'
import HomePage from './pages/HomePage/HomePage'
import PlayPage from './pages/PlayPage/PlayPage'
import PlayComecarPage from './pages/PlayComecar'
import PlayOponentePage from './pages/PlayOponente'
import DeckListPage from './pages/DeckListPage/DeckListPage'
import NewDeckPage from './pages/DeckBuilder/NewDeckPage'
import DeckBuilderPage from './pages/DeckBuilder/DeckBuilderPage'
import OpponentListPage from './pages/OpponentListPage/OpponentListPage'
import OpponentDetailPage from './pages/OpponentDetailPage/OpponentDetailPage'

function App() {
  return (
    <div className="app">
      <Routes>
        <Route path="/" element={<HomePage />} />
        <Route path="/play" element={<PlayPage />} />
        <Route path="/play/comecar" element={<PlayComecarPage />} />
        <Route path="/play/oponente/:id" element={<PlayOponentePage />} />
        <Route element={<LayoutWithSidebar />}>
          <Route path="cartas" element={<CardLibrary />} />
          <Route path="decks" element={<DeckListPage />} />
          <Route path="decks/novo" element={<NewDeckPage />} />
          <Route path="decks/:id" element={<DeckBuilderPage />} />
          <Route path="oponentes" element={<OpponentListPage />} />
          <Route path="oponentes/:id" element={<OpponentDetailPage />} />
        </Route>
      </Routes>
    </div>
  )
}

export default App
