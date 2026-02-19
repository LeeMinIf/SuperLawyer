"use client"

/**
 * File Details Page
 * Displays complete file information including client, property, financial, and stages
 * Uses reusable components and API utilities
 */

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import {
  ArrowLeft,
  Edit,
  Trash2,
  User,
  Home,
  DollarSign,
  FileText,
  Calendar,
  Building,
  CreditCard
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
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
import { toast } from "sonner"
import { formatCurrency, formatDate } from "@/lib/utils"

interface FileData {
  id: number
  refNumber: string
  fileType: string
  pic?: string
  dof?: string
  handoverDate?: string
  fileStatus?: string
  fileFrom?: string
  internalIntroducer?: string
  typeOfCase?: string
  pairingFile?: string
  year?: number
  department?: string
  // Front Desk Fields
  quotationNumber?: string
  typeOfMatter?: string
  projectName?: string
  sancoBranch?: string
  actingFor?: string
  bank?: string
  bankBranch?: string
  agentBanker?: string
  agencyBank?: string
  loanSolicitor?: string
  purchaserSolicitor?: string
  vendorSolicitor?: string
  dateReceivedLI?: string
  dateClosedFile?: string
  spaDate?: string
  completionDate?: string
  client: {
    id: number
    name: string
    nric?: string
    phone?: string
    email?: string
    address?: string
  }
  property?: {
    id: number
    propertyAddress?: string
    propertyType?: string
    developerName?: string
    unitNo?: string
    purchasePrice?: number
    loanAmount?: number
    markupPrice?: number
    consent?: string
    projectName?: string
    title?: string
    titleType?: string
  }
  financial?: {
    id: number
    totalQuotation?: number
    legalFees?: number
    subsidiaryFees?: number
    disbursement?: number
    sst?: number
    stampDuty?: number
    paidToDate?: number
    balanceUnpaid?: number
    statusPayment?: string
    remarks?: string
  }
  lawFirm?: {
    id: number
    name: string
    shortName?: string
  }
  branch?: {
    id: number
    name: string
    code?: string
  }
  fileStages?: Array<{
    id: number
    date?: string
    status?: string
    remarks?: string
    stage: {
      stageCode: string
      stageName: string
      category: string
    }
  }>
}

export default function FileDetailsPage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const fileId = params.id as string

  const [file, setFile] = useState<FileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)

  // Determine back URL based on user role
  const userRole = session?.user?.role
  const backUrl = (userRole === 'PIC' || userRole === 'PIC Convey')
    ? '/dashboard/my-files'
    : '/dashboard/files'

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch file details
  useEffect(() => {
    if (status === "authenticated" && fileId) {
      fetchFileDetails()
    }
  }, [status, fileId])

  async function fetchFileDetails() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/files/${fileId}`)
      const data = await response.json()

      if (data.success) {
        setFile(data.data)
      } else {
        setError(data.error || "Failed to fetch file details")
      }
    } catch (error) {
      console.error("Error fetching file:", error)
      setError("An error occurred while fetching file details")
    } finally {
      setLoading(false)
    }
  }

  async function handleDeleteClick() {
    setShowDeleteDialog(true)
  }

  async function confirmDelete() {
    try {
      const response = await fetch(`/api/files/${fileId}`, {
        method: "DELETE",
      })

      const data = await response.json()

      if (data.success) {
        // Show success notification
        toast.success('File deleted successfully!', {
          description: `File ${file?.refNumber || ''} has been moved to history`,
          duration: 3000,
        })

        // Trigger sidebar stats refresh event
        window.dispatchEvent(new CustomEvent('refresh-sidebar-stats'))

        // Close dialog
        setShowDeleteDialog(false)

        // Redirect immediately to the appropriate page based on user role
        router.push(backUrl)
      } else {
        toast.error("Failed to delete file", {
          description: data.error || "An error occurred",
          duration: 3000,
        })
      }
    } catch (error) {
      console.error("Error deleting file:", error)
      toast.error("An error occurred", {
        description: "Failed to delete the file",
        duration: 3000,
      })
    }
  }

  function getFileTypeBadgeColor(fileType: string) {
    const colors: Record<string, string> = {
      SPA: "bg-blue-100 text-blue-800 border-blue-200",
      LOAN: "bg-green-100 text-green-800 border-green-200",
      POT: "bg-purple-100 text-purple-800 border-purple-200",
      POC: "bg-pink-100 text-pink-800 border-pink-200",
      Litigation: "bg-red-100 text-red-800 border-red-200",
      Developer: "bg-yellow-100 text-yellow-800 border-yellow-200",
    }
    return colors[fileType] || "bg-gray-100 text-gray-800 border-gray-200"
  }

  function getStatusBadgeColor(status?: string) {
    if (!status) return "bg-gray-100 text-gray-800 border-gray-200"
    const colors: Record<string, string> = {
      Active: "bg-green-100 text-green-800 border-green-200",
      "In Progress": "bg-yellow-100 text-yellow-800 border-yellow-200",
      Completed: "bg-green-100 text-green-800 border-green-200",
      Pending: "bg-yellow-100 text-yellow-800 border-yellow-200",
      "On Hold": "bg-orange-100 text-orange-800 border-orange-200",
      Cancelled: "bg-red-100 text-red-800 border-red-200",
    }
    return colors[status] || "bg-gray-100 text-gray-800 border-gray-200"
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading file details...</p>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="container mx-auto py-6">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-red-600 mb-4">Error</h1>
          <p className="text-muted-foreground mb-4">{error}</p>
          <Button asChild>
            <Link href={backUrl}>
              <ArrowLeft className="mr-2 h-4 w-4" />
              Back to Files
            </Link>
          </Button>
        </div>
      </div>
    )
  }

  if (!session || !file) {
    return null
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button variant="outline" size="sm" asChild className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black">
            <Link href={backUrl}>
              <ArrowLeft className="h-4 w-4" />
            </Link>
          </Button>
          <div>
            <h1 className="text-3xl font-bold">{file.refNumber}</h1>
            <p className="text-muted-foreground">File Details</p>
          </div>
        </div>
        {session.user.role !== 'SuperAdmin' && (
          <div className="flex gap-2">
            {/* Request Payment button for PIC roles */}
            {(session.user.role === 'PIC' || session.user.role === 'PIC Convey') && (
              <Button
                variant="outline"
                className="cursor-pointer bg-emerald-50 hover:bg-emerald-100 border-emerald-300 text-emerald-700 hover:text-emerald-800"
                asChild
              >
                <Link href={`/dashboard/payment-requests/new?fileId=${fileId}`}>
                  <CreditCard className="mr-2 h-4 w-4" />
                  Request Payment
                </Link>
              </Button>
            )}
            <Button variant="outline" asChild className="cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-800 hover:text-black">
              <Link href={`/dashboard/files/${fileId}/edit`}>
                <Edit className="mr-2 h-4 w-4" />
                Edit
              </Link>
            </Button>
            <Button variant="outline" onClick={handleDeleteClick} className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300">
              <Trash2 className="mr-2 h-4 w-4" />
            Delete
          </Button>
          </div>
        )}
      </div>

      {/* File Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            File Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          {/* LOAN File Type - Limited fields (8 fields) */}
          {file.fileType === "LOAN" ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* File Type */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">File Type</label>
                <div className="mt-1">
                  <Badge className={getFileTypeBadgeColor(file.fileType)}>
                    {file.fileType}
                  </Badge>
                </div>
              </div>

              {/* Company / Law Firm / Project */}
              {file.lawFirm && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Company / Law Firm / Project</label>
                  <p className="mt-1 text-sm font-medium">{file.lawFirm.name}</p>
                  {file.lawFirm.shortName && (
                    <p className="text-xs text-muted-foreground">({file.lawFirm.shortName})</p>
                  )}
                </div>
              )}

              {/* Branch */}
              {file.branch && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Branch</label>
                  <p className="mt-1 text-sm font-medium">{file.branch.name}</p>
                  {file.branch.code && (
                    <p className="text-xs text-muted-foreground">({file.branch.code})</p>
                  )}
                </div>
              )}

              {/* PIC (Person In Charge) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">PIC (Person In Charge)</label>
                <p className="mt-1 text-sm">{file.pic || "N/A"}</p>
              </div>

              {/* Date Open File (DOF) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date Open File (DOF)</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.dof)}
                </p>
              </div>

              {/* Handover Date */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Handover Date</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.handoverDate)}
                </p>
              </div>

              {/* Quotation Number - Always show for LOAN */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Quotation Number</label>
                <p className="mt-1 text-sm">{file.quotationNumber || "N/A"}</p>
              </div>

              {/* File Status */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">File Status</label>
                <div className="mt-1">
                  <Badge className={getStatusBadgeColor(file.fileStatus)}>
                    {file.fileStatus || "N/A"}
                  </Badge>
                </div>
              </div>
            </div>
          ) : file.fileType === "Litigation" ? (
            /* Litigation File Type - Limited fields (10 fields) */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* File Type */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">File Type</label>
                <div className="mt-1">
                  <Badge className={getFileTypeBadgeColor(file.fileType)}>
                    {file.fileType}
                  </Badge>
                </div>
              </div>

              {/* Company / Law Firm / Project */}
              {file.lawFirm && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Company / Law Firm / Project</label>
                  <p className="mt-1 text-sm font-medium">{file.lawFirm.name}</p>
                  {file.lawFirm.shortName && (
                    <p className="text-xs text-muted-foreground">({file.lawFirm.shortName})</p>
                  )}
                </div>
              )}

              {/* Branch */}
              {file.branch && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Branch</label>
                  <p className="mt-1 text-sm font-medium">{file.branch.name}</p>
                  {file.branch.code && (
                    <p className="text-xs text-muted-foreground">({file.branch.code})</p>
                  )}
                </div>
              )}

              {/* PIC (Person In Charge) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">PIC (Person In Charge)</label>
                <p className="mt-1 text-sm">{file.pic || "N/A"}</p>
              </div>

              {/* Date Open File (DOF) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date Open File (DOF)</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.dof)}
                </p>
              </div>

              {/* Handover Date */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Handover Date</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.handoverDate)}
                </p>
              </div>

              {/* Quotation Number - Always show for Litigation */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Quotation Number</label>
                <p className="mt-1 text-sm">{file.quotationNumber || "N/A"}</p>
              </div>

              {/* Type of Matter */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Type of Matter</label>
                <p className="mt-1 text-sm">{file.typeOfMatter || "N/A"}</p>
              </div>

              {/* Company Name (from projectName field) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Company Name</label>
                <p className="mt-1 text-sm">{file.projectName || "N/A"}</p>
              </div>

              {/* File Status */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">File Status</label>
                <div className="mt-1">
                  <Badge className={getStatusBadgeColor(file.fileStatus)}>
                    {file.fileStatus || "N/A"}
                  </Badge>
                </div>
              </div>
            </div>
          ) : (
            /* All Other File Types - Full fields */
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {/* File Type */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">File Type</label>
                <div className="mt-1">
                  <Badge className={getFileTypeBadgeColor(file.fileType)}>
                    {file.fileType}
                  </Badge>
                </div>
              </div>

              {/* Company / Law Firm */}
              {file.lawFirm && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Company / Law Firm</label>
                  <p className="mt-1 text-sm font-medium">{file.lawFirm.name}</p>
                  {file.lawFirm.shortName && (
                    <p className="text-xs text-muted-foreground">({file.lawFirm.shortName})</p>
                  )}
                </div>
              )}

              {/* Project Name (for POT&POC and Litigation only - Developer shown later) */}
              {file.projectName && ["POT&POC", "Litigation"].includes(file.fileType) && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">
                    {file.fileType === "Litigation" ? "Company Name" : "Project Name"}
                  </label>
                  <p className="mt-1 text-sm">{file.projectName}</p>
                </div>
              )}

              {/* Branch */}
              {file.branch && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Branch</label>
                  <p className="mt-1 text-sm font-medium">{file.branch.name}</p>
                  {file.branch.code && (
                    <p className="text-xs text-muted-foreground">({file.branch.code})</p>
                  )}
                </div>
              )}

              {/* PIC (Person In Charge) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">PIC (Person In Charge)</label>
                <p className="mt-1 text-sm">{file.pic || "N/A"}</p>
              </div>

              {/* Date Open File (DOF) */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date Open File (DOF)</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.dof)}
                </p>
              </div>

              {/* Handover Date */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">Handover Date</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.handoverDate)}
                </p>
              </div>

              {/* Quotation Number - Always show for POT&POC, POT, POC, Developer, DOC/DRR, AUCTION, SPA */}
              {["POT&POC", "POT", "POC", "Developer", "DOC/DRR", "AUCTION", "SPA"].includes(file.fileType) ? (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Quotation Number</label>
                  <p className="mt-1 text-sm">{file.quotationNumber || "N/A"}</p>
                </div>
              ) : (
                /* Other file types - only show if exists */
                file.quotationNumber && (
                  <div>
                    <label className="text-sm font-medium text-muted-foreground">Quotation Number</label>
                    <p className="mt-1 text-sm">{file.quotationNumber}</p>
                  </div>
                )
              )}

              {/* Project Name (for Developer only - shown before File Status) */}
              {file.fileType === "Developer" && file.projectName && (
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Project Name</label>
                  <p className="mt-1 text-sm">{file.projectName}</p>
                </div>
              )}

              {/* File Status */}
              <div>
                <label className="text-sm font-medium text-muted-foreground">File Status</label>
                <div className="mt-1">
                  <Badge className={getStatusBadgeColor(file.fileStatus)}>
                    {file.fileStatus || "N/A"}
                  </Badge>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Client Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <User className="mr-2 h-5 w-5" />
            Client Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="text-sm font-medium text-muted-foreground">Client Name</label>
              <p className="mt-1 text-sm font-medium">{file.client.name}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">NRIC</label>
              <p className="mt-1 text-sm">{file.client.nric || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Phone</label>
              <p className="mt-1 text-sm">{file.client.phone || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Email</label>
              <p className="mt-1 text-sm">{file.client.email || "N/A"}</p>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-muted-foreground">Address</label>
              <p className="mt-1 text-sm">{file.client.address || "N/A"}</p>
            </div>
          </div>
          <div className="mt-4">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/dashboard/clients/${file.client.id}`}>
                View Full Client Details
              </Link>
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Property Information */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <Home className="mr-2 h-5 w-5" />
            Property Information
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            <div className="md:col-span-2 lg:col-span-3">
              <label className="text-sm font-medium text-muted-foreground">Property Address</label>
              <p className="mt-1 text-sm">{file.property?.propertyAddress || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Property Type</label>
              <p className="mt-1 text-sm">{file.property?.propertyType || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Unit No.</label>
              <p className="mt-1 text-sm">{file.property?.unitNo || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Developer Name</label>
              <p className="mt-1 text-sm">{file.property?.developerName || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Title Type</label>
              <p className="mt-1 text-sm">{file.property?.titleType || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Purchase Price (RM)</label>
              <p className="mt-1 text-sm font-semibold text-green-600">
                {formatCurrency(file.property?.purchasePrice)}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Loan Amount (RM)</label>
              <p className="mt-1 text-sm font-semibold text-blue-600">
                {formatCurrency(file.property?.loanAmount)}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Markup Price (RM)</label>
              <p className="mt-1 text-sm font-semibold text-purple-600">
                {formatCurrency(file.property?.markupPrice)}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Consent</label>
              <p className="mt-1 text-sm">{file.property?.consent || "N/A"}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-muted-foreground">Title</label>
              <p className="mt-1 text-sm">{file.property?.title || "N/A"}</p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Financial Information */}
      {file.financial && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <DollarSign className="mr-2 h-5 w-5" />
              Financial Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            {/* LOAN File Type - Limited financial fields (8 fields only) */}
            {file.fileType === "LOAN" ? (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Total Quotation (RM)</label>
                  <p className="mt-1 text-lg font-semibold">{formatCurrency(file.financial.totalQuotation)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Legal Fees (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.legalFees)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Disbursement (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.disbursement)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">SST (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.sst)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Stamp Duty (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.stampDuty)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Balance Unpaid (RM)</label>
                  <p className="mt-1 text-sm font-semibold text-red-600">{formatCurrency(file.financial.balanceUnpaid)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Paid to Date (RM)</label>
                  <p className="mt-1 text-sm font-semibold text-green-600">{formatCurrency(file.financial.paidToDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Payment Status</label>
                  <p className="mt-1 text-sm">{file.financial.statusPayment || "N/A"}</p>
                </div>
              </div>
            ) : (
              /* All Other File Types - Full financial fields */
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Total Quotation (RM)</label>
                  <p className="mt-1 text-lg font-semibold">{formatCurrency(file.financial.totalQuotation)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Legal Fees (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.legalFees)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Disbursement (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.disbursement)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">SST (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.sst)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Stamp Duty (RM)</label>
                  <p className="mt-1 text-sm">{formatCurrency(file.financial.stampDuty)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Balance Unpaid (RM)</label>
                  <p className="mt-1 text-sm font-semibold text-red-600">{formatCurrency(file.financial.balanceUnpaid)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Paid to Date (RM)</label>
                  <p className="mt-1 text-sm font-semibold text-green-600">{formatCurrency(file.financial.paidToDate)}</p>
                </div>
                <div>
                  <label className="text-sm font-medium text-muted-foreground">Payment Status</label>
                  <p className="mt-1 text-sm">{file.financial.statusPayment || "N/A"}</p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* SPA Information - Only for SPA file type */}
      {file.fileType === "SPA" && (
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center">
              <FileText className="mr-2 h-5 w-5" />
              SPA Information
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              <div>
                <label className="text-sm font-medium text-muted-foreground">Acting For</label>
                <p className="mt-1 text-sm">{file.actingFor || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Bank</label>
                <p className="mt-1 text-sm">{file.bank || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Bank Branch</label>
                <p className="mt-1 text-sm">{file.bankBranch || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Agent/Banker</label>
                <p className="mt-1 text-sm">{file.agentBanker || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Agency/Bank</label>
                <p className="mt-1 text-sm">{file.agencyBank || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Loan Solicitor</label>
                <p className="mt-1 text-sm">{file.loanSolicitor || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Purchaser Solicitor</label>
                <p className="mt-1 text-sm">{file.purchaserSolicitor || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Vendor Solicitor</label>
                <p className="mt-1 text-sm">{file.vendorSolicitor || "N/A"}</p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date Received LI</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.dateReceivedLI)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Date Closed File</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.dateClosedFile)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">SPA Date</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.spaDate)}
                </p>
              </div>
              <div>
                <label className="text-sm font-medium text-muted-foreground">Completion Date</label>
                <p className="mt-1 text-sm flex items-center">
                  <Calendar className="mr-2 h-4 w-4 text-muted-foreground" />
                  {formatDate(file.completionDate)}
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Remarks */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center">
            <FileText className="mr-2 h-5 w-5" />
            Remarks
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="prose max-w-none">
            <p className="text-sm whitespace-pre-wrap">
              {file.financial?.remarks || "No remarks available"}
            </p>
          </div>
        </CardContent>
      </Card>

      {/* File Stages */}
      {file.fileStages && file.fileStages.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>File Stages</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {file.fileStages.map((stage, index) => (
                <div
                  key={stage.id}
                  className="flex items-start gap-4 pb-4 border-b last:border-b-0"
                >
                  <div className="flex-shrink-0 w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center text-sm font-semibold text-primary">
                    {index + 1}
                  </div>
                  <div className="flex-1 space-y-1">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">{stage.stage.stageName}</span>
                      <Badge variant="outline" className="text-xs">
                        {stage.stage.stageCode}
                      </Badge>
                      <Badge variant="secondary" className="text-xs">
                        {stage.stage.category}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-muted-foreground">
                      <span className="flex items-center">
                        <Calendar className="mr-1 h-3 w-3" />
                        {formatDate(stage.date)}
                      </span>
                      {stage.status && (
                        <Badge className={getStatusBadgeColor(stage.status)} variant="outline">
                          {stage.status}
                        </Badge>
                      )}
                    </div>
                    {stage.remarks && (
                      <p className="text-sm text-muted-foreground">{stage.remarks}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <AlertDialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <AlertDialogContent className="text-center">
          <AlertDialogHeader className="items-center">
            <div className="mx-auto mb-4 flex h-12 w-12 items-center justify-center rounded-full bg-destructive/10">
              <Trash2 className="h-6 w-6 text-destructive" />
            </div>
            <AlertDialogTitle>Delete File?</AlertDialogTitle>
            <AlertDialogDescription className="text-center">
              Are you sure you want to delete this file? This action will move the file to history.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter className="sm:justify-center">
            <AlertDialogCancel className="cursor-pointer hover:bg-red-100 dark:hover:bg-red-900 hover:text-red-600 dark:hover:text-red-300">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="cursor-pointer hover:bg-green-100 dark:hover:bg-green-900 hover:text-green-600 dark:hover:text-green-300">
              Yes, Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}