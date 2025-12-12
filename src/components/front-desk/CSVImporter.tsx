'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Upload, FileText, AlertCircle, CheckCircle2, X } from 'lucide-react';
import { toast } from 'sonner';
import CSVValidationTable from './CSVValidationTable';

interface ValidationResult {
  valid: boolean;
  errors: string[];
  data: any;
}

export default function CSVImporter() {
  const [file, setFile] = useState<File | null>(null);
  const [validationResults, setValidationResults] = useState<ValidationResult[] | null>(null);
  const [loading, setLoading] = useState(false);
  const [importing, setImporting] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast.error('Please select a CSV file');
        return;
      }
      if (selectedFile.size > 10 * 1024 * 1024) {
        toast.error('File size must be less than 10MB');
        return;
      }
      setFile(selectedFile);
      setValidationResults(null);
    }
  };

  const parseCSV = (text: string): any[] => {
    const lines = text.split('\n').filter(line => line.trim());
    if (lines.length === 0) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const rows: any[] = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row: any = { row: i };

      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });

      rows.push(row);
    }

    return rows;
  };

  const handleValidate = async () => {
    if (!file) {
      toast.error('Please select a file first');
      return;
    }

    try {
      setLoading(true);

      // Read file
      const text = await file.text();
      const rows = parseCSV(text);

      if (rows.length === 0) {
        toast.error('CSV file is empty');
        return;
      }

      // Validate with API
      const response = await fetch('/api/front-desk/import/validate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rows })
      });

      const data = await response.json();

      if (data.success) {
        setValidationResults(data.data.results);
        toast.success(`Validation complete: ${data.data.summary.valid} valid, ${data.data.summary.errors} errors`);
      } else {
        toast.error(data.error || 'Validation failed');
      }
    } catch (error) {
      console.error('Error validating CSV:', error);
      toast.error('Failed to validate CSV');
    } finally {
      setLoading(false);
    }
  };

  const handleImport = async () => {
    if (!validationResults) {
      toast.error('Please validate the file first');
      return;
    }

    const validRows = validationResults.filter(r => r.valid).map(r => r.data);

    if (validRows.length === 0) {
      toast.error('No valid rows to import');
      return;
    }

    try {
      setImporting(true);

      const response = await fetch('/api/front-desk/import/execute', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ validRows })
      });

      const data = await response.json();

      if (data.success) {
        toast.success(data.message || `Successfully imported ${data.data.success} files`);
        setFile(null);
        setValidationResults(null);
        if (fileInputRef.current) {
          fileInputRef.current.value = '';
        }
      } else {
        toast.error(data.error || 'Import failed');
      }
    } catch (error) {
      console.error('Error importing CSV:', error);
      toast.error('Failed to import CSV');
    } finally {
      setImporting(false);
    }
  };

  const handleDownloadErrors = () => {
    if (!validationResults) return;

    const errorRows = validationResults.filter(r => !r.valid);
    const csvContent = [
      ['Row', 'Errors', ...Object.keys(errorRows[0]?.data || {})].join(','),
      ...errorRows.map(r =>
        [r.data.row, r.errors.join('; '), ...Object.values(r.data)].join(',')
      )
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'import-errors.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const validCount = validationResults?.filter(r => r.valid).length || 0;
  const errorCount = validationResults?.filter(r => !r.valid).length || 0;

  return (
    <div className="space-y-6">
      {/* Step 1: Upload */}
      <Card>
        <CardHeader>
          <CardTitle>Step 1: Upload CSV File</CardTitle>
          <CardDescription>Select a CSV file to import files</CardDescription>
        </CardHeader>
        <CardContent>
          <div
            className="border-2 border-dashed rounded-lg p-8 text-center hover:border-primary transition-colors cursor-pointer"
            onClick={() => fileInputRef.current?.click()}
          >
            <input
              ref={fileInputRef}
              type="file"
              accept=".csv"
              onChange={handleFileChange}
              className="hidden"
            />
            <FileText className="w-12 h-12 mx-auto mb-4 text-muted-foreground" />
            <p className="text-sm font-medium mb-1">
              {file ? file.name : 'Drag & drop CSV file here'}
            </p>
            <p className="text-xs text-muted-foreground">
              {file ? `${(file.size / 1024).toFixed(2)} KB` : 'or click to browse'}
            </p>
            {file && (
              <Button
                variant="outline"
                size="sm"
                className="mt-4"
                onClick={(e) => {
                  e.stopPropagation();
                  setFile(null);
                  setValidationResults(null);
                  if (fileInputRef.current) {
                    fileInputRef.current.value = '';
                  }
                }}
              >
                <X className="w-4 h-4 mr-2" />
                Remove File
              </Button>
            )}
          </div>
          <p className="text-xs text-muted-foreground mt-2">
            Supported: .csv files (max 10MB)
          </p>
          <div className="mt-4">
            <Button onClick={handleValidate} disabled={!file || loading}>
              {loading ? 'Validating...' : 'Validate CSV'}
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Step 2: Review & Validate */}
      {validationResults && (
        <>
          <Card>
            <CardHeader>
              <CardTitle>Step 2: Review & Validate</CardTitle>
              <CardDescription>Check validation results before importing</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-3 gap-4 mb-4">
                <div className="flex items-center gap-2 p-3 bg-green-50 rounded-lg">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  <div>
                    <p className="text-sm font-medium text-green-900">Valid Rows</p>
                    <p className="text-2xl font-bold text-green-600">{validCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 bg-red-50 rounded-lg">
                  <AlertCircle className="w-5 h-5 text-red-600" />
                  <div>
                    <p className="text-sm font-medium text-red-900">Errors</p>
                    <p className="text-2xl font-bold text-red-600">{errorCount}</p>
                  </div>
                </div>
                <div className="flex items-center gap-2 p-3 bg-blue-50 rounded-lg">
                  <FileText className="w-5 h-5 text-blue-600" />
                  <div>
                    <p className="text-sm font-medium text-blue-900">Total</p>
                    <p className="text-2xl font-bold text-blue-600">
                      {validationResults.length}
                    </p>
                  </div>
                </div>
              </div>

              <CSVValidationTable results={validationResults} />

              <div className="flex gap-3 mt-4">
                <Button
                  onClick={handleImport}
                  disabled={validCount === 0 || importing}
                >
                  <Upload className="w-4 h-4 mr-2" />
                  {importing ? 'Importing...' : `Import ${validCount} Valid Rows`}
                </Button>
                {errorCount > 0 && (
                  <Button variant="outline" onClick={handleDownloadErrors}>
                    Download Error Report
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </>
      )}
    </div>
  );
}
