import { createI18n } from 'vue-i18n'
import en from './locales/en.json'
import es from './locales/es.json'

export const AVAILABLE_LOCALES = ['es', 'en'] as const

export type Locale = (typeof AVAILABLE_LOCALES)[number]

const STORAGE_KEY = 'simulador-entrevistas.locale'

function getInitialLocale(): Locale {
  const storedLocale = localStorage.getItem(STORAGE_KEY)

  if (AVAILABLE_LOCALES.includes(storedLocale as Locale)) {
    return storedLocale as Locale
  }

  const browserLocale = navigator.language.slice(0, 2)

  return AVAILABLE_LOCALES.includes(browserLocale as Locale) ? (browserLocale as Locale) : 'es'
}

export const i18n = createI18n({
  legacy: false,
  locale: getInitialLocale(),
  fallbackLocale: 'es',
  messages: { es, en },
})

export function setLocale(locale: Locale): void {
  if (!AVAILABLE_LOCALES.includes(locale)) {
    return
  }

  i18n.global.locale.value = locale
  localStorage.setItem(STORAGE_KEY, locale)
  document.documentElement.lang = locale
}

document.documentElement.lang = i18n.global.locale.value
