import { createAuthClient } from 'better-auth/react'

export const baClient = createAuthClient()
type AuthResult = { error?: { message: string } }

async function request(path: string, body: Record<string, unknown>): Promise<AuthResult> {
  try {
    const response = await fetch(path, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) })
    const data = await response.json()
    return response.ok ? {} : { error: { message: data.error || data.message || 'Request failed. Please try again.' } }
  } catch { return { error: { message: 'Unable to connect. Please check your connection and try again.' } } }
}

export const authClient = {
  signUp: {
    email: (body: { email: string; password: string; name: string; role: 'doctor' | 'patient'; consent: boolean; reviewerCode?: string }) =>
      request('/api/auth/sign-up/email', body),
  },
  signIn: {
    async email(body: { email: string; password: string }): Promise<AuthResult> {
      try {
        const { error } = await baClient.signIn.email(body)
        return error ? { error: { message: error.message || 'Sign-in failed.' } } : {}
      } catch { return { error: { message: 'Unable to connect. Please try again.' } } }
    },
  },
  forgetPassword: (email: string) => request('/api/auth/request-password-reset', { email, redirectTo: '/reset-password' }),
  resetPassword: (password: string, token: string) => request('/api/auth/reset-password', { newPassword: password, token }),
  async verifyEmail(token: string): Promise<AuthResult> {
    try {
      const { error } = await baClient.verifyEmail({ query: { token } })
      return error ? { error: { message: error.message || 'Verification failed.' } } : {}
    } catch { return { error: { message: 'Unable to verify this link.' } } }
  },
  async signOut() { await baClient.signOut() },
}
