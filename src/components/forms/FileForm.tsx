"use client"

/**
 * Reusable File Form Component
 * Handles both creating new files and editing existing files
 * Uses React Hook Form + Zod for validation
 */

import { useEffect, useState } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { useRouter } from "next/navigation"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { useToast } from "@/hooks/use-toast"

// Validation schema
const fileFormSchema = z.object({
  refNumber: z.string().min(1, "Reference number is required"),
  fileType: z.enum(["SPA", "LOAN", "POT", "POC", "Litigation", "Developer"], "Please select a file type"),
  clientId: z.string().min(1, "Client is required"),
  pic: z.string().optional(),
  dof: z.string().optional(),
  handoverDate: z.string().optional(),
  fileStatus: z.string().optional(),
  fileFrom: z.string().optional(),
  internalIntroducer: z.string().optional(),
  typeOfCase: z.string().optional(),
  pairingFile: z.string().optional(),
  department: z.string().optional(),
  // Property fields (optional)
  propertyAddress: z.string().optional(),
  propertyType: z.string().optional(),
  developerName: z.string().optional(),
  unitNo: z.string().optional(),
  purchasePrice: z.string().optional(),
  loanAmount: z.string().optional(),
  projectName: z.string().optional(),
  title: z.string().optional(),
  // Financial fields (optional)
  totalQuotation: z.string().optional(),
  legalFees: z.string().optional(),
  subsidiaryFees: z.string().optional(),
  disbursement: z.string().optional(),
  sst: z.string().optional(),
  stampDuty: z.string().optional(),
  paidToDate: z.string().optional(),
  balanceUnpaid: z.string().optional(),
  statusPayment: z.string().optional(),
  financialRemarks: z.string().optional(),
})

type FileFormValues = z.infer<typeof fileFormSchema>

interface FileFormProps {
  fileId?: number
  initialData?: Partial<FileFormValues>
  mode: "create" | "edit"
}

