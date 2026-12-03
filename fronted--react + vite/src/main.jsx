import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Navigate, useLocation } from 'react-router-dom'
import Login from './login.jsx'
import Fondo from './fondo.jsx'
import Catalogo from './catalogo.jsx'
import './index.css'

function Rutas() {
  useLocation() 
  const haySesion = !!localStorage.getItem('usuario')

return (
    <>
      <Fondo />
      <Routes>
        <Route path="/" element={<Navigate to={haySesion ? '/catalogo' : '/login'} replace />} />
        <Route path="/login" element={haySesion ? <Navigate to="/catalogo" replace /> : <Login />} />
        <Route path="/catalogo" element={haySesion ? <Catalogo /> : <Navigate to="/login" replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  )
}

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <BrowserRouter>
      <Rutas />
    </BrowserRouter>
  </StrictMode>
)