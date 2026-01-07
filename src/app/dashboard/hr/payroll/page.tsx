"use client"

import { useEffect, useState } from "react"
import { useSession } from "next-auth/react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table"
import { DollarSign, TrendingUp, Users, Wallet, Calendar, CheckCircle2, Clock } from "lucide-react"

interface SalaryComponent {
  id: number
  employeeId: number
  employeeName: string
  employeeNumber: string
  jobTitle: string
  jobGrade: string
  employeeEmail: string
  departmentName: string
  effectiveDate: string
  endDate: string | null
  basicSalary: number
  housingAllowance: number
  transportAllowance: number
  mealAllowance: number
  phoneAllowance: number
  otherAllowances: number
  allowancesRemarks: string | null
  grossSalary: number
  epfEmployee: number
  epfEmployer: number
  socsoEmployee: number
  socsoEmployer: number
  eisEmployee: number
  eisEmployer: number
  incomeTax: number
  loanDeduction: number
  otherDeductions: number
  deductionsRemarks: string | null
  netSalary: number
  isActive: boolean
}

interface PayrollSummary {
  totalEmployees: number
  avgBasicSalary: number
  avgGrossSalary: number
  avgNetSalary: number
  totalGrossSalary: number
  totalNetSalary: number
  totalEPFEmployer: number
  totalSOCSOEmployer: number
}

