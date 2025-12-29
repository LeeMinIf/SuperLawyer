"use client"

import * as React from "react"
import { Moon, Sun } from "lucide-react"
import { useTheme } from "next-themes"

import { Button } from "@/components/ui/button"

export function ThemeToggle() {
  const { theme, setTheme } = useTheme()
  const [mounted, setMounted] = React.useState(false)

  // Avoid hydration mismatch
  React.useEffect(() => {
    setMounted(true)
  }, [])

  if (!mounted) {
    return (
      <Button variant="outline" size="icon" className="w-9 h-9 cursor-pointer transition-all duration-200 hover:scale-110 hover:bg-primary hover:text-primary-foreground hover:border-primary">
        <Sun className="h-4 w-4" />
      </Button>
    )
  }

  return (
    <Button
      variant="outline"
      size="icon"
      onClick={() => setTheme(theme === "light" ? "dark" : "light")}
      className="w-9 h-9 cursor-pointer transition-all duration-200 hover:scale-110 hover:bg-primary hover:text-primary-foreground hover:border-primary"
    >
      {theme === "light" ? (
        <Moon className="h-4 w-4 transition-transform duration-200 hover:rotate-12" />
      ) : (
        <Sun className="h-4 w-4 transition-transform duration-200 hover:rotate-12" />
      )}
      <span className="sr-only">Toggle theme</span>
    </Button>
  )
}
