import { chromium } from '@playwright/test'
const routes = ['/', '/dishes', '/dishes/dish-shawarma', '/ingredients', '/suppliers', '/matrix', '/insights']
const browser = await chromium.launch()
for (const width of [390, 320, 1440]) {
  const page = await browser.newPage({ viewport: { width, height: 800 } })
  for (const r of routes) {
    await page.goto('http://localhost:3100' + r, { waitUntil: 'domcontentloaded' })
    const m = await page.evaluate(() => ({ sw: document.documentElement.scrollWidth, cw: document.documentElement.clientWidth }))
    const worst = await page.evaluate(() => {
      const out = []
      for (const el of document.querySelectorAll('*')) {
        const rect = el.getBoundingClientRect()
        if (rect.right > document.documentElement.clientWidth + 1 && rect.width > 0) {
          out.push(`${el.tagName}.${(el.className||'').toString().slice(0,40)} right=${Math.round(rect.right)}`)
        }
      }
      return out.slice(0, 3)
    })
    console.log(width, r, m.sw + '/' + m.cw, m.sw > m.cw ? 'OVERFLOW ' + worst.join(' | ') : 'ok')
  }
  await page.close()
}
await browser.close()
