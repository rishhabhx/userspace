import { PixelText } from "@/registry/components/pixel-text"

export default function PixelTextDemo() {
  return (
    <div className="flex w-full max-w-sm flex-col gap-8">
      <PixelText text="hello" aria-label="hello" />
      <PixelText
        className="text-muted-foreground"
        text="v1.0.0"
        gap={1.5}
        aria-label="v1.0.0"
      />
    </div>
  )
}
