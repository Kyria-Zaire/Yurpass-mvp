'use client'

import React, { useRef, useEffect } from 'react'
import { useSwipeable } from 'react-swipeable'

interface SwipeContainerProps {
  children: React.ReactNode
  onSwipedUp?: () => void
  onSwipedDown?: () => void
  onSwipedLeft?: () => void
  onSwipedRight?: () => void
  className?: string
  trackMouse?: boolean
  delta?: number
}

export default function SwipeContainer({
  children,
  onSwipedUp,
  onSwipedDown,
  onSwipedLeft,
  onSwipedRight,
  className = '',
  trackMouse = true,
  delta = 30,
}: SwipeContainerProps) {
  const containerRef = useRef<HTMLDivElement>(null)

  // Swipe tactile / souris
  const handlers = useSwipeable({
    onSwipedUp: () => onSwipedUp?.(),
    onSwipedDown: () => onSwipedDown?.(),
    onSwipedLeft: () => onSwipedLeft?.(),
    onSwipedRight: () => onSwipedRight?.(),
    trackMouse,
    delta,
    preventScrollOnSwipe: true,
  })

  // Swipe clavier
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.target && ['INPUT', 'TEXTAREA'].includes((e.target as HTMLElement).tagName)) return

      switch (e.key) {
        case 'ArrowUp': onSwipedUp?.(); break
        case 'ArrowDown': onSwipedDown?.(); break
        case 'ArrowLeft': onSwipedLeft?.(); break
        case 'ArrowRight': case ' ': onSwipedRight?.(); break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [onSwipedUp, onSwipedDown, onSwipedLeft, onSwipedRight])

  // Swipe molette
  useEffect(() => {
    const handleWheel = (e: WheelEvent) => {
      if (Math.abs(e.deltaY) < 30) return
      e.preventDefault()
      e.deltaY > 0 ? onSwipedUp?.() : onSwipedDown?.()
    }

    const container = containerRef.current
    container?.addEventListener('wheel', handleWheel, { passive: false })
    return () => container?.removeEventListener('wheel', handleWheel)
  }, [onSwipedUp, onSwipedDown])

  return (
    <div
      ref={containerRef}
      {...handlers}
      className={`relative w-full h-full select-none ${className}`}
    >
      {children}

      {/* Indicateurs visuels */}
      <div className="hidden md:block absolute top-4 right-4 bg-black/50 backdrop-blur-sm px-3 py-2 rounded-lg text-white text-xs z-10">
        <div className="space-y-1">
          <div>🖱️ Drag ou scroll</div>
          <div>⌨️ ↑↓←→ ou espace</div>
        </div>
      </div>

      <div className="md:hidden absolute top-4 left-1/2 transform -translate-x-1/2 bg-black/50 backdrop-blur-sm px-3 py-1 rounded-full text-white text-xs z-10">
        👆 Swipe pour naviguer
      </div>
    </div>
  )
}
