"use client"

import { useEffect, useId, useMemo, useRef } from "react"
import type { MotionValue } from "motion/react"
import {
  animate,
  motion,
  useInView,
  useMotionValue,
  useReducedMotion,
  useSpring,
  useTransform,
} from "motion/react"

import { metalClickSound } from "@/lib/soundcn/metal-click"
import { useSound } from "@/hooks/soundcn/use-sound"

import type { CellPaths } from "./isometric"
import { createIsometric } from "./isometric"
import type { Bitmap } from "./pixel-font"

const SPRING = { stiffness: 300, damping: 30, mass: 0.1 }

/**
 * A bitmap extruded into blocks. The edges light up towards the cursor, and a
 * press pushes the blocks down.
 */
export function IsometricBitmap({
  bitmap,
  guideColumns,
}: {
  bitmap: Bitmap
  guideColumns?: number[]
}) {
  const id = useId()
  const hatchId = `isometric-hatch-${id}`
  const glowId = `isometric-glow-${id}`

  const ref = useRef<SVGSVGElement>(null)

  const [play] = useSound(metalClickSound)

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(ref, { margin: "80px" })

  const { viewWidth, viewHeight, depth, guides, topFill, topOutline, cells } =
    useMemo(() => createIsometric(bitmap, guideColumns), [bitmap, guideColumns])

  const z = useMotionValue(depth)
  const fill = useTransform(z, topFill)
  const outline = useTransform(z, topOutline)

  const pointerX = useMotionValue(0.5)
  const pointerY = useMotionValue(0.5)
  const cx = useSpring(useTransform(pointerX, [0, 1], [0, viewWidth]), SPRING)
  const cy = useSpring(useTransform(pointerY, [0, 1], [0, viewHeight]), SPRING)

  useEffect(() => {
    if (
      shouldReduceMotion ||
      !isInView ||
      window.matchMedia("(hover: none)").matches
    ) {
      return
    }

    const handleMouseMove = (event: MouseEvent) => {
      pointerX.set(event.clientX / window.innerWidth)
      pointerY.set(event.clientY / window.innerHeight)
    }

    window.addEventListener("mousemove", handleMouseMove)
    return () => window.removeEventListener("mousemove", handleMouseMove)
  }, [shouldReduceMotion, isInView, pointerX, pointerY])

  const setDepth = (value: number) => {
    animate(
      z,
      value,
      shouldReduceMotion
        ? { duration: 0 }
        : { type: "spring", mass: 0.5, damping: 18, stiffness: 200 }
    )
  }

  return (
    <motion.svg
      ref={ref}
      className="h-auto w-full touch-manipulation overflow-visible [--hatch:color-mix(in_oklab,var(--foreground)_48%,var(--background))] [--stroke:color-mix(in_oklab,var(--foreground)_32%,var(--background))]"
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      onTapStart={() => setDepth(depth * 0.4)}
      onTap={() => {
        setDepth(depth)
        play()
      }}
      onTapCancel={() => setDepth(depth)}
    >
      <defs>
        <pattern
          id={hatchId}
          width="4"
          height="4"
          patternUnits="userSpaceOnUse"
        >
          <path
            d="M-1 1l2 -2M0 4l4 -4M3 5l2 -2"
            stroke="var(--hatch)"
            strokeWidth="0.75"
          />
        </pattern>

        <motion.radialGradient
          id={glowId}
          cx={cx}
          cy={cy}
          r="200"
          gradientUnits="userSpaceOnUse"
        >
          <stop
            className="dark:[stop-color:#fff]"
            stopColor="var(--color-zinc-700)"
          />
          <stop
            className="dark:[stop-color:var(--color-zinc-600)]"
            offset="1"
            stopColor="var(--color-zinc-400)"
            stopOpacity="0"
          />
        </motion.radialGradient>
      </defs>

      {guides && (
        <path className="stroke-line" d={guides} strokeDasharray="4 2" />
      )}

      <g strokeLinejoin="round" strokeLinecap="round">
        {cells.map((cell) => (
          <Sides key={cell.key} cell={cell} z={z} glowId={glowId} />
        ))}

        <motion.path className="fill-background" d={fill} />
        <motion.path d={fill} fill={`url(#${hatchId})`} />
        <motion.path d={outline} stroke="var(--stroke)" />
        <motion.path d={outline} stroke={`url(#${glowId})`} />
      </g>
    </motion.svg>
  )
}

function Sides({
  cell,
  z,
  glowId,
}: {
  cell: CellPaths
  z: MotionValue<number>
  glowId: string
}) {
  const fill = useTransform(z, cell.sideFill)
  const edges = useTransform(z, cell.sideEdges)

  return (
    <>
      <motion.path className="fill-background" d={fill} />
      <motion.path d={edges} stroke="var(--stroke)" />
      <motion.path d={edges} stroke={`url(#${glowId})`} />
    </>
  )
}
