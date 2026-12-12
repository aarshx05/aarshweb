import { useEffect, useMemo } from 'react'
import { useSiteContent } from '../context/ContentContext'
import { accentCss, eggCompanies, eggIn } from '../lib/accent'

const STYLE_ID = 'accent-egg'

/**
 * Easter egg. Click a company — its logo or name in Experience, its name in the
 * bio, a card or ticker line that mentions it — and the site's accent colour
 * becomes that company's. Click the same company again to get the orange back.
 * Nothing is stored, so a reload resets it.
 *
 * Elements opt in with data-egg="<experience id>" (see useEgg below). The
 * colour is the role's `accent` hex in content.json; lib/accent.js turns it
 * into readable shades for both themes. A role without `accent` does nothing.
 */
export function useAccentEgg(experience) {
  const companies = useMemo(() => eggCompanies(experience), [experience])

  useEffect(() => {
    if (!companies.length) return
    const root = document.documentElement

    const clear = () => {
      root.removeAttribute('data-accent')
      document.getElementById(STYLE_ID)?.remove()
    }
    const onClick = (e) => {
      const id = e.target.closest?.('[data-egg]')?.getAttribute('data-egg')
      const company = companies.find((c) => c.id === id)
      if (!company) return
      if (root.getAttribute('data-accent') === id) return clear()

      let style = document.getElementById(STYLE_ID)
      if (!style) {
        style = document.createElement('style')
        style.id = STYLE_ID
        document.head.appendChild(style)
      }
      // Colours first, attribute second: the hero artwork repaints when the attribute changes.
      style.textContent = accentCss(company.color)
      root.setAttribute('data-accent', id)
    }

    document.addEventListener('click', onClick)
    return () => {
      document.removeEventListener('click', onClick)
      clear()
    }
  }, [companies])
}

/**
 * For components: `egg(text)` gives the data-egg value for a piece of text that
 * names a company, or undefined when it names none.
 */
export function useEgg() {
  const { experience } = useSiteContent()
  return useMemo(() => {
    const companies = eggCompanies(experience)
    const egg = (text) => eggIn(text, companies)
    egg.companies = companies
    return egg
  }, [experience])
}
