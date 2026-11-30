import { StrictMode, useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './styles/base.css'
import './styles/tokens.css'
import './engine/anim.css'
import App from './App'
import LabApp from './lab/LabApp'

/** "#/lab/…" (and the old "#/d2/b1" style links) open the hero lab. Everything else is the portfolio. */
const isLab = (h: string) => /^#\/lab(\/|$)|^#\/d\d\//.test(h)

function Root() {
  const [lab, setLab] = useState(() => isLab(location.hash))
  useEffect(() => {
    const on = () => setLab(isLab(location.hash))
    window.addEventListener('hashchange', on)
    return () => window.removeEventListener('hashchange', on)
  }, [])
  return lab ? <LabApp /> : <App />
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <Root />
  </StrictMode>,
)
