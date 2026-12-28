import { useEffect, useState } from 'react'
import api from './lib/api'
import './App.css'

function App() {
  const [health, setHealth] = useState({ state: 'loading', message: '' })

  useEffect(() => {
    let cancelled = false

    api
      .get('/health')
      .then(({ data }) => {
        if (!cancelled) {
          setHealth({
            state: 'ok',
            message: `${data.service} API is reachable`,
          })
        }
      })
      .catch((error) => {
        if (!cancelled) {
          setHealth({
            state: 'error',
            message: error.normalized?.message ?? 'Unable to reach the API.',
          })
        }
      })

    return () => {
      cancelled = true
    }
  }, [])

  return (
    <main className="status-page">
      <h1>ShopSphere</h1>
      <p>Full-stack e-commerce platform</p>
      <div className={`status status--${health.state}`} role="status">
        {health.state === 'loading' && 'Checking API connection…'}
        {health.state === 'ok' && health.message}
        {health.state === 'error' && health.message}
      </div>
    </main>
  )
}

export default App
