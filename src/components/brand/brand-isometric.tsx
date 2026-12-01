"use client"

import { BRAND } from "@/config/site"
import { metalClickSound } from "@/lib/soundcn/metal-click"
import { useSound } from "@/hooks/soundcn/use-sound"
import { IsometricText } from "@/registry/components/isometric-text"

/** The first letter of each word. */
const WORD_STARTS = BRAND.words.map(
  (_, index) => BRAND.words.slice(0, index).join("").length
)

export function BrandIsometric() {
  const [play] = useSound(metalClickSound)

  return <IsometricText text={BRAND.name} guides={WORD_STARTS} onPress={play} />
}
