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
import { MapPin, Search, Edit, Trash2, Plus, Building2 } from 'lucide-react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';

interface Branch {
  id: number;
  name: string;
  code: string;
  lawFirm: {
    id: number;
    name: string;
    shortName: string;
  };
  address?: string;
  city?: string;
  state?: string;
  phone?: string;
  email?: string;
  isActive: boolean;
  isHeadquarters?: boolean;
  createdAt: string;
}

export function BranchesTable() {
  const [branches, setBranches] = useState<Branch[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchBranches();
  }, []);

  const fetchBranches = async () => {
    try {
      setLoading(true);
      const response = await fetch('/api/admin/branches');
      const data = await response.json();

      if (data.success) {
        setBranches(data.data);
      }
    } catch (error) {
      console.error('Error fetching branches:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter branches based on search query
  const filteredBranches = branches.filter((branch) => {
    const query = searchQuery.toLowerCase();
    return (
      branch.name.toLowerCase().includes(query) ||
      branch.code.toLowerCase().includes(query) ||
      branch.lawFirm.name.toLowerCase().includes(query) ||
      branch.lawFirm.shortName.toLowerCase().includes(query) ||
      branch.email?.toLowerCase().includes(query) ||
      branch.city?.toLowerCase().includes(query)
    );
  });

  // Group branches by law firm
  const groupedBranches = filteredBranches.reduce((acc, branch) => {
    const firmName = branch.lawFirm.name;
    if (!acc[firmName]) {
      acc[firmName] = [];
    }
    acc[firmName].push(branch);
    return acc;
  }, {} as Record<string, Branch[]>);

  if (loading) {
    return (
      <Card>
        <CardContent className="flex h-96 items-center justify-center">
          <div className="text-center">
            <MapPin className="mx-auto h-12 w-12 animate-pulse text-muted-foreground" />
            <p className="mt-4 text-sm text-muted-foreground">Loading branches...</p>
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
            <CardTitle>Branches</CardTitle>
            <CardDescription>Manage law firm branches and offices</CardDescription>
          </div>
          <Button size="sm">
            <Plus className="mr-2 h-4 w-4" />
            Add Branch
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        {/* Search */}
        <div className="mb-4">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search branches by name, code, law firm, or location..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9"
            />
          </div>
        </div>

        {/* Results Count */}
        <div className="mb-4 text-sm text-muted-foreground">
          Showing {filteredBranches.length} of {branches.length} branches across{' '}
          {Object.keys(groupedBranches).length} law firms
        </div>

        {/* Grouped Tables */}
        {Object.keys(groupedBranches).length === 0 ? (
          <div className="flex h-32 items-center justify-center rounded-md border">
            <div className="flex flex-col items-center justify-center text-muted-foreground">
              <MapPin className="mb-2 h-8 w-8" />
              <p className="text-sm">
                {searchQuery
                  ? 'No branches found matching your search'
                  : 'No branches available'}
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {Object.entries(groupedBranches).map(([firmName, firmBranches]) => (
              <div key={firmName} className="space-y-2">
                {/* Law Firm Header */}
                <div className="flex items-center gap-2 text-sm font-medium">
                  <Building2 className="h-4 w-4 text-muted-foreground" />
                  {firmName}
                  <Badge variant="outline" className="ml-2">
                    {firmBranches[0].lawFirm.shortName}
                  </Badge>
                  <span className="ml-auto text-muted-foreground">
                    {firmBranches.length} {firmBranches.length === 1 ? 'branch' : 'branches'}
                  </span>
                </div>

                {/* Branches Table */}
                <div className="rounded-md border">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Branch Name</TableHead>
                        <TableHead>Code</TableHead>
                        <TableHead>Contact</TableHead>
                        <TableHead>Location</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead className="text-right">Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {firmBranches.map((branch) => (
                        <TableRow key={branch.id}>
                          <TableCell className="font-medium">
                            <div className="flex items-center gap-2">
                              <MapPin className="h-4 w-4 text-muted-foreground" />
                              {branch.name}
                              {branch.isHeadquarters && (
                                <Badge variant="secondary" className="ml-2">
                                  HQ
                                </Badge>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant="outline">{branch.code}</Badge>
                          </TableCell>
                          <TableCell>
                            <div className="space-y-1 text-sm">
                              {branch.phone && <div>{branch.phone}</div>}
                              {branch.email && (
                                <div className="text-muted-foreground">{branch.email}</div>
                              )}
                            </div>
                          </TableCell>
                          <TableCell>
                            <div className="text-sm">
                              {branch.city && branch.state
                                ? `${branch.city}, ${branch.state}`
                                : branch.city || branch.state || '-'}
                            </div>
                          </TableCell>
                          <TableCell>
                            <Badge variant={branch.isActive ? 'default' : 'secondary'}>
                              {branch.isActive ? 'Active' : 'Inactive'}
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
                      ))}
                    </TableBody>
                  </Table>
                </div>
              </div>
            ))}
          </div>
        )}
      </CardContent>
    </Card>
  );
}