export default function PayrollPage() {
  const { data: session } = useSession()
  const [salaries, setSalaries] = useState<SalaryComponent[]>([])
  const [summary, setSummary] = useState<PayrollSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState("overview")
  const [activeOnly, setActiveOnly] = useState(true)

  useEffect(() => {
    fetchPayrollData()
  }, [activeOnly])

  const fetchPayrollData = async () => {
    try {
      setLoading(true)

      const params = new URLSearchParams({
        activeOnly: activeOnly.toString(),
      })

      const res = await fetch(`/api/hr/payroll?${params}`)
      const data = await res.json()

      if (data.success) {
        setSalaries(data.data.salaries || [])
        setSummary(data.data.summary || null)
      }
    } catch (error) {
      console.error("Error fetching payroll data:", error)
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat("en-MY", {
      style: "currency",
      currency: "MYR",
      minimumFractionDigits: 2,
    }).format(amount)
  }

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-MY", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    })
  }

  const getStatusBadge = (isActive: boolean) => {
    return isActive ? (
      <Badge className="bg-green-100 text-green-800">
        <CheckCircle2 className="w-3 h-3 mr-1" />
        Active
      </Badge>
    ) : (
      <Badge className="bg-gray-100 text-gray-800">
        <Clock className="w-3 h-3 mr-1" />
        Inactive
      </Badge>
    )
  }

  if (loading) {
    return (
      <div className="p-8">
        <div className="flex items-center justify-center h-64">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">Loading payroll data...</p>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="p-8 space-y-6">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="text-3xl font-bold">Payroll Management</h1>
          <p className="text-gray-600 mt-1">View employee salary components and payroll summary</p>
        </div>

        <Button
          variant={activeOnly ? "default" : "outline"}
          size="sm"
          onClick={() => setActiveOnly(!activeOnly)}
        >
          {activeOnly ? "Active Only" : "Show All"}
        </Button>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Employees</CardDescription>
            <CardTitle className="text-3xl">{summary?.totalEmployees || 0}</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-gray-600">
              <Users className="w-4 h-4 mr-1" />
              On active payroll
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Gross Payroll</CardDescription>
            <CardTitle className="text-3xl text-blue-600">
              {formatCurrency(summary?.totalGrossSalary || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-blue-600">
              <DollarSign className="w-4 h-4 mr-1" />
              Monthly gross
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Total Net Payroll</CardDescription>
            <CardTitle className="text-3xl text-green-600">
              {formatCurrency(summary?.totalNetSalary || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-green-600">
              <Wallet className="w-4 h-4 mr-1" />
              Monthly net
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-2">
            <CardDescription>Avg Net Salary</CardDescription>
            <CardTitle className="text-3xl text-purple-600">
              {formatCurrency(summary?.avgNetSalary || 0)}
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="flex items-center text-sm text-purple-600">
              <TrendingUp className="w-4 h-4 mr-1" />
              Per employee
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Employer Contributions */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <Card>
          <CardHeader>
            <CardTitle>Employer Contributions</CardTitle>
            <CardDescription>Monthly statutory contributions</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center p-3 bg-blue-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">EPF (Employer)</div>
                <div className="text-2xl font-bold text-blue-600">
                  {formatCurrency(summary?.totalEPFEmployer || 0)}
                </div>
              </div>
              <Badge variant="outline" className="text-blue-600">12% of basic</Badge>
            </div>

            <div className="flex justify-between items-center p-3 bg-green-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">SOCSO (Employer)</div>
                <div className="text-2xl font-bold text-green-600">
                  {formatCurrency(summary?.totalSOCSOEmployer || 0)}
                </div>
              </div>
              <Badge variant="outline" className="text-green-600">By table</Badge>
            </div>

            <div className="flex justify-between items-center p-3 bg-purple-50 rounded-lg">
              <div>
                <div className="text-sm text-gray-600">Total Employer Cost</div>
                <div className="text-2xl font-bold text-purple-600">
                  {formatCurrency(
                    (summary?.totalEPFEmployer || 0) + (summary?.totalSOCSOEmployer || 0)
                  )}
                </div>
              </div>
              <Badge variant="outline" className="text-purple-600">Monthly</Badge>
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Average Salary Breakdown</CardTitle>
            <CardDescription>Average salary components per employee</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Basic Salary</span>
              <span className="font-medium">{formatCurrency(summary?.avgBasicSalary || 0)}</span>
            </div>

            <div className="flex justify-between items-center">
              <span className="text-sm text-gray-600">Gross Salary</span>
              <span className="font-medium text-blue-600">
                {formatCurrency(summary?.avgGrossSalary || 0)}
              </span>
            </div>

            <div className="border-t pt-3">
              <div className="flex justify-between items-center">
                <span className="text-sm font-semibold">Net Salary</span>
                <span className="font-bold text-green-600">
                  {formatCurrency(summary?.avgNetSalary || 0)}
                </span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Tabs */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="overview">Overview</TabsTrigger>
          <TabsTrigger value="details">Detailed Breakdown</TabsTrigger>
          <TabsTrigger value="allowances">Allowances</TabsTrigger>
          <TabsTrigger value="deductions">Deductions</TabsTrigger>
        </TabsList>

        {/* Overview Tab */}
        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Salary Components Overview</CardTitle>
              <CardDescription>{salaries.length} employee salary record(s)</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Job Title</TableHead>
                    <TableHead>Grade</TableHead>
                    <TableHead>Basic Salary</TableHead>
                    <TableHead>Gross Salary</TableHead>
                    <TableHead>Net Salary</TableHead>
                    <TableHead>Effective Date</TableHead>
                    <TableHead>Status</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaries.length === 0 ? (
                    <TableRow>
                      <TableCell colSpan={9} className="text-center text-gray-500 py-8">
                        No salary records found
                      </TableCell>
                    </TableRow>
                  ) : (
                    salaries.map((salary) => (
                      <TableRow key={salary.id}>
                        <TableCell>
                          <div>
                            <div className="font-medium">{salary.employeeName}</div>
                            <div className="text-sm text-gray-500">{salary.employeeNumber}</div>
                          </div>
                        </TableCell>
                        <TableCell>{salary.departmentName || "-"}</TableCell>
                        <TableCell>{salary.jobTitle}</TableCell>
                        <TableCell>
                          <Badge variant="outline">{salary.jobGrade}</Badge>
                        </TableCell>
                        <TableCell className="font-medium">
                          {formatCurrency(salary.basicSalary)}
                        </TableCell>
                        <TableCell className="font-medium text-blue-600">
                          {formatCurrency(salary.grossSalary)}
                        </TableCell>
                        <TableCell className="font-bold text-green-600">
                          {formatCurrency(salary.netSalary)}
                        </TableCell>
                        <TableCell>
                          <div className="flex items-center gap-1 text-sm">
                            <Calendar className="w-3 h-3 text-gray-400" />
                            {formatDate(salary.effectiveDate)}
                          </div>
                        </TableCell>
                        <TableCell>{getStatusBadge(salary.isActive)}</TableCell>
                      </TableRow>
                    ))
                  )}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Detailed Breakdown Tab */}
        <TabsContent value="details" className="space-y-4">
          {salaries.map((salary) => (
            <Card key={salary.id}>
              <CardHeader>
                <div className="flex justify-between items-start">
                  <div>
                    <CardTitle>{salary.employeeName}</CardTitle>
                    <CardDescription>
                      {salary.employeeNumber} - {salary.jobTitle} ({salary.jobGrade})
                    </CardDescription>
                  </div>
                  {getStatusBadge(salary.isActive)}
                </div>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  {/* Basic & Allowances */}
                  <div className="space-y-3">
                    <div className="font-semibold text-sm text-gray-600 uppercase">
                      Basic & Allowances
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">Basic Salary</span>
                        <span className="font-medium">{formatCurrency(salary.basicSalary)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Housing Allowance</span>
                        <span className="font-medium">{formatCurrency(salary.housingAllowance)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Transport Allowance</span>
                        <span className="font-medium">{formatCurrency(salary.transportAllowance)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Meal Allowance</span>
                        <span className="font-medium">{formatCurrency(salary.mealAllowance)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Phone Allowance</span>
                        <span className="font-medium">{formatCurrency(salary.phoneAllowance)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Other Allowances</span>
                        <span className="font-medium">{formatCurrency(salary.otherAllowances)}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between">
                        <span className="text-sm font-semibold">Gross Salary</span>
                        <span className="font-bold text-blue-600">
                          {formatCurrency(salary.grossSalary)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Employee Deductions */}
                  <div className="space-y-3">
                    <div className="font-semibold text-sm text-gray-600 uppercase">
                      Employee Deductions
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">EPF (11%)</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(salary.epfEmployee)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">SOCSO</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(salary.socsoEmployee)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">EIS</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(salary.eisEmployee)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Income Tax</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(salary.incomeTax)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Loan Deduction</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(salary.loanDeduction)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">Other Deductions</span>
                        <span className="font-medium text-red-600">
                          -{formatCurrency(salary.otherDeductions)}
                        </span>
                      </div>
                      <div className="border-t pt-2 flex justify-between">
                        <span className="text-sm font-semibold">Net Salary</span>
                        <span className="font-bold text-green-600">
                          {formatCurrency(salary.netSalary)}
                        </span>
                      </div>
                    </div>
                  </div>

                  {/* Employer Contributions */}
                  <div className="space-y-3">
                    <div className="font-semibold text-sm text-gray-600 uppercase">
                      Employer Contributions
                    </div>
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-sm">EPF (12%)</span>
                        <span className="font-medium">{formatCurrency(salary.epfEmployer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">SOCSO</span>
                        <span className="font-medium">{formatCurrency(salary.socsoEmployer)}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-sm">EIS</span>
                        <span className="font-medium">{formatCurrency(salary.eisEmployer)}</span>
                      </div>
                      <div className="border-t pt-2 flex justify-between">
                        <span className="text-sm font-semibold">Total Employer Cost</span>
                        <span className="font-bold text-purple-600">
                          {formatCurrency(
                            salary.grossSalary +
                              salary.epfEmployer +
                              salary.socsoEmployer +
                              salary.eisEmployer
                          )}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </TabsContent>

        {/* Allowances Tab */}
        <TabsContent value="allowances" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Allowances Breakdown</CardTitle>
              <CardDescription>All employee allowances</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>Housing</TableHead>
                    <TableHead>Transport</TableHead>
                    <TableHead>Meal</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Other</TableHead>
                    <TableHead>Total Allowances</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaries.map((salary) => (
                    <TableRow key={salary.id}>
                      <TableCell>
                        <div className="font-medium">{salary.employeeName}</div>
                      </TableCell>
                      <TableCell>{formatCurrency(salary.housingAllowance)}</TableCell>
                      <TableCell>{formatCurrency(salary.transportAllowance)}</TableCell>
                      <TableCell>{formatCurrency(salary.mealAllowance)}</TableCell>
                      <TableCell>{formatCurrency(salary.phoneAllowance)}</TableCell>
                      <TableCell>{formatCurrency(salary.otherAllowances)}</TableCell>
                      <TableCell className="font-bold text-blue-600">
                        {formatCurrency(
                          salary.housingAllowance +
                            salary.transportAllowance +
                            salary.mealAllowance +
                            salary.phoneAllowance +
                            salary.otherAllowances
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {salary.allowancesRemarks || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Deductions Tab */}
        <TabsContent value="deductions" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Deductions Breakdown</CardTitle>
              <CardDescription>All employee deductions</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Employee</TableHead>
                    <TableHead>EPF (11%)</TableHead>
                    <TableHead>SOCSO</TableHead>
                    <TableHead>EIS</TableHead>
                    <TableHead>Income Tax</TableHead>
                    <TableHead>Loan</TableHead>
                    <TableHead>Other</TableHead>
                    <TableHead>Total Deductions</TableHead>
                    <TableHead>Remarks</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {salaries.map((salary) => (
                    <TableRow key={salary.id}>
                      <TableCell>
                        <div className="font-medium">{salary.employeeName}</div>
                      </TableCell>
                      <TableCell>{formatCurrency(salary.epfEmployee)}</TableCell>
                      <TableCell>{formatCurrency(salary.socsoEmployee)}</TableCell>
                      <TableCell>{formatCurrency(salary.eisEmployee)}</TableCell>
                      <TableCell>{formatCurrency(salary.incomeTax)}</TableCell>
                      <TableCell>{formatCurrency(salary.loanDeduction)}</TableCell>
                      <TableCell>{formatCurrency(salary.otherDeductions)}</TableCell>
                      <TableCell className="font-bold text-red-600">
                        {formatCurrency(
                          salary.epfEmployee +
                            salary.socsoEmployee +
                            salary.eisEmployee +
                            salary.incomeTax +
                            salary.loanDeduction +
                            salary.otherDeductions
                        )}
                      </TableCell>
                      <TableCell className="text-sm text-gray-600">
                        {salary.deductionsRemarks || "-"}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  )
}
