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

import { cn } from "@/lib/utils"
import type { CellPaths } from "@/registry/lib/isometric"
import { createIsometric } from "@/registry/lib/isometric"
import { glyphColumn, textBitmap } from "@/registry/lib/pixel-font"

const SPRING = { stiffness: 300, damping: 30, mass: 0.1 }

export type IsometricTextProps = {
  /** Letters, digits, dashes, periods and spaces. */
  text: string
  /** Indexes of letters to run dashed guide lines through. */
  guides?: number[]
  /** Called after the blocks are pressed, for example to play a sound. */
  onPress?: () => void
  className?: string
}

/**
 * Text extruded into blocks. The edges light up towards the cursor, and a press
 * pushes the blocks down. Decorative: name the thing elsewhere on the page.
 */
export function IsometricText({
  text,
  guides,
  onPress,
  className,
}: IsometricTextProps) {
  const id = useId()
  const hatchId = `isometric-hatch-${id}`
  const glowId = `isometric-glow-${id}`

  const ref = useRef<SVGSVGElement>(null)

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(ref, { margin: "80px" })

  const shape = useMemo(
    () => createIsometric(textBitmap(text), guides?.map(glyphColumn)),
    [text, guides]
  )
  const { viewWidth, viewHeight, depth, topFill, topOutline, cells } = shape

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
      className={cn(
        "h-auto w-full touch-manipulation overflow-visible [--hatch:color-mix(in_oklab,var(--foreground)_48%,var(--background))] [--stroke:color-mix(in_oklab,var(--foreground)_32%,var(--background))]",
        className
      )}
      viewBox={`0 0 ${viewWidth} ${viewHeight}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      onTapStart={() => setDepth(depth * 0.4)}
      onTap={() => {
        setDepth(depth)
        onPress?.()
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
          <stop stopColor="var(--foreground)" />
          <stop offset="1" stopColor="var(--foreground)" stopOpacity="0" />
        </motion.radialGradient>
      </defs>

      {shape.guides && (
        <path
          className="stroke-border"
          d={shape.guides}
          strokeDasharray="4 2"
        />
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
