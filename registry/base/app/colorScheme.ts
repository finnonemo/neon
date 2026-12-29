import { createContext, useContext } from "react"

/** Core's four themes. Ash (mid grey), Onyx (dark grey) and Dark (black) are all dark. */
export type ColorScheme = "light" | "ash" | "onyx" | "dark"
/** Which of the two a theme is, for what knows only light and dark: the browser's color-scheme, a logo, a toast. */
export const baseScheme = (scheme: ColorScheme) => (scheme === "light" ? "light" : "dark")
export const ColorSchemeContext = createContext<ColorScheme>("light")
/** The active color scheme, for the rare component that must branch on it. */
export const useColorScheme = () => useContext(ColorSchemeContext)
