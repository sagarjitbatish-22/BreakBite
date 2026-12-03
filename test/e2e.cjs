// Full demo flow in a real browser. Needs Playwright with Chromium: npm run build && node test/e2e.cjs
const { chromium } = require('playwright')
const assert = require('node:assert/strict')
const path = require('node:path')
const url = 'file://' + path.resolve(__dirname, '../dist/index.html')
const shots = process.env.SHOTS
const shot = (p, name, full = true) => shots && p.screenshot({ path: `${shots}/${name}.png`, fullPage: full })

;(async () => {
  const browser = await chromium.launch()
  const context = await browser.newContext({ viewport: { width: 1366, height: 850 } })
  const errors = [], requests = []
  context.on('page', (p) => watch(p))
  const watch = (p) => {
    p.on('console', (m) => ['error', 'warning'].includes(m.type()) && errors.push(m.text()))
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('request', (r) => /^https?:/.test(r.url()) && requests.push(r.url()))
  }
  const page = await context.newPage()
  await page.goto(url)
  await page.getByRole('heading', { name: /next break deserves/ }).waitFor()
  await page.waitForTimeout(400)
  await shot(page, '01-home')
  assert.equal(await page.evaluate(() => [...document.images].filter((i) => !i.complete || !i.naturalWidth).length), 0, 'broken images')

  // 1. slot  2. cart  3. place
  await page.getByTestId('slot-1300').click()
  await page.getByTestId('food-burger').getByRole('button', { name: 'Add to Cart' }).click()
  await page.getByTestId('food-burger').getByRole('button', { name: 'Add one more Classic Veg Burger' }).click()
  await page.getByTestId('food-coffee').getByRole('button', { name: 'Add to Cart' }).click()
  await page.getByTestId('food-fries').getByRole('button', { name: 'Add to Cart' }).click()
  await page.getByTestId('cart-bar').click()
  await page.getByRole('button', { name: 'Remove French Fries from cart' }).click()
  assert.equal(await page.getByTestId('cart-total').innerText(), '₹257')
  assert.match(await page.getByTestId('cart-slot').innerText(), /1:00 PM – 1:20 PM/)
  await page.waitForTimeout(400); await shot(page, '02-cart', false)
  await page.getByRole('button', { name: 'Place Order' }).click()
  await page.getByTestId('success-banner').waitFor()
  const id = await page.getByTestId('order-id').innerText()
  await page.waitForTimeout(400); await shot(page, '03-placed')

  // second tab as vendor, student tab stays open
  const vendor = await context.newPage()
  await vendor.setViewportSize({ width: 1366, height: 850 })
  await vendor.goto(url + '#/vendor')
  const card = vendor.getByTestId(`order-${id}`)
  await card.waitFor()
  const text = await card.innerText()
  for (const bit of ['Aanya Sharma', 'Classic Veg Burger', '2×', 'Cold Coffee', '₹257', '1:00 PM – 1:20 PM', 'Today,', 'Order Placed']) assert.ok(text.includes(bit), 'card missing ' + bit)
  await vendor.waitForTimeout(300); await shot(vendor, '04-vendor')

  // 4-8. accept, prepare, ready, collected; student sees each without reload
  for (const [button, status, step] of [['Accept Order', 'Accepted', 'accepted'], ['Start Preparing', 'Preparing', 'preparing'], ['Mark as Ready', 'Ready for Pickup', 'ready'], ['Mark as Collected', 'Collected', 'collected']]) {
    if (step === 'collected') await vendor.getByRole('button', { name: /^Ready \(/ }).click()
    await card.getByRole('button', { name: button }).click()
    await page.locator(`[data-testid=step-${step}][data-state=${step === 'collected' ? 'done' : 'current'}]`).waitFor({ timeout: 3000 })
    if (step === 'ready') { await page.waitForTimeout(300); await shot(page, '05-ready') }
    console.log('student tab shows', status)
  }
  await page.reload()
  await page.getByTestId('order-id').waitFor()
  assert.equal(await page.getByTestId('step-collected').getAttribute('data-state'), 'done')
  console.log('persisted after refresh')

  await vendor.goto(url + '#/vendor/analytics')
  await vendor.getByTestId('stat-Total orders').waitFor()
  assert.equal(await vendor.getByTestId('stat-Total orders').innerText(), '8')
  await vendor.waitForTimeout(600); await shot(vendor, '06-analytics')

  // same-tab switching and every nav link
  for (const [name, heading] of [['My Orders', 'My Orders'], ['Student Dashboard', 'Student Dashboard'], ['Profile', 'Profile']]) {
    await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name }).click()
    await page.getByRole('heading', { level: 1, name: heading }).waitFor()
  }
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'My Orders' }).click()
  await page.getByRole('button', { name: 'Reorder' }).first().click()
  await page.getByRole('button', { name: 'Close cart' }).click()
  await page.getByRole('button', { name: 'Vendor dashboard' }).click()
  await page.getByRole('heading', { name: 'Restaurant dashboard' }).waitFor()
  await page.getByRole('button', { name: 'Student app' }).click()
  await page.getByRole('heading', { name: /next break deserves/ }).waitFor()
  await page.getByLabel('Search food items').fill('zzz')
  await page.getByText('No food matches that').waitFor()
  await page.getByRole('button', { name: 'Clear search and filters' }).click()
  await page.getByRole('button', { name: 'Beverages', exact: true }).click()
  assert.equal(await page.locator('[data-testid^=food-]').count(), 1)
  await page.locator('#account-desktop').selectOption('rohan')
  await page.getByText('Hi Rohan').waitFor()
  await page.getByRole('navigation', { name: 'Main' }).getByRole('link', { name: 'My Orders' }).click()
  await page.getByText('No orders yet').waitFor()
  await page.goto(url + '#/vendor')
  await page.getByRole('button', { name: 'Reset demo data' }).click()
  await page.getByRole('button', { name: 'Reset data' }).click()
  await page.waitForFunction(() => JSON.parse(localStorage.getItem('breakbite.demo.v1')).orders.length === 7)
  console.log('navigation, search, filters, switching, reset ok')

  // phone layout: no sideways scrolling, mobile menu works
  const phone = await browser.newPage({ viewport: { width: 375, height: 780 } })
  watch(phone)
  for (const route of ['/', '/orders', '/dashboard', '/profile', '/vendor', '/vendor/analytics', '/orders/BB-S101']) {
    await phone.goto(url + '#' + route); await phone.reload(); await phone.waitForTimeout(700)
    const width = await phone.evaluate(() => document.documentElement.scrollWidth)
    assert.ok(width <= 375, `${route} overflows: ${width}`)
    await shot(phone, 'm' + (route.replace(/\//g, '-') || '-home'))
  }
  await phone.goto(url + '#/'); await phone.reload()
  await phone.getByRole('button', { name: 'Open menu' }).click()
  await phone.getByRole('navigation', { name: 'Mobile' }).getByRole('link', { name: 'Profile' }).click()
  await phone.getByRole('heading', { level: 1, name: 'Profile' }).waitFor()
  await phone.getByRole('button', { name: 'Open menu' }).click()
  await phone.getByRole('button', { name: 'Go to vendor dashboard' }).click()
  await phone.getByRole('heading', { name: 'Restaurant dashboard' }).waitFor()

  assert.deepEqual(errors, [], 'console errors')
  assert.deepEqual(requests, [], 'unexpected network requests')
  console.log('ALL PASSED: no console errors, no network requests, no overflow at 375px')
  await browser.close()
})().catch((e) => { console.error(e.message); process.exit(1) })