export function FileForm({ fileId, initialData, mode }: FileFormProps) {
  const router = useRouter()
  const { toast } = useToast()
  const [loading, setLoading] = useState(false)
  const [clients, setClients] = useState<Array<{ id: number; name: string }>>([])
  const [pics, setPics] = useState<Array<{ id: number; name: string; department: string }>>([])

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FileFormValues>({
    resolver: zodResolver(fileFormSchema),
    defaultValues: initialData,
  })

  const fileType = watch("fileType")
  const fileStatus = watch("fileStatus")
  const department = watch("department")
  const clientId = watch("clientId")
  const pic = watch("pic")

  // Fetch clients for dropdown
  useEffect(() => {
    async function fetchClients() {
      try {
        const response = await fetch("/api/clients?limit=1000")
        const data = await response.json()
        if (data.success) {
          setClients(data.data)
        }
      } catch (error) {
        console.error("Error fetching clients:", error)
      }
    }
    fetchClients()
  }, [])

  // Fetch PICs for dropdown
  useEffect(() => {
    async function fetchPICs() {
      try {
        console.log('Fetching PICs from /api/users/pics...')
        const response = await fetch("/api/users/pics")
        const data = await response.json()
        console.log('PICs API response:', data)
        if (data.success) {
          console.log('PICs loaded:', data.data.length, 'PICs')
          setPics(data.data)
        } else {
          console.error('Failed to fetch PICs:', data.error)
        }
      } catch (error) {
        console.error("Error fetching PICs:", error)
      }
    }
    fetchPICs()
  }, [])

  // Auto-generate reference number based on file type and year
  useEffect(() => {
    if (mode === "create" && fileType) {
      const year = new Date().getFullYear()
      const randomNum = Math.floor(Math.random() * 1000)
        .toString()
        .padStart(3, "0")
      setValue("refNumber", `${fileType}-${year}-${randomNum}`)
    }
  }, [fileType, mode, setValue])

  async function onSubmit(data: FileFormValues) {
    try {
      setLoading(true)

      const url = mode === "create" ? "/api/files" : `/api/files/${fileId}`
      const method = mode === "create" ? "POST" : "PUT"

      // Convert string values to numbers for numeric fields
      const payload = {
        ...data,
        clientId: parseInt(data.clientId),
        year: new Date().getFullYear(),
        // Property fields
        purchasePrice: data.purchasePrice ? parseFloat(data.purchasePrice) : undefined,
        loanAmount: data.loanAmount ? parseFloat(data.loanAmount) : undefined,
        // Financial fields
        totalQuotation: data.totalQuotation ? parseFloat(data.totalQuotation) : undefined,
        legalFees: data.legalFees ? parseFloat(data.legalFees) : undefined,
        subsidiaryFees: data.subsidiaryFees ? parseFloat(data.subsidiaryFees) : undefined,
        disbursement: data.disbursement ? parseFloat(data.disbursement) : undefined,
        sst: data.sst ? parseFloat(data.sst) : undefined,
        stampDuty: data.stampDuty ? parseFloat(data.stampDuty) : undefined,
        paidToDate: data.paidToDate ? parseFloat(data.paidToDate) : undefined,
        balanceUnpaid: data.balanceUnpaid ? parseFloat(data.balanceUnpaid) : undefined,
      }

      const response = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify(payload),
      })

      const result = await response.json()

      if (result.success) {
        toast({
          title: "Success",
          description: mode === "create" ? "File created successfully" : "File updated successfully",
        })

        router.push(`/dashboard/files/${result.data.id}`)
        router.refresh()
      } else {
        toast({
          title: "Error",
          description: result.error || `Failed to ${mode} file`,
          variant: "destructive"
        })
      }
    } catch (error) {
      console.error(`Error ${mode}ing file:`, error)
      toast({
        title: "Error",
        description: `An error occurred while ${mode}ing the file`,
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
      {/* Basic File Information */}
      <Card>
        <CardHeader>
          <CardTitle>File Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <Label htmlFor="refNumber">Reference Number *</Label>
              <Input
                id="refNumber"
                {...register("refNumber")}
                placeholder="SPA-2025-001"
                disabled={mode === "edit"}
              />
              {errors.refNumber && (
                <p className="text-sm text-red-600 mt-1">{errors.refNumber.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="fileType">File Type *</Label>
              <Select
                value={fileType}
                onValueChange={(value) => setValue("fileType", value as any)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select file type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="SPA">SPA</SelectItem>
                  <SelectItem value="LOAN">LOAN</SelectItem>
                  <SelectItem value="POT">POT</SelectItem>
                  <SelectItem value="POC">POC</SelectItem>
                  <SelectItem value="Litigation">Litigation</SelectItem>
                  <SelectItem value="Developer">Developer</SelectItem>
                </SelectContent>
              </Select>
              {errors.fileType && (
                <p className="text-sm text-red-600 mt-1">{errors.fileType.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="clientId">Client *</Label>
              <Select
                value={clientId}
                onValueChange={(value) => setValue("clientId", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select client" />
                </SelectTrigger>
                <SelectContent>
                  {clients.map((client) => (
                    <SelectItem key={client.id} value={client.id.toString()}>
                      {client.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              {errors.clientId && (
                <p className="text-sm text-red-600 mt-1">{errors.clientId.message}</p>
              )}
            </div>

            <div>
              <Label htmlFor="pic">Person In Charge</Label>
              <Select
                value={pic}
                onValueChange={(value) => setValue("pic", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder={pics.length === 0 ? "Loading PICs..." : "Select PIC"} />
                </SelectTrigger>
                <SelectContent>
                  {pics.length === 0 ? (
                    <SelectItem value="loading" disabled>
                      Loading PICs...
                    </SelectItem>
                  ) : (
                    <>
                      {pics
                        .filter((p) => !department || p.department === department)
                        .map((picItem) => (
                          <SelectItem key={picItem.id} value={picItem.name}>
                            {picItem.name} ({picItem.department})
                          </SelectItem>
                        ))}
                      {pics.filter((p) => !department || p.department === department).length === 0 && department && (
                        <SelectItem value="none" disabled>
                          No PICs available for {department}
                        </SelectItem>
                      )}
                    </>
                  )}
                </SelectContent>
              </Select>
              {department && (
                <p className="text-xs text-muted-foreground mt-1">
                  Showing PICs from {department} department
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="dof">Date of File</Label>
              <Input id="dof" type="date" {...register("dof")} />
            </div>

            <div>
              <Label htmlFor="handoverDate">Handover Date</Label>
              <Input id="handoverDate" type="date" {...register("handoverDate")} />
            </div>

            <div>
              <Label htmlFor="fileStatus">File Status</Label>
              <Select
                value={fileStatus}
                onValueChange={(value) => setValue("fileStatus", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Active">Active</SelectItem>
                  <SelectItem value="In Progress">In Progress</SelectItem>
                  <SelectItem value="Completed">Completed</SelectItem>
                  <SelectItem value="Pending">Pending</SelectItem>
                  <SelectItem value="On Hold">On Hold</SelectItem>
                  <SelectItem value="Cancelled">Cancelled</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="department">Department</Label>
              <Select
                value={department}
                onValueChange={(value) => setValue("department", value)}
              >
                <SelectTrigger>
                  <SelectValue placeholder="Select department" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="Marketing">Marketing</SelectItem>
                  <SelectItem value="Conveyancing">Conveyancing</SelectItem>
                  <SelectItem value="Litigation">Litigation</SelectItem>
                  <SelectItem value="Accounts">Accounts</SelectItem>
                  <SelectItem value="HR">HR</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <Label htmlFor="fileFrom">File Source</Label>
              <Input
                id="fileFrom"
                {...register("fileFrom")}
                placeholder="Walk-in, Referral, etc."
              />
            </div>

            <div>
              <Label htmlFor="internalIntroducer">Internal Introducer</Label>
              <Input
                id="internalIntroducer"
                {...register("internalIntroducer")}
                placeholder="Name"
              />
            </div>

            <div>
              <Label htmlFor="typeOfCase">Type of Case</Label>
              <Input
                id="typeOfCase"
                {...register("typeOfCase")}
                placeholder="Property Purchase, Litigation, etc."
              />
            </div>

            <div>
              <Label htmlFor="pairingFile">Pairing File</Label>
              <Input
                id="pairingFile"
                {...register("pairingFile")}
                placeholder="Related file reference"
              />
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Property Information (for SPA, LOAN, POT, POC, Developer) */}
      {fileType && ["SPA", "LOAN", "POT", "POC", "Developer"].includes(fileType) && (
        <Card>
          <CardHeader>
            <CardTitle>Property Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="md:col-span-2">
                <Label htmlFor="propertyAddress">Property Address</Label>
                <Input
                  id="propertyAddress"
                  {...register("propertyAddress")}
                  placeholder="Full property address"
                />
              </div>

              <div>
                <Label htmlFor="propertyType">Property Type</Label>
                <Input
                  id="propertyType"
                  {...register("propertyType")}
                  placeholder="Apartment, Landed, etc."
                />
              </div>

              <div>
                <Label htmlFor="unitNo">Unit No</Label>
                <Input id="unitNo" {...register("unitNo")} placeholder="A-10-5" />
              </div>

              <div>
                <Label htmlFor="developerName">Developer Name</Label>
                <Input
                  id="developerName"
                  {...register("developerName")}
                  placeholder="Developer company"
                />
              </div>

              <div>
                <Label htmlFor="projectName">Project Name</Label>
                <Input
                  id="projectName"
                  {...register("projectName")}
                  placeholder="Project name"
                />
              </div>

              <div>
                <Label htmlFor="title">Title</Label>
                <Input id="title" {...register("title")} placeholder="Title number" />
              </div>

              <div>
                <Label htmlFor="purchasePrice">Purchase Price (RM)</Label>
                <Input
                  id="purchasePrice"
                  type="number"
                  step="0.01"
                  {...register("purchasePrice")}
                  placeholder="500000.00"
                />
              </div>

              <div>
                <Label htmlFor="loanAmount">Loan Amount (RM)</Label>
                <Input
                  id="loanAmount"
                  type="number"
                  step="0.01"
                  {...register("loanAmount")}
                  placeholder="400000.00"
                />
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Financial Information */}
      <Card>
        <CardHeader>
          <CardTitle>Financial Information</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div>
              <Label htmlFor="totalQuotation">Total Quotation (RM)</Label>
              <Input
                id="totalQuotation"
                type="number"
                step="0.01"
                {...register("totalQuotation")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="legalFees">Legal Fees (RM)</Label>
              <Input
                id="legalFees"
                type="number"
                step="0.01"
                {...register("legalFees")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="subsidiaryFees">Subsidiary Fees (RM)</Label>
              <Input
                id="subsidiaryFees"
                type="number"
                step="0.01"
                {...register("subsidiaryFees")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="disbursement">Disbursement (RM)</Label>
              <Input
                id="disbursement"
                type="number"
                step="0.01"
                {...register("disbursement")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="sst">SST (RM)</Label>
              <Input
                id="sst"
                type="number"
                step="0.01"
                {...register("sst")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="stampDuty">Stamp Duty (RM)</Label>
              <Input
                id="stampDuty"
                type="number"
                step="0.01"
                {...register("stampDuty")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="paidToDate">Paid to Date (RM)</Label>
              <Input
                id="paidToDate"
                type="number"
                step="0.01"
                {...register("paidToDate")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="balanceUnpaid">Balance Unpaid (RM)</Label>
              <Input
                id="balanceUnpaid"
                type="number"
                step="0.01"
                {...register("balanceUnpaid")}
                placeholder="0.00"
              />
            </div>

            <div>
              <Label htmlFor="statusPayment">Payment Status</Label>
              <Input
                id="statusPayment"
                {...register("statusPayment")}
                placeholder="Paid, Pending, etc."
              />
            </div>

            <div className="md:col-span-2 lg:col-span-3">
              <Label htmlFor="financialRemarks">Financial Remarks</Label>
              <Input
                id="financialRemarks"
                {...register("financialRemarks")}
                placeholder="Additional notes"
              />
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
        >
          Cancel
        </Button>
        <Button type="submit" disabled={loading}>
          {loading
            ? mode === "create"
              ? "Creating..."
              : "Updating..."
            : mode === "create"
            ? "Create File"
            : "Update File"}
        </Button>
      </div>
    </form>
  )
}
