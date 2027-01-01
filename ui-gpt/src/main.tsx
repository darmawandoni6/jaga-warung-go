import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import { App } from '@/app/app'
import { AppProviders } from '@/app/providers/app-providers'
import '@/styles/globals.css'
import '@fontsource-variable/inter'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AppProviders><App /></AppProviders>
    </BrowserRouter>
  </StrictMode>,
)
