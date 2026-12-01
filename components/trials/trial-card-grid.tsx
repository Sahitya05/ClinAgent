'use client'

import Link from 'next/link'
import { Activity, ExternalLink, MapPin } from 'lucide-react'
import { Trial } from '@/lib/types'
import { motion, Variants } from 'framer-motion'

const container: Variants = {
  hidden: { opacity: 0 },
  show: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
}

const item: Variants = {
  hidden: { opacity: 0, y: 15 },
  show: { opacity: 1, y: 0, transition: { type: 'spring', stiffness: 300, damping: 24 } },
  hover: {
    y: -4,
    boxShadow: '0 16px 36px rgba(133,138,114,0.2)',
    transition: { type: 'spring', stiffness: 400, damping: 25 },
  },
}



export function TrialCardGrid({ trials, patientId, onShortlist }: { trials: Trial[]; patientId?: string; onShortlist?: (trial: Trial) => void }) {
  return (
    <motion.div 
      className="patient-trials"
      variants={container}
      initial="hidden"
      animate="show"
    >
      {trials.map((t) => (
        <motion.article
          variants={item}
          className={`patient-trial ${t.matchLevel === 'unlikely' ? 'unavailable' : ''}`}
          key={t.id}
          whileHover="hover"
        >
          <div className="trial-card-top">

            <span className="trial-id">{t.id}</span>
            <span className={`status ${t.matchLevel === 'promising' ? 'eligible' : t.matchLevel === 'unlikely' ? 'review' : 'review'}`}>
              {t.status.replaceAll('_', ' ')}
            </span>
          </div>
          <div className="big-score">
            {t.matchScore ?? '—'}
            <small>{t.matchLevel || 'review'} · match score</small>
          </div>
          <h3>{t.title}</h3>
          <p>{t.phase}</p>
          <div className="reason">
            <Activity size={15} />
            {t.matchReason || 'Age and site signals need clinical review against official criteria.'}
          </div>
          <div className="trial-meta">
            <MapPin size={14} /> {t.location}
          </div>
          <div className="patient-trial-actions">
            <Link className="primary-button" href={`/trials/${t.id}${patientId ? `?patientId=${encodeURIComponent(patientId)}` : ''}`}>
              Open study details
            </Link>
            <a className="outline-button" href={t.url} target="_blank" rel="noreferrer">
              Registry <ExternalLink size={15} />
            </a>
            {onShortlist && <button className="outline-button" onClick={() => onShortlist(t)}>Save to shortlist</button>}
          </div>
        </motion.article>
      ))}
    </motion.div>
  )
}

