'use client'

import { HeartPulse } from 'lucide-react'

export function Logo() {
  return (
    <div className="brand">
      <div className="brand-mark">
        <HeartPulse size={20} />
      </div>
      <span>
        Clin<span>Agent</span>
      </span>
    </div>
  )
}
