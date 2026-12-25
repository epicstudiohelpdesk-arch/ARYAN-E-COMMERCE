import React from 'react'
import ReactDOM from 'react-dom/client'
import { AdminApp } from './AdminApp'
import './admin.css'

if (typeof document !== 'undefined') {
  const blockZoom = (e: Event) => e.preventDefault()
  document.addEventListener('gesturestart', blockZoom, { passive: false })
  document.addEventListener('gesturechange', blockZoom, { passive: false })
  document.addEventListener('gestureend', blockZoom, { passive: false })
  document.addEventListener(
    'touchmove',
    (e: TouchEvent) => {
      if (e.touches.length > 1) e.preventDefault()
    },
    { passive: false },
  )
}

ReactDOM.createRoot(document.getElementById('root')!).render(
  <React.StrictMode>
    <AdminApp />
  </React.StrictMode>,
)
