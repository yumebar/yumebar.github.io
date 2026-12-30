// Language menu and theme button, shared by both pages. Needs strings.js first.
{
  const strings = window.STRINGS
  const menu = document.getElementById('lang')
  const toggle = document.getElementById('theme')
  const known = (code) => (Object.hasOwn(strings, code ?? '') ? code : '')
  const read = (store) => { try { return known(window[store].getItem('yumebar-lang')) } catch { return '' } }
  const write = (store, code) => { try { window[store].setItem('yumebar-lang', code) } catch { /* storage blocked: lasts for this page only */ } }

  // Same rules as the app's localeFromTag / detectLocale.
  const fromTag = (tag) => {
    const [language, ...rest] = tag.toLowerCase().split(/[-_]/)
    if (language !== 'zh') return language === 'ja' || language === 'en' ? language : ''
    if (rest.includes('hans')) return 'zh-Hans'
    return rest.some((part) => ['hant', 'hk', 'tw', 'mo'].includes(part)) ? 'zh-Hant' : 'zh-Hans'
  }

  const isDark = () => document.documentElement.dataset.theme === 'dark'
  const labelToggle = () => toggle.setAttribute('aria-label', window.TEXT[isDark() ? 'toLight' : 'toDark'])
  toggle.onclick = () => window.chooseTheme(isDark() ? 'light' : 'dark')

  const showLogo = () => {
    const { lang, dataset } = document.documentElement
    const src = window.SITE.logo.replace('{lang}', lang).replace('{theme}', dataset.theme)
    for (const img of document.querySelectorAll('.logo img')) img.src = src
  }

  // An array is a heading split into phrases that must not break inside.
  const fill = (el, value) => {
    if (!Array.isArray(value)) return void (el.textContent = value)
    el.replaceChildren(...value.map((part) => Object.assign(document.createElement('span'), { textContent: part })))
  }

  window.startLanguage = (after) => {
    const speak = (lang) => {
      const text = (window.TEXT = strings[lang])
      document.documentElement.lang = lang
      if (lang === 'ja' && !document.getElementById('ja-font')) {
        // Japanese needs its own letterforms; other visitors never download them.
        document.head.append(Object.assign(document.createElement('link'), {
          id: 'ja-font',
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=M+PLUS+Rounded+1c:wght@500;700;800&display=swap',
        }))
      }
      document.title = text.title
      document.querySelector('meta[name="description"]').content = text.description
      for (const el of document.querySelectorAll('[data-t]')) fill(el, text[el.dataset.t])
      for (const el of document.querySelectorAll('[data-t-label]')) el.setAttribute('aria-label', text[el.dataset.tLabel])
      menu.value = lang
      labelToggle()
      showLogo()
      after?.(text)
    }

    for (const [code, { name }] of Object.entries(strings)) {
      const option = new Option(name, code)
      option.lang = code
      menu.add(option)
    }
    menu.onchange = () => {
      write('localStorage', menu.value)
      write('sessionStorage', menu.value)
      const url = new URL(location.href)
      if (url.searchParams.has('lang')) {
        url.searchParams.delete('lang')
        history.replaceState(null, '', url)
      }
      speak(menu.value)
    }

    // A ?lang= link holds for the whole visit, then the visitor's own choice, then the browser.
    const linked = known(new URLSearchParams(location.search).get('lang'))
    if (linked) write('sessionStorage', linked)
    speak(linked || read('sessionStorage') || read('localStorage') || navigator.languages.map(fromTag).find(Boolean) || 'en')
    new MutationObserver(() => { labelToggle(); showLogo() }).observe(document.documentElement, { attributeFilter: ['data-theme'] })
  }
}
