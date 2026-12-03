import { useEffect, useState } from 'react'

const current = () => window.location.hash.replace(/^#/, '') || '/'

export const go = (path) => {
  window.location.hash = path
}

export function useRoute() {
  const [path, setPath] = useState(current)
  useEffect(() => {
    const onChange = () => {
      setPath(current())
      window.scrollTo({ top: 0, behavior: 'instant' })
    }
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])
  return path
}
