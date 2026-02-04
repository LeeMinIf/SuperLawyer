"use client"

/**
 * PIC Selector Component for Litigation
 * Select a PIC with workload information displayed
 */

import { useState, useEffect } from "react"
import { Users2 } from "lucide-react"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"

interface PIC {
  id: number
  name: string
  email: string
  role: string
  totalFiles: number
  activeFiles: number
}

interface PICSelectorProps {
  value?: string
  onValueChange: (value: string) => void
  placeholder?: string
  disabled?: boolean
}

export function PICSelector({
  value,
  onValueChange,
  placeholder = "Select PIC",
  disabled = false,
}: PICSelectorProps) {
  const [pics, setPics] = useState<PIC[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    fetchPICs()
  }, [])

  async function fetchPICs() {
    try {
      setLoading(true)
      const response = await fetch("/api/litigation/pics")
      const data = await response.json()

      if (data.success) {
        setPics(data.data)
      } else {
        console.error("Failed to fetch PICs:", data.error)
      }
    } catch (error) {
      console.error("Error fetching PICs:", error)
    } finally {
      setLoading(false)
    }
  }

  if (loading) {
    return (
      <Select disabled>
        <SelectTrigger>
          <SelectValue placeholder="Loading PICs..." />
        </SelectTrigger>
      </Select>
    )
  }

  // Get PIC name from ID for display
  const selectedPIC = pics.find((p) => p.id.toString() === value)

  return (
    <Select value={value} onValueChange={onValueChange} disabled={disabled}>
      <SelectTrigger>
        <SelectValue placeholder={placeholder}>
          {value === "UNASSIGN" ? (
            <div className="flex items-center text-muted-foreground italic">
              <Users2 className="mr-2 h-4 w-4" />
              Remove PIC Assignment
            </div>
          ) : value && selectedPIC ? (
            <div className="flex items-center">
              <Users2 className="mr-2 h-4 w-4" />
              {selectedPIC.name}
            </div>
          ) : (
            placeholder
          )}
        </SelectValue>
      </SelectTrigger>
      <SelectContent>
        {/* Unassign option */}
        <SelectItem value="UNASSIGN">
          <div className="flex items-center gap-2 text-muted-foreground italic">
            <Users2 className="h-4 w-4" />
            <span>Remove PIC Assignment</span>
          </div>
        </SelectItem>

        {pics.length === 0 ? (
          <div className="p-4 text-center text-sm text-muted-foreground">
            No PICs available
          </div>
        ) : (
          pics.map((pic) => (
            <SelectItem key={pic.id} value={pic.id.toString()}>
              <div className="flex items-center justify-between w-full gap-4">
                <div className="flex-1">
                  <div className="font-medium">{pic.name}</div>
                  <div className="text-xs text-muted-foreground">{pic.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary" className="text-xs">
                    {pic.role}
                  </Badge>
                  <Badge
                    variant="outline"
                    className={`text-xs ${
                      pic.activeFiles > 10
                        ? "border-red-500 text-red-600"
                        : pic.activeFiles > 5
                        ? "border-yellow-500 text-yellow-600"
                        : "border-green-500 text-green-600"
                    }`}
                  >
                    {pic.activeFiles} active
                  </Badge>
                </div>
              </div>
            </SelectItem>
          ))
        )}
      </SelectContent>
    </Select>
  )
}
