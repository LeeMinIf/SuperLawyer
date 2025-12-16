import { auth } from "@/lib/auth"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { query } from "@/lib/db"
import { getFileTypeFilter, fileIncludesSQL, fileJoinsSQL, transformFileRows } from "@/lib/db-helpers"
import { FolderOpen, Calendar, User, Building2, FileText, DollarSign } from "lucide-react"
import Link from "next/link"
import { redirect } from "next/navigation"
import { Badge } from "@/components/ui/badge"

export default async function MyFilesPage() {
  const session = await auth()

  // Only PICs can access this page
  if (!session?.user) {
    redirect('/login')
  }

  if (session.user.role !== 'PIC') {
    redirect('/dashboard')
  }

  // Ensure companyId is valid
  if (!session.user.companyId) {
    return <div>Error: No company associated with user</div>
  }

  const companyId = Number(session.user.companyId)
  const userName = session.user.name || ''
  const department = session.user.department || ''

  // Fetch files assigned to this PIC with department filtering
  let assignedFiles: any[] = []

  try {
    // Build WHERE conditions
    const whereParts: string[] = []
    const params: any[] = []

    // Company isolation
    whereParts.push('clients.companyId = ?')
    params.push(companyId)

    // PIC filter - Only show files assigned to this user
    whereParts.push('files.pic = ?')
    params.push(userName)

    // Department-based file type filtering (Conveyancing only sees SPA, LOAN, POT, POC, Developer)
    if (department === 'Conveyancing') {
      whereParts.push('files.fileType IN (?, ?, ?, ?, ?)')
      params.push('SPA', 'LOAN', 'POT', 'POC', 'Developer')
    } else if (department === 'Litigation') {
      whereParts.push('files.fileType = ?')
      params.push('Litigation')
    }

    const whereClause = whereParts.length > 0 ? `WHERE ${whereParts.join(' AND ')}` : ''

    // Execute query
    const sql = `
      SELECT ${fileIncludesSQL()}
      FROM files
      ${fileJoinsSQL()}
      ${whereClause}
      ORDER BY files.createdAt DESC
    `

    const results = await query(sql, params)
    assignedFiles = transformFileRows(results)

    // Fetch file stages for all files
    if (assignedFiles.length > 0) {
      const fileIds = assignedFiles.map(f => f.id)
      const fileStages = await query(`
        SELECT
          fs.*,
          sm.stageName,
          sm.category
        FROM file_stages fs
        INNER JOIN stage_masters sm ON fs.stageId = sm.id
        WHERE fs.fileId IN (${fileIds.map(() => '?').join(',')})
        ORDER BY fs.createdAt DESC
      `, fileIds)

      // Group stages by fileId
      const fileStagesMap: Record<number, any[]> = {}
      fileStages.forEach((stage: any) => {
        if (!fileStagesMap[stage.fileId]) {
          fileStagesMap[stage.fileId] = []
        }
        fileStagesMap[stage.fileId].push({
          ...stage,
          stage: {
            stageName: stage.stageName,
            category: stage.category
          }
        })
      })

      // Add stages to files
      assignedFiles = assignedFiles.map(file => ({
        ...file,
        fileStages: fileStagesMap[file.id] || []
      }))
    }
  } catch (error) {
    console.error('Error fetching assigned files:', error)
  }

  // Calculate statistics
  const totalFiles = assignedFiles.length
  const activeFiles = assignedFiles.filter(f => !['Completed', 'Cancelled'].includes(f.fileStatus || '')).length
  const completedFiles = assignedFiles.filter(f => f.fileStatus === 'Completed').length
  const totalRevenue = assignedFiles.reduce((sum, f) => sum + Number(f.financial?.paidToDate || 0), 0)

  // Group files by status
  const filesByStatus = assignedFiles.reduce((acc, file) => {
    const status = file.fileStatus || 'Unknown'
    acc[status] = (acc[status] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  // Group files by type
  const filesByType = assignedFiles.reduce((acc, file) => {
    const type = file.fileType || 'Unknown'
    acc[type] = (acc[type] || 0) + 1
    return acc
  }, {} as Record<string, number>)

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">My Assigned Files</h1>
        <p className="text-muted-foreground">
          Files assigned to you as Person In Charge (PIC)
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Assigned</CardTitle>
            <FolderOpen className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{totalFiles}</div>
            <p className="text-xs text-muted-foreground">Files under your care</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Files</CardTitle>
            <FileText className="h-4 w-4 text-orange-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{activeFiles}</div>
            <p className="text-xs text-muted-foreground">In progress</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Completed</CardTitle>
            <FileText className="h-4 w-4 text-green-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">{completedFiles}</div>
            <p className="text-xs text-muted-foreground">Successfully closed</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Revenue (RM)</CardTitle>
            <DollarSign className="h-4 w-4 text-blue-500" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-foreground">
              {totalRevenue.toLocaleString('en-MY', { minimumFractionDigits: 2 })}
            </div>
            <p className="text-xs text-muted-foreground">From your files</p>
          </CardContent>
        </Card>
      </div>

      {/* Files by Status & Type */}
      <div className="grid gap-4 md:grid-cols-2">
        {/* Files by Status */}
        <Card>
          <CardHeader>
            <CardTitle>Files by Status</CardTitle>
            <CardDescription>Distribution of file statuses</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(filesByStatus).length > 0 ? (
              <div className="space-y-3">
                {(Object.entries(filesByStatus) as [string, number][]).map(([status, count]) => (
                  <div key={status} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{status}</span>
                    <div className="flex items-center space-x-3">
                      <div className="text-sm text-muted-foreground">
                        {((count / totalFiles) * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm font-bold text-foreground">{count}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No files assigned yet</p>
            )}
          </CardContent>
        </Card>

        {/* Files by Type */}
        <Card>
          <CardHeader>
            <CardTitle>Files by Type</CardTitle>
            <CardDescription>Distribution of file categories</CardDescription>
          </CardHeader>
          <CardContent>
            {Object.keys(filesByType).length > 0 ? (
              <div className="space-y-3">
                {(Object.entries(filesByType) as [string, number][]).map(([type, count]) => (
                  <div key={type} className="flex items-center justify-between">
                    <span className="text-sm font-medium text-foreground">{type}</span>
                    <div className="flex items-center space-x-3">
                      <div className="text-sm text-muted-foreground">
                        {((count / totalFiles) * 100).toFixed(1)}%
                      </div>
                      <div className="text-sm font-bold text-foreground">{count}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No files assigned yet</p>
            )}
          </CardContent>
        </Card>
      </div>

      {/* All Assigned Files List */}
      <Card>
        <CardHeader>
          <CardTitle>All Assigned Files</CardTitle>
          <CardDescription>
            Complete list of files you are responsible for
          </CardDescription>
        </CardHeader>
        <CardContent>
          {assignedFiles.length > 0 ? (
            <div className="space-y-4">
              {assignedFiles.map((file) => {
                const latestStage = file.fileStages[0]
                const statusColor =
                  file.fileStatus === 'Completed' ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' :
                  file.fileStatus === 'Cancelled' ? 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200' :
                  'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'

                return (
                  <Link
                    key={file.id}
                    href={`/dashboard/files/${file.id}`}
                    className="block p-4 rounded-lg border border-border hover:border-primary hover:bg-muted/50 transition-all"
                    suppressHydrationWarning
                  >
                    <div className="space-y-3">
                      {/* File Header */}
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <h3 className="font-semibold text-foreground">{file.refNumber}</h3>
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
                              RM {Number(file.financial?.balanceUnpaid || 0).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                            </p>
                          </div>
                        </div>
                      </div>

                      {/* Latest Stage Progress */}
                      {latestStage && (
                        <div className="pt-3 border-t border-border">
                          <p className="text-xs font-semibold text-muted-foreground mb-2">Latest Stage Update:</p>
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
                                  {latestStage.date && (
                                    <span className="text-xs text-muted-foreground">
                                      • {new Date(latestStage.date).toLocaleDateString('en-MY')}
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
                    </div>
                  </Link>
                )
              })}
            </div>
          ) : (
            <div className="text-center py-12">
              <FolderOpen className="mx-auto h-12 w-12 text-muted-foreground/50" />
              <h3 className="mt-4 text-lg font-semibold text-foreground">No files assigned yet</h3>
              <p className="mt-2 text-sm text-muted-foreground">
                Your manager will assign files to you when available.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
