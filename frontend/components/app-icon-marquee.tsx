'use client'

import { useEffect, useMemo, useRef, useState } from 'react'
import type { Application } from '@/lib/schema'

const ICON_SLOT_WIDTH = 64
const ICON_GAP = 72
const MIN_GROUP_WIDTH = 2200
const TRACK_SPEED = 42

type AppIconMarqueeProps = {
  applications: Application[]
}

function monogram(name: string): string {
  return name.replace(/\s+/g, '').slice(0, 2).toUpperCase()
}

export default function AppIconMarquee({
  applications,
}: AppIconMarqueeProps) {
  const [isPaused, setIsPaused] = useState(false)
  const visualRef = useRef<HTMLDivElement>(null)
  const groupRef = useRef<HTMLDivElement>(null)

  const repeatedApplications = useMemo(() => {
    if (applications.length === 0) return []

    const minimumItems = Math.ceil(
      MIN_GROUP_WIDTH / (ICON_SLOT_WIDTH + ICON_GAP),
    )
    const totalItems =
      Math.ceil(Math.max(applications.length, minimumItems) / applications.length) *
      applications.length

    return Array.from(
      { length: totalItems },
      (_, index) => applications[index % applications.length],
    )
  }, [applications])

  useEffect(() => {
    const visual = visualRef.current
    const group = groupRef.current
    if (!visual || !group || repeatedApplications.length === 0) return

    const reduceMotion = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    )
    const icons = Array.from(
      visual.querySelectorAll<HTMLElement>('.app-marquee-item'),
    ).map((element) => ({
      element,
      badge: element.querySelector<HTMLElement>('.app-marquee-badge'),
    }))
    let frame = 0

    const setStaticAppearance = () => {
      for (const { element, badge } of icons) {
        element.style.transform = 'scale(0.9)'
        element.style.opacity = '0.65'
        if (badge) {
          badge.style.borderColor = 'var(--color-border)'
          badge.style.backgroundColor = 'var(--color-surface)'
        }
      }
    }

    const updateHighlights = () => {
      const bounds = visual.getBoundingClientRect()
      const center = bounds.left + bounds.width / 2
      const edgeDistance = Math.max(1, bounds.width / 2 + ICON_SLOT_WIDTH / 2)

      for (const { element, badge } of icons) {
        const rect = element.getBoundingClientRect()
        const distance = Math.abs(rect.left + rect.width / 2 - center)
        const proximity = Math.max(0, 1 - distance / edgeDistance)
        const emphasis = proximity ** 1.2
        const scale = 0.7 + emphasis * 0.65
        const opacity = 0.3 + emphasis * 0.7

        element.style.transform = `scale(${scale.toFixed(3)})`
        element.style.opacity = opacity.toFixed(3)
        if (badge) {
          badge.style.borderColor = `rgba(16, 185, 129, ${(emphasis * 0.42).toFixed(3)})`
          badge.style.backgroundColor = `rgba(16, 185, 129, ${(emphasis * 0.08).toFixed(3)})`
        }
      }

      frame = window.requestAnimationFrame(updateHighlights)
    }

    const setAnimationState = () => {
      window.cancelAnimationFrame(frame)
      frame = 0

      if (reduceMotion.matches) {
        setStaticAppearance()
      } else if (!isPaused) {
        frame = window.requestAnimationFrame(updateHighlights)
      }
    }

    const resizeObserver = new ResizeObserver(() => {
      const groupWidth = group.getBoundingClientRect().width
      if (groupWidth > 0) {
        visual.style.setProperty(
          '--marquee-duration',
          `${groupWidth / TRACK_SPEED}s`,
        )
      }
    })

    resizeObserver.observe(group)
    reduceMotion.addEventListener('change', setAnimationState)
    setAnimationState()

    return () => {
      window.cancelAnimationFrame(frame)
      resizeObserver.disconnect()
      reduceMotion.removeEventListener('change', setAnimationState)
    }
  }, [isPaused, repeatedApplications.length])

  if (repeatedApplications.length === 0) return null

  return (
    <div className="app-marquee">
      <div className="app-marquee-toolbar">
        <button
          className="app-marquee-pause"
          type="button"
          onClick={() => setIsPaused((paused) => !paused)}
        >
          <span aria-hidden="true">{isPaused ? '▶' : 'Ⅱ'}</span>
          {isPaused ? 'Retomar movimento' : 'Pausar movimento'}
        </button>
      </div>
      <div
        ref={visualRef}
        className="app-marquee-visual"
        data-paused={isPaused}
        aria-hidden="true"
      >
        <div className="app-marquee-track">
          {[0, 1].map((groupIndex) => (
            <div
              className="app-marquee-group"
              key={`group-${groupIndex}`}
              ref={groupIndex === 0 ? groupRef : undefined}
            >
              {repeatedApplications.map((application, index) => (
                <span
                  className="app-marquee-item"
                  key={`${groupIndex}-${application.id}-${index}`}
                >
                  <span className="app-marquee-badge">
                    {monogram(application.shortName)}
                  </span>
                </span>
              ))}
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
