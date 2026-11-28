import type { Metadata } from "next"

import { RegistryCommandAnimated } from "@/components/registry-command-animated"
import { components } from "@/registry/components/_registry"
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

      {components.length > 0 && (
        <div className="screen-line-top screen-line-bottom">
          <RegistryCommandAnimated />
        </div>
      )}

      <div className="h-4" />
      <div className="screen-line-bottom h-px" />
    </SectionIndex>
  )
}
