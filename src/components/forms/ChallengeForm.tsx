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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Input } from "@/components/ui/input"
import { Textarea } from "@/components/ui/textarea"
import { Switch } from "@/components/ui/switch"
import type { Challenge } from "@/types/challenge"
import { toast } from "sonner"

const challengeSchema = z.object({
  challengeName: z.string().min(1, "Challenge name is required").max(255),
  challengeType: z.enum(["Quarterly", "Monthly", "Travel", "Custom"]),
  description: z.string().optional(),
  startDate: z.string().min(1, "Start date is required"),
  endDate: z.string().min(1, "End date is required"),
  targetMetric: z.enum(["totalFiles", "stampingFiles", "revenue"]),
  targetValue: z.number().optional(),
  prizeDetails: z.string().optional(),
  isActive: z.boolean().default(true),
})

type ChallengeFormValues = z.infer<typeof challengeSchema>

interface ChallengeFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  challenge?: Challenge | null
  mode?: "create" | "edit"
}

export function ChallengeForm({ open, onClose, onSuccess, challenge, mode = "create" }: ChallengeFormProps) {
  const [loading, setLoading] = useState(false)

  const form = useForm<ChallengeFormValues>({
    resolver: zodResolver(challengeSchema),
    defaultValues: {
      challengeName: "",
      challengeType: "Quarterly",
      description: "",
      startDate: "",
      endDate: "",
      targetMetric: "totalFiles",
      targetValue: undefined,
      prizeDetails: "",
      isActive: true,
    },
  })

  // Reset form when challenge changes
  useEffect(() => {
    if (challenge && mode === "edit") {
      form.reset({
        challengeName: challenge.challengeName,
        challengeType: challenge.challengeType,
        description: challenge.description || "",
        startDate: challenge.startDate ? new Date(challenge.startDate).toISOString().split('T')[0] : "",
        endDate: challenge.endDate ? new Date(challenge.endDate).toISOString().split('T')[0] : "",
        targetMetric: challenge.targetMetric,
        targetValue: challenge.targetValue || undefined,
        prizeDetails: challenge.prizeDetails || "",
        isActive: challenge.isActive,
      })
    } else {
      form.reset({
        challengeName: "",
        challengeType: "Quarterly",
        description: "",
        startDate: "",
        endDate: "",
        targetMetric: "totalFiles",
        targetValue: undefined,
        prizeDetails: "",
        isActive: true,
      })
    }
  }, [challenge, mode, form])

  const onSubmit = async (data: ChallengeFormValues) => {
    try {
      setLoading(true)

      const url = mode === "edit" && challenge ? `/api/challenges/${challenge.id}` : "/api/challenges"
      const method = mode === "edit" ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to save challenge")
      }

      toast.success(result.message || `Challenge ${mode === "edit" ? "updated" : "created"} successfully`)
      form.reset()
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error("Challenge form error:", error)
      toast.error(error.message || "Failed to save challenge")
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
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {mode === "edit" ? "Edit Challenge" : "Create New Challenge"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Update challenge information. Click save when you're done."
              : "Fill in the details below to create a new challenge."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            {/* Challenge Name */}
            <FormField
              control={form.control}
              name="challengeName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Challenge Name *</FormLabel>
                  <FormControl>
                    <Input placeholder="Q1 2025 Agency Challenge" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            <div className="grid grid-cols-2 gap-4">
              {/* Challenge Type */}
              <FormField
                control={form.control}
                name="challengeType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Type *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Quarterly">Quarterly</SelectItem>
                        <SelectItem value="Monthly">Monthly</SelectItem>
                        <SelectItem value="Travel">Travel</SelectItem>
                        <SelectItem value="Custom">Custom</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Target Metric */}
              <FormField
                control={form.control}
                name="targetMetric"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Target Metric *</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger>
                          <SelectValue placeholder="Select metric" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="totalFiles">Total Files</SelectItem>
                        <SelectItem value="stampingFiles">Stamping Files</SelectItem>
                        <SelectItem value="revenue">Revenue</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Start Date */}
              <FormField
                control={form.control}
                name="startDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Start Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* End Date */}
              <FormField
                control={form.control}
                name="endDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>End Date *</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Target Value */}
            <FormField
              control={form.control}
              name="targetValue"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Target Value (Optional)</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      placeholder="100"
                      {...field}
                      onChange={(e) => field.onChange(e.target.value ? parseFloat(e.target.value) : undefined)}
                      value={field.value || ""}
                    />
                  </FormControl>
                  <FormDescription>Target value for the metric</FormDescription>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Description */}
            <FormField
              control={form.control}
              name="description"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Description</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Enter challenge description"
                      className="resize-none"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />

            {/* Prize Details */}
            <FormField
              control={form.control}
              name="prizeDetails"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prize Details</FormLabel>
                  <FormControl>
                    <Textarea
                      placeholder="Champion: RM5,000&#10;Runner-up: RM3,000&#10;Third Place: RM2,000"
                      className="resize-none"
                      rows={3}
                      {...field}
                    />
                  </FormControl>
                  <FormDescription>Prize information for participants</FormDescription>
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
                        Inactive challenges won't appear in active lists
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
