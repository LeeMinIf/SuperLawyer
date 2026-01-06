"use client"

/**
 * StageTable Component
 * Displays stages in a table with edit/delete actions
 * Reusable across different views
 */

import { Pencil, Trash2 } from "lucide-react"
import { Button } from "@/components/ui/button"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"

interface Stage {
  id: number
  stageCode: string
  stageName: string
  stageDescription?: string | null
  category: string
  sequenceOrder: number
}

interface StageTableProps {
  stages: Stage[]
  onEdit?: (stage: Stage) => void
  onDelete?: (id: number) => void
  isAdmin?: boolean
  readOnly?: boolean
}

// Category badge colors
const categoryColors: Record<string, string> = {
  CONVEYANCING: "bg-blue-100 text-blue-800",
  POT_POC: "bg-purple-100 text-purple-800",
  CIVIL_SYARIAH: "bg-red-100 text-red-800",
  SMALL_ESTATE: "bg-green-100 text-green-800",
  ORDER_FOR_SALE: "bg-orange-100 text-orange-800",
  LETTER_OF_DEMAND: "bg-yellow-100 text-yellow-800",
}

// Category display names
const categoryNames: Record<string, string> = {
  CONVEYANCING: "Conveyancing",
  POT_POC: "POT/POC",
  CIVIL_SYARIAH: "Civil/Syariah",
  SMALL_ESTATE: "Small Estate",
  ORDER_FOR_SALE: "Order for Sale",
  LETTER_OF_DEMAND: "Letter of Demand",
  LITIGATION: "Litigation", // Legacy category name
}

export function StageTable({ stages, onEdit, onDelete, isAdmin = false, readOnly = false }: StageTableProps) {
  if (stages.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          {readOnly ? "No stages found." : "No stages found. Create your first stage to get started."}
        </p>
      </div>
    )
  }

  return (
    <div className="rounded-md border overflow-x-auto">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[100px]">Code</TableHead>
            <TableHead className="w-[150px]">Category</TableHead>
            <TableHead>Stage Name</TableHead>
            <TableHead className="w-[80px] text-center">Order</TableHead>
            {!readOnly && <TableHead className="w-[120px] text-right">Actions</TableHead>}
          </TableRow>
        </TableHeader>
        <TableBody>
          {stages.map((stage) => (
            <TableRow key={stage.id}>
              <TableCell className="font-mono text-sm">{stage.stageCode}</TableCell>
              <TableCell>
                <Badge
                  variant="secondary"
                  className={categoryColors[stage.category] || "bg-gray-100 text-gray-800"}
                >
                  {categoryNames[stage.category] || stage.category}
                </Badge>
              </TableCell>
              <TableCell>
                <div>
                  <p className="font-medium">{stage.stageName}</p>
                  {stage.stageDescription && (
                    <p className="text-sm text-muted-foreground line-clamp-1">
                      {stage.stageDescription}
                    </p>
                  )}
                </div>
              </TableCell>
              <TableCell className="text-center">{stage.sequenceOrder}</TableCell>
              {!readOnly && (
                <TableCell className="text-right">
                  <div className="flex items-center justify-end gap-2">
                    {onEdit && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onEdit(stage)}
                        title="Edit stage"
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
                    )}
                    {isAdmin && onDelete && (
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => onDelete(stage.id)}
                        title="Delete stage"
                        className="text-destructive hover:text-destructive"
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    )}
                  </div>
                </TableCell>
              )}
            </TableRow>
          ))}
        </TableBody>
      </Table>
    </div>
  )
}
