import { expect, test, type Page } from '@playwright/test'
import { mkdirSync } from 'node:fs'

const output = 'submission'
mkdirSync(`${output}/screenshots`, { recursive: true })
mkdirSync(`${output}/outputs`, { recursive: true })

async function login(page: Page, role: 'patient' | 'doctor' | 'admin') {
  await page.goto('/login')
  await page.getByPlaceholder('Email address').fill(`${role}@clinagent.demo`)
  await page.getByPlaceholder('Password (8+ characters)').fill('ClinAgent2026!')
  await page.getByRole('button', { name: 'Sign in securely' }).click()
  await expect(page).toHaveURL(/\/dashboard/)
}

test('anonymous visitors cannot read patient or trial data', async ({ page, request }) => {
  expect((await request.get('/api/patients')).status()).toBe(401)
  expect((await request.get('/api/trials?condition=asthma')).status()).toBe(401)
  await page.goto('/dashboard')
  await expect(page).toHaveURL(/\/login/)
  await page.screenshot({ path: `${output}/screenshots/01-login.png` })
})

test('patient searches live trials, exports CSV and opens study details', async ({ page }) => {
  await login(page, 'patient')
  await expect(page.locator('.patient-trial').first()).toBeVisible()
  await page.screenshot({ path: `${output}/screenshots/02-patient-matches.png` })
  await page.setViewportSize({ width: 390, height: 844 })
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(391)
  await page.screenshot({ path: `${output}/screenshots/02b-mobile-matches.png` })
  await page.setViewportSize({ width: 1440, height: 1000 })
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export CSV' }).click()
  await (await download).saveAs(`${output}/outputs/trial-matches.csv`)
  await page.getByRole('link', { name: 'Open study details' }).first().click()
  await expect(page.getByRole('button', { name: 'Print / Save PDF' })).toBeVisible()
  await expect(page.getByText('INCLUSION CRITERIA', { exact: true })).toBeVisible()
  await page.screenshot({ path: `${output}/screenshots/03-study-details.png` })
  await page.pdf({ path: `${output}/outputs/study-report.pdf`, format: 'A4', printBackground: true })
})

test('reviewer matches a patient, saves notes and exports a shortlist', async ({ page }) => {
  await login(page, 'doctor')
  await page.getByRole('link', { name: 'Patient directory', exact: true }).click()
  await expect(page.getByText('Aarav Sharma (Demo)', { exact: true }).first()).toBeVisible()
  await page.screenshot({ path: `${output}/screenshots/04-patient-directory.png` })
  await page.getByRole('button', { name: 'Review matches', exact: true }).first().click()
  await expect(page.getByRole('heading', { name: 'Matches for Aarav Sharma (Demo)' })).toBeVisible()
  await expect(page.locator('.patient-trial').first()).toBeVisible()
  await page.getByRole('button', { name: 'Save to shortlist' }).first().click()
  await page.getByRole('textbox', { name: 'Review notes' }).fill('Academic demo: verify the official inclusion and exclusion criteria.')
  await page.getByRole('button', { name: 'Save study', exact: true }).click()
  await expect(page.getByRole('dialog')).not.toBeVisible()
  await page.getByRole('button', { name: 'Back to directory' }).click()
  await expect(page.getByRole('heading', { name: /Your shortlist \([1-9]/ })).toBeVisible()
  const download = page.waitForEvent('download')
  await page.getByRole('button', { name: 'Export shortlist' }).click()
  await (await download).saveAs(`${output}/outputs/shortlist.csv`)
  await page.screenshot({ path: `${output}/screenshots/05-shortlist.png` })
})

test('administrator sees user accounts and recorded reviewer access', async ({ page }) => {
  await login(page, 'admin')
  await page.goto('/admin')
  await expect(page.getByRole('heading', { name: 'Admin Control Panel' })).toBeVisible()
  await expect(page.getByRole('heading', { name: /Reviewer access logs \([1-9]/ })).toBeVisible()
  await page.screenshot({ path: `${output}/screenshots/06-admin-audit.png` })
})

test('registration enforces consent, reviewer access and profile ownership', async ({ request }) => {
  const email = `submission-${Date.now()}@example.test`
  const body = { name: 'Temporary Test Patient', email, password: 'TestOnly2026!', role: 'patient' }
  expect((await request.post('/api/auth/sign-up/email', { data: body })).status()).toBe(400)
  expect((await request.post('/api/auth/sign-up/email', { data: { ...body, role: 'doctor', reviewerCode: 'wrong' } })).status()).toBe(403)
  const registered = await request.post('/api/auth/sign-up/email', { data: { ...body, consent: true } })
  expect(registered.ok()).toBeTruthy()
  expect((await request.get('/api/patients')).status()).toBe(403)
  expect((await request.post('/api/profile', { data: { role: 'doctor' } })).status()).toBe(403)
  expect((await request.get('/api/trials?patientId=another-patient')).status()).toBe(403)
  expect((await request.post('/api/profile', { data: { city: 'India', condition: 'Asthma', dateOfBirth: '2099-01-01' } })).status()).toBe(400)
  const updated = await request.post('/api/profile', { data: { city: 'India', condition: 'Asthma', dateOfBirth: '1990-01-01', consent: false } })
  expect(updated.ok()).toBeTruthy()
  expect((await updated.json()).profile.consentedAt).toBeNull()
  expect((await request.delete('/api/profile', { data: { confirm: 'DELETE' } })).ok()).toBeTruthy()
  expect((await request.get('/api/profile')).status()).toBe(401)
})
