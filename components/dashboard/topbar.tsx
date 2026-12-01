'use client'

import { ArrowRight, LogOut } from 'lucide-react'
import Link from 'next/link'
import { useRouter } from 'next/navigation'
import { authClient } from '@/lib/auth-client'

export function Topbar({ role }: { role: string | undefined }) {
  const router = useRouter()
  return (
    <>
    <header className="topbar">
      <div>
        <div className="breadcrumb">
          ClinAgent <ArrowRight size={14} /> Secure workspace
        </div>
        <h2>
          {role === 'doctor'
            ? 'Review eligible participants'
            : 'Find trials for your condition'}
        </h2>
      </div>
      <div className="top-avatar">{role === 'doctor' ? 'DR' : 'PT'}</div>
    </header>
    <nav className="mobile-nav" aria-label="Mobile workspace navigation">
      <Link href="/dashboard">Trial search</Link>
      {role === 'doctor' && <Link href="/dashboard/patients">Patient directory</Link>}
      {role === 'admin' && <Link href="/admin">Admin panel</Link>}
      <button className="text-button" onClick={async () => { await authClient.signOut(); router.replace('/login'); router.refresh() }}><LogOut size={14} /> Sign out</button>
    </nav>
    </>
  )
}
