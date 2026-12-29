// The app's one provider root. theme.css reads data-theme on <html>, so the
// color scheme is a single attribute; no theme provider is needed. The root
// also holds the one TooltipProvider and Toaster, so screens add neither.
import { useLayoutEffect, type ReactNode } from "react"
import { Toaster } from "@/components/ui/sonner"
import { TooltipProvider } from "@/components/ui/tooltip"
import { baseScheme, ColorSchemeContext, type ColorScheme } from "./colorScheme"

export function AppRoot({ children, colorScheme = "light" }: { children: ReactNode; colorScheme?: ColorScheme }) {
  useLayoutEffect(() => {
    const root = document.documentElement
    root.dataset.theme = colorScheme
    root.style.colorScheme = baseScheme(colorScheme)
  }, [colorScheme])
  return (
    <ColorSchemeContext.Provider value={colorScheme}>
      <TooltipProvider>
        {children}
        <Toaster theme={baseScheme(colorScheme)} />
      </TooltipProvider>
    </ColorSchemeContext.Provider>
  )
}
