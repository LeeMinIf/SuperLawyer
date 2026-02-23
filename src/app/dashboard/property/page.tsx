'use client';

import { useState, useEffect } from 'react';
import { useSession } from 'next-auth/react';
import { Building2, Search, MapPin, Home, DollarSign, FileText, ChevronLeft, ChevronRight, Loader2, Eye } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import Link from 'next/link';

interface Property {
  id: number;
  propertyAddress: string;
  propertyType: string;
  developerName: string;
  unitNo: string;
  projectName: string;
  purchasePrice: number;
  loanAmount: number;
  markupPrice: number;
  title: string;
  titleType: string;
  consent: string;
  fileId: number | null;
  refNumber: string | null;
  fileType: string | null;
  fileStatus: string | null;
  dof: string | null;
  clientName: string | null;
  clientPhone: string | null;
  picName: string | null;
  createdAt: string;
}

export default function PropertyPage() {
  const { data: session } = useSession();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [propertyType, setPropertyType] = useState('');
  const [developer, setDeveloper] = useState('');
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [total, setTotal] = useState(0);
  const [propertyTypes, setPropertyTypes] = useState<string[]>([]);
  const [developers, setDevelopers] = useState<string[]>([]);
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null);
  const [showDetails, setShowDetails] = useState(false);

  const limit = 15;

  useEffect(() => {
    fetchProperties();
  }, [page, propertyType, developer]);

  const fetchProperties = async () => {
    try {
      setLoading(true);
      const params = new URLSearchParams({
        page: page.toString(),
        limit: limit.toString(),
        ...(search && { search }),
        ...(propertyType && { propertyType }),
        ...(developer && { developer }),
      });

      const res = await fetch(`/api/properties?${params}`);
      const data = await res.json();

      if (data.success) {
        setProperties(data.data.properties);
        setTotalPages(data.data.pagination.totalPages);
        setTotal(data.data.pagination.total);
        setPropertyTypes(data.data.filters.propertyTypes);
        setDevelopers(data.data.filters.developers);
      }
    } catch (error) {
      console.error('Failed to fetch properties:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = () => {
    setPage(1);
    fetchProperties();
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter') {
      handleSearch();
    }
  };

  const formatCurrency = (amount: number | null) => {
    if (!amount) return '-';
    return new Intl.NumberFormat('en-MY', {
      style: 'currency',
      currency: 'MYR',
      minimumFractionDigits: 2,
    }).format(amount);
  };

  const getStatusBadge = (status: string | null) => {
    if (!status) return null;
    const statusColors: { [key: string]: string } = {
      'Active': 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400',
      'Pending': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400',
      'Completed': 'bg-blue-100 text-blue-800 dark:bg-blue-900/30 dark:text-blue-400',
      'Cancelled': 'bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400',
    };
    return (
      <Badge className={statusColors[status] || 'bg-gray-100 text-gray-800'}>
        {status}
      </Badge>
    );
  };

  const viewPropertyDetails = (property: Property) => {
    setSelectedProperty(property);
    setShowDetails(true);
  };

  // Stats
  const stats = {
    total: total,
    withFiles: properties.filter(p => p.fileId).length,
    totalValue: properties.reduce((sum, p) => sum + (p.purchasePrice || 0), 0),
    totalLoan: properties.reduce((sum, p) => sum + (p.loanAmount || 0), 0),
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold tracking-tight">Property Management</h1>
        <p className="mt-2 text-muted-foreground">
          View and manage all property records
        </p>
      </div>

      {/* Stats Cards */}
      <div className="grid gap-4 md:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Properties</CardTitle>
            <Building2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{total}</div>
            <p className="text-xs text-muted-foreground">in database</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">With Active Files</CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{stats.withFiles}</div>
            <p className="text-xs text-muted-foreground">linked to files</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Value</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalValue)}</div>
            <p className="text-xs text-muted-foreground">purchase prices</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Loan</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{formatCurrency(stats.totalLoan)}</div>
            <p className="text-xs text-muted-foreground">loan amounts</p>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1 flex gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search address, project, developer, ref number..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  onKeyPress={handleKeyPress}
                  className="pl-9"
                />
              </div>
              <Button onClick={handleSearch}>
                <Search className="h-4 w-4 mr-2" />
                Search
              </Button>
            </div>
            <div className="flex gap-2">
              <Select value={propertyType} onValueChange={(value) => { setPropertyType(value === 'all' ? '' : value); setPage(1); }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Property Type" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  {propertyTypes.map((type) => (
                    <SelectItem key={type} value={type}>{type}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Select value={developer} onValueChange={(value) => { setDeveloper(value === 'all' ? '' : value); setPage(1); }}>
                <SelectTrigger className="w-[180px]">
                  <SelectValue placeholder="Developer" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Developers</SelectItem>
                  {developers.map((dev) => (
                    <SelectItem key={dev} value={dev}>{dev}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Table */}
      <Card>
        <CardContent className="p-0">
          {loading ? (
            <div className="flex items-center justify-center h-64">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : properties.length === 0 ? (
            <div className="flex flex-col items-center justify-center h-64 text-center">
              <Building2 className="h-12 w-12 text-muted-foreground mb-4" />
              <h3 className="text-lg font-semibold">No Properties Found</h3>
              <p className="text-sm text-muted-foreground">
                {search || propertyType || developer
                  ? 'Try adjusting your filters'
                  : 'Properties will appear here when files are created'}
              </p>
            </div>
          ) : (
            <>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Property</TableHead>
                    <TableHead>Type</TableHead>
                    <TableHead>Developer</TableHead>
                    <TableHead className="text-right">Purchase Price</TableHead>
                    <TableHead className="text-right">Loan Amount</TableHead>
                    <TableHead>File Ref</TableHead>
                    <TableHead>Client</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-center">Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {properties.map((property) => (
                    <TableRow key={property.id}>
                      <TableCell>
                        <div className="max-w-[250px]">
                          <div className="font-medium truncate" title={property.propertyAddress || '-'}>
                            {property.unitNo && <span className="text-muted-foreground">{property.unitNo}, </span>}
                            {property.propertyAddress || '-'}
                          </div>
                          {property.projectName && (
                            <div className="text-sm text-muted-foreground truncate">
                              {property.projectName}
                            </div>
                          )}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">{property.propertyType || '-'}</Badge>
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[150px] truncate" title={property.developerName || '-'}>
                          {property.developerName || '-'}
                        </div>
                      </TableCell>
                      <TableCell className="text-right font-medium">
                        {formatCurrency(property.purchasePrice)}
                      </TableCell>
                      <TableCell className="text-right">
                        {formatCurrency(property.loanAmount)}
                      </TableCell>
                      <TableCell>
                        {property.refNumber ? (
                          <Link
                            href={`/dashboard/files/${property.fileId}`}
                            className="text-blue-600 hover:underline font-medium"
                          >
                            {property.refNumber}
                          </Link>
                        ) : (
                          <span className="text-muted-foreground">-</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="max-w-[120px] truncate" title={property.clientName || '-'}>
                          {property.clientName || '-'}
                        </div>
                      </TableCell>
                      <TableCell>
                        {getStatusBadge(property.fileStatus)}
                      </TableCell>
                      <TableCell className="text-center">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => viewPropertyDetails(property)}
                        >
                          <Eye className="h-4 w-4" />
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>

              {/* Pagination */}
              <div className="flex items-center justify-between px-4 py-3 border-t">
                <div className="text-sm text-muted-foreground">
                  Showing {((page - 1) * limit) + 1} to {Math.min(page * limit, total)} of {total} properties
                </div>
                <div className="flex items-center gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.max(1, p - 1))}
                    disabled={page === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Previous
                  </Button>
                  <div className="text-sm">
                    Page {page} of {totalPages}
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setPage(p => Math.min(totalPages, p + 1))}
                    disabled={page === totalPages}
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </>
          )}
        </CardContent>
      </Card>

      {/* Property Details Dialog */}
      <Dialog open={showDetails} onOpenChange={setShowDetails}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Building2 className="h-5 w-5" />
              Property Details
            </DialogTitle>
            <DialogDescription>
              View complete property information
            </DialogDescription>
          </DialogHeader>

          {selectedProperty && (
            <div className="space-y-6">
              {/* Property Info */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <MapPin className="h-4 w-4" />
                  Location
                </h4>
                <div className="grid grid-cols-2 gap-4 pl-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Address</p>
                    <p className="font-medium">{selectedProperty.propertyAddress || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Unit No</p>
                    <p className="font-medium">{selectedProperty.unitNo || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Project Name</p>
                    <p className="font-medium">{selectedProperty.projectName || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Property Type</p>
                    <p className="font-medium">{selectedProperty.propertyType || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Developer Info */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <Home className="h-4 w-4" />
                  Developer & Title
                </h4>
                <div className="grid grid-cols-2 gap-4 pl-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Developer</p>
                    <p className="font-medium">{selectedProperty.developerName || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Title</p>
                    <p className="font-medium">{selectedProperty.title || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Title Type</p>
                    <p className="font-medium">{selectedProperty.titleType || '-'}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Consent</p>
                    <p className="font-medium">{selectedProperty.consent || '-'}</p>
                  </div>
                </div>
              </div>

              {/* Financial Info */}
              <div className="space-y-4">
                <h4 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  Financial Details
                </h4>
                <div className="grid grid-cols-3 gap-4 pl-6">
                  <div>
                    <p className="text-sm text-muted-foreground">Purchase Price</p>
                    <p className="font-medium text-lg">{formatCurrency(selectedProperty.purchasePrice)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Loan Amount</p>
                    <p className="font-medium text-lg">{formatCurrency(selectedProperty.loanAmount)}</p>
                  </div>
                  <div>
                    <p className="text-sm text-muted-foreground">Markup Price</p>
                    <p className="font-medium text-lg">{formatCurrency(selectedProperty.markupPrice)}</p>
                  </div>
                </div>
              </div>

              {/* Linked File Info */}
              {selectedProperty.fileId && (
                <div className="space-y-4">
                  <h4 className="font-semibold flex items-center gap-2">
                    <FileText className="h-4 w-4" />
                    Linked File
                  </h4>
                  <div className="grid grid-cols-2 gap-4 pl-6">
                    <div>
                      <p className="text-sm text-muted-foreground">Reference Number</p>
                      <Link
                        href={`/dashboard/files/${selectedProperty.fileId}`}
                        className="text-blue-600 hover:underline font-medium"
                      >
                        {selectedProperty.refNumber}
                      </Link>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">File Type</p>
                      <p className="font-medium">{selectedProperty.fileType || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Client</p>
                      <p className="font-medium">{selectedProperty.clientName || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">PIC</p>
                      <p className="font-medium">{selectedProperty.picName || '-'}</p>
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Status</p>
                      {getStatusBadge(selectedProperty.fileStatus)}
                    </div>
                    <div>
                      <p className="text-sm text-muted-foreground">Date Opened</p>
                      <p className="font-medium">
                        {selectedProperty.dof
                          ? new Date(selectedProperty.dof).toLocaleDateString('en-MY')
                          : '-'}
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* Actions */}
              <div className="flex justify-end gap-2 pt-4 border-t">
                <Button variant="outline" onClick={() => setShowDetails(false)}>
                  Close
                </Button>
                {selectedProperty.fileId && (
                  <Link href={`/dashboard/files/${selectedProperty.fileId}`}>
                    <Button>
                      <FileText className="h-4 w-4 mr-2" />
                      View File
                    </Button>
                  </Link>
                )}
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
