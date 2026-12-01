"use client"

import { useCallback, useState } from "react"
import {
  motion,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { BRAND } from "@/config/site"
import {
  Dimension,
  DimensionExtensionLine,
  DimensionLine,
} from "@/components/dimension"
import { bitmapPath, textBitmap } from "@/registry/lib/pixel-font"

const SIZE = 24
const bitmap = textBitmap(BRAND.name)
const WIDTH = bitmap.width * SIZE
const HEIGHT = bitmap.height * SIZE
const PATH = bitmapPath(bitmap, SIZE, 1)

export function FooterWordmark() {
  const shouldReduceMotion = useReducedMotion()

  const pointer = useMotionValue(0.5)
  const x1 = useSpring(useTransform(pointer, [0, 1], [0, WIDTH]), {
    stiffness: 150,
    damping: 25,
  })

  return (
    <>
      <div className="screen-line-top screen-line-bottom after:z-1 after:bg-foreground/15">
        <div
          className="overflow-hidden"
          onMouseMove={(event) => {
            if (shouldReduceMotion) return
            const rect = event.currentTarget.getBoundingClientRect()
            pointer.set((event.clientX - rect.left) / rect.width)
          }}
          onMouseLeave={() => pointer.set(0.5)}
        >
          <div className="flex w-full items-center justify-center py-8">
            <svg
              className="container size-full"
              viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              role="img"
              aria-label={BRAND.name}
            >
              <defs>
                {/* Matches the glyph grid so the hatch meets every cell the
                    same way. */}
                <pattern
                  id="wordmark-hatch"
                  width="8"
                  height="8"
                  patternUnits="userSpaceOnUse"
                >
                  <path className="stroke-line" d="M-1 1l2-2M0 8l8-8M7 9l2-2" />
                </pattern>

                <motion.linearGradient
                  id="wordmark-gradient"
                  x1={x1}
                  y1="0"
                  x2={WIDTH / 2}
                  y2={HEIGHT * 1.75}
                  gradientUnits="userSpaceOnUse"
                >
                  <stop
                    offset="0.625"
                    stopColor="var(--foreground)"
                    stopOpacity="0"
                  />
                  <stop offset="1" stopColor="var(--foreground)" />
                </motion.linearGradient>
              </defs>

              <path d={PATH} fill="url(#wordmark-hatch)" />
              <path d={PATH} fill="url(#wordmark-gradient)" />
              <path d={PATH} className="stroke-foreground/15" />
            </svg>
          </div>
        </div>
      </div>

      <WordmarkWidth />
    </>
  )
}

function WordmarkWidth() {
  const [width, setWidth] = useState(WIDTH)

  const measureRef = useCallback((node: HTMLDivElement | null) => {
    if (!node) return

    const observer = new ResizeObserver(([entry]) => {
      setWidth(Math.round(entry.borderBoxSize[0].inlineSize))
    })
    observer.observe(node)

    return () => observer.disconnect()
  }, [])

  return (
    <Dimension ref={measureRef} className="relative container mx-auto h-8">
      <DimensionExtensionLine className="top-1 bottom-0 left-0" />
      <DimensionExtensionLine className="top-1 right-0 bottom-0" />

      <DimensionLine className="absolute inset-x-0 bottom-0">
        {width}
      </DimensionLine>
    </Dimension>
  )
}
