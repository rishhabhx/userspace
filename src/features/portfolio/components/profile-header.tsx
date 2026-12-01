import { BRAND } from "@/config/site"
import { IsometricBitmap } from "@/components/brand/isometric-bitmap"
import { glyphColumn, textBitmap } from "@/components/brand/pixel-font"
import { PixelText } from "@/components/brand/pixel-text"
import { USER } from "@/features/portfolio/data/user"

import { DiameterDimension } from "./diameter-dimension"
import { ProfileTaglines } from "./profile-taglines"

const WORD_COLUMNS = BRAND.words.map((_, index) =>
  glyphColumn(BRAND.words.slice(0, index).join("").length)
)

export function ProfileHeader() {
  return (
    <div className="screen-line-top screen-line-bottom grid grid-cols-[auto_1fr] grid-rows-[1fr_auto] overflow-y-clip border-x border-x-line after:z-1">
      <figure className="relative col-span-2 flex justify-center px-2 py-4 sm:col-span-1 sm:col-start-2 sm:px-8 sm:py-5">
        <div className="w-full max-w-xl">
          <IsometricBitmap
            bitmap={textBitmap(BRAND.name)}
            guideColumns={WORD_COLUMNS}
          />
        </div>
      </figure>

      <div className="flex flex-col sm:row-span-2 sm:row-start-1">
        <div className="screen-line-top mt-auto shrink-0 border-r border-line">
          <div className="-mx-px my-0 flex outline-none">
            <div className="relative z-10 flex size-30 items-center justify-center rounded-full bg-background dot-grid min-[24rem]:size-32 sm:size-40">
              <PixelText
                text={`${USER.firstName[0]}${USER.lastName[0]}`}
                className="w-1/2"
              />
              <div className="pointer-events-none absolute inset-0 rounded-[inherit] inset-ring-1 inset-ring-foreground dark:inset-ring-foreground/20" />

              {/* The label assumes size-40 (sm+); the gutter fits it from lg. */}
              <DiameterDimension
                className="-z-1 hidden lg:block"
                diameter={160}
              />
            </div>
          </div>
        </div>
      </div>

      <div className="flex flex-col">
        <div className="z-1 mt-auto border-t border-line">
          <div className="flex -translate-x-px items-center gap-2 pl-4">
            <h1 className="-translate-y-px text-3xl/none font-medium tracking-tight">
              {USER.displayName}
            </h1>
          </div>

          <ProfileTaglines className="h-12.5 border-t border-line py-1 pl-4 sm:h-9">
            {USER.taglines}
          </ProfileTaglines>
        </div>
      </div>
    </div>
  )
}
