"use client"

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useSession } from "next-auth/react"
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
import { Switch } from "@/components/ui/switch"
import type { Agent, CreateAgentInput, UpdateAgentInput } from "@/types/agent"
import { toast } from "sonner"

const agentSchema = z.object({
  agentCode: z.string().min(1, "Agent code is required").max(50),
  agentName: z.string().min(1, "Agent name is required").max(255),
  contact: z.string().optional(),
  email: z.string().email("Invalid email").optional().or(z.literal("")),
  departmentId: z.number().optional(),
  isActive: z.boolean().default(true),
})

type AgentFormValues = z.infer<typeof agentSchema>

interface AgentFormProps {
  open: boolean
  onClose: () => void
  onSuccess: () => void
  agent?: Agent | null
  mode?: "create" | "edit"
}

interface Department {
  id: number
  name: string
  color: string
}

export function AgentForm({ open, onClose, onSuccess, agent, mode = "create" }: AgentFormProps) {
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [departments, setDepartments] = useState<Department[]>([])

  const form = useForm<AgentFormValues>({
    resolver: zodResolver(agentSchema),
    defaultValues: {
      agentCode: "",
      agentName: "",
      contact: "",
      email: "",
      departmentId: undefined,
      isActive: true,
    },
  })

  // Fetch departments
  useEffect(() => {
    if (open) {
      fetchDepartments()
    }
  }, [open])

  const fetchDepartments = async () => {
    try {
      const res = await fetch("/api/departments")
      const data = await res.json()
      if (data.success) {
        setDepartments(data.data)
      }
    } catch (error) {
      console.error("Failed to fetch departments:", error)
    }
  }

  // Reset form when agent changes
  useEffect(() => {
    if (agent && mode === "edit") {
      form.reset({
        agentCode: agent.agentCode,
        agentName: agent.agentName,
        contact: agent.contact || "",
        email: agent.email || "",
        departmentId: agent.departmentId || undefined,
        isActive: agent.isActive,
      })
    } else {
      form.reset({
        agentCode: "",
        agentName: "",
        contact: "",
        email: "",
        departmentId: undefined,
        isActive: true,
      })
    }
  }, [agent, mode, form])

  const onSubmit = async (data: AgentFormValues) => {
    try {
      setLoading(true)

      const url = mode === "edit" && agent ? `/api/agents/${agent.id}` : "/api/agents"
      const method = mode === "edit" ? "PUT" : "POST"

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      const result = await res.json()

      if (!res.ok) {
        throw new Error(result.error || "Failed to save agent")
      }

      toast.success(result.message || `Agent ${mode === "edit" ? "updated" : "created"} successfully`)
      form.reset()
      onSuccess()
      onClose()
    } catch (error: any) {
      console.error("Agent form error:", error)
      toast.error(error.message || "Failed to save agent")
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
            {mode === "edit" ? "Edit Agent" : "Add New Agent"}
          </DialogTitle>
          <DialogDescription>
            {mode === "edit"
              ? "Update agent information. Click save when you're done."
              : "Fill in the details below to add a new agent."}
          </DialogDescription>
        </DialogHeader>

        <Form {...form}>
          <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
            <div className="grid grid-cols-2 gap-4">
              {/* Agent Code */}
              <FormField
                control={form.control}
                name="agentCode"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agent Code *</FormLabel>
                    <FormControl>
                      <Input placeholder="AGT001" {...field} />
                    </FormControl>
                    <FormDescription>Unique identifier</FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Agent Name */}
              <FormField
                control={form.control}
                name="agentName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Agent Name *</FormLabel>
                    <FormControl>
                      <Input placeholder="Sarah Ahmad" {...field} />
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
                      <Input type="email" placeholder="sarah@company.com" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Department */}
            <FormField
              control={form.control}
              name="departmentId"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Department</FormLabel>
                  <Select
                    onValueChange={(value) => field.onChange(value ? parseInt(value) : undefined)}
                    value={field.value?.toString()}
                  >
                    <FormControl>
                      <SelectTrigger>
                        <SelectValue placeholder="Select department" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent>
                      {departments.map((dept) => (
                        <SelectItem key={dept.id} value={dept.id.toString()}>
                          {dept.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormDescription>Optional department assignment</FormDescription>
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
                        Inactive agents won't appear in file selection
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
