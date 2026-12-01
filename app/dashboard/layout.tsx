import { redirect } from 'next/navigation'
import { getAuthContext } from '@/lib/session'
import { Sidebar } from '@/components/dashboard/sidebar'
import { Topbar } from '@/components/dashboard/topbar'

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const auth = await getAuthContext()
  
  if (!auth) {
    redirect('/login')
  }

  return (
    <div className="app-shell">
      <Sidebar user={auth.user} role={auth.profile?.role} />
      <main className="main-area">
        <Topbar role={auth.profile?.role} />
        <div className="content">
          {children}
        </div>
      </main>
    </div>
  )
}
