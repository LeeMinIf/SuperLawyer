"use client"

import { useState, useEffect } from "react"
import { useRouter, useParams } from "next/navigation"
import { ArrowLeft } from "lucide-react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"

export default function EditEmployeePage() {
  const router = useRouter()
  const params = useParams()
  const employeeId = params.id as string

  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [formData, setFormData] = useState({
    fullName: "",
    icNumber: "",
    dateOfBirth: "",
    gender: "",
    maritalStatus: "",
    nationality: "",
    employeeNumber: "",
    jobTitle: "",
    jobGrade: "",
    joinDate: "",
    confirmationDate: "",
    employmentStatus: "",
    basicSalary: "",
    emergencyContactName: "",
    emergencyContactRelationship: "",
    emergencyContactPhone: "",
    bankName: "",
    bankAccountNumber: "",
    epfNumber: "",
    socsoNumber: "",
    taxNumber: "",
  })

  useEffect(() => {
    fetchEmployee()
  }, [employeeId])

  const fetchEmployee = async () => {
    try {
      const res = await fetch(`/api/hr/employees/${employeeId}`)
      const data = await res.json()

      if (data.success) {
        const emp = data.data
        setFormData({
          fullName: emp.fullName || "",
          icNumber: emp.icNumber || "",
          dateOfBirth: emp.dateOfBirth?.split('T')[0] || "",
          gender: emp.gender || "",
          maritalStatus: emp.maritalStatus || "",
          nationality: emp.nationality || "",
          employeeNumber: emp.employeeNumber || "",
          jobTitle: emp.jobTitle || "",
          jobGrade: emp.jobGrade || "",
          joinDate: emp.joinDate?.split('T')[0] || "",
          confirmationDate: emp.confirmationDate?.split('T')[0] || "",
          employmentStatus: emp.employmentStatus || "",
          basicSalary: emp.basicSalary?.toString() || "",
          emergencyContactName: emp.emergencyContactName || "",
          emergencyContactRelationship: emp.emergencyContactRelationship || "",
          emergencyContactPhone: emp.emergencyContactPhone || "",
          bankName: emp.bankName || "",
          bankAccountNumber: emp.bankAccountNumber || "",
          epfNumber: emp.epfNumber || "",
          socsoNumber: emp.socsoNumber || "",
          taxNumber: emp.taxNumber || "",
        })
      } else {
        alert("Employee not found")
        router.push("/dashboard/hr/employees")
      }
    } catch (error) {
      console.error("Error fetching employee:", error)
      alert("Failed to load employee data")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)

    try {
      const res = await fetch(`/api/hr/employees/${employeeId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          ...formData,
          basicSalary: parseFloat(formData.basicSalary) || 0,
        }),
      })

      const data = await res.json()

      if (data.success) {
        alert("Employee updated successfully!")
        router.push("/dashboard/hr/employees")
      } else {
        alert(data.error || "Failed to update employee")
      }
    } catch (error) {
      console.error("Error updating employee:", error)
      alert("Failed to update employee")
    } finally {
      setSaving(false)
    }
  }

  if (loading) {
    return (
      <div className="p-6">
        <div className="text-center py-12">
          <div className="inline-block h-8 w-8 animate-spin rounded-full border-4 border-solid border-current border-r-transparent"></div>
          <p className="mt-2 text-muted-foreground">Loading employee data...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          onClick={() => router.back()}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold tracking-tight text-orange-600">
            Edit Employee
          </h1>
          <p className="text-muted-foreground">
            Update employee information
          </p>
        </div>
      </div>

      {/* Form */}
      <form onSubmit={handleSubmit}>
        <div className="grid gap-6">
          {/* Personal Information */}
          <Card>
            <CardHeader>
              <CardTitle>Personal Information</CardTitle>
              <CardDescription>Employee basic details</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="fullName">Full Name *</Label>
                  <Input
                    id="fullName"
                    required
                    value={formData.fullName}
                    onChange={(e) => handleChange("fullName", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="icNumber">IC Number *</Label>
                  <Input
                    id="icNumber"
                    required
                    placeholder="123456-12-1234"
                    value={formData.icNumber}
                    onChange={(e) => handleChange("icNumber", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="dateOfBirth">Date of Birth</Label>
                  <Input
                    id="dateOfBirth"
                    type="date"
                    value={formData.dateOfBirth}
                    onChange={(e) => handleChange("dateOfBirth", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="gender">Gender</Label>
                  <Select value={formData.gender} onValueChange={(val) => handleChange("gender", val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select gender" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Male">Male</SelectItem>
                      <SelectItem value="Female">Female</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="maritalStatus">Marital Status</Label>
                  <Select value={formData.maritalStatus} onValueChange={(val) => handleChange("maritalStatus", val)}>
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Single">Single</SelectItem>
                      <SelectItem value="Married">Married</SelectItem>
                      <SelectItem value="Divorced">Divorced</SelectItem>
                      <SelectItem value="Widowed">Widowed</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="nationality">Nationality</Label>
                <Input
                  id="nationality"
                  value={formData.nationality}
                  onChange={(e) => handleChange("nationality", e.target.value)}
                />
              </div>
            </CardContent>
          </Card>

          {/* Employment Information */}
          <Card>
            <CardHeader>
              <CardTitle>Employment Information</CardTitle>
              <CardDescription>Job details and status</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employeeNumber">Employee Number *</Label>
                  <Input
                    id="employeeNumber"
                    required
                    placeholder="EMP001"
                    value={formData.employeeNumber}
                    onChange={(e) => handleChange("employeeNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="jobTitle">Job Title *</Label>
                  <Input
                    id="jobTitle"
                    required
                    placeholder="Senior Associate"
                    value={formData.jobTitle}
                    onChange={(e) => handleChange("jobTitle", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="jobGrade">Job Grade</Label>
                  <Input
                    id="jobGrade"
                    placeholder="G3"
                    value={formData.jobGrade}
                    onChange={(e) => handleChange("jobGrade", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="joinDate">Join Date *</Label>
                  <Input
                    id="joinDate"
                    type="date"
                    required
                    value={formData.joinDate}
                    onChange={(e) => handleChange("joinDate", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="confirmationDate">Confirmation Date</Label>
                  <Input
                    id="confirmationDate"
                    type="date"
                    value={formData.confirmationDate}
                    onChange={(e) => handleChange("confirmationDate", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="employmentStatus">Employment Status *</Label>
                  <Select value={formData.employmentStatus} onValueChange={(val) => handleChange("employmentStatus", val)}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Permanent">Permanent</SelectItem>
                      <SelectItem value="Contract">Contract</SelectItem>
                      <SelectItem value="Probation">Probation</SelectItem>
                      <SelectItem value="Intern">Intern</SelectItem>
                      <SelectItem value="Part-time">Part-time</SelectItem>
                      <SelectItem value="Resigned">Resigned</SelectItem>
                      <SelectItem value="Terminated">Terminated</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="basicSalary">Basic Salary (RM) *</Label>
                  <Input
                    id="basicSalary"
                    type="number"
                    step="0.01"
                    required
                    placeholder="5000.00"
                    value={formData.basicSalary}
                    onChange={(e) => handleChange("basicSalary", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Emergency Contact */}
          <Card>
            <CardHeader>
              <CardTitle>Emergency Contact</CardTitle>
              <CardDescription>Emergency contact person</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactName">Name</Label>
                  <Input
                    id="emergencyContactName"
                    value={formData.emergencyContactName}
                    onChange={(e) => handleChange("emergencyContactName", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactRelationship">Relationship</Label>
                  <Input
                    id="emergencyContactRelationship"
                    placeholder="Spouse, Parent, etc"
                    value={formData.emergencyContactRelationship}
                    onChange={(e) => handleChange("emergencyContactRelationship", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="emergencyContactPhone">Phone</Label>
                  <Input
                    id="emergencyContactPhone"
                    placeholder="012-3456789"
                    value={formData.emergencyContactPhone}
                    onChange={(e) => handleChange("emergencyContactPhone", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Banking & Statutory */}
          <Card>
            <CardHeader>
              <CardTitle>Banking & Statutory Information</CardTitle>
              <CardDescription>Bank account and statutory numbers</CardDescription>
            </CardHeader>
            <CardContent className="grid gap-4">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="bankName">Bank Name</Label>
                  <Input
                    id="bankName"
                    placeholder="Maybank, CIMB, etc"
                    value={formData.bankName}
                    onChange={(e) => handleChange("bankName", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="bankAccountNumber">Bank Account Number</Label>
                  <Input
                    id="bankAccountNumber"
                    value={formData.bankAccountNumber}
                    onChange={(e) => handleChange("bankAccountNumber", e.target.value)}
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="epfNumber">EPF Number</Label>
                  <Input
                    id="epfNumber"
                    value={formData.epfNumber}
                    onChange={(e) => handleChange("epfNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="socsoNumber">SOCSO Number</Label>
                  <Input
                    id="socsoNumber"
                    value={formData.socsoNumber}
                    onChange={(e) => handleChange("socsoNumber", e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="taxNumber">Tax Number</Label>
                  <Input
                    id="taxNumber"
                    value={formData.taxNumber}
                    onChange={(e) => handleChange("taxNumber", e.target.value)}
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Actions */}
          <div className="flex justify-end gap-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => router.back()}
              disabled={saving}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={saving}>
              {saving ? "Saving..." : "Save Changes"}
            </Button>
          </div>
        </div>
      </form>
    </div>
  )
}
