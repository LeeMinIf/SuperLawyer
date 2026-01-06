"use client"

/**
 * Delete Client Confirmation Dialog
 * Reusable component for confirming client deletion
 * Uses shadcn/ui AlertDialog for better UX
 */

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"

interface DeleteClientDialogProps {
  open: boolean
  onOpenChange: (open: boolean) => void
  onConfirm: () => void
  clientName?: string
}

export function DeleteClientDialog({
  open,
  onOpenChange,
  onConfirm,
  clientName,
}: DeleteClientDialogProps) {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="sm:max-w-[425px]">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-xl font-semibold">
            Delete Client
          </AlertDialogTitle>
          <AlertDialogDescription className="pt-3 text-base">
            Are you sure you want to delete{" "}
            {clientName ? (
              <span className="font-semibold text-foreground">"{clientName}"</span>
            ) : (
              "this client"
            )}
            ?
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="gap-2 sm:gap-0">
          <AlertDialogCancel className="bg-secondary hover:bg-secondary/80 text-secondary-foreground border-input">
            Cancel
          </AlertDialogCancel>
          <AlertDialogAction
            onClick={onConfirm}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90 dark:bg-red-600 dark:hover:bg-red-700"
          >
            Delete
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  )
}
