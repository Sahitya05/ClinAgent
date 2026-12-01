import { redirect } from 'next/navigation'
import { getAuthContext } from '@/lib/session'
import { db } from '@/lib/db'
import { user, appProfile, auditLog } from '@/lib/db/schema'
import { eq } from 'drizzle-orm'
import { Logo } from '@/components/shared/logo'
import Link from 'next/link'

export default async function AdminPage() {
  const auth = await getAuthContext()
  
  if (!auth) {
    redirect('/login')
  }

  if (auth.profile?.role !== 'admin') {
    return (
      <main className="main-area" style={{ padding: 40, textAlign: 'center' }}>
        <h2>Forbidden</h2>
        <p className="muted">You must be an administrator to view this page.</p>
      </main>
    )
  }

  const allUsers = await db.select({
    id: user.id,
    name: user.name,
    email: user.email,
    role: appProfile.role,
    createdAt: user.createdAt,
  }).from(user).leftJoin(appProfile, eq(user.id, appProfile.userId))

  const logs = await db.select().from(auditLog).orderBy(auditLog.viewedAt)

  return (
    <main className="main-area" style={{ padding: 40 }}>
      <Logo />
      <Link href="/dashboard" className="text-button">Back to workspace</Link>
      <div style={{ marginTop: 24, marginBottom: 40 }}>
        <h1>Admin Control Panel</h1>
        <p className="muted">System oversight and reviewer access records.</p>
      </div>

      <section className="panel" style={{ marginBottom: 24 }}>
        <h3>Registered Users ({allUsers.length})</h3>
        <table style={{ width: '100%', marginTop: 12, borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Email</th>
              <th style={{ padding: 8 }}>Role</th>
              <th style={{ padding: 8 }}>Joined</th>
            </tr>
          </thead>
          <tbody>
            {allUsers.map((u) => (
              <tr key={u.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: 8 }}>{u.name}</td>
                <td style={{ padding: 8 }}>{u.email}</td>
                <td style={{ padding: 8 }}>
                  <span className={`status ${u.role === 'doctor' ? 'eligible' : u.role === 'admin' ? 'review' : ''}`}>
                    {u.role || 'pending'}
                  </span>
                </td>
                <td style={{ padding: 8, color: 'var(--muted)' }}>
                  {new Date(u.createdAt).toLocaleDateString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>

      <section className="panel">
        <h3>Reviewer access logs ({logs.length})</h3>
        <table style={{ width: '100%', marginTop: 12, borderCollapse: 'collapse', fontSize: 13 }}>
          <thead>
            <tr style={{ borderBottom: '1px solid var(--line)', textAlign: 'left' }}>
              <th style={{ padding: 8 }}>Log ID</th>
              <th style={{ padding: 8 }}>Doctor ID</th>
              <th style={{ padding: 8 }}>Patient ID</th>
              <th style={{ padding: 8 }}>Timestamp</th>
            </tr>
          </thead>
          <tbody>
            {logs.map((log) => (
              <tr key={log.id} style={{ borderBottom: '1px solid var(--line)' }}>
                <td style={{ padding: 8, fontFamily: 'monospace', color: 'var(--muted)' }}>{log.id.slice(0,8)}</td>
                <td style={{ padding: 8 }}>{log.doctorId}</td>
                <td style={{ padding: 8 }}>{log.patientId}</td>
                <td style={{ padding: 8, color: 'var(--muted)' }}>
                  {new Date(log.viewedAt).toLocaleString()}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </main>
  )
}
