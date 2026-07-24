import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import App from './App.tsx'
import { ErrorBoundary } from './components/ErrorBoundary.tsx'
import { installErrorLogging } from './lib/error-logging.ts'
import './index.css'

installErrorLogging()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <ErrorBoundary data-node-id="8b6c61c6-8738-11f1-8c0f-c2e530dc194e">
      <App  data-node-id="8b6c5fd2-8738-11f1-8c0f-c2e530dc194e"/>
    </ErrorBoundary>
  </StrictMode>,
)
