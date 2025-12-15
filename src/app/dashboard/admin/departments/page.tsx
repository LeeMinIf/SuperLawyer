'use client';

import { useState, useEffect } from 'react';
import { Plus, Pencil, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface Department {
  id: number;
  name: string;
  description: string | null;
  headOfDepartment: string | null;
  color: string | null;
  _count: {
    users: number;
  };
}

const colorOptions = [
  { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
  { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
  { value: 'pink', label: 'Pink', class: 'bg-pink-500' },
  { value: 'green', label: 'Green', class: 'bg-green-500' },
  { value: 'orange', label: 'Orange', class: 'bg-orange-500' },
  { value: 'red', label: 'Red', class: 'bg-red-500' },
  { value: 'gray', label: 'Gray', class: 'bg-gray-500' },
];

export default function DepartmentsPage() {
  const [departments, setDepartments] = useState<Department[]>([]);
  const [loading, setLoading] = useState(true);

  // Dialog states
  const [showAddDialog, setShowAddDialog] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [selectedDepartment, setSelectedDepartment] =
    useState<Department | null>(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    headOfDepartment: '',
    color: 'blue',
  });
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchDepartments();
  }, []);

  const fetchDepartments = async () => {
    try {
      const response = await fetch('/api/admin/departments');
      const data = await response.json();
      if (data.success) {
        setDepartments(data.data);
      }
    } catch (error) {
      console.error('Error fetching departments:', error);
    } finally {
      setLoading(false);
    }
  };

  const validateForm = () => {
    const errors: Record<string, string> = {};

    if (!formData.name.trim()) {
      errors.name = 'Department name is required';
    }

    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleAddDepartment = async () => {
    if (!validateForm()) return;

    setSubmitting(true);
    try {
      const response = await fetch('/api/admin/departments', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: formData.name,
          description: formData.description || null,
          headOfDepartment: formData.headOfDepartment || null,
          color: formData.color,
        }),
      });

      const data = await response.json();

      if (data.success) {
        setShowAddDialog(false);
        setFormData({
          name: '',
          description: '',
          headOfDepartment: '',
          color: 'blue',
        });
        fetchDepartments();
      } else {
        setFormErrors({ submit: data.error });
      }
    } catch (error) {
      setFormErrors({ submit: 'Failed to create department' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleEditDepartment = async () => {
    if (!validateForm() || !selectedDepartment) return;

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/admin/departments/${selectedDepartment.id}`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: formData.name,
            description: formData.description || null,
            headOfDepartment: formData.headOfDepartment || null,
            color: formData.color,
          }),
        }
      );

      const data = await response.json();

      if (data.success) {
        setShowEditDialog(false);
        setSelectedDepartment(null);
        setFormData({
          name: '',
          description: '',
          headOfDepartment: '',
          color: 'blue',
        });
        fetchDepartments();
      } else {
        setFormErrors({ submit: data.error });
      }
    } catch (error) {
      setFormErrors({ submit: 'Failed to update department' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteDepartment = async () => {
    if (!selectedDepartment) return;

    setSubmitting(true);
    try {
      const response = await fetch(
        `/api/admin/departments/${selectedDepartment.id}`,
        {
          method: 'DELETE',
        }
      );

      const data = await response.json();

      if (data.success) {
        setShowDeleteDialog(false);
        setSelectedDepartment(null);
        fetchDepartments();
      } else {
        alert(data.error);
      }
    } catch (error) {
      alert('Failed to delete department');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditDialog = (department: Department) => {
    setSelectedDepartment(department);
    setFormData({
      name: department.name,
      description: department.description || '',
      headOfDepartment: department.headOfDepartment || '',
      color: department.color || 'blue',
    });
    setFormErrors({});
    setShowEditDialog(true);
  };

  const openDeleteDialog = (department: Department) => {
    setSelectedDepartment(department);
    setShowDeleteDialog(true);
  };

  const openAddDialog = () => {
    setFormData({
      name: '',
      description: '',
      headOfDepartment: '',
      color: 'blue',
    });
    setFormErrors({});
    setShowAddDialog(true);
  };

  const getColorClasses = (color: string | null) => {
    switch (color) {
      case 'blue':
        return 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-300';
      case 'purple':
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-300';
      case 'pink':
        return 'bg-pink-100 text-pink-700 dark:bg-pink-900/30 dark:text-pink-300';
      case 'green':
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300';
      case 'orange':
        return 'bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300';
      case 'red':
        return 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-300';
      default:
        return 'bg-gray-100 text-gray-700 dark:bg-gray-900/30 dark:text-gray-300';
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Base Department</h1>
          <p className="mt-2 text-muted-foreground">
            Manage organizational departments
          </p>
        </div>
        <Button className="gap-2" onClick={openAddDialog}>
          <Plus className="h-4 w-4" />
          Add Department
        </Button>
      </div>

      {/* Department Cards Grid */}
      {loading ? (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardContent className="p-6">
                <div className="h-32 rounded bg-muted"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : departments.length === 0 ? (
        <Card>
          <CardContent className="flex h-48 items-center justify-center">
            <div className="text-center">
              <p className="text-muted-foreground">No departments found.</p>
              <Button
                className="mt-4 gap-2"
                variant="outline"
                onClick={openAddDialog}
              >
                <Plus className="h-4 w-4" />
                Add Your First Department
              </Button>
            </div>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {departments.map((dept) => (
            <Card key={dept.id} className="relative overflow-hidden">
              <CardContent className="p-6">
                {/* Department Header with Actions */}
                <div className="mb-4 flex items-start justify-between">
                  <Badge
                    variant="secondary"
                    className={`${getColorClasses(dept.color)} px-3 py-1 text-sm font-medium`}
                  >
                    {dept.name}
                  </Badge>
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-muted-foreground hover:text-foreground"
                      onClick={() => openEditDialog(dept)}
                    >
                      <Pencil className="h-4 w-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-8 w-8 text-destructive hover:text-destructive"
                      onClick={() => openDeleteDialog(dept)}
                    >
                      <Trash2 className="h-4 w-4" />
                    </Button>
                  </div>
                </div>

                {/* Description */}
                <p className="mb-6 text-sm text-muted-foreground">
                  {dept.description || 'No description provided'}
                </p>

                {/* Department Info */}
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">
                      Head of Department
                    </span>
                    <span className="font-medium">
                      {dept.headOfDepartment || '-'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Employees</span>
                    <span className="flex items-center gap-1 font-medium">
                      <Users className="h-4 w-4" />
                      {dept._count.users}
                    </span>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Add Department Dialog */}
      <Dialog open={showAddDialog} onOpenChange={setShowAddDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Add New Department</DialogTitle>
            <DialogDescription>
              Create a new department to organize your team structure
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="name">Department Name *</Label>
              <Input
                id="name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                placeholder="e.g., Marketing, Sales, Engineering"
              />
              {formErrors.name && (
                <p className="text-destructive text-sm mt-1">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="description">Description</Label>
              <Textarea
                id="description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Brief description of the department"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="head">Head of Department</Label>
              <Input
                id="head"
                value={formData.headOfDepartment}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    headOfDepartment: e.target.value,
                  })
                }
                placeholder="Name of department head"
              />
            </div>

            <div>
              <Label htmlFor="color">Badge Color</Label>
              <Select
                value={formData.color}
                onValueChange={(value) =>
                  setFormData({ ...formData, color: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((color) => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full ${color.class}`}
                        />
                        {color.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formErrors.submit && (
              <p className="text-destructive text-sm">{formErrors.submit}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowAddDialog(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button onClick={handleAddDepartment} disabled={submitting}>
              {submitting ? 'Creating...' : 'Create Department'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Department Dialog */}
      <Dialog open={showEditDialog} onOpenChange={setShowEditDialog}>
        <DialogContent className="sm:max-w-[500px]">
          <DialogHeader>
            <DialogTitle>Edit Department</DialogTitle>
            <DialogDescription>
              Update department information and settings
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-name">Department Name *</Label>
              <Input
                id="edit-name"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
              />
              {formErrors.name && (
                <p className="text-destructive text-sm mt-1">
                  {formErrors.name}
                </p>
              )}
            </div>

            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={formData.description}
                onChange={(e) =>
                  setFormData({ ...formData, description: e.target.value })
                }
                placeholder="Brief description of the department"
                rows={3}
              />
            </div>

            <div>
              <Label htmlFor="edit-head">Head of Department</Label>
              <Input
                id="edit-head"
                value={formData.headOfDepartment}
                onChange={(e) =>
                  setFormData({
                    ...formData,
                    headOfDepartment: e.target.value,
                  })
                }
                placeholder="Name of department head"
              />
            </div>

            <div>
              <Label htmlFor="edit-color">Badge Color</Label>
              <Select
                value={formData.color}
                onValueChange={(value) =>
                  setFormData({ ...formData, color: value })
                }
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {colorOptions.map((color) => (
                    <SelectItem key={color.value} value={color.value}>
                      <div className="flex items-center gap-2">
                        <div
                          className={`w-4 h-4 rounded-full ${color.class}`}
                        />
                        {color.label}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            {formErrors.submit && (
              <p className="text-destructive text-sm">{formErrors.submit}</p>
            )}
          </div>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowEditDialog(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button onClick={handleEditDepartment} disabled={submitting}>
              {submitting ? 'Updating...' : 'Update Department'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog */}
      <Dialog open={showDeleteDialog} onOpenChange={setShowDeleteDialog}>
        <DialogContent className="sm:max-w-[425px]">
          <DialogHeader>
            <DialogTitle>Delete Department</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete "{selectedDepartment?.name}"?{' '}
              {selectedDepartment && selectedDepartment._count.users > 0 ? (
                <span className="text-destructive font-medium">
                  This department has {selectedDepartment._count.users} assigned{' '}
                  {selectedDepartment._count.users === 1
                    ? 'employee'
                    : 'employees'}{' '}
                  and cannot be deleted.
                </span>
              ) : (
                'This action cannot be undone.'
              )}
            </DialogDescription>
          </DialogHeader>

          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setShowDeleteDialog(false)}
              disabled={submitting}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleDeleteDepartment}
              disabled={
                submitting ||
                !!(selectedDepartment && selectedDepartment._count.users > 0)
              }
            >
              {submitting ? 'Deleting...' : 'Delete Department'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
