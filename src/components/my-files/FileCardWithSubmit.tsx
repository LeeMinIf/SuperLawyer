"use client"

import Link from "next/link"
import { Badge } from "@/components/ui/badge"
import { Calendar, User, Building2, DollarSign, Info } from "lucide-react"
import { formatCurrency } from "@/lib/utils"

interface FileCardWithSubmitProps {
  file: any
}

export function FileCardWithSubmit({ file }: FileCardWithSubmitProps) {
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

          {/* Stage Progress */}
          <div className="pt-3 border-t border-border space-y-3">
            {/* Latest Stage Progress */}
            {latestStage && (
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
                          className={`text-xs font-semibold ${
                            latestStage.status === 'Completed' ? 'bg-green-500 text-white border-green-600 dark:bg-green-600 dark:text-white dark:border-green-500' :
                            latestStage.status === 'In Progress' ? 'bg-blue-500 text-white border-blue-600 dark:bg-blue-600 dark:text-white dark:border-blue-500' :
                            latestStage.status === 'Overdue' ? 'bg-red-500 text-white border-red-600 dark:bg-red-600 dark:text-white dark:border-red-500' :
                            'bg-gray-500 text-white border-gray-600 dark:bg-gray-600 dark:text-white dark:border-gray-500'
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

            {/* Show message if no stages yet */}
            {!latestStage && (
              <div>
                <p className="text-xs font-semibold text-muted-foreground mb-2">⏱️ Stage Progress:</p>
                <div className="flex items-center gap-2 p-2 rounded-lg bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900">
                  <Info className="h-4 w-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />
                  <p className="text-sm text-blue-800 dark:text-blue-200">
                    No stages started yet. Go to Update Stages to begin.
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
