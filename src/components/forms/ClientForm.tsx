"use client"

/**
 * Reusable Client Form Component
 * Handles both creating new clients and editing existing clients
 * Uses React Hook Form + Zod for validation
 */

import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { useToast } from "@/hooks/use-toast"

// Helper function to format NRIC with dashes (XXXXXX-XX-XXXX)
const formatNric = (value: string): string => {
  // Remove all non-digits
  const digits = value.replace(/\D/g, '')

  // Limit to 12 digits
  const limited = digits.slice(0, 12)

  // Format with dashes
  if (limited.length <= 6) {
    return limited
  } else if (limited.length <= 8) {
    return `${limited.slice(0, 6)}-${limited.slice(6)}`
  } else {
    return `${limited.slice(0, 6)}-${limited.slice(6, 8)}-${limited.slice(8)}`
  }
}

// Helper function to remove formatting from NRIC (store only digits)
const unformatNric = (value: string): string => {
  return value.replace(/\D/g, '')
}

// Helper function to detect gender from NRIC (last digit: odd = Male, even = Female)
const detectGenderFromNric = (nric: string): string | null => {
  const digits = nric.replace(/\D/g, '')
  if (digits.length === 12) {
    const lastDigit = parseInt(digits[11])
    return lastDigit % 2 === 0 ? 'Female' : 'Male'
  }
  return null
}

// Helper function to format phone number (Malaysian format)
const formatPhone = (value: string): string => {
  // Remove all non-digits and limit to 15 characters
  const digits = value.replace(/\D/g, '').slice(0, 15)
  return digits
}

// Validation schema
const clientFormSchema = z.object({
  name: z.string().min(1, "Client name is required"),
  nric: z.string().optional(),
  gender: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  address: z.string().optional(),
  companyId: z.number().optional(), // SuperAdmin must select company
})

type ClientFormValues = z.infer<typeof clientFormSchema>

interface Company {
  id: number
  name: string
}

interface ClientFormProps {
  clientId?: number
  initialData?: Partial<ClientFormValues>
  mode: "create" | "edit"
}

