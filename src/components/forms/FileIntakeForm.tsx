"use client"

/**
 * File Intake Form Component (Detailed Version)
 * Used by Front Desk for comprehensive file data entry
 * Supports multiple clients, all file types, and extensive metadata
 */

import { useState, useEffect } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter } from "next/navigation"
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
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
import { Button } from "@/components/ui/button"
import { Combobox } from "@/components/ui/combobox"
import { ClientAutocomplete } from "@/components/ui/client-autocomplete"
import { Plus, Trash2, Loader2 } from "lucide-react"
import { toast } from "sonner"

// Form validation schema
const fileIntakeSchema = z.object({
  // File Information
  fileType: z.enum(["SPA", "LOAN", "POT&POC", "Developer", "Litigation", "DOC/DRR", "AUCTION"]),
  lawFirmId: z.string().min(1, "Law firm is required"),
  branchId: z.string().min(1, "Branch is required"),
  refNumber: z.string().optional(), // Optional - can be auto-generated
  pic: z.string().optional(),
  dof: z.string().optional(),
  handoverDate: z.string().optional(),
  denningNumber: z.string().optional(),
  quotationNumber: z.string().optional(),
  fileStatus: z.string().optional(),
  branchName: z.string().optional(),

  // Multiple Clients
  clients: z.array(
    z.object({
      name: z.string().min(1, "Client name is required"),
      nric: z.string().min(1, "NRIC/Registration No. is required"),
      phone: z.string().min(1, "Phone number is required"),
      email: z.string().min(1, "Email is required").email("Invalid email format"),
      address: z.string().optional(),
    })
  ).min(1, "At least one client is required"),

  // Type of Matter (Litigation only)
  typeOfMatter: z.string().optional(),
  customTypeOfMatter: z.string().optional(),

  // Project/Company Name
  projectName: z.string().optional(),
  customProjectName: z.string().optional(),

  // SANCO Branch
  sancoBranch: z.string().optional(),

  // Property Details
  propertyAddress: z.string().optional(),
  propertyType: z.string().optional(),
  unitNo: z.string().optional(),
  developerName: z.string().optional(),
  purchasePrice: z.string().optional(),
  loanAmount: z.string().optional(),
  markupPrice: z.string().optional(),
  consent: z.string().optional(),
  title: z.string().optional(),
  titleType: z.enum(["FREEHOLD", "LEASEHOLD", "STRATA", ""]).optional(),

  // Financial Details
  totalQuotation: z.string().optional(),
  legalFees: z.string().optional(),
  disbursement: z.string().optional(),
  sst: z.string().optional(),
  stampDuty: z.string().optional(),
  balanceUnpaid: z.string().optional(),
  paidToDate: z.string().optional(),
  statusPayment: z.string().optional(),

  // Additional Fields (SPA specific)
  actingFor: z.enum(["PURCHASER", "VENDOR", "P&V", ""]).optional(),
  bank: z.string().optional(),
  bankBranch: z.string().optional(),
  agentBanker: z.string().optional(),
  agencyBank: z.string().optional(),
  loanSolicitor: z.string().optional(),
  purchaserSolicitor: z.string().optional(),
  vendorSolicitor: z.string().optional(),
  dateReceivedLI: z.string().optional(),
  dateClosedFile: z.string().optional(),
  spaDate: z.string().optional(),
  completionDate: z.string().optional(),
  estimatedCompDate: z.string().optional(),
  pairingFile: z.string().optional(),

  // Remarks
  remarks: z.string().optional(),
})

type FileIntakeFormData = z.infer<typeof fileIntakeSchema>

// Project names for different file types
const PROJECT_NAMES = {
  "POT&POC": [
    "BERYL HILL",
    "D'CASA MEWAH",
    "ARTHA AVENUE",
    "RESIDENSI ALTERRA",
    "JALAN SEMPADAN",
    "THE ZEST",
    "RAFFLESIA",
    "MESRA RESIDENSI",
    "PUNCAK PERDANA",
    "ARIANA",
    "DURA GREENFIELD",
    "DURA RESIDENSI",
    "TAMAN NUSA BESTARI",
    "NUSARI AMAN 2",
    "BUMI LOT",
    "KAMPUNG PASIR PUTIH",
    "KG. DATO JAAFAR",
    "Others",
  ],
  Developer: [
    "MEGAH JAYA SDN. BHD",
    "BAHAGIA SDN. BHD",
    "MELUR DEVELOPMENT SDN. BHD",
    "PUNCAK GEMILANG SDN. BHD",
    "TERATAK SDN. BHD",
    "Others",
  ],
  Litigation: [
    "MELUR SDN. BHD",
    "BAYU SDN. BHD",
    "PUNCAK HARMONI SDN. BHD",
    "Others",
  ],
  SANCO: [
    "SANCO",
  ],
}

