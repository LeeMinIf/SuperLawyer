"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import type { Agency, CreateAgencyInput, UpdateAgencyInput } from "@/types/agency"
import { toast } from "sonner"

const agencySchema = z.object({
  agencyCode: z.string().min(1, "Agency code is required").max(50),
  agencyName: z.string().min(1, "Agency name is required").max(255),
  contact: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  address: z.string().optional(),
  isActive: z.boolean().default(true),
})

type AgencyFormValues = z.infer<typeof agencySchema>

interface AgencyFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  agency?: Agency | null
  mode?: "create" | "edit"
}

export function AgencyForm({ open, onClose, onSuccess, agency, mode = "create" }: AgencyFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<AgencyFormValues>({
    resolver: zodResolver(agencySchema),
    defaultValues: {
      agencyCode: "",
      agencyName: "",
      contact: "",
      email: "",
      address: "",
      isActive: true,
    },
  })

  // Reset form when agency changes
  useEffect(() => {
    if (agency && mode === "edit") {
      form.reset({
        agencyCode: agency.agencyCode,
        agencyName: agency.agencyName,
        contact: agency.contact || "",
        email: agency.email || "",
        address: agency.address || "",
        isActive: agency.isActive,
      })
    } else {
      form.reset({
        agencyCode: "",
        agencyName: "",
        contact: "",
        email: "",
        address: "",
        isActive: true,
      })
    }
  }, [agency, mode, form])

  const onSubmit = async (data: AgencyFormValues) => {
    try {
      setLoading(true)

      const url = mode === "edit" && agency ? `/api/agencies/${agency.id}` : "/api/agencies"
      const method = mode === "edit" ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to save agency")
      }

      toast.success(result.message || `Agency ${mode === "edit" ? "updated" : "created"} successfully`)
      form.reset()
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error("Agency form error:", error)
      toast.error(error.message || "Failed to save agency")
    } finally {
      setLoading(false)
    }
  }

  const handleClose = () => {
    form.reset()
    onClose()
  }

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="sm:max-w-[600px]">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Edit Agency" : "Add New Agency"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Update agency information. Click save when you're done."
              : "Fill in the details below to add a new agency."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Agency Code */}
              <FormField
                control={form.control}
                name="agencyCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agency Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="AG001" {...field} />
                    </FormControl>
                    <FormDescription>Unique identifier for the agency</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Agency Name */}
              <FormField
                control={form.control}
                name="agencyName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agency Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Lembah Jaya Lawyers" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Contact */}
              <FormField
                control={form.control}
                name="contact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Contact Number</FormLabel>
                    <FormControl>
                      <Input placeholder="012-3456789" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Email */}
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Email</FormLabel>
                    <FormControl>
                      <Input type="email" placeholder="contact@agency.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Address */}
            <FormField
              control={form.control}
              name="address"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Address</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter agency address"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Active Status */}
            {mode === "edit" && (
              <FormField
                control={form.control}
                name="isActive"
                render={({ field }) => (
                  <FormItem className="flex flex-row items-center justify-between rounded-lg border p-4">
                    <div className="space-y-0.5">
                      <FormLabel className="text-base">Active Status</FormLabel>
                      <FormDescription>
                        Inactive agencies won't appear in file selection
                      </FormDescription>
                    </div>
                    <FormControl>
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleClose} disabled={loading}>
                Cancel
              </Button>
              <Button type="submit" disabled={loading}>
                {loading ? "Saving..." : mode === "edit" ? "Update" : "Create"}
              </Button>
            </DialogFooter>
          </form>
        </Form>
      </DialogContent>
    </Dialog>
  )
}
