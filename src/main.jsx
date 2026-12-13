import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.jsx'
import { bgmAudio } from './utils/bgmAudio'

// Start loading & playing soundtrack immediately in sync with the intro loading screen
bgmAudio.initAutoPlay()

createRoot(document.getElementById('root')).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
