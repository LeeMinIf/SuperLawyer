'use client'

/**
 * Public File Tracker - No Login Required
 * Allows clients to track their case progress using reference number only
 */

import { useState, useEffect } from 'react'
import Link from 'next/link'
import { Search, CheckCircle2, Clock, AlertCircle, MapPin, Calendar, Home, Circle, X } from 'lucide-react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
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
    actingFor?: string
  }
  client: {
    name: string
    phone: string
    email: string
  }
  vendor: {
    name: string
  }
  purchaser: {
    name: string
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
    startDate: string | null
    submittedDate: string | null
    completedDate: string | null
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
  const [currentDateTime, setCurrentDateTime] = useState(new Date())
  const [location] = useState('Bandar Baru Bangi, Selangor')
  const [mounted, setMounted] = useState(false)

  // Handle client-side mounting
  useEffect(() => {
    setMounted(true)
  }, [])

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentDateTime(new Date())
    }, 1000) // Update every second

    return () => clearInterval(timer)
  }, [])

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

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-MY', {
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: true,
    })
  }

  const getStatusIcon = (stage: TrackingData['timeline'][0]) => {
    if (stage.isCompleted) {
      return <CheckCircle2 className="h-5 w-5 text-green-500 flex-shrink-0" />
    }
    if (stage.isCurrent) {
      return (
        <div className="h-5 w-5 rounded-full border-4 border-blue-500 bg-white flex-shrink-0" />
      )
    }
    return <Circle className="h-5 w-5 text-gray-300 flex-shrink-0" />
  }

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* Fixed Header */}
      <div className="sticky top-0 z-[100] bg-card border-b shadow-sm backdrop-blur-sm bg-card/95">
        <div className="container mx-auto px-4 py-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-3">
              {/* Logo */}
              <div>
                <h1 className="text-xl font-bold text-foreground">RBX Super Lawyer</h1>
                <p className="text-xs text-muted-foreground">File Tracking System</p>
              </div>
            </div>

            {/* Date & Location & Actions */}
            <div className="flex items-center space-x-4">
              {mounted && (
                <div className="hidden md:flex flex-col items-end text-xs text-muted-foreground">
                  <div className="flex items-center space-x-2">
                    <Clock className="h-3 w-3" />
                    <span className="font-semibold text-foreground">{formatTime(currentDateTime)}</span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <Calendar className="h-3 w-3" />
                    <span>
                      {currentDateTime.toLocaleDateString('en-MY', {
                        weekday: 'long',
                        day: 'numeric',
                        month: 'long',
                        year: 'numeric',
                      })}
                    </span>
                  </div>
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-3 w-3" />
                    <span>{location}</span>
                  </div>
                </div>
              )}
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

      {/* Main Content - Split Layout */}
      <div className="flex-1 flex flex-col lg:flex-row relative">
        {/* Left Side - Search Form & File Details */}
        <div className={`lg:w-[400px] border-r bg-card p-6 relative z-10 ${!trackingData ? 'flex flex-col justify-center' : 'space-y-6'}`}>
          {/* Logo Badge - Only show when file is found */}
          {trackingData && (
            <>
              <div className="flex justify-center">
                <div className="w-20 h-20 bg-gradient-to-br from-yellow-500 to-yellow-600 rounded-full flex items-center justify-center border-4 border-yellow-700 shadow-lg">
                  <span className="text-white font-bold text-2xl">AH</span>
                </div>
              </div>
              <div className="text-center pb-4 border-b">
                <h2 className="text-2xl font-bold text-foreground">Reference Status Checker</h2>
              </div>
            </>
          )}

          <div className={trackingData ? '' : 'space-y-6'}>
            {/* Title - Only show when no tracking data */}
            {!trackingData && (
              <div className="text-center">
                <h2 className="text-2xl font-bold text-foreground">Reference Status Checker</h2>
                <p className="text-sm text-muted-foreground mt-2">
                  Enter your reference number to view its status.
                </p>
              </div>
            )}

            {/* Search Form */}
            <div className="space-y-4">
            <div>
              <label className="text-sm font-medium text-foreground mb-2 block">
                Reference Number
              </label>
              <div className="relative">
                <Input
                  type="text"
                  placeholder="e.g., AHS/SPA/QH/02/06-25/IAM"
                  value={refNumber}
                  onChange={(e) => setRefNumber(e.target.value)}
                  className="w-full pr-10"
                />
                {refNumber && (
                  <button
                    type="button"
                    onClick={() => {
                      setRefNumber('')
                      setTrackingData(null)
                      setError(null)
                    }}
                    className="absolute right-2 top-1/2 -translate-y-1/2 p-1 hover:bg-muted rounded-full transition-colors"
                  >
                    <X className="h-4 w-4 text-muted-foreground" />
                  </button>
                )}
              </div>
            </div>

            <Button
              onClick={handleSearch}
              disabled={loading}
              className="w-full transition-opacity hover:opacity-90"
              style={{
                backgroundColor: 'hsl(var(--foreground))',
                color: 'hsl(var(--background))'
              }}
            >
              {loading ? (
                <>
                  <Clock className="mr-2 h-4 w-4 animate-spin" />
                  Searching...
                </>
              ) : (
                'Search'
              )}
            </Button>

            {error && (
              <div className="flex items-center space-x-2 text-red-600 bg-red-50 dark:bg-red-950 p-3 rounded-md text-sm">
                <AlertCircle className="h-4 w-4 flex-shrink-0" />
                <span>{error}</span>
              </div>
            )}
          </div>

          {/* File Details */}
          {trackingData && (
            <div className="pt-4 border-t space-y-4">
              <h3 className="font-semibold text-lg text-foreground">File Details</h3>

              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Vendor</span>
                  <span className="font-medium text-foreground text-right">
                    {trackingData.vendor.name}
                  </span>
                </div>

                <div className="flex justify-between">
                  <span className="text-muted-foreground">Client / Purchaser</span>
                  <span className="font-medium text-foreground text-right">
                    {trackingData.purchaser.name}
                  </span>
                </div>

                <div className="flex justify-between items-start">
                  <span className="text-muted-foreground">Current Stage</span>
                  <Badge variant="secondary" className="text-xs">
                    {trackingData.progress.currentStageCode}
                  </Badge>
                </div>

                {trackingData.property && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Property Address</span>
                    <span className="font-medium text-foreground text-right max-w-[200px]">
                      {trackingData.property.address}
                    </span>
                  </div>
                )}

                {trackingData.property && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Value</span>
                    <span className="font-medium text-foreground">
                      {formatCurrency(trackingData.property.purchasePrice)}
                    </span>
                  </div>
                )}
              </div>

              <div className="pt-3 border-t text-center text-xs text-muted-foreground">
                Powered by RBX
              </div>
            </div>
          )}
          </div>
        </div>

        {/* Right Side - Progress Timeline */}
        <div className="flex-1 p-6 lg:p-8 bg-background overflow-y-auto">
          {trackingData ? (
            <div className="max-w-4xl mx-auto space-y-6">
              {/* Header */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <h2 className="text-2xl font-bold text-foreground">
                    {trackingData.file.refNumber}
                  </h2>
                  <Badge variant={trackingData.file.fileStatus === 'Completed' ? 'default' : 'secondary'}>
                    File Type: {trackingData.file.fileType}
                  </Badge>
                </div>
                <p className="text-muted-foreground">
                  Current Status: <span className="font-semibold text-blue-600">{trackingData.progress.currentStage}</span>
                </p>
              </div>

              {/* Timeline */}
              <div className="relative">
                {/* Timeline Line */}
                <div className="absolute left-[10px] top-6 bottom-6 w-[2px] bg-border" />

                {/* Timeline Items */}
                <div className="space-y-1">
                  {trackingData.timeline.map((stage) => (
                    <div
                      key={stage.stageId}
                      className={`relative flex items-start space-x-4 p-5 rounded-lg transition-colors ${
                        stage.isCurrent
                          ? 'bg-[#1e3a8a] dark:bg-[#1e3a8a] border-l-4 border-blue-400'
                          : 'hover:bg-muted/50'
                      }`}
                    >
                      {/* Icon */}
                      <div className={`relative z-10 mt-1 ${stage.isCurrent ? 'bg-[#1e3a8a]' : 'bg-background'}`}>
                        {getStatusIcon(stage)}
                      </div>

                      {/* Content */}
                      <div className="flex-1 min-w-0">
                        <div className="flex items-start justify-between gap-4">
                          <div className="flex-1">
                            <h4 className={`font-semibold text-base ${stage.isCurrent ? 'text-blue-300' : 'text-foreground'}`}>
                              {stage.stageCode} - {stage.stageName}
                            </h4>
                            <p className={`text-sm mt-1 ${stage.isCurrent ? 'text-gray-300' : 'text-muted-foreground'}`}>
                              {stage.stageDescription}
                            </p>
                            {stage.isCurrent && (
                              <div className="mt-3 bg-blue-900/50 px-3 py-2 rounded-md">
                                <p className="text-sm font-medium text-blue-200">
                                  Current Status: {stage.status}
                                </p>
                              </div>
                            )}
                            {stage.remarks && (
                              <p className={`text-sm mt-2 italic ${stage.isCurrent ? 'text-gray-300' : 'text-muted-foreground'}`}>
                                Remarks: {stage.remarks}
                              </p>
                            )}
                          </div>
                          <div className="text-right flex-shrink-0 space-y-1">
                            {stage.startDate && (
                              <div>
                                <p className={`text-xs ${stage.isCurrent ? 'text-blue-300' : 'text-muted-foreground'}`}>
                                  Started
                                </p>
                                <p className={`text-sm font-medium ${stage.isCurrent ? 'text-blue-200' : 'text-foreground'}`}>
                                  {formatDate(stage.startDate)}
                                </p>
                              </div>
                            )}
                            {stage.submittedDate && (
                              <div>
                                <p className={`text-xs ${stage.isCurrent ? 'text-blue-300' : 'text-muted-foreground'}`}>
                                  Submitted
                                </p>
                                <p className={`text-sm font-medium ${stage.isCurrent ? 'text-blue-200' : 'text-foreground'}`}>
                                  {formatDate(stage.submittedDate)}
                                </p>
                              </div>
                            )}
                            {stage.completedDate && (
                              <div>
                                <p className={`text-xs ${stage.isCurrent ? 'text-blue-300' : 'text-muted-foreground'}`}>
                                  Completed
                                </p>
                                <p className={`text-sm font-medium ${stage.isCurrent ? 'text-blue-200' : 'text-foreground'}`}>
                                  {formatDate(stage.completedDate)}
                                </p>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex items-center justify-center h-full">
              <div className="text-center text-muted-foreground">
                <Search className="h-16 w-16 mx-auto mb-4 opacity-20" />
                <p className="text-lg">Enter a reference number to view progress</p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Footer */}
      <div className="bg-card border-t">
        <div className="container mx-auto px-4 py-4 text-center text-xs text-muted-foreground">
          <p>
            Developed by <span className="font-semibold text-foreground">RUBIX TECHNOLOGY (M) SDN. BHD.</span>
          </p>
          <p className="mt-1">© {new Date().getFullYear()} RBX Super Lawyer System. All rights reserved.</p>
        </div>
      </div>
    </div>
  )
}
