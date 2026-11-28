import { useCallback, useEffect, useState, type ReactNode } from 'react'
import { flushSync } from 'react-dom'
import { detectLanguage, SITE_LANGUAGE_KEY } from './detectLanguage.ts'
import { I18nContext } from './I18nContext.ts'
import { messages, type Language } from './messages.ts'

export function I18nProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<Language>(() =>
    detectLanguage(() => localStorage.getItem(SITE_LANGUAGE_KEY), navigator.language),
  )

  useEffect(() => {
    document.documentElement.lang = language
    try {
      localStorage.setItem(SITE_LANGUAGE_KEY, language)
    } catch {
      // Not critical: the choice just won't be remembered
    }
  }, [language])

  // A change of language fades as a change of page does (personal_web_style patterns/fade-in.md): the new language
  // is applied inside the transition; without support or with reduced motion, it changes at once
  const switchLanguage = useCallback((next: Language) => {
    const reduceMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches
    if (!document.startViewTransition || reduceMotion) {
      setLanguage(next)
      return
    }
    document.startViewTransition(() => flushSync(() => setLanguage(next)))
  }, [])

  return (
    <I18nContext.Provider value={{ language, setLanguage: switchLanguage, t: messages[language] }}>
      {children}
    </I18nContext.Provider>
  )
}
