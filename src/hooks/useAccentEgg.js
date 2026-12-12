import { useEffect } from 'react'

/**
 * Easter egg. Clicking the current employer — its logo, its name or the current
 * role, wherever they appear on the page — swaps the site's accent colour for
 * that company's. Clicking again puts it back. Nothing is stored, so a reload
 * resets it.
 *
 * Elements opt in with data-egg="accent". `name` comes from the current role's
 * `accent` in content.json, and its palette lives in index.css under
 * :root[data-accent='<name>']. No `accent` on the current role, no egg.
 */
export function useAccentEgg(name) {
  useEffect(() => {
    if (!name) return
    const root = document.documentElement
    const onClick = (e) => {
      if (!e.target.closest?.('[data-egg="accent"]')) return
      if (root.getAttribute('data-accent') === name) root.removeAttribute('data-accent')
      else root.setAttribute('data-accent', name)
    }
    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      root.removeAttribute('data-accent')
    }
  }, [name])
}
