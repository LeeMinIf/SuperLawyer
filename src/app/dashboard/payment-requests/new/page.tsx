"use client"

import { useState, useEffect, Suspense } from "react"
import { useRouter, useSearchParams } from "next/navigation"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { ArrowLeft, FileText, CheckCircle2 } from "lucide-react"
import Link from "next/link"

function NewPaymentRequestContent() {
  const router = useRouter()
  const searchParams = useSearchParams()
  const { data: session } = useSession()
  const [loading, setLoading] = useState(false)
  const [files, setFiles] = useState<any[]>([])
  const [loadingFiles, setLoadingFiles] = useState(true)

  const [formData, setFormData] = useState({
    fileId: '',
    requestType: 'Invoice',
    requestedAmount: '',
    description: '',
    legalFees: '',
    disbursement: '',
    sst: '',
    stampDuty: '',
    otherCharges: '',
    dueDate: ''
  })

  // Fetch assigned files for PIC
  useEffect(() => {
    const fetchFiles = async () => {
      try {
        // Fetch all assigned files (API automatically filters by PIC for PIC role)
        const res = await fetch('/api/files')
        const data = await res.json()
        console.log('Files API response:', data)

        if (data.success) {
          console.log('Raw files from API:', data.data)
          console.log('Total files:', (data.data || []).length)

          // Filter out Completed and Cancelled files on client side
          const activeFiles = (data.data || []).filter((f: any) => {
            const status = f.fileStatus || f.file_status || ''
            console.log(`File ${f.refNumber} status:`, status)
            const isActive = status !== 'Completed' && status !== 'Cancelled'
            console.log(`  -> ${isActive ? 'INCLUDED' : 'EXCLUDED'}`)
            return isActive
          })
          console.log('Active files after filter:', activeFiles.length, activeFiles)
          setFiles(activeFiles)
        } else {
          console.error('API error:', data.error)
        }
      } catch (error) {
        console.error('Error fetching files:', error)
      } finally {
        setLoadingFiles(false)
      }
    }

    if (session?.user) {
      fetchFiles()
    }
  }, [session])

  // Auto-select file from URL parameter
  useEffect(() => {
    const fileIdFromUrl = searchParams.get('fileId')
    if (fileIdFromUrl && files.length > 0) {
      // Check if file exists in the list
      const fileExists = files.some(f => f.id === parseInt(fileIdFromUrl))
      if (fileExists) {
        setFormData(prev => ({ ...prev, fileId: fileIdFromUrl }))
      }
    }
  }, [searchParams, files])

  // Auto-calculate total when breakdown changes
  useEffect(() => {
    const legalFees = parseFloat(formData.legalFees) || 0
    const disbursement = parseFloat(formData.disbursement) || 0
    const sst = parseFloat(formData.sst) || 0
    const stampDuty = parseFloat(formData.stampDuty) || 0
    const otherCharges = parseFloat(formData.otherCharges) || 0

    const total = legalFees + disbursement + sst + stampDuty + otherCharges

    if (total > 0) {
      setFormData(prev => ({ ...prev, requestedAmount: total.toFixed(2) }))
    }
  }, [formData.legalFees, formData.disbursement, formData.sst, formData.stampDuty, formData.otherCharges])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {
      const res = await fetch('/api/payment-requests', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fileId: parseInt(formData.fileId),
          requestType: formData.requestType,
          requestedAmount: parseFloat(formData.requestedAmount),
          description: formData.description || null,
          legalFees: parseFloat(formData.legalFees) || 0,
          disbursement: parseFloat(formData.disbursement) || 0,
          sst: parseFloat(formData.sst) || 0,
          stampDuty: parseFloat(formData.stampDuty) || 0,
          otherCharges: parseFloat(formData.otherCharges) || 0,
          dueDate: formData.dueDate || null
        })
      })

      const data = await res.json()

      if (data.success) {
        alert('Payment request created successfully!')
        router.push('/dashboard/payment-requests')
      } else {
        alert('Error: ' + data.error)
      }
    } catch (error) {
      console.error('Error creating payment request:', error)
      alert('Failed to create payment request')
    } finally {
      setLoading(false)
    }
  }

  const selectedFile = files.find(f => f.id === parseInt(formData.fileId))

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">New Payment Request</h1>
          <p className="text-muted-foreground">Create a new payment request for your assigned file</p>
        </div>
        <Link href="/dashboard/payment-requests">
          <Button variant="outline">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back
          </Button>
        </Link>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="grid gap-6 md:grid-cols-3">
          {/* Main Form */}
          <div className="md:col-span-2 space-y-6">
            {/* File Selection */}
            <Card>
              <CardHeader>
                <CardTitle>Select File</CardTitle>
                <CardDescription>Choose the file for this payment request</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                {loadingFiles ? (
                  <p className="text-sm text-muted-foreground">Loading files...</p>
                ) : files.length === 0 ? (
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">No active files assigned to you</p>
                    <p className="text-xs text-red-500">Debug: Check browser console (F12) for API response</p>
                  </div>
                ) : (
                  <div className="space-y-2 max-h-[400px] overflow-y-auto">
                    {files.map((file) => (
                      <div
                        key={file.id}
                        onClick={() => setFormData(prev => ({ ...prev, fileId: file.id.toString() }))}
                        className={`p-4 rounded-lg border-2 cursor-pointer transition-all ${
                          formData.fileId === file.id.toString()
                            ? 'border-primary bg-primary/5'
                            : 'border-border hover:border-primary/50'
                        }`}
                      >
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            {formData.fileId === file.id.toString() && (
                              <CheckCircle2 className="h-5 w-5 text-primary" />
                            )}
                            <div>
                              <p className="font-medium">{file.refNumber}</p>
                              <p className="text-sm text-muted-foreground">
                                {file.client?.name} - {file.fileType}
                              </p>
                            </div>
                          </div>
                          {file.financial && (
                            <div className="text-right">
                              <p className="text-sm text-muted-foreground">Balance</p>
                              <p className="font-semibold text-orange-600">
                                RM {parseFloat(file.financial.balanceUnpaid || 0).toFixed(2)}
                              </p>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>

            {/* Payment Details */}
            <Card>
              <CardHeader>
                <CardTitle>Payment Details</CardTitle>
                <CardDescription>Enter payment request information</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="requestType">Request Type</Label>
                    <select
                      id="requestType"
                      className="w-full mt-1.5 px-3 py-2 border border-input bg-background rounded-md"
                      value={formData.requestType}
                      onChange={(e) => setFormData({ ...formData, requestType: e.target.value })}
                    >
                      <option value="Invoice">Invoice</option>
                      <option value="Receipt">Receipt</option>
                      <option value="Bill">Bill</option>
                    </select>
                  </div>

                  <div>
                    <Label htmlFor="dueDate">Due Date (Optional)</Label>
                    <Input
                      id="dueDate"
                      type="date"
                      value={formData.dueDate}
                      onChange={(e) => setFormData({ ...formData, dueDate: e.target.value })}
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe what this payment is for..."
                    rows={3}
                    value={formData.description}
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  />
                </div>
              </CardContent>
            </Card>

            {/* Amount Breakdown */}
            <Card>
              <CardHeader>
                <CardTitle>Amount Breakdown</CardTitle>
                <CardDescription>Enter individual charges (total will be calculated automatically)</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid gap-4 md:grid-cols-2">
                  <div>
                    <Label htmlFor="legalFees">Legal Fees</Label>
                    <Input
                      id="legalFees"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.legalFees}
                      onChange={(e) => setFormData({ ...formData, legalFees: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="disbursement">Disbursement</Label>
                    <Input
                      id="disbursement"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.disbursement}
                      onChange={(e) => setFormData({ ...formData, disbursement: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="sst">SST</Label>
                    <Input
                      id="sst"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.sst}
                      onChange={(e) => setFormData({ ...formData, sst: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="stampDuty">Stamp Duty</Label>
                    <Input
                      id="stampDuty"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.stampDuty}
                      onChange={(e) => setFormData({ ...formData, stampDuty: e.target.value })}
                    />
                  </div>

                  <div>
                    <Label htmlFor="otherCharges">Other Charges</Label>
                    <Input
                      id="otherCharges"
                      type="number"
                      step="0.01"
                      placeholder="0.00"
                      value={formData.otherCharges}
                      onChange={(e) => setFormData({ ...formData, otherCharges: e.target.value })}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Summary Sidebar */}
          <div className="space-y-6">
            {/* Selected File Info */}
            {selectedFile && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-base">Selected File</CardTitle>
                </CardHeader>
                <CardContent className="space-y-2 text-sm">
                  <div>
                    <p className="text-muted-foreground">Reference</p>
                    <p className="font-medium">{selectedFile.refNumber}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Client</p>
                    <p className="font-medium">{selectedFile.client?.name}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Type</p>
                    <p className="font-medium">{selectedFile.fileType}</p>
                  </div>
                  {selectedFile.financial && (
                    <>
                      <div className="pt-2 border-t">
                        <p className="text-muted-foreground">Total Quotation</p>
                        <p className="font-medium">RM {parseFloat(selectedFile.financial.totalQuotation || 0).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Paid to Date</p>
                        <p className="font-medium text-green-600">RM {parseFloat(selectedFile.financial.paidToDate || 0).toFixed(2)}</p>
                      </div>
                      <div>
                        <p className="text-muted-foreground">Balance Unpaid</p>
                        <p className="font-medium text-orange-600">RM {parseFloat(selectedFile.financial.balanceUnpaid || 0).toFixed(2)}</p>
                      </div>
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {/* Total Amount */}
            <Card>
              <CardHeader>
                <CardTitle className="text-base">Total Amount</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold text-primary">
                  RM {parseFloat(formData.requestedAmount || '0').toFixed(2)}
                </div>
                <p className="text-sm text-muted-foreground mt-2">
                  Amount to be requested from client
                </p>
              </CardContent>
            </Card>

            {/* Submit Button */}
            <Button
              type="submit"
              className="w-full"
              size="lg"
              disabled={loading || !formData.fileId || !formData.requestedAmount || parseFloat(formData.requestedAmount) <= 0}
            >
              <FileText className="mr-2 h-4 w-4" />
              {loading ? 'Creating...' : 'Create Payment Request'}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}

export default function NewPaymentRequestPage() {
  return (
    <Suspense fallback={<div className="p-6">Loading...</div>}>
      <NewPaymentRequestContent />
    </Suspense>
  )
}
