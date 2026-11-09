"use client"

import { useEffect, useId, useRef } from "react"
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

import { MARK_BITMAP } from "./mark"
import type { Cell } from "./pixel-font"

const UNIT = 44
const DEPTH = 34
const PRESSED_DEPTH = 14
const PADDING = 1

const COS = Math.cos(Math.PI / 6)
const SIN = Math.sin(Math.PI / 6)

const { cells, width, height } = MARK_BITMAP

const OFFSET_X = height * UNIT * COS + PADDING
const VIEW_WIDTH = Math.ceil((width + height) * UNIT * COS + PADDING * 2)
const VIEW_HEIGHT = Math.ceil(
  (width + height) * UNIT * SIN + DEPTH + PADDING * 2
)

/** Projects a point on the mark's plane; `z` is the height above the ground. */
function project(x: number, y: number, z: number) {
  const px = (x - y) * UNIT * COS + OFFSET_X
  const py = (x + y) * UNIT * SIN + DEPTH - z + PADDING
  return `${px.toFixed(2)} ${py.toFixed(2)}`
}

const polygon = (...points: string[]) => `M${points.join("L")}Z`

function topPath({ x, y }: Cell, z: number) {
  return polygon(
    project(x, y, z),
    project(x + 1, y, z),
    project(x + 1, y + 1, z),
    project(x, y + 1, z)
  )
}

const isLit = (x: number, y: number) =>
  cells.some((cell) => cell.x === x && cell.y === y)

/** The two faces towards the viewer, skipping those hidden by a neighbour. */
function sidePath({ x, y }: Cell, z: number) {
  const right = isLit(x + 1, y)
    ? ""
    : polygon(
        project(x + 1, y, z),
        project(x + 1, y + 1, z),
        project(x + 1, y + 1, 0),
        project(x + 1, y, 0)
      )
  const left = isLit(x, y + 1)
    ? ""
    : polygon(
        project(x, y + 1, z),
        project(x + 1, y + 1, z),
        project(x + 1, y + 1, 0),
        project(x, y + 1, 0)
      )

  return right + left
}

// Painter's order: cells further from the viewer are drawn first.
const SORTED_CELLS = cells.toSorted((a, b) => a.x + a.y - (b.x + b.y))

export function BrandMarkIsometric() {
  const id = useId()
  const hatchId = `mark-hatch-${id}`
  const glowId = `mark-glow-${id}`

  const ref = useRef<SVGSVGElement>(null)

  const [play] = useSound(metalClickSound)

  const shouldReduceMotion = useReducedMotion()
  const isInView = useInView(ref, { margin: "80px" })

  const z = useMotionValue(DEPTH)
  const tops = useTransform(z, (value) =>
    SORTED_CELLS.map((cell) => topPath(cell, value)).join("")
  )

  const pointerX = useMotionValue(0.5)
  const pointerY = useMotionValue(0.5)
  const spring = { stiffness: 300, damping: 30, mass: 0.1 }
  const cx = useSpring(useTransform(pointerX, [0, 1], [0, VIEW_WIDTH]), spring)
  const cy = useSpring(useTransform(pointerY, [0, 1], [0, VIEW_HEIGHT]), spring)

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
      className="h-auto w-full touch-manipulation overflow-visible [--hatch:color-mix(in_oklab,var(--foreground)_12%,var(--background))] [--stroke:color-mix(in_oklab,var(--foreground)_16%,var(--background))]"
      viewBox={`0 0 ${VIEW_WIDTH} ${VIEW_HEIGHT}`}
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden
      onTapStart={() => setDepth(PRESSED_DEPTH)}
      onTap={() => {
        setDepth(DEPTH)
        play()
      }}
      onTapCancel={() => setDepth(DEPTH)}
    >
      <defs>
        <pattern
          id={hatchId}
          width="10"
          height="10"
          patternUnits="userSpaceOnUse"
        >
          <path d="M-1 1l2 -2M0 10l10 -10M9 11l2 -2" stroke="var(--hatch)" />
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

      <g strokeLinejoin="round">
        {SORTED_CELLS.map((cell) => (
          <Side key={`${cell.x}-${cell.y}`} cell={cell} z={z} glowId={glowId} />
        ))}

        <motion.path className="fill-background" d={tops} />
        <motion.path d={tops} fill={`url(#${hatchId})`} />
        <motion.path d={tops} stroke="var(--stroke)" />
        <motion.path d={tops} stroke={`url(#${glowId})`} />
      </g>
    </motion.svg>
  )
}

function Side({
  cell,
  z,
  glowId,
}: {
  cell: Cell
  z: MotionValue<number>
  glowId: string
}) {
  const d = useTransform(z, (value) => sidePath(cell, value))

  return (
    <>
      <motion.path className="fill-background" d={d} stroke="var(--stroke)" />
      <motion.path d={d} stroke={`url(#${glowId})`} />
    </>
  )
}
