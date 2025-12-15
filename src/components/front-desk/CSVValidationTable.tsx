'use client';

import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { CheckCircle2, XCircle } from 'lucide-react';
import { Badge } from '@/components/ui/badge';

interface ValidationResult {
  valid: boolean;
  errors: string[];
  data: any;
}

interface CSVValidationTableProps {
  results: ValidationResult[];
}

export default function CSVValidationTable({ results }: CSVValidationTableProps) {
  return (
    <div className="border rounded-lg overflow-hidden">
      <div className="max-h-96 overflow-auto">
        <Table>
          <TableHeader className="bg-muted sticky top-0">
            <TableRow>
              <TableHead className="w-16">Row</TableHead>
              <TableHead className="w-20">Status</TableHead>
              <TableHead>Ref Number</TableHead>
              <TableHead>Client</TableHead>
              <TableHead>Type</TableHead>
              <TableHead>Errors</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {results.map((result, index) => (
              <TableRow key={index} className={result.valid ? 'bg-green-50/50' : 'bg-red-50/50'}>
                <TableCell className="font-medium">{result.data.row || index + 1}</TableCell>
                <TableCell>
                  {result.valid ? (
                    <CheckCircle2 className="w-5 h-5 text-green-600" />
                  ) : (
                    <XCircle className="w-5 h-5 text-red-600" />
                  )}
                </TableCell>
                <TableCell className="font-mono text-sm">
                  {result.data.refNumber || '-'}
                </TableCell>
                <TableCell>{result.data.clientName || '-'}</TableCell>
                <TableCell>
                  <Badge variant={result.valid ? 'default' : 'destructive'}>
                    {result.data.fileType || '-'}
                  </Badge>
                </TableCell>
                <TableCell>
                  {result.errors.length > 0 ? (
                    <ul className="text-xs text-red-600 space-y-1">
                      {result.errors.map((error, i) => (
                        <li key={i}>• {error}</li>
                      ))}
                    </ul>
                  ) : (
                    <span className="text-xs text-green-600">Valid</span>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}
