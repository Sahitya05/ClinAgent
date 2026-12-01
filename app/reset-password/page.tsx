'use client'

import { FormEvent, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Logo } from '@/components/shared/logo'

function ResetContent() {
  const router = useRouter()
  const token = useSearchParams().get('token') || ''
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')

  async function submit(e: FormEvent) {
    e.preventDefault()
    setBusy(true)
    setError('')
    
    if (!token) { setError('This reset link is missing its token. Request a new reset link.'); setBusy(false); return }
    const res = await authClient.resetPassword(password, token)
    if (res.error) {
      setError(res.error.message || 'Failed to reset password.')
      setBusy(false)
    } else {
      router.push('/login')
    }
  }

  return (
    <div className="login-panel">
      <Logo />
      <h2 style={{ margin: '24px 0 12px' }}>Reset Password</h2>
      <p className="muted" style={{ marginBottom: 20 }}>Enter your new password below.</p>
      
      <form className="auth-form" onSubmit={submit}>
        <input
          required
          minLength={8}
          type="password"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="New Password (8+ characters)"
        />
        {error && <p className="form-error">{error}</p>}
        <button type="submit" className="primary-button" disabled={busy}>
          {busy ? 'Updating...' : 'Set new password'}
        </button>
      </form>
    </div>
  )
}

export default function ResetPasswordPage() {
  return (
    <main className="login-shell">
      <Suspense fallback={<div>Loading...</div>}>
        <ResetContent />
      </Suspense>
    </main>
  )
}
