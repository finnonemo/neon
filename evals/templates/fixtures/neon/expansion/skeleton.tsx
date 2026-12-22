// skeleton, Neon only: Core has no Skeleton doc yet, so there is no CDS or Core
// baseline to measure it against. One default line (Core's 80 × 8 Skeleton line),
// one the app shapes (a circle and a wide bar), set in a region marked busy. The pulse is
// paused from mount, as the spinner's spin is, so the specs that wait for animations to end
// are not held by it; the checks read the animation's name, not its progress.
import { Skeleton } from "@/components/ui/skeleton"
import { Hook } from "../Hook"

const paused = { animationPlayState: "paused" } as const

export default function SkeletonSection() {
  return (
    <div className="flex flex-col gap-4">
      <Hook name="skeleton-default">
        <Skeleton style={paused} />
      </Hook>
      <Hook name="skeleton-shaped">
        <div aria-busy="true" className="flex items-center gap-3">
          <Skeleton className="size-12 rounded-full" style={paused} />
          <Skeleton className="h-3 w-48" style={paused} />
        </div>
      </Hook>
    </div>
  )
}
