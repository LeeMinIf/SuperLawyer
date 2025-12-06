'use client'

/**
 * Public File Tracker - No Login Required
 * Allows clients to track their case progress using reference number only
 */

import { useState } from 'react'
import Link from 'next/link'
import { Search, CheckCircle2, Clock, AlertCircle, MapPin, Calendar, DollarSign, Home } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card'
import { Badge } from '@/components/ui/badge'
import { ThemeToggle } from '@/components/theme-toggle'

interface TrackingData {
  success: boolean
  file: {
    refNumber: string
    fileType: string
    fileStatus: string
    pic: string
    dof: string
    estimatedCompDate: string
    completionDate?: string
  }
  client: {
    name: string
    phone: string
    email: string
  }
  property: {
    address: string
    type: string
    unitNo: string
    purchasePrice: number
    loanAmount: number
  } | null
  financial: {
    totalQuotation: number
    legalFees: number
    paidToDate: number
    balanceUnpaid: number
    statusPayment: string
  } | null
  progress: {
    currentStage: string
    currentStageCode: string
    completedStages: number
    totalStages: number
    progressPercentage: number
  }
  timeline: Array<{
    stageId: number
    stageCode: string
    stageName: string
    stageDescription: string
    sequenceOrder: number
    status: string
    date: string | null
    remarks: string | null
    isCompleted: boolean
    isCurrent: boolean
  }>
}

