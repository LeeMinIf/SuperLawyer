"use client"

import { useState, useEffect } from "react"
import { useSession } from "next-auth/react"
import { useRouter } from "next/navigation"
import {
  Users,
  Search,
  Filter,
  Plus,
  Edit,
  Trash2,
  Eye,
  UserCheck,
  UserX,
  Calendar,
  Mail,
  Phone,
  Building2,
  Briefcase
} from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Badge } from "@/components/ui/badge"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogFooter,
} from "@/components/ui/dialog"
import { Avatar, AvatarFallback } from "@/components/ui/avatar"
import { format, formatDistanceToNow } from "date-fns"

interface Employee {
  id: number
  userId: number | null
  fullName: string
  employeeNumber: string
  icNumber: string | null
  dateOfBirth: string | null
  gender: string | null
  maritalStatus: string | null
  nationality: string
  jobTitle: string | null
  jobGrade: string | null
  joinDate: string
  confirmationDate: string | null
  employmentStatus: string
  basicSalary: number | null
  email: string | null
  role: string | null
  departmentId: number | null
  departmentName: string | null
  departmentColor: string | null
  userIsActive: boolean | null
  lastActivity: string | null
  createdAt: string
}

export default function EmployeesPage() {
  const { data: session } = useSession()
  const router = useRouter()
  const [employees, setEmployees] = useState<Employee[]>([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState("")
  const [statusFilter, setStatusFilter] = useState("all")
  const [selectedEmployee, setSelectedEmployee] = useState<Employee | null>(null)
  const [showDetailsDialog, setShowDetailsDialog] = useState(false)
  const [showDeleteDialog, setShowDeleteDialog] = useState(false)
  const [deleteLoading, setDeleteLoading] = useState(false)

  useEffect(() => {
    fetchEmployees()
  }, [search, statusFilter])

  const fetchEmployees = async () => {
    try {
      setLoading(true)
      const params = new URLSearchParams()
      if (search) params.append("search", search)
      if (statusFilter && statusFilter !== "all") params.append("employmentStatus", statusFilter)

      const res = await fetch(`/api/hr/employees?${params.toString()}`)
      const data = await res.json()

      if (data.success) {
        setEmployees(data.data.employees)
      }
    } catch (error) {
      console.error("Failed to fetch employees:", error)
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async () => {
    if (!selectedEmployee) return

    try {
      setDeleteLoading(true)
      const res = await fetch(`/api/hr/employees/${selectedEmployee.id}`, {
        method: "DELETE"
      })
      const data = await res.json()

      if (data.success) {
        setShowDeleteDialog(false)
        setSelectedEmployee(null)
        fetchEmployees()
      } else {
        alert(data.error || "Failed to delete employee")
      }
    } catch (error) {
      console.error("Error deleting employee:", error)
      alert("Failed to delete employee")
    } finally {
      setDeleteLoading(false)
    }
  }

  const getStatusBadge = (status: string) => {
    const variants: Record<string, string> = {
      Permanent: "bg-green-100 text-green-800",
      Probation: "bg-yellow-100 text-yellow-800",
      Contract: "bg-blue-100 text-blue-800",
      Intern: "bg-purple-100 text-purple-800",
      Resigned: "bg-gray-100 text-gray-800",
      Terminated: "bg-red-100 text-red-800",
    }
    return variants[status] || "bg-gray-100 text-gray-800"
  }

  const getInitials = (name: string) => {
    return name.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2)
  }

  const filteredEmployees = employees.filter((emp) => {
    const matchesSearch = search === "" ||
      emp.fullName.toLowerCase().includes(search.toLowerCase()) ||
      emp.employeeNumber.toLowerCase().includes(search.toLowerCase()) ||
      emp.email?.toLowerCase().includes(search.toLowerCase())

    const matchesStatus = statusFilter === "all" || emp.employmentStatus === statusFilter

    return matchesSearch && matchesStatus
  })

  // Summary stats
  const totalEmployees = employees.length
  const permanentCount = employees.filter(e => e.employmentStatus === 'Permanent').length
  const probationCount = employees.filter(e => e.employmentStatus === 'Probation').length
  const contractCount = employees.filter(e => e.employmentStatus === 'Contract').length

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading employees...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Employee Management</h1>
          <p className="text-muted-foreground">Manage employee information and records</p>
        </div>
        <Button
          onClick={() => router.push("/dashboard/hr/employees/new")}
          className="flex items-center gap-2"
        >
          <Plus className="h-4 w-4" />
          Add Employee
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Employees</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalEmployees}</div>
            <p className="text-xs text-muted-foreground">Active workforce</p>
          </CardContent>
        </Card>

        <Card className="border-green-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Permanent</CardTitle>
            <UserCheck className="h-4 w-4 text-green-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-green-600">{permanentCount}</div>
            <p className="text-xs text-muted-foreground">Confirmed employees</p>
          </CardContent>
        </Card>

        <Card className="border-yellow-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Probation</CardTitle>
            <Calendar className="h-4 w-4 text-yellow-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-yellow-600">{probationCount}</div>
            <p className="text-xs text-muted-foreground">Awaiting confirmation</p>
          </CardContent>
        </Card>

        <Card className="border-blue-200">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Contract</CardTitle>
            <Briefcase className="h-4 w-4 text-blue-600" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold text-blue-600">{contractCount}</div>
            <p className="text-xs text-muted-foreground">Contract staff</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Filter className="h-5 w-5" />
            Filters
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 md:grid-cols-3">
            <div className="relative">
              <Search className="absolute left-3 top-3 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="Search employees..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                className="pl-10"
              />
            </div>

            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger>
                <SelectValue placeholder="All Status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Status</SelectItem>
                <SelectItem value="Permanent">Permanent</SelectItem>
                <SelectItem value="Probation">Probation</SelectItem>
                <SelectItem value="Contract">Contract</SelectItem>
                <SelectItem value="Intern">Intern</SelectItem>
                <SelectItem value="Resigned">Resigned</SelectItem>
              </SelectContent>
            </Select>

            <Button variant="outline" onClick={fetchEmployees}>
              Refresh
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Employee Table */}
      <Card>
        <CardHeader>
          <CardTitle>Employees ({filteredEmployees.length})</CardTitle>
          <CardDescription>View and manage all employee records</CardDescription>
        </CardHeader>
        <CardContent>
          {filteredEmployees.length === 0 ? (
            <div className="text-center py-12">
              <Users className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No employees found</h3>
              <p className="text-muted-foreground">Try adjusting your filters</p>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Employee No.</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Join Date</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredEmployees.map((emp) => (
                    <TableRow key={emp.id}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-10 w-10">
                            <AvatarFallback className="bg-primary text-primary-foreground">
                              {getInitials(emp.fullName)}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <p className="font-medium">{emp.fullName}</p>
                            {emp.email && (
                              <p className="text-sm text-muted-foreground flex items-center gap-1">
                                <Mail className="h-3 w-3" />
                                {emp.email}
                              </p>
                            )}
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="font-mono">{emp.employeeNumber}</TableCell>
                      <TableCell>{emp.jobTitle || "-"}</TableCell>
                      <TableCell>
                        {emp.departmentName ? (
                          <Badge
                            variant="outline"
                            style={{
                              borderColor: emp.departmentColor || undefined,
                              color: emp.departmentColor || undefined,
                            }}
                          >
                            {emp.departmentName}
                          </Badge>
                        ) : (
                          "-"
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1 text-sm">
                          <Calendar className="h-3 w-3" />
                          {format(new Date(emp.joinDate), "dd MMM yyyy")}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={getStatusBadge(emp.employmentStatus)}>
                          {emp.employmentStatus}
                        </Badge>
                      </TableCell>
                      <TableCell className="text-right">
                        <div className="flex justify-end gap-2">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedEmployee(emp)
                              setShowDetailsDialog(true)
                            }}
                          >
                            <Eye className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => router.push(`/dashboard/hr/employees/${emp.id}/edit`)}
                          >
                            <Edit className="h-4 w-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => {
                              setSelectedEmployee(emp)
                              setShowDeleteDialog(true)
                            }}
                          >
                            <Trash2 className="h-4 w-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Employee Details Dialog */}
      <Dialog open={showDetailsDialog} onOpenChange={setShowDetailsDialog}>
        <DialogContent className="max-w-2xl max-h-[80vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Employee Details</DialogTitle>
            <DialogDescription>Complete employee information</DialogDescription>
          </DialogHeader>
          {selectedEmployee && (
            <div className="space-y-4">
              {/* Personal Info */}
              <div>
                <h3 className="font-semibold mb-2">Personal Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Full Name</p>
                    <p className="font-medium">{selectedEmployee.fullName}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">IC Number</p>
                    <p className="font-medium">{selectedEmployee.icNumber || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Date of Birth</p>
                    <p className="font-medium">
                      {selectedEmployee.dateOfBirth
                        ? format(new Date(selectedEmployee.dateOfBirth), "dd MMM yyyy")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Gender</p>
                    <p className="font-medium">{selectedEmployee.gender || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Marital Status</p>
                    <p className="font-medium">{selectedEmployee.maritalStatus || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Nationality</p>
                    <p className="font-medium">{selectedEmployee.nationality}</p>
                  </div>
                </div>
              </div>

              {/* Employment Info */}
              <div>
                <h3 className="font-semibold mb-2">Employment Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Employee Number</p>
                    <p className="font-medium font-mono">{selectedEmployee.employeeNumber}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Job Title</p>
                    <p className="font-medium">{selectedEmployee.jobTitle || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Job Grade</p>
                    <p className="font-medium">{selectedEmployee.jobGrade || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Department</p>
                    <p className="font-medium">{selectedEmployee.departmentName || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Join Date</p>
                    <p className="font-medium">
                      {format(new Date(selectedEmployee.joinDate), "dd MMM yyyy")}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Confirmation Date</p>
                    <p className="font-medium">
                      {selectedEmployee.confirmationDate
                        ? format(new Date(selectedEmployee.confirmationDate), "dd MMM yyyy")
                        : "-"}
                    </p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Employment Status</p>
                    <Badge className={getStatusBadge(selectedEmployee.employmentStatus)}>
                      {selectedEmployee.employmentStatus}
                    </Badge>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Basic Salary</p>
                    <p className="font-medium">
                      {selectedEmployee.basicSalary
                        ? `RM ${selectedEmployee.basicSalary.toLocaleString()}`
                        : "-"}
                    </p>
                  </div>
                </div>
              </div>

              {/* Contact Info */}
              <div>
                <h3 className="font-semibold mb-2">Contact Information</h3>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Email</p>
                    <p className="font-medium">{selectedEmployee.email || "-"}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Role</p>
                    <p className="font-medium">{selectedEmployee.role || "-"}</p>
                  </div>
                </div>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Confirm Deletion</DialogTitle>
            <DialogDescription>
              Are you sure you want to mark {selectedEmployee?.fullName} as resigned?
              This action will update their employment status.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowDeleteDialog(false)}>
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDelete}
              disabled={deleteLoading}
            >
              {deleteLoading ? "Processing..." : "Confirm"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
