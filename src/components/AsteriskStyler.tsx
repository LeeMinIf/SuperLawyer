'use client'

import { useEffect } from 'react'

export function AsteriskStyler() {
  useEffect(() => {
    function styleAsterisks() {
      // Find all labels
      const labels = document.querySelectorAll('label')

      labels.forEach((label) => {
        // Skip if already processed
        if (label.hasAttribute('data-asterisk-styled')) return

        // Get the text content
        const text = label.innerHTML

        // Check if it contains an asterisk
        if (text.includes('*') && !text.includes('<span class="text-red-asterisk">')) {
          // Replace asterisks with red-colored spans
          const newHTML = text.replace(/\*/g, '<span class="text-red-asterisk">*</span>')
          label.innerHTML = newHTML
          label.setAttribute('data-asterisk-styled', 'true')
        }
      })
    }

    // Run on mount
    styleAsterisks()

    // Create observer for dynamic content
    const observer = new MutationObserver(() => {
      styleAsterisks()
    })

    // Observe the entire document for changes
    observer.observe(document.body, {
      childList: true,
      subtree: true,
    })

    // Cleanup
    return () => {
      observer.disconnect()
    }
  }, [])

  return null
}
