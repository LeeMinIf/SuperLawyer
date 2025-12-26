"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, Building2, DollarSign, CheckCircle2, AlertCircle, Info } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface FileCardWithSubmitProps {
  file: any
}

export function FileCardWithSubmit({ file }: FileCardWithSubmitProps) {
  const isSubmitted = file.submittedToPIC || false
  const latestStage = file.fileStages?.[0]
  const statusColor =
    file.fileStatus === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
    file.fileStatus === 'Cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
    'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'

  return (
    <div className="relative block p-4 rounded-lg border border-border hover:border-primary hover:bg-muted/50 hover:shadow-lg hover:scale-[1.02] transition-all duration-300 ease-in-out cursor-pointer group">
      <Link href={`/dashboard/files/${file.id}`} className="block">
        <div className="space-y-3">
          {/* File Header */}
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <div className="flex items-center gap-2 mb-1">
                <h3 className="font-semibold text-foreground group-hover:text-primary transition-colors duration-200">{file.refNumber}</h3>
                <Badge className={statusColor}>
                  {file.fileStatus || 'Unknown'}
                </Badge>
              </div>
              <p className="text-sm text-muted-foreground">{file.client.name}</p>
            </div>
            <Badge variant="outline" className="ml-2">
              {file.fileType}
            </Badge>
          </div>

          {/* File Details Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-sm">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Date of File</p>
                <p className="font-medium text-foreground">
                  {file.dof ? new Date(file.dof).toLocaleDateString('en-MY') : 'N/A'}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">PIC</p>
                <p className="font-medium text-foreground">{file.pic || 'Unassigned'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Building2 className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Department</p>
                <p className="font-medium text-foreground">{file.department || 'N/A'}</p>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <DollarSign className="h-4 w-4 text-muted-foreground" />
              <div>
                <p className="text-xs text-muted-foreground">Balance</p>
                <p className="font-medium text-foreground">
                  {formatCurrency(file.financial?.balanceUnpaid)}
                </p>
              </div>
            </div>
          </div>

          {/* Submission Status & Stage Progress - Combined Display */}
          <div className="pt-3 border-t border-border space-y-3">
            {/* Submission Status */}
            <div>
              <p className="text-xs font-semibold text-muted-foreground mb-2">📋 Submission Status:</p>
              {isSubmitted ? (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-green-50 dark:bg-green-950/20 border border-green-200 dark:border-green-900">
                  <CheckCircle2 className="h-4 w-4 text-green-600 dark:text-green-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-green-800 dark:text-green-200">Submitted</p>
                    {file.submittedDate && (
                      <p className="text-xs text-green-700 dark:text-green-300">
                        {new Date(file.submittedDate).toLocaleDateString('en-MY')} at{' '}
                        {new Date(file.submittedDate).toLocaleTimeString('en-MY', { hour: '2-digit', minute: '2-digit' })}
                      </p>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2 p-2 rounded-lg bg-yellow-50 dark:bg-yellow-950/20 border border-yellow-200 dark:border-yellow-900">
                  <AlertCircle className="h-4 w-4 text-yellow-600 dark:text-yellow-400 flex-shrink-0" />
                  <div className="flex-1">
                    <p className="text-sm font-medium text-yellow-800 dark:text-yellow-200">Not Submitted</p>
                    <p className="text-xs text-yellow-700 dark:text-yellow-300">
                      Click submit button below to start stages
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Latest Stage Progress (only show if submitted) */}
            {isSubmitted && latestStage && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">⏱️ Latest Stage Update:</p>
                <div className="space-y-2">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <p className="text-sm font-medium text-foreground">
                        {latestStage.stage.stageName}
                      </p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge
                          variant="outline"
                          className={`text-xs ${
                            latestStage.status === 'Completed' ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/20 dark:text-green-300' :
                            latestStage.status === 'In Progress' ? 'bg-blue-50 text-blue-700 border-blue-200 dark:bg-blue-900/20 dark:text-blue-300' :
                            latestStage.status === 'Overdue' ? 'bg-red-50 text-red-700 border-red-200 dark:bg-red-900/20 dark:text-red-300' :
                            'bg-gray-50 text-gray-700 border-gray-200 dark:bg-gray-900/20 dark:text-gray-300'
                          }`}
                        >
                          {latestStage.status || 'Pending'}
                        </Badge>
                        {latestStage.startDate && (
                          <span className="text-xs text-muted-foreground">
                            • {new Date(latestStage.startDate).toLocaleDateString('en-MY')}
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                  {latestStage.remarks && (
                    <p className="text-xs text-muted-foreground italic pl-3 border-l-2 border-muted">
                      {latestStage.remarks}
                    </p>
                  )}
                  {file.fileStages.length > 1 && (
                    <p className="text-xs text-muted-foreground">
                      +{file.fileStages.length - 1} more stage{file.fileStages.length - 1 > 1 ? 's' : ''}
                    </p>
                  )}
                </div>
              </div>
            )}

            {/* Show message if submitted but no stages yet */}
            {isSubmitted && !latestStage && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">⏱️ Stage Progress:</p>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
                  <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    Stage 1 is being created. Refresh to see progress.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </Link>
    </div>
  )
}
