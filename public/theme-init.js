// Applies the saved or system theme before the page paints (avoids a white flash).
// Kept as a file rather than an inline <script> so the Content Security Policy
// in vercel.json can block all inline scripts.
try {
  var saved = localStorage.getItem('tupa:theme')
  var dark = saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches
  if (dark) document.documentElement.classList.add('dark')
  document.querySelector('meta[name="theme-color"]').content = dark ? '#0b1018' : '#f7f6f2'
} catch {}
