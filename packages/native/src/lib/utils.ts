import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

// Teaches tailwind-merge the text sizes and shadows Kaiwen adds, so they conflict correctly.
const merge = extendTailwindMerge({
  extend: { theme: { text: ["2xs", "md"], shadow: ["floating", "dialog"] } },
})

export function cn(...inputs: ClassValue[]) {
  return merge(clsx(inputs))
}
