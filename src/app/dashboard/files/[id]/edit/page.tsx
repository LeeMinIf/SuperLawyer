"use client"

/**
 * Comprehensive File Edit Page
 * Allows editing of ALL fields from FileIntakeForm
 * Updates file, client, property, and financial information
 */

import { useState, useEffect } from "react"
import { useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { useRouter, useParams } from "next/navigation"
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
import { Loader2, ArrowLeft } from "lucide-react"
import { toast } from "sonner"
import Link from "next/link"
import { Combobox } from "@/components/ui/combobox"
import { ClientAutocomplete } from "@/components/ui/client-autocomplete"

// Form validation schema (matching FileIntakeForm)
const fileEditSchema = z.object({
  // File Information
  fileType: z.enum(["SPA", "LOAN", "POT&POC", "Developer", "Litigation", "DOC/DRR", "AUCTION"]),
  lawFirmId: z.string().min(1, "Law firm is required"),
  branchId: z.string().min(1, "Branch is required"),
  refNumber: z.string().min(1, "Reference number is required"),
  picId: z.string().optional(),
  dof: z.string().optional(),
  handoverDate: z.string().optional(),
  quotationNumber: z.string().optional(),
  fileStatus: z.string().optional(),

  // Client Information
  clientName: z.string().min(1, "Client name is required"),
  clientNric: z.string().min(1, "NRIC is required"),
  clientPhone: z.string().min(1, "Phone is required"),
  clientEmail: z.string().email("Invalid email format"),
  clientAddress: z.string().optional(),

  // Type of Matter (Litigation only)
  typeOfMatter: z.string().optional(),

  // Project/Company Name
  projectName: z.string().optional(),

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

  // SPA-specific fields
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

type FileEditFormData = z.infer<typeof fileEditSchema>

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

export default function FileEditPage() {
  const router = useRouter()
  const params = useParams()
  const fileId = params?.id as string

  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [lawFirms, setLawFirms] = useState<{ id: number; name: string; shortName: string }[]>([])
  const [branches, setBranches] = useState<{ id: number; name: string; code: string; lawFirmId: number }[]>([])
  const [users, setUsers] = useState<{ id: number; name: string; department: string }[]>([])
  const [loadingData, setLoadingData] = useState(false)

  const form = useForm<FileEditFormData>({
    resolver: zodResolver(fileEditSchema),
  })

  const fileType = form.watch("fileType")
  const lawFirmId = form.watch("lawFirmId")

  // Filter branches by selected law firm
  const filteredBranches = branches.filter(b => b.lawFirmId === parseInt(lawFirmId || '0'))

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

  // Load file data, law firms, and branches
  useEffect(() => {
    const loadData = async () => {
      try {
        setIsLoading(true)

        // Fetch file data
        const fileRes = await fetch(`/api/files/${fileId}`)
        const fileData = await fileRes.json()

        if (!fileData.success) {
          throw new Error(fileData.error || "Failed to load file")
        }

        const file = fileData.data

        // Fetch law firms
        const lawFirmsRes = await fetch('/api/law-firms')
        const lawFirmsData = await lawFirmsRes.json()
        if (lawFirmsData.success) {
          setLawFirms(lawFirmsData.data)
        }

        // Fetch branches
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
        setLoadingData(true)
        const usersRes = await fetch('/api/users')
        const usersData = await usersRes.json()
        if (usersData.success) {
          setUsers(usersData.data.map((u: any) => ({
            id: u.id,
            name: u.name,
            department: u.department || '',
          })))
        }
        setLoadingData(false)

        // Format dates for input fields
        const formatDate = (date: string | null) => {
          if (!date) return ""
          try {
            return new Date(date).toISOString().split('T')[0]
          } catch {
            return ""
          }
        }

        // Debug: Log the file data to check property values
        console.log('File data loaded:', {
          fileType: file.fileType,
          lawFirmId: file.lawFirmId,
          branchId: file.branchId,
          propertyType: file.property?.propertyType,
          titleType: file.property?.titleType,
          actingFor: file.actingFor,
          fileStatus: file.fileStatus,
        })

        console.log('Law Firms:', lawFirms)
        console.log('Branches:', branches)

        // Populate form with file data
        form.reset({
          // File Information
          fileType: file.fileType,
          lawFirmId: file.lawFirmId?.toString() || "",
          branchId: file.branchId?.toString() || "",
          refNumber: file.refNumber || "",
          picId: file.picId?.toString() || "",
          dof: formatDate(file.dof),
          handoverDate: formatDate(file.handoverDate),
          quotationNumber: file.quotationNumber || "",
          fileStatus: file.fileStatus || "",

          // Client Information
          clientName: file.client?.name || "",
          clientNric: file.client?.nric || "",
          clientPhone: file.client?.phone || "",
          clientEmail: file.client?.email || "",
          clientAddress: file.client?.address || "",

          // Type of Matter
          typeOfMatter: file.typeOfMatter || "",

          // Project/Company Name
          projectName: file.projectName || "",

          // SANCO Branch
          sancoBranch: file.sancoBranch || "",

          // Property Details
          propertyAddress: file.property?.propertyAddress || "",
          propertyType: file.property?.propertyType?.trim() || "",
          unitNo: file.property?.unitNo || "",
          developerName: file.property?.developerName || "",
          purchasePrice: file.property?.purchasePrice?.toString() || "",
          loanAmount: file.property?.loanAmount?.toString() || "",
          markupPrice: file.property?.markupPrice?.toString() || "",
          consent: file.property?.consent || "",
          title: file.property?.title || "",
          titleType: file.property?.titleType?.trim() || "",

          // Financial Details
          totalQuotation: file.financial?.totalQuotation?.toString() || "",
          legalFees: file.financial?.legalFees?.toString() || "",
          disbursement: file.financial?.disbursement?.toString() || "",
          sst: file.financial?.sst?.toString() || "",
          stampDuty: file.financial?.stampDuty?.toString() || "",
          balanceUnpaid: file.financial?.balanceUnpaid?.toString() || "",
          paidToDate: file.financial?.paidToDate?.toString() || "",
          statusPayment: file.financial?.statusPayment?.trim() || "",

          // SPA-specific fields
          actingFor: file.actingFor?.trim() || "",
          bank: file.bank || "",
          bankBranch: file.bankBranch || "",
          agentBanker: file.agentBanker || "",
          agencyBank: file.agencyBank || "",
          loanSolicitor: file.loanSolicitor || "",
          purchaserSolicitor: file.purchaserSolicitor || "",
          vendorSolicitor: file.vendorSolicitor || "",
          dateReceivedLI: formatDate(file.dateReceivedLI),
          dateClosedFile: formatDate(file.dateClosedFile),
          spaDate: formatDate(file.spaDate),
          completionDate: formatDate(file.completionDate),
          estimatedCompDate: formatDate(file.estimatedCompDate),
          pairingFile: file.pairingFile || "",

          // Remarks
          remarks: file.financial?.remarks || "",
        })

        // Debug: Log form values after reset
        console.log('Form values after reset:', form.getValues())
      } catch (err) {
        console.error("Error loading file:", err)
        setError(err instanceof Error ? err.message : "Failed to load file")
        toast.error("Failed to load file data")
      } finally {
        setIsLoading(false)
      }
    }

    if (fileId) {
      loadData()
    }
  }, [fileId, form])

  async function onSubmit(data: FileEditFormData) {
    try {
      setIsSubmitting(true)
      setError(null)

      // Prepare update payload
      const updateData = {
        // File fields
        fileType: data.fileType,
        lawFirmId: parseInt(data.lawFirmId),
        branchId: parseInt(data.branchId),
        refNumber: data.refNumber,
        pic: data.picId ? parseInt(data.picId) : null,
        dof: data.dof,
        handoverDate: data.handoverDate,
        quotationNumber: data.quotationNumber,
        fileStatus: data.fileStatus,
        typeOfMatter: data.typeOfMatter,
        projectName: data.projectName,
        sancoBranch: data.sancoBranch,
        actingFor: data.actingFor,
        bank: data.bank,
        bankBranch: data.bankBranch,
        agentBanker: data.agentBanker,
        agencyBank: data.agencyBank,
        loanSolicitor: data.loanSolicitor,
        purchaserSolicitor: data.purchaserSolicitor,
        vendorSolicitor: data.vendorSolicitor,
        dateReceivedLI: data.dateReceivedLI,
        dateClosedFile: data.dateClosedFile,
        spaDate: data.spaDate,
        completionDate: data.completionDate,
        estimatedCompDate: data.estimatedCompDate,
        pairingFile: data.pairingFile,

        // Client fields
        client: {
          name: data.clientName,
          nric: data.clientNric,
          phone: data.clientPhone,
          email: data.clientEmail,
          address: data.clientAddress,
        },

        // Property fields
        property: {
          propertyAddress: data.propertyAddress,
          propertyType: data.propertyType,
          unitNo: data.unitNo,
          developerName: data.developerName,
          purchasePrice: data.purchasePrice ? parseFloat(data.purchasePrice) : null,
          loanAmount: data.loanAmount ? parseFloat(data.loanAmount) : null,
          markupPrice: data.markupPrice ? parseFloat(data.markupPrice) : null,
          consent: data.consent,
          title: data.title,
          titleType: data.titleType,
        },

        // Financial fields
        financial: {
          totalQuotation: data.totalQuotation ? parseFloat(data.totalQuotation) : null,
          legalFees: data.legalFees ? parseFloat(data.legalFees) : null,
          disbursement: data.disbursement ? parseFloat(data.disbursement) : null,
          sst: data.sst ? parseFloat(data.sst) : null,
          stampDuty: data.stampDuty ? parseFloat(data.stampDuty) : null,
          balanceUnpaid: data.balanceUnpaid ? parseFloat(data.balanceUnpaid) : null,
          paidToDate: data.paidToDate ? parseFloat(data.paidToDate) : null,
          statusPayment: data.statusPayment,
          remarks: data.remarks,
        },
      }

      console.log('📤 Sending file update request:', updateData)

      const response = await fetch(`/api/files/${fileId}/update`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(updateData),
      })

      const result = await response.json()
      console.log('📥 File update response:', result)

      if (!response.ok) {
        console.error('❌ Response not OK:', response.status, result)
        throw new Error(result.error || "Failed to update file")
      }

      if (result.success) {
        console.log('✅ File updated successfully!')
        toast.success("File updated successfully")
        router.push(`/dashboard/files/${fileId}`)
      } else {
        console.error('❌ Update failed:', result)
        throw new Error(result.error || "Failed to update file")
      }
    } catch (err) {
      console.error("Error updating file:", err)
      setError(err instanceof Error ? err.message : "An error occurred")
      toast.error(err instanceof Error ? err.message : "Failed to update file")
    } finally {
      setIsSubmitting(false)
    }
  }

  if (isLoading) {
    return (
      <div className="container mx-auto p-6">
        <div className="flex items-center justify-center h-64">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      </div>
    )
  }

  if (error && !isLoading) {
    return (
      <div className="container mx-auto p-6">
        <Card>
          <CardHeader>
            <CardTitle className="text-red-600">Error</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-red-600">{error}</p>
            <Button variant="outline" onClick={() => router.back()} className="mt-4">
              Go Back
            </Button>
          </CardContent>
        </Card>
      </div>
    )
  }

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Page Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="icon" asChild className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black">
          <Link href={`/dashboard/files/${fileId}`}>
            <ArrowLeft className="h-5 w-5" />
          </Link>
        </Button>
        <div>
          <h1 className="text-2xl font-bold">Edit File</h1>
          <p className="text-muted-foreground">Update file information and related data</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          {/* File Information Card */}
          <Card>
            <CardHeader>
              <CardTitle>File Information</CardTitle>
              <CardDescription>Basic file details and metadata</CardDescription>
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

                {/* Law Firm */}
                <FormField
                  control={form.control}
                  name="lawFirmId"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Company / Law Firm *</FormLabel>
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
                      <FormLabel>Reference Number *</FormLabel>
                      <FormControl>
                        <Input {...field} />
                      </FormControl>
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

                {/* Date Open File */}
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

                {/* Type of Matter - Only for Litigation (beside Quotation Number) */}
                {fileType === "Litigation" && (
                  <FormField
                    control={form.control}
                    name="typeOfMatter"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Type of Matter</FormLabel>
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger className="cursor-pointer">
                              <SelectValue placeholder="Select type of matter">
                                {field.value || "Select type of matter"}
                              </SelectValue>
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

                {/* Project Name - For Developer (beside Quotation Number) */}
                {fileType === "Developer" && (
                  <FormField
                    control={form.control}
                    name="projectName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Project Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter project name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* Company Name - For Litigation (beside Type of Matter) */}
                {fileType === "Litigation" && (
                  <FormField
                    control={form.control}
                    name="projectName"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Company Name</FormLabel>
                        <FormControl>
                          <Input placeholder="Enter company name" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {/* File Status */}
                <FormField
                  control={form.control}
                  name="fileStatus"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>File Status</FormLabel>
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select status">
                              {field.value || "Select status"}
                            </SelectValue>
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItem value="In Progress">In Progress</SelectItem>
                          <SelectItem value="Completed">Completed</SelectItem>
                          <SelectItem value="Cancelled">Cancelled</SelectItem>
                        </SelectContent>
                      </Select>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </CardContent>
          </Card>

          {/* Client Information Card */}
          <Card>
            <CardHeader>
              <CardTitle>Client Information</CardTitle>
              <CardDescription>Primary client details</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {/* NRIC - Now First with Autocomplete */}
                <FormField
                  control={form.control}
                  name="clientNric"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>NRIC / Registration No. *</FormLabel>
                      <FormControl>
                        <ClientAutocomplete
                          value={field.value || ''}
                          onChange={field.onChange}
                          onClientSelect={(client) => {
                            // Auto-fill all client fields when selected
                            form.setValue('clientName', client.name || '')
                            form.setValue('clientPhone', client.phone || '')
                            form.setValue('clientEmail', client.email || '')
                            form.setValue('clientAddress', client.address || '')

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
                  name="clientName"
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

                {/* Phone - Now Third with Formatting */}
                <FormField
                  control={form.control}
                  name="clientPhone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number *</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="012-3456789"
                          value={field.value}
                          onChange={(e) => {
                            let value = e.target.value.replace(/[^0-9]/g, '') // Remove all non-numeric

                            // Limit to 11 digits (012-3456789 = 11 digits)
                            if (value.length > 11) {
                              value = value.slice(0, 11)
                            }

                            // Auto-format: add "-" after 3rd digit
                            if (value.length > 3) {
                              value = value.slice(0, 3) + '-' + value.slice(3)
                            }

                            field.onChange(value)
                          }}
                          maxLength={12}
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
                  name="clientEmail"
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
                  name="clientAddress"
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
            </CardContent>
          </Card>

          {/* Property Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Property Details</CardTitle>
              <CardDescription>Information about the property</CardDescription>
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
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select type">
                              {field.value || "Select type"}
                            </SelectValue>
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
                      <Select
                        onValueChange={field.onChange}
                        value={field.value || ""}
                      >
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select title type">
                              {field.value || "Select title type"}
                            </SelectValue>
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
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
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
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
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
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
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

          {/* Financial Details Card */}
          <Card>
            <CardHeader>
              <CardTitle>Financial Details</CardTitle>
              <CardDescription>Fees, payments, and financial information</CardDescription>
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                        <Input
                          type="number"
                          step="0.01"
                          min="0"
                          placeholder="0.00"
                          value={field.value || ""}
                          onChange={(e) => {
                            const value = e.target.value
                            // Check if value has more than 2 decimal places
                            const parts = value.split('.')
                            if (parts.length === 2 && parts[1].length > 2) {
                              return // Prevent input if more than 2 decimal places
                            }
                            field.onChange(e.target.value)
                          }}
                          onKeyDown={(e) => {
                            if (e.key === '-' || e.key === 'e' || e.key === 'E') {
                              e.preventDefault()
                            }
                          }}
                          onBlur={(e) => {
                            const value = parseFloat(e.target.value)
                            if (!isNaN(value)) {
                              field.onChange(value.toFixed(2))
                            }
                          }}
                        />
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
                      <Select onValueChange={field.onChange} value={field.value || ""}>
                        <FormControl>
                          <SelectTrigger className="cursor-pointer">
                            <SelectValue placeholder="Select status">
                              {field.value || "Select status"}
                            </SelectValue>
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
                <CardTitle>SPA Details</CardTitle>
                <CardDescription>Additional information for SPA files</CardDescription>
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
                        <Select onValueChange={field.onChange} value={field.value || ""}>
                          <FormControl>
                            <SelectTrigger className="cursor-pointer">
                              <SelectValue placeholder="Select acting for">
                                {field.value || "Select acting for"}
                              </SelectValue>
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
              <CardTitle>Remarks</CardTitle>
              <CardDescription>Additional notes and comments</CardDescription>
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

          {/* Submit Buttons */}
          <div className="flex gap-4 justify-end">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.push(`/dashboard/files/${fileId}`)}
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
                  Updating...
                </>
              ) : (
                "Save Changes"
              )}
            </Button>
          </div>
        </form>
      </Form>
    </div>
  )
}
