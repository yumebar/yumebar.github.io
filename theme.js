// Loaded in <head> without defer: the theme is set before first paint, so the page never flashes.
{
  let saved = ''
  try { saved = localStorage.getItem('yumebar-theme') || '' } catch { /* storage blocked: follow the system */ }
  const system = matchMedia('(prefers-color-scheme: dark)')
  const apply = (theme) => {
    document.documentElement.dataset.theme = theme
    const bar = document.querySelector('meta[name="theme-color"]')
    bar.content = bar.dataset[theme]
  }
  apply(saved || (system.matches ? 'dark' : 'light'))
  system.addEventListener('change', (event) => {
    if (!saved) apply(event.matches ? 'dark' : 'light')
  })
  window.chooseTheme = (theme) => {
    saved = theme
    apply(theme)
    try { localStorage.setItem('yumebar-theme', theme) } catch { /* the choice lasts for this visit only */ }
  }
}
