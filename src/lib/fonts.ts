import localFont from "next/font/local"
import { GeistSans } from "geist/font/sans"

import { cn } from "@/lib/utils"

const fontMono = localFont({
  src: "../assets/fonts/PaperMono[wght].woff2",
  display: "swap",
  variable: "--font-mono",
})

export const fontVariables = cn(
  GeistSans.variable,
  fontMono.variable,
  "[--font-sans:var(--font-geist-sans)]"
)
