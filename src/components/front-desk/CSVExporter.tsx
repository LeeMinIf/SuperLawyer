'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Download, FileText, AlertCircle } from 'lucide-react';
import { toast } from 'sonner';

export default function CSVExporter() {
  const [exportRange, setExportRange] = useState<'all' | 'current' | 'selected'>('all');
  const [selectedFields, setSelectedFields] = useState<string[]>([
    'refNumber',
    'clientName',
    'fileType',
    'fileStatus',
  ]);
  const [loading, setLoading] = useState(false);

  const availableFields = [
    { id: 'refNumber', label: 'Reference Number' },
    { id: 'clientName', label: 'Client Name' },
    { id: 'fileType', label: 'File Type' },
    { id: 'fileStatus', label: 'File Status' },
    { id: 'department', label: 'Department' },
    { id: 'dof', label: 'Date Opened' },
    { id: 'propertyAddress', label: 'Property Address' },
    { id: 'propertyType', label: 'Property Type' },
    { id: 'notes', label: 'Notes' },
    { id: 'tags', label: 'Tags' },
    { id: 'typeOfCase', label: 'Type of Case' },
    { id: 'year', label: 'Year' },
  ];

  const toggleField = (fieldId: string) => {
    if (selectedFields.includes(fieldId)) {
      setSelectedFields(selectedFields.filter(f => f !== fieldId));
    } else {
      setSelectedFields([...selectedFields, fieldId]);
    }
  };

  const handleExport = async () => {
    if (selectedFields.length === 0) {
      toast.error('Please select at least one field to export');
      return;
    }

    try {
      setLoading(true);

      const response = await fetch('/api/front-desk/export', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          fields: selectedFields,
          // You can add filters here later
        })
      });

      const result = await response.json();

      if (result.success) {
        // Convert to CSV
        const csvContent = [
          selectedFields.join(','),
          ...result.data.data.map((row: any) =>
            selectedFields.map(field => row[field] || '').join(',')
          )
        ].join('\n');

        // Download
        const blob = new Blob([csvContent], { type: 'text/csv' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `files-export-${new Date().toISOString().split('T')[0]}.csv`;
        a.click();
        URL.revokeObjectURL(url);

        toast.success(`Successfully exported ${result.data.totalRows} files`);
      } else {
        toast.error(result.error || 'Export failed');
      }
    } catch (error) {
      console.error('Error exporting CSV:', error);
      toast.error('Failed to export CSV');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Export Range */}
      <Card>
        <CardHeader>
          <CardTitle>Export Range</CardTitle>
          <CardDescription>Select which files to export</CardDescription>
        </CardHeader>
        <CardContent>
          <RadioGroup value={exportRange} onValueChange={(value: any) => setExportRange(value)}>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="all" id="all" />
              <Label htmlFor="all">All Files</Label>
            </div>
            <div className="flex items-center space-x-2">
              <RadioGroupItem value="current" id="current" />
              <Label htmlFor="current">Current Filters</Label>
            </div>
            <div className="flex items-center space-x-2 opacity-50">
              <RadioGroupItem value="selected" id="selected" disabled />
              <Label htmlFor="selected">Selected Files (Coming Soon)</Label>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Fields Selection */}
      <Card>
        <CardHeader>
          <CardTitle>Fields to Export</CardTitle>
          <CardDescription>Choose which fields to include in the CSV</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            {availableFields.map((field) => (
              <div key={field.id} className="flex items-center space-x-2">
                <Checkbox
                  id={field.id}
                  checked={selectedFields.includes(field.id)}
                  onCheckedChange={() => toggleField(field.id)}
                />
                <Label htmlFor={field.id} className="cursor-pointer">
                  {field.label}
                </Label>
              </div>
            ))}
          </div>

          <div className="flex items-start gap-2 p-3 bg-orange-50 rounded-lg">
            <AlertCircle className="w-5 h-5 text-orange-600 mt-0.5 flex-shrink-0" />
            <div className="text-sm">
              <p className="font-medium text-orange-900">Front Desk Restriction</p>
              <p className="text-orange-700">
                Financial data is excluded from export for Front Desk users
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Export Actions */}
      <Card>
        <CardHeader>
          <CardTitle>Export File</CardTitle>
          <CardDescription>Download your data as CSV</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="flex items-center gap-3">
            <Button onClick={handleExport} disabled={loading || selectedFields.length === 0}>
              <Download className="w-4 h-4 mr-2" />
              {loading ? 'Exporting...' : 'Download CSV'}
            </Button>
            <div className="text-sm text-muted-foreground">
              {selectedFields.length} field{selectedFields.length !== 1 ? 's' : ''} selected
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
