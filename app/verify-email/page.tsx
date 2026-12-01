'use client'

import { useEffect, useState, Suspense } from 'react'
import { useRouter, useSearchParams } from 'next/navigation'
import { authClient } from '@/lib/auth-client'
import { Logo } from '@/components/shared/logo'

function VerifyContent() {
  const params = useSearchParams()
  const router = useRouter()
  const [error, setError] = useState('')
  const token = params.get('token')

  useEffect(() => {
    if (!token) {
      router.push('/')
      return
    }
    
    const verify = async () => {
      const res = await authClient.verifyEmail(token)
      if (res.error) {
        setError(res.error.message || 'Verification failed. The link may be expired.')
      } else {
        router.push('/dashboard')
      }
    }

    verify()
  }, [token, router])

  return (
    <div className="login-panel" style={{ textAlign: 'center' }}>
      <Logo />
      <h2 style={{ margin: '24px 0 12px' }}>Verifying your email...</h2>
      <p className="muted">Please wait while we confirm your email address.</p>
      {error && <p className="form-error" style={{ marginTop: 16 }}>{error}</p>}
    </div>
  )
}

export default function VerifyEmailPage() {
  return (
    <main className="login-shell">
      <Suspense fallback={<div>Loading...</div>}>
        <VerifyContent />
      </Suspense>
    </main>
  )
}
