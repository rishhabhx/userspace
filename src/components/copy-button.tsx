"use client"

import type { CopyButtonProps } from "@/components/primitives/copy-button"
import { CopyButton as CopyButtonPrimitive } from "@/components/primitives/copy-button"

export function CopyButton({ size = "icon-sm", ...props }: CopyButtonProps) {
  return <CopyButtonPrimitive variant="secondary" size={size} {...props} />
}