export function ClientForm({ clientId, initialData, mode }: ClientFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const { data: session } = useSession()
  const [companies, setCompanies] = useState<Company[]>([])
  const [selectedCompanyId, setSelectedCompanyId] = useState<number | undefined>(initialData?.companyId)

  const isSuperAdmin = session?.user?.role === "SuperAdmin"

  // Fetch companies list for SuperAdmin
  useEffect(() => {
    if (isSuperAdmin) {
      fetch("/api/superadmin/companies")
        .then((res) => res.json())
        .then((result) => {
          if (result.success) {
            setCompanies(result.data)
          }
        })
        .catch((error) => {
          console.error("Error fetching companies:", error)
        })
    }
  }, [isSuperAdmin])

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<ClientFormValues>({
    resolver: zodResolver(clientFormSchema),
    defaultValues: initialData,
  })

  // Format NRIC when loading existing data (display with dashes)
  useEffect(() => {
    if (initialData?.nric) {
      const formatted = formatNric(initialData.nric)
      setValue("nric", formatted)
    }
  }, [initialData?.nric, setValue])

  async function onSubmit(data: ClientFormValues) {
    try {
      setLoading(true)

      // For SuperAdmin, validate that companyId is selected
      if (isSuperAdmin && !selectedCompanyId) {
        alert("Please select a company")
        setLoading(false)
        return
      }

      // Remove dashes from NRIC before submitting (store only digits)
      const submitData = {
        ...data,
        nric: data.nric ? unformatNric(data.nric) : undefined,
        ...(isSuperAdmin && { companyId: selectedCompanyId }),
      }

      const url = mode === "create" ? "/api/clients" : `/api/clients/${clientId}`
      const method = mode === "create" ? "POST" : "PUT"

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(submitData),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: mode === "create" ? "Client created successfully" : "Client updated successfully",
        })

        // Redirect to clients list page after create, or back to detail page after edit
        if (mode === "create") {
          router.push("/dashboard/clients")
        } else {
          router.push(`/dashboard/clients/${result.data.id}`)
        }
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.error || `Failed to ${mode} client`,
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error(`Error ${mode}ing client:`, error)
      toast({
        title: "Error",
        description: `An error occurred while ${mode}ing the client`,
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic Client Information */}
      <Card>
        <CardHeader>
          <CardTitle>Client Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {/* Company Selector - SuperAdmin Only */}
            {isSuperAdmin && (
              <div className="md:col-span-2">
                <Label htmlFor="company">Company *</Label>
                <Select
                  value={selectedCompanyId?.toString()}
                  onValueChange={(value) => {
                    const companyId = parseInt(value)
                    setSelectedCompanyId(companyId)
                    setValue("companyId", companyId)
                  }}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select company" />
                  </SelectTrigger>
                  <SelectContent>
                    {companies.map((company) => (
                      <SelectItem key={company.id} value={company.id.toString()}>
                        {company.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                {isSuperAdmin && !selectedCompanyId && (
                  <p className="text-sm text-red-600 mt-1">Company is required</p>
                )}
              </div>
            )}

            <div className="md:col-span-2">
              <Label htmlFor="name">Client Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="John Doe or Company Sdn Bhd"
              />
              {errors.name && (
                <p className="text-sm text-red-600 mt-1">{errors.name.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="nric">NRIC / Business Registration No</Label>
              <Input
                id="nric"
                {...register("nric")}
                placeholder="990101-01-1234 (12 digits max)"
                maxLength={14}
                onChange={(e) => {
                  const formatted = formatNric(e.target.value)
                  e.target.value = formatted
                  setValue("nric", formatted)

                  // Auto-detect gender from NRIC
                  const gender = detectGenderFromNric(formatted)
                  if (gender) {
                    setValue("gender", gender)
                  }
                }}
              />
              {errors.nric && (
                <p className="text-sm text-red-600 mt-1">{errors.nric.message}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">Format: XXXXXX-XX-XXXX (12 digits)</p>
            </div>

            <div>
              <Label htmlFor="gender">Gender</Label>
              <Input
                id="gender"
                {...register("gender")}
                placeholder="Auto-detected from NRIC"
                readOnly
                className="bg-muted cursor-not-allowed"
              />
              <p className="text-xs text-muted-foreground mt-1">Auto-detected: Odd digit = Male, Even = Female</p>
            </div>

            <div>
              <Label htmlFor="phone">Phone Number</Label>
              <Input
                id="phone"
                {...register("phone")}
                placeholder="0123456789 (digits only)"
                maxLength={15}
                onChange={(e) => {
                  const formatted = formatPhone(e.target.value)
                  e.target.value = formatted
                  setValue("phone", formatted)
                }}
              />
              {errors.phone && (
                <p className="text-sm text-red-600 mt-1">{errors.phone.message}</p>
              )}
              <p className="text-xs text-muted-foreground mt-1">15 digits max</p>
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                {...register("email")}
                placeholder="client@example.com"
              />
              {errors.email && (
                <p className="text-sm text-red-600 mt-1">{errors.email.message}</p>
              )}
            </div>

            <div className="md:col-span-2">
              <Label htmlFor="address">Address</Label>
              <Input
                id="address"
                {...register("address")}
                placeholder="Full address"
              />
              {errors.address && (
                <p className="text-sm text-red-600 mt-1">{errors.address.message}</p>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Form Actions */}
      <div className="flex items-center justify-end gap-4">
        <Button
          type="button"
          variant="outline"
          onClick={() => router.back()}
          disabled={loading}
          className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading} variant="outline" className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black">
          {loading
            ? mode === "create"
              ? "Creating..."
              : "Updating..."
            : mode === "create"
            ? "Create Client"
            : "Update Client"}
        </Button>
      </div>
    </form>
  )
}
