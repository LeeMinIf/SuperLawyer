"use client"

/**
 * Edit File Page
 * Edits an existing file using the reusable FileForm component
 */

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { useRouter, useParams } from "next/navigation"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"
import { Button } from "@/components/ui/button"
import { FileForm } from "@/components/forms/FileForm"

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
  department?: string
  clientId: number
  property?: {
    propertyAddress?: string
    propertyType?: string
    developerName?: string
    unitNo?: string
    purchasePrice?: number
    loanAmount?: number
    projectName?: string
    title?: string
  }
  financial?: {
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
}

export default function EditFilePage() {
  const { data: session, status } = useSession()
  const router = useRouter()
  const params = useParams()
  const fileId = params.id as string

  const [file, setFile] = useState<FileData | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  // Redirect if not authenticated
  useEffect(() => {
    if (status === "unauthenticated") {
      router.push("/login")
    }
  }, [status, router])

  // Fetch file data
  useEffect(() => {
    if (status === "authenticated" && fileId) {
      fetchFile()
    }
  }, [status, fileId])

  async function fetchFile() {
    try {
      setLoading(true)
      setError(null)

      const response = await fetch(`/api/files/${fileId}`)
      const data = await response.json()

      if (data.success) {
        setFile(data.data)
      } else {
        setError(data.error || "Failed to fetch file")
      }
    } catch (error) {
      console.error("Error fetching file:", error)
      setError("An error occurred while fetching file")
    } finally {
      setLoading(false)
    }
  }

  // Convert dates to YYYY-MM-DD format for input fields
  function formatDateForInput(dateString?: string) {
    if (!dateString) return ""
    try {
      const date = new Date(dateString)
      return date.toISOString().split("T")[0]
    } catch {
      return ""
    }
  }

  if (status === "loading" || loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
          <p className="text-muted-foreground">Loading file...</p>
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
            <Link href="/dashboard/files">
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

  // Prepare initial data for the form
  const initialData = {
    refNumber: file.refNumber,
    fileType: file.fileType as any,
    clientId: file.clientId.toString(),
    pic: file.pic || "",
    dof: formatDateForInput(file.dof),
    handoverDate: formatDateForInput(file.handoverDate),
    fileStatus: file.fileStatus || "",
    fileFrom: file.fileFrom || "",
    internalIntroducer: file.internalIntroducer || "",
    typeOfCase: file.typeOfCase || "",
    pairingFile: file.pairingFile || "",
    department: file.department || "",
    // Property fields
    propertyAddress: file.property?.propertyAddress || "",
    propertyType: file.property?.propertyType || "",
    developerName: file.property?.developerName || "",
    unitNo: file.property?.unitNo || "",
    purchasePrice: file.property?.purchasePrice?.toString() || "",
    loanAmount: file.property?.loanAmount?.toString() || "",
    projectName: file.property?.projectName || "",
    title: file.property?.title || "",
    // Financial fields
    totalQuotation: file.financial?.totalQuotation?.toString() || "",
    legalFees: file.financial?.legalFees?.toString() || "",
    subsidiaryFees: file.financial?.subsidiaryFees?.toString() || "",
    disbursement: file.financial?.disbursement?.toString() || "",
    sst: file.financial?.sst?.toString() || "",
    stampDuty: file.financial?.stampDuty?.toString() || "",
    paidToDate: file.financial?.paidToDate?.toString() || "",
    balanceUnpaid: file.financial?.balanceUnpaid?.toString() || "",
    statusPayment: file.financial?.statusPayment || "",
    financialRemarks: file.financial?.remarks || "",
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="outline" size="sm" asChild>
          <Link href={`/dashboard/files/${fileId}`}>
            <ArrowLeft className="h-4 w-4" />
          </Link>
        </Button>
        <div>
          <h1 className="text-3xl font-bold">Edit File</h1>
          <p className="text-muted-foreground">{file.refNumber}</p>
        </div>
      </div>

      {/* File Form */}
      <FileForm mode="edit" fileId={file.id} initialData={initialData} />
    </div>
  )
}
