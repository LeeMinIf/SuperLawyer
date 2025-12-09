"use client"

/**
 * SuperAdmin - Company Management Client Component
 * Interactive UI for managing companies and their subscriptions
 */

import { useState } from "react"
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Switch } from "@/components/ui/switch"
import { Building2, Users, FileText, CheckCircle, XCircle, Edit, Plus } from "lucide-react"
import { useToast } from "@/hooks/use-toast"

interface Subscription {
  moduleMarketing: boolean
  modulePOT: boolean
  moduleConvey: boolean
  moduleLitigation: boolean
  moduleAccounts: boolean
  moduleHR: boolean
  moduleCOTAT: boolean
  maxUsers: number
  maxFiles: number
  isActive: boolean
}

interface Company {
  id: number
  name: string
  subscriptionId: number
  userCount: number
  clientCount: number
  subscription: Subscription
  createdAt: string
  updatedAt: string
}

interface Props {
  companies: Company[]
}

export default function CompanyManagementClient({ companies: initialCompanies }: Props) {
  const [companies, setCompanies] = useState(initialCompanies)
  const [editingCompany, setEditingCompany] = useState<Company | null>(null)
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)
  const [isSaving, setIsSaving] = useState(false)
  const { toast } = useToast()

  // New company form state
  const [newCompany, setNewCompany] = useState({
    name: "",
    moduleMarketing: false,
    modulePOT: false,
    moduleConvey: false,
    moduleLitigation: false,
    moduleAccounts: false,
    moduleHR: false,
    moduleCOTAT: false,
    maxUsers: 5,
    maxFiles: 1000,
    isActive: true,
  })

  // Handle edit company
  const handleEditCompany = (company: Company) => {
    setEditingCompany({ ...company })
    setIsEditDialogOpen(true)
  }

  // Handle save company
  const handleSaveCompany = async () => {
    if (!editingCompany) return

    setIsSaving(true)
    try {
      const response = await fetch(`/api/superadmin/companies/${editingCompany.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: editingCompany.name,
          ...editingCompany.subscription,
        }),
      })

      const result = await response.json()

      if (result.success) {
        // Update local state
        setCompanies((prev) =>
          prev.map((c) =>
            c.id === editingCompany.id ? { ...c, ...result.data } : c
          )
        )

        toast({
          title: "Success",
          description: "Company updated successfully",
        })

        setIsEditDialogOpen(false)
        setEditingCompany(null)
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to update company",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Handle create company
  const handleCreateCompany = async () => {
    if (!newCompany.name) {
      toast({
        title: "Error",
        description: "Company name is required",
        variant: "destructive",
      })
      return
    }

    setIsSaving(true)
    try {
      const response = await fetch("/api/superadmin/companies", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newCompany),
      })

      const result = await response.json()

      if (result.success) {
        // Add new company to local state
        setCompanies((prev) => [result.data, ...prev])

        toast({
          title: "Success",
          description: "Company created successfully",
        })

        // Reset form
        setNewCompany({
          name: "",
          moduleMarketing: false,
          modulePOT: false,
          moduleConvey: false,
          moduleLitigation: false,
          moduleAccounts: false,
          moduleHR: false,
          moduleCOTAT: false,
          maxUsers: 5,
          maxFiles: 1000,
          isActive: true,
        })

        setIsCreateDialogOpen(false)
      } else {
        throw new Error(result.error)
      }
    } catch (error) {
      toast({
        title: "Error",
        description: error instanceof Error ? error.message : "Failed to create company",
        variant: "destructive",
      })
    } finally {
      setIsSaving(false)
    }
  }

  // Statistics
  const totalCompanies = companies.length
  const activeCompanies = companies.filter((c) => c.subscription.isActive).length
  const totalUsers = companies.reduce((sum, c) => sum + c.userCount, 0)
  const totalClients = companies.reduce((sum, c) => sum + c.clientCount, 0)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">All Companies</h1>
          <p className="text-muted-foreground">
            Manage and monitor all companies in the system
          </p>
        </div>
        <Button onClick={() => setIsCreateDialogOpen(true)}>
          <Plus className="mr-2 h-4 w-4" />
          Create New Company
        </Button>
      </div>

      {/* Statistics Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Companies</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalCompanies}</div>
            <p className="text-xs text-muted-foreground">{activeCompanies} active</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Users</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalUsers}</div>
            <p className="text-xs text-muted-foreground">Across all companies</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Clients</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{totalClients}</div>
            <p className="text-xs text-muted-foreground">Across all companies</p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Active Rate</CardTitle>
            <CheckCircle className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {totalCompanies > 0
                ? Math.round((activeCompanies / totalCompanies) * 100)
                : 0}
              %
            </div>
            <p className="text-xs text-muted-foreground">Companies active</p>
          </CardContent>
        </Card>
      </div>

      {/* Companies Table */}
      <Card>
        <CardHeader>
          <CardTitle>Companies List ({companies.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Company Name</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Users</TableHead>
                <TableHead>Clients</TableHead>
                <TableHead>Active Modules</TableHead>
                <TableHead>Limits</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {companies.map((company) => {
                const activeModules = [
                  company.subscription.moduleMarketing && "Marketing",
                  company.subscription.modulePOT && "POT",
                  company.subscription.moduleConvey && "Convey",
                  company.subscription.moduleLitigation && "Litigation",
                  company.subscription.moduleAccounts && "Accounts",
                  company.subscription.moduleHR && "HR",
                  company.subscription.moduleCOTAT && "CO TAT",
                ].filter((m): m is string => typeof m === "string")

                return (
                  <TableRow key={company.id}>
                    <TableCell className="font-medium">{company.name}</TableCell>
                    <TableCell>
                      {company.subscription.isActive ? (
                        <Badge variant="default" className="bg-green-600">
                          <CheckCircle className="mr-1 h-3 w-3" />
                          Active
                        </Badge>
                      ) : (
                        <Badge variant="destructive">
                          <XCircle className="mr-1 h-3 w-3" />
                          Inactive
                        </Badge>
                      )}
                    </TableCell>
                    <TableCell>{company.userCount}</TableCell>
                    <TableCell>{company.clientCount}</TableCell>
                    <TableCell>
                      <div className="flex flex-wrap gap-1">
                        {activeModules.map((module) => (
                          <Badge key={module} variant="outline" className="text-xs">
                            {module}
                          </Badge>
                        ))}
                      </div>
                    </TableCell>
                    <TableCell className="text-sm text-muted-foreground">
                      {company.subscription.maxUsers} users / {company.subscription.maxFiles} files
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleEditCompany(company)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                    </TableCell>
                  </TableRow>
                )
              })}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      {/* Edit Company Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Edit Company</DialogTitle>
            <DialogDescription>
              Update company name and subscription settings
            </DialogDescription>
          </DialogHeader>

          {editingCompany && (
            <div className="grid gap-4 py-4">
              <div className="grid gap-2">
                <Label>Company Name</Label>
                <Input
                  value={editingCompany.name}
                  onChange={(e) =>
                    setEditingCompany({ ...editingCompany, name: e.target.value })
                  }
                />
              </div>

              <div className="space-y-4">
                <Label className="text-base font-semibold">Active Modules</Label>

                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-center justify-between">
                    <Label htmlFor="moduleMarketing">Marketing</Label>
                    <Switch
                      id="moduleMarketing"
                      checked={editingCompany.subscription.moduleMarketing}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            moduleMarketing: checked,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="modulePOT">POT/POC</Label>
                    <Switch
                      id="modulePOT"
                      checked={editingCompany.subscription.modulePOT}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            modulePOT: checked,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="moduleConvey">Convey</Label>
                    <Switch
                      id="moduleConvey"
                      checked={editingCompany.subscription.moduleConvey}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            moduleConvey: checked,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="moduleLitigation">Litigation</Label>
                    <Switch
                      id="moduleLitigation"
                      checked={editingCompany.subscription.moduleLitigation}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            moduleLitigation: checked,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="moduleAccounts">Accounts</Label>
                    <Switch
                      id="moduleAccounts"
                      checked={editingCompany.subscription.moduleAccounts}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            moduleAccounts: checked,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="moduleHR">HR</Label>
                    <Switch
                      id="moduleHR"
                      checked={editingCompany.subscription.moduleHR}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            moduleHR: checked,
                          },
                        })
                      }
                    />
                  </div>

                  <div className="flex items-center justify-between">
                    <Label htmlFor="moduleCOTAT">CO TAT</Label>
                    <Switch
                      id="moduleCOTAT"
                      checked={editingCompany.subscription.moduleCOTAT}
                      onCheckedChange={(checked) =>
                        setEditingCompany({
                          ...editingCompany,
                          subscription: {
                            ...editingCompany.subscription,
                            moduleCOTAT: checked,
                          },
                        })
                      }
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="grid gap-2">
                  <Label>Max Users</Label>
                  <Input
                    type="number"
                    min="1"
                    value={editingCompany.subscription.maxUsers}
                    onChange={(e) =>
                      setEditingCompany({
                        ...editingCompany,
                        subscription: {
                          ...editingCompany.subscription,
                          maxUsers: parseInt(e.target.value) || 5,
                        },
                      })
                    }
                  />
                </div>

                <div className="grid gap-2">
                  <Label>Max Files</Label>
                  <Input
                    type="number"
                    min="1"
                    value={editingCompany.subscription.maxFiles}
                    onChange={(e) =>
                      setEditingCompany({
                        ...editingCompany,
                        subscription: {
                          ...editingCompany.subscription,
                          maxFiles: parseInt(e.target.value) || 1000,
                        },
                      })
                    }
                  />
                </div>
              </div>

              <div className="flex items-center justify-between">
                <Label htmlFor="isActive">Company Active Status</Label>
                <Switch
                  id="isActive"
                  checked={editingCompany.subscription.isActive}
                  onCheckedChange={(checked) =>
                    setEditingCompany({
                      ...editingCompany,
                      subscription: {
                        ...editingCompany.subscription,
                        isActive: checked,
                      },
                    })
                  }
                />
              </div>
            </div>
          )}

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsEditDialogOpen(false)
                setEditingCompany(null)
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleSaveCompany} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Create Company Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-[600px]">
          <DialogHeader>
            <DialogTitle>Create New Company</DialogTitle>
            <DialogDescription>
              Add a new company with custom subscription settings
            </DialogDescription>
          </DialogHeader>

          <div className="grid gap-4 py-4">
            <div className="grid gap-2">
              <Label>Company Name *</Label>
              <Input
                placeholder="Enter company name"
                value={newCompany.name}
                onChange={(e) => setNewCompany({ ...newCompany, name: e.target.value })}
              />
            </div>

            <div className="space-y-4">
              <Label className="text-base font-semibold">Active Modules</Label>

              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center justify-between">
                  <Label htmlFor="newModuleMarketing">Marketing</Label>
                  <Switch
                    id="newModuleMarketing"
                    checked={newCompany.moduleMarketing}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, moduleMarketing: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="newModulePOT">POT/POC</Label>
                  <Switch
                    id="newModulePOT"
                    checked={newCompany.modulePOT}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, modulePOT: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="newModuleConvey">Convey</Label>
                  <Switch
                    id="newModuleConvey"
                    checked={newCompany.moduleConvey}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, moduleConvey: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="newModuleLitigation">Litigation</Label>
                  <Switch
                    id="newModuleLitigation"
                    checked={newCompany.moduleLitigation}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, moduleLitigation: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="newModuleAccounts">Accounts</Label>
                  <Switch
                    id="newModuleAccounts"
                    checked={newCompany.moduleAccounts}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, moduleAccounts: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="newModuleHR">HR</Label>
                  <Switch
                    id="newModuleHR"
                    checked={newCompany.moduleHR}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, moduleHR: checked })
                    }
                  />
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="newModuleCOTAT">CO TAT</Label>
                  <Switch
                    id="newModuleCOTAT"
                    checked={newCompany.moduleCOTAT}
                    onCheckedChange={(checked) =>
                      setNewCompany({ ...newCompany, moduleCOTAT: checked })
                    }
                  />
                </div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div className="grid gap-2">
                <Label>Max Users</Label>
                <Input
                  type="number"
                  min="1"
                  value={newCompany.maxUsers}
                  onChange={(e) =>
                    setNewCompany({ ...newCompany, maxUsers: parseInt(e.target.value) || 5 })
                  }
                />
              </div>

              <div className="grid gap-2">
                <Label>Max Files</Label>
                <Input
                  type="number"
                  min="1"
                  value={newCompany.maxFiles}
                  onChange={(e) =>
                    setNewCompany({ ...newCompany, maxFiles: parseInt(e.target.value) || 1000 })
                  }
                />
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Label htmlFor="newIsActive">Company Active Status</Label>
              <Switch
                id="newIsActive"
                checked={newCompany.isActive}
                onCheckedChange={(checked) =>
                  setNewCompany({ ...newCompany, isActive: checked })
                }
              />
            </div>
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setIsCreateDialogOpen(false)
                // Reset form
                setNewCompany({
                  name: "",
                  moduleMarketing: false,
                  modulePOT: false,
                  moduleConvey: false,
                  moduleLitigation: false,
                  moduleAccounts: false,
                  moduleHR: false,
                  moduleCOTAT: false,
                  maxUsers: 5,
                  maxFiles: 1000,
                  isActive: true,
                })
              }}
            >
              Cancel
            </Button>
            <Button onClick={handleCreateCompany} disabled={isSaving}>
              {isSaving ? "Creating..." : "Create Company"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  )
}
