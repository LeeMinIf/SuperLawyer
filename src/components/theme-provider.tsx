"use client"

import * as React from "react"
<<<<<<< HEAD
import { ThemeProvider as NextThemesProvider } from "next-themes"

type ThemeProviderProps = React.ComponentProps<typeof NextThemesProvider>
=======
import { ThemeProvider as NextThemesProvider, type ThemeProviderProps } from "next-themes"
>>>>>>> 8e34604e690472477f8638f5c76f0a3fbdccb998

export function ThemeProvider({ children, ...props }: ThemeProviderProps) {
  return <NextThemesProvider {...props}>{children}</NextThemesProvider>
}
