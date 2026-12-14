import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { MOTION_MS } from './motion'

document.documentElement.style.setProperty('--motion-duration', `${MOTION_MS}ms`)

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
