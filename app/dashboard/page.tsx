import { redirect } from 'next/navigation'
import { getAuthContext } from '@/lib/session'
import { TrialSearch } from '@/components/dashboard/trial-search'
import Link from 'next/link'
import { ArrowRight } from 'lucide-react'

export default async function DashboardPage() {
  const auth = await getAuthContext()
  
  if (!auth) {
    redirect('/login')
  }

  return (
    <>
      {auth.profile?.role === 'doctor' && (
        <div className="panel" style={{ marginBottom: 16 }}>
          <h3>Review patient matches</h3>
          <p className="muted" style={{ marginBottom: 12 }}>
            Switch to the Consented Patient Directory to review matches and save your shortlists.
          </p>
          <Link href="/dashboard/patients" className="primary-button inline-flex">
            Go to Patient Directory <ArrowRight size={16} style={{ marginLeft: 4 }} />
          </Link>
        </div>
      )}
      <TrialSearch user={auth.user} profile={auth.profile} />
    </>
  )
}
