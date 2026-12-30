// The only place to edit links. Anything left empty is shown as "coming soon" or hidden.
window.SITE = {
  // Address of the web app, e.g. 'https://example.com/'.
  web: '',
  // Straight copies of design/brand/yumebar. {lang}: en, zh-Hans, zh-Hant, ja; {theme}: light, dark.
  logo: 'assets/logo/YumeBar-Lilac-{lang}-on-{theme}.svg',
  downloads: {
    mac: '',
    windows: '',
    ios: '',
    android: '',
  },
  // Spare addresses at the bottom of the introduction page: host names only, e.g. 'example.com'.
  mirrors: ['', '', '', ''],
  draft: false,
}

// Preview on this computer only: stand-ins for what is still empty, so every click can be tried.
if (['localhost', '127.0.0.1'].includes(location.hostname)) {
  Object.assign(window.SITE, {
    draft: true,
    web: window.SITE.web || 'http://localhost:4173/',
    draftMirrors: ['yumebar-1.example', 'yumebar-2.example', 'yumebar-3.example', 'yumebar-4.example'],
    draftLinks: { ios: 'https://apps.apple.com/', android: 'https://play.google.com/store/apps' },
  })
}

for (const link of document.querySelectorAll('[data-web]')) {
  if (window.SITE.web) {
    link.href = new URL(link.dataset.web, window.SITE.web).href
  } else if (link.matches('.btn:not(.small)')) {
    link.classList.add('soon')
    link.dataset.t = 'webSoon'
  } else {
    link.remove()
  }
}
