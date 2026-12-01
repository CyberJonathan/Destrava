'use client'

import Image from 'next/image'
import { useEffect, useMemo, useRef } from 'react'
import type { Application } from '@/lib/schema'

const ICON_SLOT_WIDTH = 160
const ICON_GAP = 112
const MIN_GROUP_WIDTH = 2800
const TRACK_SPEED = 18
const MIN_SCALE = 0.65
const MAX_SCALE = 2.2

type AppIconMarqueeProps = {
  applications: Application[]
}

export default function AppIconMarquee({
  applications,
}: AppIconMarqueeProps) {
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
    const items = Array.from(
      visual.querySelectorAll<HTMLElement>('.app-marquee-item'),
    ).map((element) => ({
      element,
      diffuseLight: element.querySelector<HTMLElement>(
        '.app-marquee-light-diffuse',
      ),
      centralLight: element.querySelector<HTMLElement>(
        '.app-marquee-light-central',
      ),
    }))
    const itemHalfWidth = items[0]
      ? items[0].element.offsetWidth / 2
      : ICON_SLOT_WIDTH / 2
    let frame = 0

    const updateHighlights = (keepAnimating = true) => {
      const bounds = visual.getBoundingClientRect()
      const center = bounds.left + bounds.width / 2
      const edgeDistance = Math.max(1, bounds.width / 2 + itemHalfWidth)

      for (const { element, diffuseLight, centralLight } of items) {
        const rect = element.getBoundingClientRect()
        const distance = Math.abs(rect.left + rect.width / 2 - center)
        const proximity = Math.max(0, 1 - distance / edgeDistance)
        const emphasis = proximity ** 1.2
        const scale = MIN_SCALE + emphasis * (MAX_SCALE - MIN_SCALE)
        const opacity = 0.25 + emphasis * 0.75

        element.style.transform = `scale(${scale.toFixed(3)})`
        element.style.opacity = opacity.toFixed(3)
        if (diffuseLight) {
          const lightScale = 0.72 + emphasis * 0.5
          diffuseLight.style.opacity = (emphasis * 0.85).toFixed(2)
          diffuseLight.style.transform = `translateX(-50%) scale(${lightScale.toFixed(2)})`
        }
        if (centralLight) {
          const lightScale = 0.7 + emphasis * 0.6
          centralLight.style.opacity = (emphasis * 0.95).toFixed(2)
          centralLight.style.transform = `translateX(-50%) scale(${lightScale.toFixed(2)})`
        }
      }

      if (keepAnimating) {
        frame = window.requestAnimationFrame(() => updateHighlights())
      }
    }

    const setAnimationState = () => {
      window.cancelAnimationFrame(frame)
      frame = 0

      if (reduceMotion.matches) {
        updateHighlights(false)
      } else {
        frame = window.requestAnimationFrame(() => updateHighlights())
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
  }, [repeatedApplications.length])

  if (repeatedApplications.length === 0) return null

  return (
    <div className="app-marquee">
      <div
        ref={visualRef}
        className="app-marquee-visual"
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
                  style={{ position: 'relative' }}
                >
                  <span
                    className="app-marquee-light-diffuse"
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      bottom: '-22%',
                      left: '50%',
                      zIndex: 0,
                      width: '118%',
                      height: '34%',
                      transform: 'translateX(-50%)',
                      borderRadius: '50%',
                      background:
                        'radial-gradient(ellipse at center, rgba(16, 185, 129, 0.42) 0%, rgba(16, 185, 129, 0.22) 28%, rgba(16, 185, 129, 0.08) 56%, transparent 78%)',
                      filter: 'blur(20px)',
                      opacity: 0,
                      pointerEvents: 'none',
                    }}
                  />
                  <span
                    className="app-marquee-light-central"
                    aria-hidden="true"
                    style={{
                      position: 'absolute',
                      bottom: '-14%',
                      left: '50%',
                      zIndex: 0,
                      width: '56%',
                      height: '14%',
                      transform: 'translateX(-50%)',
                      borderRadius: '50%',
                      background:
                        'radial-gradient(ellipse at center, rgba(16, 185, 129, 0.72) 0%, rgba(16, 185, 129, 0.48) 30%, rgba(16, 185, 129, 0.12) 65%, transparent 100%)',
                      filter: 'blur(7px)',
                      opacity: 0,
                      pointerEvents: 'none',
                    }}
                  />
                  <span className="app-marquee-badge">
                    <Image
                      className="app-marquee-icon"
                      src={application.icon}
                      alt=""
                      width={128}
                      height={128}
                      loading="eager"
                      unoptimized
                      style={{ position: 'relative', zIndex: 1 }}
                    />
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