export default function PublicTrackerPage() {
  const [refNumber, setRefNumber] = useState('')
  const [loading, setLoading] = useState(false)
  const [trackingData, setTrackingData] = useState<TrackingData | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [currentDateTime] = useState(new Date())

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault()

    if (!refNumber.trim()) {
      setError('Please enter a reference number')
      return
    }

    setLoading(true)
    setError(null)
    setTrackingData(null)

    try {
      const response = await fetch('/api/public/track', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ refNumber: refNumber.trim() }),
      })

      const data = await response.json()

      if (!response.ok || !data.success) {
        setError(data.error || 'File not found. Please check your reference number.')
        return
      }

      setTrackingData(data)
    } catch (err) {
      setError('An error occurred while tracking your file. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('ms-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 2,
    }).format(amount)
  }

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'N/A'
    return new Date(dateString).toLocaleDateString('en-MY', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    })
  }

  const getStatusIcon = (stage: TrackingData['timeline'][0]) => {
    if (stage.isCompleted) {
      return <CheckCircle2 className="h-6 w-6 text-green-500" />
    }
    if (stage.isCurrent) {
      return <Clock className="h-6 w-6 text-blue-500" />
    }
    return <div className="h-6 w-6 rounded-full border-2 border-gray-300" />
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="bg-card border-b shadow-sm">
        <div className="container mx-auto px-4 py-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-4">
              {/* Logo */}
              <div className="flex items-center">
                <div className="w-12 h-12 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-xl">AH</span>
                </div>
                <div className="ml-3">
                  <h1 className="text-2xl font-bold text-foreground">RBX Super Lawyer</h1>
                  <p className="text-sm text-muted-foreground">File Tracking System</p>
                </div>
              </div>
            </div>

            {/* Date & Location & Actions */}
            <div className="flex items-center space-x-4">
              <div className="hidden md:flex flex-col items-end text-sm text-muted-foreground">
                <div className="flex items-center space-x-2">
                  <Calendar className="h-4 w-4" />
                  <span>{currentDateTime.toLocaleDateString('en-MY', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}</span>
                </div>
                <div className="flex items-center space-x-2 mt-1">
                  <MapPin className="h-4 w-4" />
                  <span>Kota Bharu, Kelantan</span>
                </div>
              </div>
              <Link href="/">
                <Button variant="outline" size="icon">
                  <Home className="h-4 w-4" />
                </Button>
              </Link>
              <ThemeToggle />
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="container mx-auto px-4 py-12">
        {/* Search Section */}
        <Card className="max-w-2xl mx-auto mb-8">
          <CardHeader>
            <CardTitle className="text-2xl">Track Your File</CardTitle>
            <CardDescription>
              Enter your reference number to view the current status of your case
            </CardDescription>
          </CardHeader>
          <CardContent>
            <form onSubmit={handleSearch} className="space-y-4">
              <div className="flex space-x-2">
                <Input
                  type="text"
                  placeholder="e.g., AHS/SPA/QH/02/09-25/IAM"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  className="flex-1"
                />
                <Button type="submit" disabled={loading}>
                  {loading ? (
                    <>
                      <Clock className="mr-2 h-4 w-4 animate-spin" />
                      Searching...
                    </>
                  ) : (
                    <>
                      <Search className="mr-2 h-4 w-4" />
                      Search
                    </>
                  )}
                </Button>
              </div>

              {error && (
                <div className="flex items-center space-x-2 text-red-600 bg-red-50 p-3 rounded-md">
                  <AlertCircle className="h-5 w-5" />
                  <span>{error}</span>
                </div>
              )}
            </form>
          </CardContent>
        </Card>

        {/* Results Section */}
        {trackingData && (
          <div className="max-w-6xl mx-auto space-y-6">
            {/* File Overview */}
            <Card>
              <CardHeader>
                <div className="flex items-center justify-between">
                  <div>
                    <CardTitle className="text-xl">{trackingData.file.refNumber}</CardTitle>
                    <CardDescription>File Type: {trackingData.file.fileType}</CardDescription>
                  </div>
                  <Badge variant={trackingData.file.fileStatus === 'Completed' ? 'default' : 'secondary'}>
                    {trackingData.file.fileStatus}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Client Info */}
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Client Information</h3>
                    <p className="text-foreground font-medium">{trackingData.client.name}</p>
                    <p className="text-sm text-muted-foreground">{trackingData.client.phone}</p>
                    {trackingData.client.email && (
                      <p className="text-sm text-muted-foreground">{trackingData.client.email}</p>
                    )}
                  </div>

                  {/* Property Info */}
                  {trackingData.property && (
                    <div>
                      <h3 className="font-semibold text-foreground mb-2">Property Details</h3>
                      <p className="text-sm text-foreground">{trackingData.property.address}</p>
                      <p className="text-sm text-muted-foreground mt-1">
                        <span className="font-medium">Unit:</span> {trackingData.property.unitNo}
                      </p>
                      <p className="text-sm text-muted-foreground">
                        <span className="font-medium">Value:</span> {formatCurrency(trackingData.property.purchasePrice)}
                      </p>
                    </div>
                  )}

                  {/* Case Info */}
                  <div>
                    <h3 className="font-semibold text-foreground mb-2">Case Information</h3>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">PIC:</span> {trackingData.file.pic}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">Date Opened:</span> {formatDate(trackingData.file.dof)}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-medium">Est. Completion:</span> {formatDate(trackingData.file.estimatedCompDate)}
                    </p>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Progress Overview */}
            <Card>
              <CardHeader>
                <CardTitle>Progress Overview</CardTitle>
                <CardDescription>
                  Current Stage: <span className="font-semibold text-foreground">{trackingData.progress.currentStage}</span>
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-3">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Completed {trackingData.progress.completedStages} of {trackingData.progress.totalStages} stages
                    </span>
                    <span className="font-semibold text-blue-600">
                      {trackingData.progress.progressPercentage}%
                    </span>
                  </div>
                  <div className="w-full bg-muted rounded-full h-3">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-purple-500 h-3 rounded-full transition-all duration-500"
                      style={{ width: `${trackingData.progress.progressPercentage}%` }}
                    />
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Timeline */}
            <Card>
              <CardHeader>
                <CardTitle>Stage Timeline</CardTitle>
                <CardDescription>Detailed progress of your case</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="relative">
                  {/* Timeline Line */}
                  <div className="absolute left-[15px] top-0 bottom-0 w-[2px] bg-border" />

                  {/* Timeline Items */}
                  <div className="space-y-6">
                    {trackingData.timeline.map((stage, index) => (
                      <div key={stage.stageId} className="relative flex items-start space-x-4">
                        {/* Icon */}
                        <div className="relative z-10 bg-background">
                          {getStatusIcon(stage)}
                        </div>

                        {/* Content */}
                        <div className="flex-1 bg-card border rounded-lg p-4 shadow-sm">
                          <div className="flex items-start justify-between">
                            <div className="flex-1">
                              <div className="flex items-center space-x-2">
                                <h4 className="font-semibold text-foreground">{stage.stageName}</h4>
                                <Badge variant={stage.isCompleted ? 'default' : stage.isCurrent ? 'secondary' : 'outline'}>
                                  {stage.status}
                                </Badge>
                              </div>
                              <p className="text-sm text-muted-foreground mt-1">{stage.stageDescription}</p>
                              {stage.remarks && (
                                <p className="text-sm text-muted-foreground mt-2 italic">
                                  Remarks: {stage.remarks}
                                </p>
                              )}
                            </div>
                            {stage.date && (
                              <div className="text-right ml-4">
                                <p className="text-sm font-medium text-foreground">{formatDate(stage.date)}</p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* Financial Summary (if available) */}
            {trackingData.financial && (
              <Card>
                <CardHeader>
                  <CardTitle>Financial Summary</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                    <div>
                      <p className="text-sm text-muted-foreground">Total Quotation</p>
                      <p className="text-lg font-semibold text-foreground">
                        {formatCurrency(trackingData.financial.totalQuotation)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Paid to Date</p>
                      <p className="text-lg font-semibold text-green-600">
                        {formatCurrency(trackingData.financial.paidToDate)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Balance Unpaid</p>
                      <p className="text-lg font-semibold text-red-600">
                        {formatCurrency(trackingData.financial.balanceUnpaid)}
                      </p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Payment Status</p>
                      <Badge variant={trackingData.financial.statusPayment === 'Paid in Full' ? 'default' : 'secondary'}>
                        {trackingData.financial.statusPayment}
                      </Badge>
                    </div>
                  </div>
                </CardContent>
              </Card>
            )}
          </div>
        )}
      </div>

      {/* Footer */}
      <div className="bg-card border-t mt-12">
        <div className="container mx-auto px-4 py-6 text-center text-sm text-muted-foreground">
          <p>Developed by <span className="font-semibold text-foreground">RUBIX TECHNOLOGY (M) SDN. BHD.</span></p>
          <p className="mt-1">© {new Date().getFullYear()} RBX Super Lawyer System. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