// Branch names for SANCO
const SANCO_BRANCHES = [
  "Branch 1",
  "Branch 2",
]

// Type of Matter options for Litigation
const TYPE_OF_MATTER_OPTIONS = [
  "WINDING UP",
  "LAND ACQUISITION",
  "UNLAWFUL OCCUPATION",
  "JUDICIAL REVIEW",
  "ADMINISTRATION ESTATE",
  "ARBITRATION",
  "BANKRUPTCY",
  "CAVEAT PROCEEDINGS",
  "CIVIL APPEAL",
  "CIVIL CLAIM",
  "COMPANY MATTER",
  "DIVORCE",
  "ENFORCEMENT OF FOREIGN JUDGEMENT",
  "INJUCTION",
  "LAND RECOVERY",
  "MAINTENANCE",
  "NEGLIGENCE",
  "PROBATE",
  "SYARIAH CIVIL",
  "TRUSTEE",
  "Others",
]

interface FileIntakeFormProps {
  onSuccess?: () => void
}

export function FileIntakeForm({ onSuccess }: FileIntakeFormProps = {}) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lawFirms, setLawFirms] = useState<{ id: number; name: string; shortName: string }[]>([])
  const [branches, setBranches] = useState<{ id: number; name: string; code: string; lawFirmId: number }[]>([])
  const [refConfig, setRefConfig] = useState<{ autoGenerate: boolean; formatTemplate: string } | null>(null)
  const [loadingData, setLoadingData] = useState(true)

  // Load saved form data from localStorage
  const getSavedFormData = () => {
    if (typeof window === 'undefined') return null
    const saved = localStorage.getItem('frontDeskIntakeForm')
    if (saved) {
      try {
        return JSON.parse(saved)
      } catch (e) {
        return null
      }
    }
    return null
  }

  const defaultValues = getSavedFormData() || {
    fileType: "SPA",
    lawFirmId: "",
    branchId: "",
    clients: [{ name: "", nric: "", phone: "", email: "", address: "" }],
    refNumber: "",
    pic: "",
    dof: "",
    handoverDate: "",
    denningNumber: "",
    quotationNumber: "",
    fileStatus: "",
    branchName: "",
    typeOfMatter: "",
    customTypeOfMatter: "",
    projectName: "",
    customProjectName: "",
    sancoBranch: "",
    propertyAddress: "",
    propertyType: "",
    unitNo: "",
    developerName: "",
    purchasePrice: "",
    loanAmount: "",
    markupPrice: "",
    consent: "",
    title: "",
    titleType: "",
    totalQuotation: "",
    legalFees: "",
    disbursement: "",
    sst: "",
    stampDuty: "",
    balanceUnpaid: "",
    paidToDate: "",
    statusPayment: "",
    actingFor: "",
    bank: "",
    bankBranch: "",
    agentBanker: "",
    agencyBank: "",
    loanSolicitor: "",
    purchaserSolicitor: "",
    vendorSolicitor: "",
    dateReceivedLI: "",
    dateClosedFile: "",
    spaDate: "",
    completionDate: "",
    estimatedCompDate: "",
    pairingFile: "",
    remarks: "",
  }

  const form = useForm<FileIntakeFormData>({
    resolver: zodResolver(fileIntakeSchema),
    defaultValues,
  })

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "clients",
  })

  const fileType = form.watch("fileType")
  const lawFirmId = form.watch("lawFirmId")
  const typeOfMatter = form.watch("typeOfMatter")
  const projectName = form.watch("projectName")

  // Auto-save form data to localStorage on every change
  useEffect(() => {
    const subscription = form.watch((value) => {
      if (typeof window !== 'undefined') {
        localStorage.setItem('frontDeskIntakeForm', JSON.stringify(value))
      }
    })
    return () => subscription.unsubscribe()
  }, [form])

  // Fetch law firms, branches, and ref config on mount
  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoadingData(true)

        // Fetch law firms
        const lawFirmsRes = await fetch('/api/law-firms')
        const lawFirmsData = await lawFirmsRes.json()
        if (lawFirmsData.success) {
          setLawFirms(lawFirmsData.data)
        }

        // Fetch all branches (will filter by lawFirmId in the UI)
        const branchesRes = await fetch('/api/admin/branches')
        const branchesData = await branchesRes.json()
        if (branchesData.success) {
          setBranches(branchesData.data.map((b: any) => ({
            id: b.id,
            name: b.name,
            code: b.code,
            lawFirmId: b.lawFirm.id,
          })))
        }
      } catch (error) {
        console.error('Error fetching data:', error)
      } finally {
        setLoadingData(false)
      }
    }

    fetchData()
  }, [])

  // Fetch ref config when file type changes
  useEffect(() => {
    const fetchRefConfig = async () => {
      if (!fileType) return

      try {
        const res = await fetch(`/api/admin/ref-config?fileType=${fileType}`)
        const data = await res.json()
        if (data.success && data.data.length > 0) {
          setRefConfig({
            autoGenerate: data.data[0].autoGenerate,
            formatTemplate: data.data[0].formatTemplate,
          })
        } else {
          setRefConfig(null)
        }
      } catch (error) {
        console.error('Error fetching ref config:', error)
        setRefConfig(null)
      }
    }

    fetchRefConfig()
  }, [fileType])

  // Reset branch when law firm changes
  useEffect(() => {
    if (lawFirmId) {
      form.setValue('branchId', '')
    }
  }, [lawFirmId, form])

  // Filter branches by selected law firm
  const filteredBranches = branches.filter(b => b.lawFirmId === parseInt(lawFirmId || '0'))

  // Helper: Create new law firm
  const createLawFirm = async (name: string) => {
    try {
      const response = await fetch('/api/law-firms/quick-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create law firm')
      }

      if (result.success && result.data) {
        // Add to local state
        setLawFirms([...lawFirms, result.data])
        // Update form value with new ID
        form.setValue('lawFirmId', result.data.id.toString())
      }
    } catch (error: any) {
      console.error('Error creating law firm:', error)
      setError(error.message || 'Failed to create law firm')
      throw error
    }
  }

  // Helper: Create new branch
  const createBranch = async (name: string) => {
    if (!lawFirmId) {
      setError('Please select a law firm first')
      return
    }

    try {
      const response = await fetch('/api/admin/branches/quick-create', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name,
          lawFirmId: parseInt(lawFirmId),
        }),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || 'Failed to create branch')
      }

      if (result.success && result.data) {
        // Add to local state
        const newBranch = {
          id: result.data.id,
          name: result.data.name,
          code: result.data.code,
          lawFirmId: result.data.lawFirmId,
        }
        setBranches([...branches, newBranch])
        // Update form value with new ID
        form.setValue('branchId', result.data.id.toString())
      }
    } catch (error: any) {
      console.error('Error creating branch:', error)
      setError(error.message || 'Failed to create branch')
      throw error
    }
  }

  // Get project names based on file type
  const getProjectNames = () => {
    if (fileType === "POT&POC") return PROJECT_NAMES["POT&POC"]
    if (fileType === "Developer") return PROJECT_NAMES.Developer
    if (fileType === "Litigation") return PROJECT_NAMES.Litigation
    return []
  }

  async function onSubmit(data: FileIntakeFormData) {
    try {
      setIsSubmitting(true)
      setError(null)

      // Convert lawFirmId and branchId to numbers
      const submitData = {
        ...data,
        lawFirmId: parseInt(data.lawFirmId),
        branchId: parseInt(data.branchId),
        // Only send refNumber if not auto-generated
        refNumber: refConfig?.autoGenerate ? undefined : data.refNumber,
      }

      const response = await fetch("/api/files/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(submitData),
      })

      const result = await response.json()

      if (!response.ok) {
        throw new Error(result.error || "Failed to create file")
      }

      if (result.success) {
        // Clear localStorage after successful submission
        if (typeof window !== 'undefined') {
          localStorage.removeItem('frontDeskIntakeForm')

          // Trigger sidebar stats refresh
          window.dispatchEvent(new Event('refresh-sidebar-stats'))
        }

        // Redirect to the new file
        router.push(`/dashboard/files/${result.data.fileId}`)
        if (onSuccess) onSuccess()
      } else {
        throw new Error(result.error || "Failed to create file")
      }
    } catch (err) {
      console.error("Error submitting form:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* File Information Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>File Information</CardTitle>
                <CardDescription>Basic file details and metadata</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('lawFirmId', '')
                  form.setValue('branchId', '')
                  form.setValue('refNumber', '')
                  form.setValue('pic', '')
                  form.setValue('dof', '')
                  form.setValue('handoverDate', '')
                  form.setValue('denningNumber', '')
                  form.setValue('quotationNumber', '')
                  form.setValue('fileStatus', '')
                }}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
              >
                Clear Section
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* File Type */}
              <FormField
                control={form.control}
                name="fileType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File Type *</FormLabel>
                    <Select onValueChange={field.onChange} defaultValue={field.value}>
                      <FormControl>
                        <SelectTrigger className="cursor-pointer">
                          <SelectValue placeholder="Select file type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="SPA">SPA</SelectItem>
                        <SelectItem value="LOAN">LOAN</SelectItem>
                        <SelectItem value="POT&POC">POT&POC</SelectItem>
                        <SelectItem value="Developer">Developer</SelectItem>
                        <SelectItem value="Litigation">Litigation</SelectItem>
                        <SelectItem value="DOC/DRR">DOC/DRR</SelectItem>
                        <SelectItem value="AUCTION">AUCTION</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Law Firm */}
              <FormField
                control={form.control}
                name="lawFirmId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Company / Law Firm / Project *</FormLabel>
                    <FormControl>
                      <Combobox
                        options={lawFirms.map((firm) => ({
                          value: firm.id.toString(),
                          label: `${firm.name} (${firm.shortName})`,
                        }))}
                        value={field.value || ""}
                        onChange={field.onChange}
                        onCreateNew={createLawFirm}
                        placeholder={loadingData ? "Loading..." : "Select or type law firm name"}
                        searchPlaceholder="Search law firms..."
                        emptyMessage="No law firms found. Type to create new."
                        allowCustom={true}
                        disabled={loadingData}
                        isLoading={loadingData}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Branch */}
              <FormField
                control={form.control}
                name="branchId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Branch *</FormLabel>
                    <FormControl>
                      <Combobox
                        options={filteredBranches.map((branch) => ({
                          value: branch.id.toString(),
                          label: `${branch.name} (${branch.code})`,
                        }))}
                        value={field.value || ""}
                        onChange={field.onChange}
                        onCreateNew={createBranch}
                        placeholder={
                          !lawFirmId
                            ? "Select law firm first"
                            : loadingData
                            ? "Loading..."
                            : "Select or type branch name"
                        }
                        searchPlaceholder="Search branches..."
                        emptyMessage="No branches found. Type to create new."
                        allowCustom={true}
                        disabled={!lawFirmId || loadingData}
                        isLoading={loadingData}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Reference Number */}
              <FormField
                control={form.control}
                name="refNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>
                      Reference Number {refConfig?.autoGenerate ? '' : '*'}
                    </FormLabel>
                    <FormControl>
                      {refConfig?.autoGenerate ? (
                        <Input
                          placeholder="Auto-generated"
                          disabled
                          value=""
                          className="bg-muted"
                        />
                      ) : (
                        <Input
                          placeholder="Enter reference number manually"
                          {...field}
                        />
                      )}
                    </FormControl>
                    {refConfig?.autoGenerate && (
                      <p className="text-xs text-muted-foreground">
                        Will be auto-generated based on: {refConfig.formatTemplate}
                      </p>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* PIC */}
              <FormField
                control={form.control}
                name="pic"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PIC (Person In Charge)</FormLabel>
                    <FormControl>
                      <Input placeholder="Assign PIC" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Date Open File (DOF) */}
              <FormField
                control={form.control}
                name="dof"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Date Open File (DOF)</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Handover Date */}
              <FormField
                control={form.control}
                name="handoverDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Handover Date</FormLabel>
                    <FormControl>
                      <Input type="date" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Denning Number */}
              <FormField
                control={form.control}
                name="denningNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Denning Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter denning number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Quotation Number */}
              <FormField
                control={form.control}
                name="quotationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Quotation Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter quotation number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* File Status */}
              <FormField
                control={form.control}
                name="fileStatus"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>File Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="cursor-pointer">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Active">Active</SelectItem>
                        <SelectItem value="In Progress">In Progress</SelectItem>
                        <SelectItem value="Completed">Completed</SelectItem>
                        <SelectItem value="Pending">Pending</SelectItem>
                        <SelectItem value="On Hold">On Hold</SelectItem>
                        <SelectItem value="Cancelled">Cancelled</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>

            {/* Type of Matter - Only for Litigation */}
            {fileType === "Litigation" && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="typeOfMatter"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Type of Matter</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select type of matter" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {TYPE_OF_MATTER_OPTIONS.map((option) => (
                            <SelectItem key={option} value={option}>
                              {option}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {typeOfMatter === "Others" && (
                  <FormField
                    control={form.control}
                    name="customTypeOfMatter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Custom Type of Matter</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter custom type" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            )}

            {/* Project/Company Name - For POT&POC, Developer, Litigation */}
            {(fileType === "POT&POC" || fileType === "Developer" || fileType === "Litigation") && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>
                        {fileType === "Developer" || fileType === "Litigation"
                          ? "Company Name"
                          : "Project Name"}
                      </FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select project/company" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {getProjectNames().map((name) => (
                            <SelectItem key={name} value={name}>
                              {name}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {projectName === "Others" && (
                  <FormField
                    control={form.control}
                    name="customProjectName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>
                          Custom {fileType === "Developer" || fileType === "Litigation" ? "Company" : "Project"} Name
                        </FormLabel>
                        <FormControl>
                          <Input placeholder="Enter custom name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Multiple Clients Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Client Information</CardTitle>
                <CardDescription>Add one or more clients for this file</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('clients', [{ name: "", nric: "", phone: "", email: "", address: "" }])
                }}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
              >
                Clear Section
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-6">
            {fields.map((field, index) => (
              <div key={field.id} className="relative border rounded-lg p-4 space-y-4">
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-semibold">Client {index + 1}</h4>
                  {fields.length > 1 && (
                    <Button
                      type="button"
                      variant="destructive"
                      size="sm"
                      onClick={() => remove(index)}
                    >
                      <Trash2 className="h-4 w-4 mr-2" />
                      Remove
                    </Button>
                  )}
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* NRIC - Now First with Autocomplete */}
                  <FormField
                    control={form.control}
                    name={`clients.${index}.nric`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>NRIC / Registration No. *</FormLabel>
                        <FormControl>
                          <ClientAutocomplete
                            value={field.value || ''}
                            onChange={field.onChange}
                            onClientSelect={(client) => {
                              // Auto-fill all client fields when selected
                              form.setValue(`clients.${index}.name`, client.name || '')
                              form.setValue(`clients.${index}.phone`, client.phone || '')
                              form.setValue(`clients.${index}.email`, client.email || '')
                              form.setValue(`clients.${index}.address`, client.address || '')

                              // Show success toast
                              toast.success(`Client selected: ${client.name}`, {
                                description: 'All client information has been auto-filled',
                                duration: 3000,
                              })
                            }}
                            placeholder="012110-10-0276"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Client Name - Now Second */}
                  <FormField
                    control={form.control}
                    name={`clients.${index}.name`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Client Name *</FormLabel>
                        <FormControl>
                          <Input placeholder="Full name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Phone */}
                  <FormField
                    control={form.control}
                    name={`clients.${index}.phone`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Phone Number *</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="018-2041876"
                            maxLength={12}
                            {...field}
                            onChange={(e) => {
                              // Auto-format phone: XXX-XXXXXXX (max 12 chars with dash)
                              let value = e.target.value.replace(/\D/g, '') // Remove non-digits

                              if (value.length > 3) {
                                value = value.slice(0, 3) + '-' + value.slice(3)
                              }
                              if (value.length > 12) {
                                value = value.slice(0, 12)
                              }

                              field.onChange(value)
                            }}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Email */}
                  <FormField
                    control={form.control}
                    name={`clients.${index}.email`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Email *</FormLabel>
                        <FormControl>
                          <Input type="email" placeholder="client@example.com" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Address */}
                  <FormField
                    control={form.control}
                    name={`clients.${index}.address`}
                    render={({ field }) => (
                      <FormItem className="md:col-span-2">
                        <FormLabel>Address</FormLabel>
                        <FormControl>
                          <Textarea placeholder="Full address" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ))}

            <Button
              type="button"
              variant="outline"
              onClick={() => append({ name: "", nric: "", phone: "", email: "", address: "" })}
              className="w-full cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
            >
              <Plus className="h-4 w-4 mr-2" />
              Add Another Client
            </Button>
          </CardContent>
        </Card>

        {/* Property Details Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Property Details</CardTitle>
                <CardDescription>Information about the property</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('propertyAddress', '')
                  form.setValue('propertyType', '')
                  form.setValue('unitNo', '')
                  form.setValue('developerName', '')
                  form.setValue('titleType', '')
                  form.setValue('purchasePrice', '')
                  form.setValue('loanAmount', '')
                  form.setValue('markupPrice', '')
                  form.setValue('consent', '')
                  form.setValue('title', '')
                }}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
              >
                Clear Section
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Property Address */}
              <FormField
                control={form.control}
                name="propertyAddress"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Property Address</FormLabel>
                    <FormControl>
                      <Textarea placeholder="Full property address" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Property Type */}
              <FormField
                control={form.control}
                name="propertyType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Property Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="cursor-pointer">
                          <SelectValue placeholder="Select type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Landed">Landed</SelectItem>
                        <SelectItem value="High Rise">High Rise</SelectItem>
                        <SelectItem value="Commercial">Commercial</SelectItem>
                        <SelectItem value="Industrial">Industrial</SelectItem>
                        <SelectItem value="Agricultural">Agricultural</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Unit No */}
              <FormField
                control={form.control}
                name="unitNo"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Unit No.</FormLabel>
                    <FormControl>
                      <Input placeholder="Unit number" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Developer Name */}
              <FormField
                control={form.control}
                name="developerName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Developer Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Developer name" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Title Type */}
              <FormField
                control={form.control}
                name="titleType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title Type</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="cursor-pointer">
                          <SelectValue placeholder="Select title type" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="FREEHOLD">FREEHOLD</SelectItem>
                        <SelectItem value="LEASEHOLD">LEASEHOLD</SelectItem>
                        <SelectItem value="STRATA">STRATA</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Purchase Price */}
              <FormField
                control={form.control}
                name="purchasePrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Purchase Price (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Loan Amount */}
              <FormField
                control={form.control}
                name="loanAmount"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Loan Amount (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Markup Price */}
              <FormField
                control={form.control}
                name="markupPrice"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Markup Price (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Consent */}
              <FormField
                control={form.control}
                name="consent"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Consent</FormLabel>
                    <FormControl>
                      <Input placeholder="Consent details" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Title */}
              <FormField
                control={form.control}
                name="title"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Title</FormLabel>
                    <FormControl>
                      <Input placeholder="Title details" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* Financial Details Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Financial Details</CardTitle>
                <CardDescription>Fees, payments, and financial information</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('totalQuotation', '')
                  form.setValue('legalFees', '')
                  form.setValue('disbursement', '')
                  form.setValue('sst', '')
                  form.setValue('stampDuty', '')
                  form.setValue('balanceUnpaid', '')
                  form.setValue('paidToDate', '')
                  form.setValue('statusPayment', '')
                }}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
              >
                Clear Section
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Total Quotation */}
              <FormField
                control={form.control}
                name="totalQuotation"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Total Quotation (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Legal Fees */}
              <FormField
                control={form.control}
                name="legalFees"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Legal Fees (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Disbursement */}
              <FormField
                control={form.control}
                name="disbursement"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Disbursement (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* SST */}
              <FormField
                control={form.control}
                name="sst"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>SST (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Stamp Duty */}
              <FormField
                control={form.control}
                name="stampDuty"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Stamp Duty (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Balance Unpaid */}
              <FormField
                control={form.control}
                name="balanceUnpaid"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Balance Unpaid (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Paid to Date */}
              <FormField
                control={form.control}
                name="paidToDate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Paid to Date (RM)</FormLabel>
                    <FormControl>
                      <Input type="number" step="0.01" placeholder="0.00" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* Status Payment */}
              <FormField
                control={form.control}
                name="statusPayment"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Payment Status</FormLabel>
                    <Select onValueChange={field.onChange} value={field.value}>
                      <FormControl>
                        <SelectTrigger className="cursor-pointer">
                          <SelectValue placeholder="Select status" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        <SelectItem value="Paid">Paid</SelectItem>
                        <SelectItem value="Partial">Partial</SelectItem>
                        <SelectItem value="Unpaid">Unpaid</SelectItem>
                        <SelectItem value="Overdue">Overdue</SelectItem>
                      </SelectContent>
                    </Select>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </CardContent>
        </Card>

        {/* SPA-Specific Fields */}
        {fileType === "SPA" && (
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>SPA Details</CardTitle>
                  <CardDescription>Additional information for SPA files</CardDescription>
                </div>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    form.setValue('actingFor', '')
                    form.setValue('bank', '')
                    form.setValue('bankBranch', '')
                    form.setValue('agentBanker', '')
                    form.setValue('agencyBank', '')
                    form.setValue('loanSolicitor', '')
                    form.setValue('purchaserSolicitor', '')
                    form.setValue('vendorSolicitor', '')
                    form.setValue('dateReceivedLI', '')
                    form.setValue('dateClosedFile', '')
                    form.setValue('spaDate', '')
                    form.setValue('completionDate', '')
                    form.setValue('estimatedCompDate', '')
                    form.setValue('pairingFile', '')
                  }}
                  className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
                >
                  Clear Section
                </Button>
              </div>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* Acting For */}
                <FormField
                  control={form.control}
                  name="actingFor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Acting For</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select acting for" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="PURCHASER">PURCHASER</SelectItem>
                          <SelectItem value="VENDOR">VENDOR</SelectItem>
                          <SelectItem value="P&V">P&V</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Bank */}
                <FormField
                  control={form.control}
                  name="bank"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank</FormLabel>
                      <FormControl>
                        <Input placeholder="Bank name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Bank Branch */}
                <FormField
                  control={form.control}
                  name="bankBranch"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Bank Branch</FormLabel>
                      <FormControl>
                        <Input placeholder="Branch name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Agent/Banker */}
                <FormField
                  control={form.control}
                  name="agentBanker"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agent/Banker</FormLabel>
                      <FormControl>
                        <Input placeholder="Agent or banker name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Agency/Bank */}
                <FormField
                  control={form.control}
                  name="agencyBank"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Agency/Bank</FormLabel>
                      <FormControl>
                        <Input placeholder="Agency or bank name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Loan Solicitor */}
                <FormField
                  control={form.control}
                  name="loanSolicitor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loan Solicitor</FormLabel>
                      <FormControl>
                        <Input placeholder="Loan solicitor name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Purchaser Solicitor */}
                <FormField
                  control={form.control}
                  name="purchaserSolicitor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Purchaser Solicitor</FormLabel>
                      <FormControl>
                        <Input placeholder="Purchaser solicitor name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Vendor Solicitor */}
                <FormField
                  control={form.control}
                  name="vendorSolicitor"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Vendor Solicitor</FormLabel>
                      <FormControl>
                        <Input placeholder="Vendor solicitor name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date Received LI */}
                <FormField
                  control={form.control}
                  name="dateReceivedLI"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date Received LI</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Date Closed File */}
                <FormField
                  control={form.control}
                  name="dateClosedFile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Date Closed File</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* SPA Date */}
                <FormField
                  control={form.control}
                  name="spaDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>SPA Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Completion Date */}
                <FormField
                  control={form.control}
                  name="completionDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Completion Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Estimated Completion Date */}
                <FormField
                  control={form.control}
                  name="estimatedCompDate"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Estimated Completion Date</FormLabel>
                      <FormControl>
                        <Input type="date" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {/* Pairing File */}
                <FormField
                  control={form.control}
                  name="pairingFile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pairing File</FormLabel>
                      <FormControl>
                        <Input placeholder="Pairing file reference" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>
        )}

        {/* Remarks Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Remarks</CardTitle>
                <CardDescription>Additional notes and comments</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('remarks', '')
                }}
                className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
              >
                Clear Section
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <FormField
              control={form.control}
              name="remarks"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Textarea
                      placeholder="Enter any additional remarks or notes..."
                      className="min-h-[100px]"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </CardContent>
        </Card>

        {/* Submit Button */}
        <div className="flex gap-4 justify-end">
          <Button
            type="button"
            variant="outline"
            onClick={() => router.back()}
            disabled={isSubmitting}
            className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
          >
            Cancel
          </Button>
          <Button
            type="submit"
            disabled={isSubmitting}
            variant="outline"
            className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                Creating File...
              </>
            ) : (
              "Create File"
            )}
          </Button>
        </div>
      </form>
    </Form>
  )
}
