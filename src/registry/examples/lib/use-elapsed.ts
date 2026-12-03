"use client"

import { useEffect, useState } from "react"

/**
 * Milliseconds since mount, up to `end`, for demos that replay a scripted
 * story. Jumps straight to the end when the user prefers reduced motion.
 */
export function useElapsed(end: number, step = 100) {
  const [elapsed, setElapsed] = useState(0)

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      const request = requestAnimationFrame(() => setElapsed(end))
      return () => cancelAnimationFrame(request)
    }

    const startedAt = performance.now()
    const interval = setInterval(() => {
      const next = Math.min(end, performance.now() - startedAt)
      setElapsed(next)
      if (next >= end) clearInterval(interval)
    }, step)

    return () => clearInterval(interval)
  }, [end, step])

  return elapsed
}
