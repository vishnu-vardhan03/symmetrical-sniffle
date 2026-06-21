'use client'

import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'

gsap.registerPlugin(ScrollTrigger)

export default function useScrollAnimation({
  progressRef,
  sectionCount,
  sectionSelectors = [],
  enabled = true,
}) {
  useEffect(() => {
    if (!enabled || !progressRef?.current || sectionCount < 2) return undefined

    const state = progressRef.current
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches

    if (reduce) {
      state.progress = 0
      state.targetProgress = 0
      return undefined
    }

    let stops = []
    let sectionStarts = []
    const edgeFormationSelectors = [
      '.pillars-section',
      '.ach-section',
      '.ach-growth',
      '.wcu-section',
      '.ctaf-cta-section',
    ]
    const getElements = () => sectionSelectors
      .map((selector) => document.querySelector(selector))
      .filter(Boolean)
      .slice(0, sectionCount)

    const measureStops = () => {
      const elements = getElements()
      sectionStarts = elements.map((element) => {
        const rect = element.getBoundingClientRect()
        return rect.top + window.scrollY
      })

      stops = elements.map((element, index) => {
        const rect = element.getBoundingClientRect()
        const start = sectionStarts[index]

        // The DNA pair must be complete before the Pillars heading reaches view.
        if (edgeFormationSelectors.includes(sectionSelectors[index])) {
          return start + Math.min(110, rect.height * 0.1)
        }

        return start + rect.height * 0.5
      })

      if (stops.length < sectionCount) {
        const maxScroll = document.documentElement.scrollHeight - window.innerHeight
        stops = Array.from({ length: sectionCount }, (_, index) => (
          (maxScroll / Math.max(1, sectionCount - 1)) * index
        ))
      }
    }

    const updateProgress = () => {
      const scrollPoint = window.scrollY + window.innerHeight * 0.5

      for (const selector of edgeFormationSelectors) {
        const sectionIndex = sectionSelectors.indexOf(selector)
        const nextSectionStart = sectionStarts[sectionIndex + 1]

        if (sectionIndex >= 0 && nextSectionStart) {
          const holdStart = stops[sectionIndex]
          const transitionStart = nextSectionStart - window.innerHeight * 0.16

          if (scrollPoint >= holdStart && scrollPoint < transitionStart) {
            state.targetProgress = sectionIndex
            return
          }

          if (scrollPoint >= transitionStart && scrollPoint < stops[sectionIndex + 1]) {
            const span = Math.max(1, stops[sectionIndex + 1] - transitionStart)
            state.targetProgress = sectionIndex + (scrollPoint - transitionStart) / span
            return
          }
        }
      }

      if (scrollPoint <= stops[0]) {
        state.targetProgress = 0
        return
      }

      for (let i = 0; i < stops.length - 1; i += 1) {
        if (scrollPoint >= stops[i] && scrollPoint <= stops[i + 1]) {
          const span = Math.max(1, stops[i + 1] - stops[i])
          state.targetProgress = i + (scrollPoint - stops[i]) / span
          return
        }
      }

      state.targetProgress = sectionCount - 1
    }

    measureStops()
    updateProgress()

    const trigger = ScrollTrigger.create({
      trigger: document.documentElement,
      start: 'top top',
      end: 'bottom bottom',
      invalidateOnRefresh: true,
      onRefresh: () => {
        measureStops()
        updateProgress()
      },
      onUpdate: updateProgress,
    })

    const refresh = () => ScrollTrigger.refresh()
    let measureFrame = 0
    const layoutObserver = new ResizeObserver(() => {
      cancelAnimationFrame(measureFrame)
      measureFrame = requestAnimationFrame(() => {
        measureStops()
        updateProgress()
      })
    })

    layoutObserver.observe(document.documentElement)
    window.addEventListener('load', refresh)
    refresh()

    return () => {
      window.removeEventListener('load', refresh)
      cancelAnimationFrame(measureFrame)
      layoutObserver.disconnect()
      trigger.kill()
    }
  }, [enabled, progressRef, sectionCount, sectionSelectors])
}
