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

// Loan type options for LOAN file type (used in ref number)
const LOAN_TYPES = [
  "LPSSA",
  "RHBANK",
  "CIMB",
  "MAYBANK",
  "PUBLIC",
  "AMBANK",
  "HONG LEONG",
  "OCBC",
  "UOB",
  "AFFIN",
  "BSN",
  "AGRO",
  "MBSB",
  "Others",
]

// Form validation schema
const fileIntakeSchema = z.object({
  // File Information
  fileType: z.enum(["SPA", "LOAN", "POT&POC", "Developer", "Litigation", "DOC/DRR", "AUCTION"]),
  loanType: z.string().optional(), // For LOAN file type - bank/loan type for ref number
  customLoanType: z.string().optional(), // Custom loan type if "Others" selected
  lawFirmId: z.string().min(1, "Law firm is required"),
  branchId: z.string().min(1, "Branch is required"),
  refNumber: z.string().optional(), // Optional - can be auto-generated
  picId: z.string().optional(),
  dof: z.string().optional(),
  quotationNumber: z.string().optional(),
  branchName: z.string().optional(),

  // Multiple Clients
  clients: z.array(
    z.object({
      name: z.string().min(1, "Client name is required"),
      nric: z.string().min(1, "NRIC is required"),
      gender: z.string().optional(),
      phone: z.string().optional(),
      email: z.string().optional(),
      address: z.string().optional(),
    })
  ).min(1, "At least one client is required"),

  // Type of Matter (Litigation only)
  typeOfMatter: z.string().optional(),
  customTypeOfMatter: z.string().optional(),

  // Project/Company Name
  projectName: z.string().optional(),
  customProjectName: z.string().optional(),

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
  showClearAll?: boolean
}

export function FileIntakeForm({ onSuccess, showClearAll = true }: FileIntakeFormProps = {}) {
  const router = useRouter()
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lawFirms, setLawFirms] = useState<{ id: number; name: string; shortName: string }[]>([])
  const [branches, setBranches] = useState<{ id: number; name: string; code: string; lawFirmId: number }[]>([])
  const [users, setUsers] = useState<{ id: number; name: string; department: string }[]>([])
  const [refConfig, setRefConfig] = useState<{ autoGenerate: boolean; formatTemplate: string } | null>(null)
  const [refNumberPreview, setRefNumberPreview] = useState<string>("")
  const [managerInitials, setManagerInitials] = useState<string>("")
  const [loadingData, setLoadingData] = useState(true)
  const [isMounted, setIsMounted] = useState(false)

  // Default values - always return clean defaults (localStorage loaded separately in useEffect)
  const getDefaultValues = () => ({
    fileType: "" as any, // Empty string so user must select, will persist like other fields
    loanType: "",
    customLoanType: "",
    lawFirmId: "",
    branchId: "",
    clients: [{ name: "", nric: "", gender: "", phone: "", email: "", address: "" }],
    refNumber: "",
    picId: "",
    dof: "",
    quotationNumber: "",
    branchName: "",
    typeOfMatter: "",
    customTypeOfMatter: "",
    projectName: "",
    customProjectName: "",
    propertyAddress: "",
    propertyType: "",
    unitNo: "",
    developerName: "",
    purchasePrice: "",
    loanAmount: "",
    markupPrice: "",
    consent: "",
    title: "",
    titleType: "" as const,
    totalQuotation: "",
    legalFees: "",
    disbursement: "",
    sst: "",
    stampDuty: "",
    balanceUnpaid: "",
    paidToDate: "",
    statusPayment: "",
    actingFor: "" as const,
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
    remarks: "",
  })

  const form = useForm<FileIntakeFormData>({
    resolver: zodResolver(fileIntakeSchema),
    defaultValues: getDefaultValues(),
  })

  // Load saved form data from localStorage after component mounts
  useEffect(() => {
    setIsMounted(true)

    if (typeof window !== 'undefined') {
      const saved = localStorage.getItem('frontDeskIntakeForm')
      if (saved) {
        try {
          const savedData = JSON.parse(saved)
          // Reset form with saved data (fileType will persist like other fields now)
          form.reset(savedData, { keepDefaultValues: false })
        } catch (e) {
          console.error('Failed to load saved form data:', e)
        }
      }
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // Listen for clear all form event
  useEffect(() => {
    const handleClearAll = () => {
      form.reset(getDefaultValues())
    }

    window.addEventListener('clear-all-form', handleClearAll)

    return () => {
      window.removeEventListener('clear-all-form', handleClearAll)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "clients",
  })

  const fileType = form.watch("fileType")
  const loanType = form.watch("loanType")
  const customLoanType = form.watch("customLoanType")
  const lawFirmId = form.watch("lawFirmId")
  const branchId = form.watch("branchId")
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

  // Fetch law firms, branches, users, and ref config on mount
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

        // Fetch all users for PIC selection
        const usersRes = await fetch('/api/users')
        const usersData = await usersRes.json()
        if (usersData.success) {
          setUsers(usersData.data.map((u: any) => ({
            id: u.id,
            name: u.name,
            department: u.department || '',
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

  // Fetch ref number preview when branchId, fileType, and refConfig are available
  useEffect(() => {
    const fetchRefNumberPreview = async () => {
      if (!branchId || !fileType || !refConfig?.autoGenerate) {
        setRefNumberPreview("")
        return
      }

      // For LOAN type, need loan type selected (unless custom)
      if (fileType === "LOAN" && !loanType) {
        setRefNumberPreview("")
        return
      }

      try {
        // Determine the type code for ref number
        // For LOAN: use selected loan type (e.g., LPSSA, RHBANK)
        // For others: use fileType directly (e.g., SPA)
        let typeCode: string = fileType
        if (fileType === "LOAN") {
          typeCode = loanType === "Others" ? (customLoanType || "LOAN") : (loanType || "LOAN")
        }

        const res = await fetch(`/api/files/generate-ref-number?branchId=${branchId}&fileType=${typeCode}`)
        const data = await res.json()
        if (data.success && data.data?.refNumber) {
          // Remove manager initials placeholder from preview (ends with /??? or /IAM etc)
          const preview = data.data.refNumber.replace(/\/[A-Z?]+$/, '/')
          setRefNumberPreview(preview)
        }
      } catch (error) {
        console.error('Error fetching ref number preview:', error)
      }
    }

    fetchRefNumberPreview()
  }, [branchId, fileType, loanType, customLoanType, refConfig?.autoGenerate])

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

  // Map file type to department for PIC filtering
  const getDepartmentByFileType = (type: string): string => {
    switch (type) {
      case "SPA":
      case "LOAN":
      case "POT&POC":
      case "POT":
      case "POC":
      case "Developer":
      case "DOC/DRR":
      case "AUCTION":
        return "Conveyancing"
      case "Litigation":
        return "Litigation"
      default:
        return ""
    }
  }

  // Filter users by department based on file type
  const getFilteredUsers = () => {
    if (!fileType) return users
    const department = getDepartmentByFileType(fileType)
    if (!department) return users
    return users.filter(u => u.department === department)
  }

  // Helper function to handle amount input change (enforce 2 decimal places)
  const handleAmountChange = (e: React.ChangeEvent<HTMLInputElement>, field: any) => {
    const value = e.target.value
    // Allow empty string
    if (value === '') {
      field.onChange(value)
      return
    }
    // Check if value has more than 2 decimal places
    const parts = value.split('.')
    if (parts.length === 2 && parts[1].length > 2) {
      return // Prevent input if more than 2 decimal places
    }
    field.onChange(e.target.value)
  }

  // Helper function to format amount on blur
  const handleAmountBlur = (e: React.FocusEvent<HTMLInputElement>, field: any) => {
    const value = parseFloat(e.target.value)
    if (!isNaN(value)) {
      field.onChange(value.toFixed(2))
    }
  }

  // Helper function to auto uppercase text input
  const handleUppercaseChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>, field: any) => {
    const uppercaseValue = e.target.value.toUpperCase()
    field.onChange(uppercaseValue)
  }

  async function onSubmit(data: FileIntakeFormData) {
    try {
      setIsSubmitting(true)
      setError(null)

      // Remove dashes from NRIC before submitting (store only digits)
      const clientsWithUnformattedNric = data.clients.map(client => ({
        ...client,
        nric: client.nric ? unformatNric(client.nric) : undefined,
      }))

      // Determine the type code for ref number
      // For LOAN: use selected loan type (e.g., LPSSA, RHBANK)
      // For others: use fileType directly (e.g., SPA)
      let refNumberTypeCode: string = data.fileType
      if (data.fileType === "LOAN") {
        refNumberTypeCode = data.loanType === "Others" ? (data.customLoanType || "LOAN") : (data.loanType || "LOAN")
      }

      // Convert lawFirmId and branchId to numbers
      const submitData = {
        ...data,
        clients: clientsWithUnformattedNric,
        lawFirmId: parseInt(data.lawFirmId),
        branchId: parseInt(data.branchId),
        // Only send refNumber if not auto-generated
        refNumber: refConfig?.autoGenerate ? undefined : data.refNumber,
        // Include manager initials for auto-generated ref numbers
        managerInitials: refConfig?.autoGenerate ? managerInitials : undefined,
        // Include ref number type (loan type for LOAN, fileType for others)
        refNumberType: refConfig?.autoGenerate ? refNumberTypeCode : undefined,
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

        // Show success notification
        toast.success('File created successfully!', {
          description: `File ${result.data.refNumber || 'created'} has been added to the system`,
          duration: 3000,
        })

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

  // Handle validation errors - show toast alert
  const onFormError = (errors: any) => {
    console.log("Form validation errors:", errors)

    // Collect all error messages
    const errorMessages: string[] = []

    // Check file details errors
    if (errors.fileType) errorMessages.push("File Type is required")
    if (errors.lawFirmId) errorMessages.push("Company / Law Firm is required")
    if (errors.branchId) errorMessages.push("Branch is required")
    if (errors.loanType) errorMessages.push("Loan Type / Bank is required")

    // Check client errors
    if (errors.clients) {
      if (Array.isArray(errors.clients)) {
        errors.clients.forEach((clientError: any, index: number) => {
          if (clientError?.nric) {
            errorMessages.push(`Client ${index + 1}: NRIC is required`)
          }
          if (clientError?.name) {
            errorMessages.push(`Client ${index + 1}: Name is required`)
          }
        })
      } else if (errors.clients.message) {
        errorMessages.push(errors.clients.message)
      }
    }

    // Show toast with errors
    if (errorMessages.length > 0) {
      toast.error("Please fill in required fields", {
        description: errorMessages.slice(0, 3).join(", ") + (errorMessages.length > 3 ? ` (+${errorMessages.length - 3} more)` : ""),
        duration: 5000,
      })
    } else {
      toast.error("Please check the form for errors", {
        duration: 5000,
      })
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit, onFormError)} className="space-y-6">
        {error && (
          <div className="bg-red-50 border border-red-200 text-red-800 px-4 py-3 rounded-lg">
            {error}
          </div>
        )}

        {/* Clear All Button */}
        {showClearAll && (
          <div className="flex justify-end">
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => {
                form.reset(getDefaultValues())
                // Clear localStorage
                if (typeof window !== 'undefined') {
                  localStorage.removeItem('frontDeskIntakeForm')
                }
              }}
              className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300"
            >
              Clear All Form
            </Button>
          </div>
        )}

        {/* File Details Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>File Details</CardTitle>
                <CardDescription>Basic file details and metadata</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('fileType', '' as any)
                  form.setValue('loanType', '')
                  form.setValue('customLoanType', '')
                  form.setValue('lawFirmId', '')
                  form.setValue('branchId', '')
                  form.setValue('refNumber', '')
                  form.setValue('picId', '')
                  form.setValue('dof', '')
                  form.setValue('quotationNumber', '')
                  form.setValue('projectName', '')
                  form.setValue('customProjectName', '')
                  form.setValue('typeOfMatter', '')
                  form.setValue('customTypeOfMatter', '')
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
                    <Select onValueChange={field.onChange} value={field.value}>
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

              {/* Loan Type - Only for LOAN file type */}
              {fileType === "LOAN" && (
                <FormField
                  control={form.control}
                  name="loanType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Loan Type / Bank *</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select loan type" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {LOAN_TYPES.map((type) => (
                            <SelectItem key={type} value={type}>{type}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormDescription>
                        This will be used in the reference number (e.g., AHS/LPSSA/1/2-26/)
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Custom Loan Type - When "Others" selected */}
              {fileType === "LOAN" && loanType === "Others" && (
                <FormField
                  control={form.control}
                  name="customLoanType"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Loan Type *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter loan type code (e.g., HSBC)"
                          {...field}
                          onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                        />
                      </FormControl>
                      <FormDescription>
                        Enter the bank/loan type code for the reference number
                      </FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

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

              {/* Reference Number - Auto-generated with Manager Initials */}
              <FormField
                control={form.control}
                name="refNumber"
                render={({ field }) => (
                  <FormItem className="md:col-span-2">
                    <FormLabel>Reference Number</FormLabel>
                    {refConfig?.autoGenerate ? (
                      // Auto-generate mode: show preview + manager initials input
                      <div className="space-y-3">
                        <div className="p-4 bg-white dark:bg-white border-2 border-gray-900 dark:border-gray-900 rounded-lg">
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-sm font-medium text-gray-700">Ref No:</span>
                            <code className="px-3 py-1.5 bg-gray-100 border border-gray-400 rounded font-mono text-base text-gray-900">
                              {refNumberPreview || (branchId && fileType ? "Loading..." : "Select branch & file type")}
                            </code>
                            <span className="text-lg font-bold text-gray-500">+</span>
                            <div className="relative">
                              <Input
                                placeholder="IAM"
                                value={managerInitials}
                                onChange={(e) => setManagerInitials(e.target.value.toUpperCase())}
                                className="w-20 h-9 text-center font-mono text-base font-semibold uppercase bg-white border-2 border-blue-500 focus:border-blue-600 focus:ring-blue-500 text-gray-900 placeholder:text-gray-400"
                                maxLength={5}
                              />
                              <span className="absolute -top-2 left-1/2 -translate-x-1/2 px-1 text-[10px] font-medium text-blue-600 bg-white">
                                Initials
                              </span>
                            </div>
                          </div>
                          {refNumberPreview && (
                            <div className="mt-3 pt-3 border-t border-gray-300">
                              <span className="text-sm font-medium text-gray-700">Final: </span>
                              <code className="px-3 py-1.5 bg-green-100 border border-green-500 rounded font-mono text-base font-semibold text-green-800">
                                {refNumberPreview}{managerInitials || '___'}
                              </code>
                            </div>
                          )}
                        </div>
                        <p className="text-xs text-gray-500">
                          Enter manager initials: <span className="font-medium">IAM</span>, <span className="font-medium">VIE</span>, <span className="font-medium">QIST</span>, etc.
                        </p>
                      </div>
                    ) : (
                      // Manual mode: show input field with manager initials guidance
                      <div className="space-y-2">
                        <FormControl>
                          <Input
                            placeholder="e.g., AHS/SPA/1/2-26/IAM"
                            {...field}
                            onChange={(e) => field.onChange(e.target.value.toUpperCase())}
                            className="font-mono text-lg"
                          />
                        </FormControl>
                        <p className="text-sm text-gray-700 dark:text-gray-300">
                          Format: <strong>PREFIX/TYPE/NUM/MONTH-YEAR/MANAGER</strong> (e.g., AHS/SPA/1/2-26/IAM)
                        </p>
                      </div>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />

              {/* PIC */}
              <FormField
                control={form.control}
                name="picId"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>PIC (Person In Charge)</FormLabel>
                    <FormControl>
                      <Combobox
                        options={getFilteredUsers().map((user) => ({
                          value: user.id.toString(),
                          label: user.name,
                        }))}
                        value={field.value || ""}
                        onChange={field.onChange}
                        placeholder={loadingData ? "Loading..." : !fileType ? "Select file type first" : "Select PIC"}
                        searchPlaceholder="Search PIC..."
                        emptyMessage={!fileType ? "Please select file type first" : "No users found for this department."}
                        allowCustom={false}
                        disabled={loadingData || !fileType}
                        isLoading={loadingData}
                      />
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

              {/* Type of Matter - For Litigation */}
              {fileType === "Litigation" && (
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
              )}

              {/* Custom Type of Matter - For Litigation when "Others" selected */}
              {fileType === "Litigation" && typeOfMatter === "Others" && (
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

              {/* Company Name - For Litigation (beside Type of Matter or Custom Type) */}
              {fileType === "Litigation" && (
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company Name</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select company" />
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
              )}

              {/* Custom Company Name - For Litigation when "Others" selected */}
              {fileType === "Litigation" && projectName === "Others" && (
                <FormField
                  control={form.control}
                  name="customProjectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Company Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter custom company name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

              {/* Project Name - Only for Developer file type */}
              {fileType === "Developer" && (
                <FormField
                  control={form.control}
                  name="projectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Project Name</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Enter project name" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {PROJECT_NAMES.Developer.map((name) => (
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
              )}

              {/* Custom Project Name - Only when "Others" is selected for Developer */}
              {fileType === "Developer" && projectName === "Others" && (
                <FormField
                  control={form.control}
                  name="customProjectName"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Custom Project Name</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter custom project name" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              )}

            </div>
          </CardContent>
        </Card>

        {/* Multiple Clients Card */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>Client Details</CardTitle>
                <CardDescription>Add one or more clients for this file</CardDescription>
              </div>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={() => {
                  form.setValue('clients', [{ name: "", nric: "", gender: "", phone: "", email: "", address: "" }])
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
                            onChange={(value) => {
                              const formatted = formatNric(value)
                              field.onChange(formatted)

                              // Auto-detect gender from NRIC
                              const gender = detectGenderFromNric(formatted)
                              if (gender) {
                                form.setValue(`clients.${index}.gender`, gender)
                              }
                            }}
                            onClientSelect={(client) => {
                              // Auto-fill all client fields when selected
                              const formattedNric = client.nric ? formatNric(client.nric) : ''
                              form.setValue(`clients.${index}.nric`, formattedNric)

                              // Auto-detect gender from NRIC
                              const gender = detectGenderFromNric(formattedNric)
                              if (gender) {
                                form.setValue(`clients.${index}.gender`, gender)
                              }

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
                            placeholder="990101-01-1234 (12 digits)"
                            maxLength={14}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {/* Gender - Auto-detected */}
                  <FormField
                    control={form.control}
                    name={`clients.${index}.gender`}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Gender</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Auto-detected from NRIC"
                            {...field}
                            readOnly
                            className="bg-muted cursor-not-allowed"
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Client Name */}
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
                        <FormLabel>Phone Number</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="0123456789 (digits only, 15 max)"
                            value={field.value}
                            onChange={(e) => {
                              const formatted = formatPhone(e.target.value)
                              field.onChange(formatted)
                            }}
                            maxLength={15}
                            inputMode="tel"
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
                        <FormLabel>Email</FormLabel>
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
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={field.value || ""}
                        onKeyDown={(e) => {
                          if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                            e.preventDefault()
                          }
                        }}
                        onChange={(e) => handleAmountChange(e, field)}
                        onBlur={(e) => handleAmountBlur(e, field)}
                      />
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
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={field.value || ""}
                        onKeyDown={(e) => {
                          if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                            e.preventDefault()
                          }
                        }}
                        onChange={(e) => handleAmountChange(e, field)}
                        onBlur={(e) => handleAmountBlur(e, field)}
                      />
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
                      <Input
                        type="number"
                        step="0.01"
                        min="0"
                        placeholder="0.00"
                        value={field.value || ""}
                        onKeyDown={(e) => {
                          if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                            e.preventDefault()
                          }
                        }}
                        onChange={(e) => handleAmountChange(e, field)}
                        onBlur={(e) => handleAmountBlur(e, field)}
                      />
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

                {/* Pairing File */}
                <FormField
                  control={form.control}
                  name="pairingFile"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pairing File</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter pairing file reference" {...field} />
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
