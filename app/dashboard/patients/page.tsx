import { redirect } from 'next/navigation'
import { getAuthContext } from '@/lib/session'
import { PatientDirectory } from '@/components/dashboard/patient-directory'

export default async function PatientsPage() {
  const auth = await getAuthContext()
  
  if (!auth) {
    redirect('/login')
  }

  if (auth.profile?.role !== 'doctor') {
    redirect('/dashboard') // redirect patients away
  }

  return (
    <PatientDirectory />
  )
}
