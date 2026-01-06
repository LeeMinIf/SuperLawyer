"use client"

/**
 * Client Autocomplete Component
 * Shows dropdown suggestions as user types NRIC
 * Supports keyboard navigation and click selection
 */

import { useState, useEffect, useRef, useCallback } from "react"
import { Input } from "@/components/ui/input"
import { Loader2, User, Check } from "lucide-react"
import { cn } from "@/lib/utils"

interface Client {
  id: number
  name: string
  nric: string
  phone: string
  email: string
  address: string
}

interface ClientAutocompleteProps {
  value: string
  onChange: (value: string) => void
  onClientSelect?: (client: Client) => void
  placeholder?: string
  disabled?: boolean
  maxLength?: number
}

export function ClientAutocomplete({
  value,
  onChange,
  onClientSelect,
  placeholder = "012110-10-0276",
  disabled = false,
  maxLength = 14,
}: ClientAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<Client[]>([])
  const [isLoading, setIsLoading] = useState(false)
  const [isOpen, setIsOpen] = useState(false)
  const [selectedIndex, setSelectedIndex] = useState(-1)
  const searchTimeoutRef = useRef<NodeJS.Timeout | null>(null)
  const containerRef = useRef<HTMLDivElement>(null)
  const inputRef = useRef<HTMLInputElement>(null)

  // Auto-format NRIC as user types
  const formatNRIC = (input: string): string => {
    let value = input.replace(/\D/g, '') // Remove non-digits

    if (value.length > 6) {
      value = value.slice(0, 6) + '-' + value.slice(6)
    }
    if (value.length > 9) {
      value = value.slice(0, 9) + '-' + value.slice(9)
    }
    if (value.length > 14) {
      value = value.slice(0, 14)
    }

    return value
  }

  // Search for clients (debounced)
  const searchClients = useCallback(async (nric: string) => {
    // Clear previous timeout
    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current)
    }

    // Only search if at least 3 characters
    if (nric.replace(/\D/g, '').length < 3) {
      setSuggestions([])
      setIsOpen(false)
      return
    }

    // Debounce by 300ms
    searchTimeoutRef.current = setTimeout(async () => {
      try {
        setIsLoading(true)

        const response = await fetch(`/api/clients/search?nric=${encodeURIComponent(nric)}`)
        const result = await response.json()

        if (result.success && result.data) {
          setSuggestions(result.data)
          setIsOpen(result.data.length > 0)
          setSelectedIndex(-1)
        } else {
          setSuggestions([])
          setIsOpen(false)
        }
      } catch (error) {
        console.error('Error searching clients:', error)
        setSuggestions([])
        setIsOpen(false)
      } finally {
        setIsLoading(false)
      }
    }, 300)
  }, [])

  // Handle input change
  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const formatted = formatNRIC(e.target.value)
    onChange(formatted)
    searchClients(formatted)
  }

  // Handle client selection
  const selectClient = (client: Client) => {
    onChange(client.nric)
    setSuggestions([])
    setIsOpen(false)
    onClientSelect?.(client)
  }

  // Handle keyboard navigation
  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (!isOpen || suggestions.length === 0) return

    switch (e.key) {
      case 'ArrowDown':
        e.preventDefault()
        setSelectedIndex((prev) =>
          prev < suggestions.length - 1 ? prev + 1 : prev
        )
        break
      case 'ArrowUp':
        e.preventDefault()
        setSelectedIndex((prev) => (prev > 0 ? prev - 1 : -1))
        break
      case 'Enter':
        e.preventDefault()
        if (selectedIndex >= 0 && selectedIndex < suggestions.length) {
          selectClient(suggestions[selectedIndex])
        }
        break
      case 'Escape':
        e.preventDefault()
        setIsOpen(false)
        setSelectedIndex(-1)
        break
    }
  }

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(event.target as Node)) {
        setIsOpen(false)
        setSelectedIndex(-1)
      }
    }

    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  // Cleanup timeout on unmount
  useEffect(() => {
    return () => {
      if (searchTimeoutRef.current) {
        clearTimeout(searchTimeoutRef.current)
      }
    }
  }, [])

  return (
    <div ref={containerRef} className="relative">
      <div className="relative">
        <Input
          ref={inputRef}
          type="text"
          value={value}
          onChange={handleInputChange}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            if (suggestions.length > 0) {
              setIsOpen(true)
            }
          }}
          placeholder={placeholder}
          maxLength={maxLength}
          disabled={disabled}
          className="pr-8"
        />
        {isLoading && (
          <div className="absolute right-2 top-1/2 -translate-y-1/2">
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          </div>
        )}
      </div>

      {/* Dropdown Suggestions */}
      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-md shadow-lg max-h-60 overflow-auto">
          <div className="py-1">
            {suggestions.map((client, index) => (
              <button
                key={client.id}
                type="button"
                onClick={() => selectClient(client)}
                className={cn(
                  "w-full px-3 py-2 text-left hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors cursor-pointer",
                  selectedIndex === index && "bg-gray-100 dark:bg-gray-700"
                )}
              >
                <div className="flex items-start gap-3">
                  <div className="flex-shrink-0 mt-1">
                    <User className="h-4 w-4 text-muted-foreground" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{client.name}</span>
                      {selectedIndex === index && (
                        <Check className="h-3 w-3 text-blue-600" />
                      )}
                    </div>
                    <div className="text-xs text-muted-foreground mt-0.5">
                      NRIC: {client.nric}
                    </div>
                    <div className="text-xs text-muted-foreground">
                      {client.phone} • {client.email}
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          <div className="border-t border-gray-200 dark:border-gray-700 px-3 py-2 bg-gray-50 dark:bg-gray-900">
            <p className="text-xs text-muted-foreground">
              {suggestions.length} client{suggestions.length !== 1 ? 's' : ''} found • Use ↑↓ to navigate, Enter to select
            </p>
          </div>
        </div>
      )}
    </div>
  )
}
