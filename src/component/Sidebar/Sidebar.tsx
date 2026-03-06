import React from 'react'
import { NavLink } from 'react-router-dom'
import './Sidebar.css'

const Sidebar: React.FC = () => {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <NavLink to="/" className="sidebar-logo-link">
          <span className="sidebar-logo">Mana Loop</span>
        </NavLink>
      </div>
      <nav className="sidebar-nav">
        <NavLink
          to="/"
          end
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">⌂</span>
          <span className="sidebar-label">Página Inicial</span>
        </NavLink>
        <NavLink
          to="/decks"
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">☰</span>
          <span className="sidebar-label">Decks</span>
        </NavLink>
        <NavLink
          to="/cartas"
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">◆</span>
          <span className="sidebar-label">Cartas</span>
        </NavLink>
        <NavLink
          to="/oponentes"
          className={({ isActive }) => `sidebar-item ${isActive ? 'active' : ''}`}
        >
          <span className="sidebar-icon">⚔</span>
          <span className="sidebar-label">Oponentes</span>
        </NavLink>
      </nav>
    </aside>
  )
}

export default Sidebar
