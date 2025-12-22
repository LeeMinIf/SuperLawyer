import { auth } from "@/lib/auth"
import { redirect } from "next/navigation"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import Link from "next/link"
import { ArrowLeft, FileText, Calendar, User, Building2, Phone, Mail } from "lucide-react"
import { query } from "@/lib/db"
import { fileIncludesSQL, fileJoinsSQL, transformFileRows } from "@/lib/db-helpers"

interface PageProps {
  params: Promise<{
    fileType: string
  }>
}

export default async function FileTypeListPage({ params }: PageProps) {
  const session = await auth()

  // Check if user is logged in
  if (!session?.user) {
    redirect("/login")
  }

  // Only Front Desk department can access this page
  if (session.user.department !== "Front Desk") {
    redirect("/dashboard")
  }

  const companyId = Number(session.user.companyId)
  const { fileType } = await params
  const decodedFileType = decodeURIComponent(fileType)

  // Validate file type
  const validFileTypes = [
    "LOAN",
    "SPA",
    "POT&POC",
    "POT",
    "POC",
    "LITIGATION",
    "DEVELOPER",
    "DOC/DRR",
    "AUCTION",
    "SANCO"
  ]

  if (!validFileTypes.includes(decodedFileType)) {
    redirect("/dashboard/front-desk")
  }

  // Fetch files of this type for the company
  const filesRows = await query(`
    SELECT ${fileIncludesSQL()}
    FROM files
    ${fileJoinsSQL()}
    WHERE files.fileType = ?
      AND clients.companyId = ?
    ORDER BY files.createdAt DESC
  `, [decodedFileType, companyId])

  const files = transformFileRows(filesRows).filter(Boolean)

  // Get file type label
  const fileTypeLabels: Record<string, string> = {
    "LOAN": "Loan Files",
    "SPA": "SPA Files",
    "POT&POC": "POT & POC Files",
    "POT": "POT Files",
    "POC": "POC Files",
    "LITIGATION": "Litigation Files",
    "DEVELOPER": "Developer Files",
    "DOC/DRR": "DOC/DRR Files",
    "AUCTION": "Auction Files",
    "SANCO": "SANCO Files"
  }

  return (
    <div className="container mx-auto py-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/front-desk">
            <Button variant="outline" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Dashboard
            </Button>
          </Link>
          <div>
            <h1 className="text-3xl font-bold text-foreground">
              {fileTypeLabels[decodedFileType] || decodedFileType}
            </h1>
            <p className="text-muted-foreground mt-1">
              {files.length} file{files.length !== 1 ? 's' : ''} found
            </p>
          </div>
        </div>
        <Link href="/dashboard/front-desk-intake">
          <Button className="bg-blue-600 hover:bg-blue-700 text-white">
            <FileText className="w-4 h-4 mr-2" />
            Add New File
          </Button>
        </Link>
      </div>

      {/* Files List */}
      {files.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <FileText className="w-16 h-16 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-xl font-semibold text-foreground mb-2">No Files Found</h3>
            <p className="text-muted-foreground mb-4">
              No {fileTypeLabels[decodedFileType]?.toLowerCase() || decodedFileType} have been created yet.
            </p>
            <Link href="/dashboard/front-desk-intake">
              <Button>
                <FileText className="w-4 h-4 mr-2" />
                Create First File
              </Button>
            </Link>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4">
          {files.map((file) => file && (
            <Card key={file.id} className="hover:shadow-lg transition-shadow">
              <CardHeader className="pb-3">
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-xl font-bold text-foreground flex items-center gap-2">
                      <FileText className="w-5 h-5" />
                      {file.refNumber}
                    </CardTitle>
                    <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                      <div className="flex items-center gap-1">
                        <Calendar className="w-4 h-4" />
                        {file.dof ? new Date(file.dof).toLocaleDateString('en-MY') : 'N/A'}
                      </div>
                      {file.pic && (
                        <div className="flex items-center gap-1">
                          <User className="w-4 h-4" />
                          PIC: {file.pic}
                        </div>
                      )}
                      {file.fileStatus && (
                        <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                          file.fileStatus === 'ACTIVE' ? 'bg-green-100 text-green-800' :
                          file.fileStatus === 'PENDING' ? 'bg-yellow-100 text-yellow-800' :
                          file.fileStatus === 'CLOSE' ? 'bg-gray-100 text-gray-800' :
                          'bg-blue-100 text-blue-800'
                        }`}>
                          {file.fileStatus}
                        </span>
                      )}
                    </div>
                  </div>
                  <Link href={`/dashboard/files/${file.id}`}>
                    <Button size="sm" variant="outline">
                      View Details
                    </Button>
                  </Link>
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  {/* Client Information */}
                  {file.client && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-foreground flex items-center gap-1">
                        <User className="w-4 h-4" />
                        Client Information
                      </h4>
                      <div className="text-sm space-y-1">
                        <p className="font-medium text-foreground">{file.client.name}</p>
                        {file.client.nric && (
                          <p className="text-muted-foreground">NRIC: {file.client.nric}</p>
                        )}
                        {file.client.phone && (
                          <p className="text-muted-foreground flex items-center gap-1">
                            <Phone className="w-3 h-3" />
                            {file.client.phone}
                          </p>
                        )}
                        {file.client.email && (
                          <p className="text-muted-foreground flex items-center gap-1">
                            <Mail className="w-3 h-3" />
                            {file.client.email}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Property Information */}
                  {file.property && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-foreground flex items-center gap-1">
                        <Building2 className="w-4 h-4" />
                        Property Details
                      </h4>
                      <div className="text-sm space-y-1">
                        {file.property.propertyType && (
                          <p className="font-medium text-foreground">{file.property.propertyType}</p>
                        )}
                        {file.property.propertyAddress && (
                          <p className="text-muted-foreground text-xs line-clamp-2">
                            {file.property.propertyAddress}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Financial Information */}
                  {file.financial && (
                    <div className="space-y-2">
                      <h4 className="font-semibold text-sm text-foreground">Financial Status</h4>
                      <div className="text-sm space-y-1">
                        {file.financial.totalQuotation && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Quotation:</span>
                            <span className="font-medium text-foreground">
                              RM {Number(file.financial.totalQuotation).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        )}
                        {file.financial.balanceUnpaid !== null && (
                          <div className="flex justify-between">
                            <span className="text-muted-foreground">Balance:</span>
                            <span className="font-medium text-orange-600">
                              RM {Number(file.financial.balanceUnpaid).toLocaleString('en-MY', { minimumFractionDigits: 2 })}
                            </span>
                          </div>
                        )}
                        {file.financial.statusPayment && (
                          <p className="text-xs text-muted-foreground mt-1">
                            Status: {file.financial.statusPayment}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Additional File Info */}
                  <div className="space-y-2 md:col-span-2 lg:col-span-3">
                    <div className="flex flex-wrap gap-4 text-sm">
                      {file.typeOfCase && (
                        <div>
                          <span className="text-muted-foreground">Type of Case: </span>
                          <span className="font-medium text-foreground">{file.typeOfCase}</span>
                        </div>
                      )}
                      {file.fileFrom && (
                        <div>
                          <span className="text-muted-foreground">Source: </span>
                          <span className="font-medium text-foreground">{file.fileFrom}</span>
                        </div>
                      )}
                      {file.internalIntroducer && (
                        <div>
                          <span className="text-muted-foreground">Introducer: </span>
                          <span className="font-medium text-foreground">{file.internalIntroducer}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
