import type { Metadata } from "next"
import { publishedItems } from "@/registry"

import { RegistryCommandAnimated } from "@/components/registry-command-animated"
import { RegistryKinds } from "@/features/doc/components/registry-kinds"
import {
  getSectionMetadata,
  SectionIndex,
} from "@/features/doc/components/section-index"

import { ComponentBenefits } from "./component-benefits"

export const metadata: Metadata = getSectionMetadata("components")

export default function Page() {
  return (
    <SectionIndex section="components">
      <ComponentBenefits />

      <div className="h-4" />

      {publishedItems.length > 0 && (
        <div className="screen-line-top screen-line-bottom">
          <RegistryCommandAnimated />
        </div>
      )}

      <div className="h-4" />

      <RegistryKinds />

      <div className="h-4" />
      <div className="screen-line-bottom h-px" />
    </SectionIndex>
  )
}
