"use client"

import { Button } from "@/components/ui/button"

export function ClearAllFormButton() {
  const handleClearAll = () => {
    // Clear localStorage
    if (typeof window !== 'undefined') {
      localStorage.removeItem('frontDeskIntakeForm')

      // Dispatch custom event to notify form to reset
      window.dispatchEvent(new Event('clear-all-form'))
    }
  }

  return (
    <Button
      type="button"
      variant="outline"
      size="sm"
      onClick={handleClearAll}
      className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
    >
      Clear All
    </Button>
  )
}
