import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { installErrorLogging } from './lib/error-logging.ts'
import './index.css'

installErrorLogging()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary data-node-id="b5c2b2da-8739-11f1-ab84-c2e530dc194e">
      <App  data-node-id="b5c2b438-8739-11f1-ab84-c2e530dc194e"/>
    </ErrorBoundary>
  </StrictMode>,
)
