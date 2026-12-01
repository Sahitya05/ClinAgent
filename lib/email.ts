import { Resend } from 'resend'

export async function sendVerificationEmail(email: string, url: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log('No RESEND_API_KEY, skipping verification email. URL:', url)
    return
  }
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || 'ClinAgent <onboarding@resend.dev>',
    to: email,
    subject: 'Verify your ClinAgent email',
    html: `<p>Click the link below to verify your email address:</p><p><a href="${url}">Verify Email</a></p>`,
  })
  if (error) throw new Error(error.message)
}

export async function sendResetPassword(email: string, url: string) {
  if (!process.env.RESEND_API_KEY) {
    console.log('No RESEND_API_KEY, skipping reset password email. URL:', url)
    return
  }
  const resend = new Resend(process.env.RESEND_API_KEY)
  const { error } = await resend.emails.send({
    from: process.env.EMAIL_FROM || 'ClinAgent <onboarding@resend.dev>',
    to: email,
    subject: 'Reset your ClinAgent password',
    html: `<p>Click the link below to reset your password:</p><p><a href="${url}">Reset Password</a></p>`,
  })
  if (error) throw new Error(error.message)
}
