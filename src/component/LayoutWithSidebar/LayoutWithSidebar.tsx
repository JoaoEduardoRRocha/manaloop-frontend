import { Outlet } from 'react-router-dom'
import Sidebar from '../Sidebar/Sidebar'
import './LayoutWithSidebar.css'

export default function LayoutWithSidebar() {
  return (
    <div className="app-layout">
      <Sidebar />
      <main className="app-content">
        <Outlet />
      </main>
    </div>
  )
}
