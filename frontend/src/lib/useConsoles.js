import { useEffect, useState } from 'react'
import { api } from './api.js'

export function useConsoles() {
  const [consoles, setConsoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    let cancelled = false

    api
      .getConsoles()
      .then((data) => {
        if (!cancelled) setConsoles(data)
      })
      .catch((err) => {
        if (!cancelled) setError(err.message)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })

    return () => {
      cancelled = true
    }
  }, [])

  return { consoles, loading, error }
}

export function isConsoleAvailable(consoles, id) {
  const entry = consoles.find((c) => c.id === id)
  return entry ? entry.available : true
}
