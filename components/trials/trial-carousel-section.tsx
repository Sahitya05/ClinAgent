'use client'

import { Sparkles } from 'lucide-react'
import { Trial } from '@/lib/types'
import MagneticCarousel from '@/components/originkit/ui/magneticcarousel'

export function TrialCarouselSection({ trials }: { trials: Trial[] }) {
  const carouselImages = trials.slice(0, 8).map((t, i) => {
    const gradients = [
      'linear-gradient(135deg, #C9895F 0%, #F7C95E 100%)',
      'linear-gradient(135deg, #858A72 0%, #A7A88D 100%)',
      'linear-gradient(135deg, #A88E79 0%, #C9895F 100%)',
      'linear-gradient(135deg, #F7C95E 0%, #F2E4B5 100%)',
      'linear-gradient(135deg, #A7A88D 0%, #858A72 100%)',
      'linear-gradient(135deg, #C9895F 0%, #A88E79 100%)',
      'linear-gradient(135deg, #858A72 0%, #F7C95E 100%)',
      'linear-gradient(135deg, #A88E79 0%, #A7A88D 100%)',
    ]
    return { src: '', gradient: gradients[i % gradients.length], trial: t }
  })

  return (
    <div className="carousel-section">
      <div className="eyebrow" style={{ marginBottom: 6 }}>
        <Sparkles size={12} style={{ display: 'inline', marginRight: 6 }} />
        EXPLORE STUDIES — MAGNETIC CAROUSEL
      </div>
      <h2 style={{ marginTop: 4, marginBottom: 20 }}>Browse with precision</h2>

      <div style={{ height: 440, position: 'relative', overflow: 'visible' }}>
        <MagneticCarousel
          images={carouselImages.map((item) => ({ src: item.trial.id ? '' : '' }))}
          collapsedWidth={110}
          hoverWidth={220}
          collapsedHeight={360}
          hoverHeight={420}
          openSize={580}
          gap={14}
          influence={220}
          blur={2}
          transition={{ type: 'tween', duration: 0.35, ease: 'easeInOut' }}
          style={{ padding: '20px 0' }}
        />
        <div
          style={{
            position: 'absolute',
            bottom: 16,
            left: 0,
            right: 0,
            display: 'flex',
            justifyContent: 'center',
            gap: 14,
            pointerEvents: 'none',
          }}
        >
          {carouselImages.slice(0, 6).map((item, idx) => (
            <div
              key={idx}
              style={{
                width: 110,
                fontSize: 9,
                color: 'var(--muted)',
                textAlign: 'center',
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                flex: 'none',
              }}
            >
              {item.trial.id}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
