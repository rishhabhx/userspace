import Link from "next/link"
import { ArrowRightIcon } from "lucide-react"

import { Button } from "@/components/ui/button"

export function NotFound() {
  return (
    <div className="grid min-h-[calc(100svh-var(--header-height))] place-items-center py-6">
      <section className="flex flex-col items-center gap-6">
        <h1 className="font-mono text-8xl font-medium">404</h1>
        <p className="font-mono text-sm text-muted-foreground">
          E404: no such file or directory
        </p>
        <Button
          variant="eink"
          nativeButton={false}
          render={
            <Link href="/">
              cd ~
              <ArrowRightIcon />
            </Link>
          }
        />
      </section>
    </div>
  )
}
