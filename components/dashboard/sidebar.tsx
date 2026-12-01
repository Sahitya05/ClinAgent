'use client'

import { FlaskConical, LogOut, ShieldCheck, Users } from 'lucide-react'
import { useRouter, usePathname } from 'next/navigation'
import Link from 'next/link'
import { Logo } from '@/components/shared/logo'
import { authClient } from '@/lib/auth-client'
import type { AppUser } from '@/lib/types'

export function Sidebar({ user, role }: { user: AppUser, role: string | undefined }) {
  const router = useRouter()
  const pathname = usePathname()
  
  async function signOut() {
    await authClient.signOut()
    router.replace('/login')
    router.refresh()
  }

  return (
    <aside className="sidebar-wrap">
      <div className="sidebar">
        <Logo />
        <div className="workspace-chip">
          <span className="status-dot" />
          {role === 'doctor' ? 'Reviewer workspace' : role === 'admin' ? 'Admin console' : 'Patient workspace'}
        </div>

        <nav aria-label="Workspace navigation">
          <Link className={`nav-item ${pathname === '/dashboard' ? 'active' : ''}`} href="/dashboard"><FlaskConical size={18} /> Trial search</Link>
          {role === 'doctor' && <Link className={`nav-item ${pathname === '/dashboard/patients' ? 'active' : ''}`} href="/dashboard/patients"><Users size={18} /> Patient directory</Link>}
        </nav>

        {role === 'admin' && (
          <div style={{ marginTop: 20 }}>
            <button className="nav-item" onClick={() => router.push('/admin')}>
              <ShieldCheck size={18} />
              <span>Admin Panel</span>
            </button>
          </div>
        )}

        <div className="sidebar-bottom">

          <div className="security-card">
            <ShieldCheck size={18} />
            <div>
              <strong>Account protected</strong>
              <span>Server-side access controls</span>
            </div>
          </div>
          <button className="nav-item logout" onClick={signOut}>
            <LogOut size={18} />
            <span>Sign out</span>
          </button>
          <div className="profile-mini">
            <div className="avatar">{role === 'doctor' ? 'DR' : 'PT'}</div>
            <div>
              <strong>{user.name}</strong>
              <span>{role === 'doctor' ? 'Clinical reviewer' : 'Participant'}</span>
            </div>
          </div>
        </div>
      </div>
    </aside>
  )
}
