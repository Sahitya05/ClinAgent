'use client'

import { FormEvent, useState } from 'react'
import { ArrowRight, Check, Stethoscope, UserRound } from 'lucide-react'
import { authClient } from '@/lib/auth-client'
import { Logo } from '@/components/shared/logo'
import { useRouter } from 'next/navigation'

import { motion } from 'framer-motion'

type Role = 'doctor' | 'patient'

export function AuthScreen() {
  const router = useRouter()
  const [mode, setMode] = useState<'sign-in' | 'sign-up' | 'forgot-password'>('sign-in')

  const [role, setRole] = useState<Role>('patient')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [consent, setConsent] = useState(false)
  const [reviewerCode, setReviewerCode] = useState('')
  const [error, setError] = useState('')
  const [msg, setMsg] = useState('')
  const [busy, setBusy] = useState(false)

  async function submit(event: FormEvent) {
    event.preventDefault()
    setBusy(true)
    setError('')
    setMsg('')
    
    if (mode === 'forgot-password') {
      const res = await authClient.forgetPassword(email)
      if (res.error) {
        setError(res.error.message || 'Failed to send reset email.')
      } else {
        setMsg('If an account exists, a reset link was sent.')
      }
      setBusy(false)
      return
    }

    if (mode === 'sign-up' && role === 'patient' && !consent) {
      setBusy(false)
      setError('Patients must explicitly consent to sharing their profile for matching.')
      return
    }
    const result =
      mode === 'sign-in'
        ? await authClient.signIn.email({ email, password })
        : await authClient.signUp.email({
            email,
            password,
            name: name.trim(),
            role,
            consent,
            reviewerCode,
          })
    if (result.error) {
      setBusy(false)
      setError(result.error.message)
      return
    }
    router.replace('/dashboard')
    router.refresh()
  }

  return (
    <main className="login-shell">
      <div className="login-orb orb-one" />
      <div className="login-orb orb-two" />

      <motion.div 
        className="login-panel"
        initial={{ opacity: 0, y: 20, scale: 0.98 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <Logo />

        <div className="eyebrow">SECURE CLINICAL TRIAL WORKSPACE</div>

        <h1>
          Better matches.<br />
          <em>Better outcomes.</em>
        </h1>

        <p className="login-copy">
          {mode === 'forgot-password' 
            ? 'Enter your email to receive a password reset link.' 
            : 'Create a real account or sign in to view trials matched to your own profile.'}
        </p>

        {mode !== 'forgot-password' && (
          <div className="access-cards">
            <button
              type="button"
              className={`access-card ${role === 'doctor' ? 'selected' : ''}`}
              onClick={() => setRole('doctor')}
            >
              <div className="access-icon doctor">
                <Stethoscope size={22} />
              </div>
              <div>
                <strong>Doctor / Reviewer</strong>
                <span>Review eligible patients and trials</span>
              </div>
              <Check size={18} className={role === 'doctor' ? '' : 'hidden'} />
            </button>

            <button
              type="button"
              className={`access-card ${role === 'patient' ? 'selected' : ''}`}
              onClick={() => setRole('patient')}
            >
              <div className="access-icon patient">
                <UserRound size={22} />
              </div>
              <div>
                <strong>Patient</strong>
                <span>Find trials for your condition</span>
              </div>
              <Check size={18} className={role === 'patient' ? '' : 'hidden'} />
            </button>
          </div>
        )}

        <form className="auth-form" onSubmit={submit}>
          {mode === 'sign-up' && (
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Full name"
            />
          )}
          <input
            required
            aria-label="Email address"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="Email address"
          />
          {mode !== 'forgot-password' && (
            <input
              required
              aria-label="Password"
              minLength={8}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Password (8+ characters)"
            />
          )}
          
          {mode === 'sign-up' && role === 'patient' && (
            <div className="consent-box" style={{ background: 'rgba(238, 233, 219, 0.4)', padding: 12, borderRadius: 8, marginTop: 12, border: '1px solid rgba(133, 138, 114, 0.2)' }}>
              <label className="consent-row" style={{ display: 'flex', alignItems: 'flex-start', gap: 10, cursor: 'pointer' }}>
                <input type="checkbox" required checked={consent} onChange={(e) => setConsent(e.target.checked)} style={{ marginTop: 4 }} />
                <span style={{ fontSize: 13, color: 'var(--foreground)', lineHeight: 1.5 }}>
                  <strong>Explicit Consent:</strong> I understand that my entered city, condition, date of birth, and notes will be securely visible to authorized doctor/reviewer accounts for the purpose of clinical trial matching.
                </span>
              </label>
            </div>
          )}

          {mode === 'sign-up' && role === 'doctor' && (
            <label className="reviewer-code">
              Reviewer access code
              <input required type="password" value={reviewerCode} onChange={(e) => setReviewerCode(e.target.value)} placeholder="Provided by the project administrator" />
            </label>
          )}
          
          {error && <p className="form-error" role="alert">{error}</p>}
          {msg && <p className="form-error" style={{ color: 'var(--olive)' }}>{msg}</p>}
          
          <button type="submit" className="primary-button" disabled={busy}>
            {busy
              ? 'Please wait...'
              : mode === 'sign-in'
              ? 'Sign in securely'
              : mode === 'forgot-password'
              ? 'Send reset link'
              : `Create ${role} account`}
            <ArrowRight size={17} />
          </button>
        </form>

        <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: 16 }}>
          {mode !== 'forgot-password' && (
            <button
              type="button"
              className="text-button auth-switch"
              style={{ margin: 0 }}
              onClick={() => setMode('forgot-password')}
            >
              Forgot password?
            </button>
          )}
          
          <button
            type="button"
            className="text-button auth-switch"
            style={{ margin: 0 }}
            onClick={() => {
              setMode(mode === 'sign-in' ? 'sign-up' : 'sign-in')
              setError('')
              setMsg('')
            }}
          >
            {mode === 'sign-in'
              ? 'Need an account? Create one'
              : 'Return to sign in'}
          </button>
        </div>
      </motion.div>
    </main>
  )
}


