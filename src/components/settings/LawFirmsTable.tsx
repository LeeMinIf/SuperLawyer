'use client';

import { useState, useEffect } from 'react';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Building2, Search, Edit, Trash2, Plus } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface LawFirm {
  id: number;
  name: string;
  shortName: string;
  registrationNumber?: string;
  address?: string;
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  createdAt: string;
}

export function LawFirmsTable() {
  const [lawFirms, setLawFirms] = useState<LawFirm[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchLawFirms();
  }, []);

  const fetchLawFirms = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/law-firms');
      const data = await response.json();

      if (data.success) {
        setLawFirms(data.data);
      }
    } catch (error) {
      console.error('Error fetching law firms:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter law firms based on search query
  const filteredLawFirms = lawFirms.filter((firm) => {
    const query = searchQuery.toLowerCase();
    return (
      firm.name.toLowerCase().includes(query) ||
      firm.shortName.toLowerCase().includes(query) ||
      firm.email?.toLowerCase().includes(query) ||
      firm.city?.toLowerCase().includes(query)
    );
  });

  if (loading) {
    return (
      <Card>
        <CardContent className="flex h-96 items-center justify-center">
          <div className="text-center">
            <Building2 className="mx-auto h-12 w-12 animate-pulse text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">Loading law firms...</p>
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Law Firms</CardTitle>
            <CardDescription>Manage law firms and external parties</CardDescription>
          </div>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Law Firm
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search law firms by name, code, email, or city..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {filteredLawFirms.length} of {lawFirms.length} law firms
        </div>

        {/* Table */}
        <div className="rounded-md border">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Name</TableHead>
                <TableHead>Short Code</TableHead>
                <TableHead>Contact</TableHead>
                <TableHead>Location</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {filteredLawFirms.length === 0 ? (
                <TableRow>
                  <TableCell colSpan={6} className="h-32 text-center">
                    <div className="flex flex-col items-center justify-center text-muted-foreground">
                      <Building2 className="mb-2 h-8 w-8" />
                      <p className="text-sm">
                        {searchQuery
                          ? 'No law firms found matching your search'
                          : 'No law firms available'}
                      </p>
                    </div>
                  </TableCell>
                </TableRow>
              ) : (
                filteredLawFirms.map((firm) => (
                  <TableRow key={firm.id}>
                    <TableCell className="font-medium">
                      <div className="flex items-center gap-2">
                        <Building2 className="h-4 w-4 text-muted-foreground" />
                        {firm.name}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{firm.shortName}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="space-y-1 text-sm">
                        {firm.phone && <div>{firm.phone}</div>}
                        {firm.email && (
                          <div className="text-muted-foreground">{firm.email}</div>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="text-sm">
                        {firm.city && firm.state
                          ? `${firm.city}, ${firm.state}`
                          : firm.city || firm.state || '-'}
                      </div>
                    </TableCell>
                    <TableCell>
                      <Badge variant={firm.isActive ? 'default' : 'secondary'}>
                        {firm.isActive ? 'Active' : 'Inactive'}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-right">
                      <div className="flex justify-end gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))
              )}
            </TableBody>
          </Table>
        </div>
      </CardContent>
    </Card>
  );
}
