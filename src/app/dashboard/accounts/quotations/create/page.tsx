'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Textarea } from "@/components/ui/textarea"
import { Separator } from "@/components/ui/separator"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import {
  Tabs,
  TabsList,
  TabsTrigger,
} from "@/components/ui/tabs"
import { Badge } from "@/components/ui/badge"
import {
  FileText,
  Search,
  Plus,
  Loader2,
  Trash2,
  Package,
  ArrowLeft,
  Save,
  UserPlus,
  FolderOpen
} from "lucide-react"
import Link from "next/link"
import { formatCurrency } from "@/lib/utils"
import { toast } from "sonner"

// File type options
const FILE_TYPES = ['SPA', 'LOAN', 'POT', 'POC', 'Litigation', 'Developer'] as const

interface FileOption {
  id: number
  refNumber: string
  clientName: string
  fileType: string
}

// New client form data
interface NewClientData {
  clientName: string
  clientPhone: string
  clientEmail: string
  fileType: string
}

interface AccountType {
  id: number
  code: string
  name: string
  color: string
  itemCount: number
}

interface BillItem {
  id: number
  accountTypeId: number
  accountTypeName: string
  accountTypeCode: string
  accountTypeColor: string
  billItemType: string
  itemCode: string
  name: string
  description: string
  defaultPrice: number
  defaultUnit: number
  measurement: string
  taxRate: number
  sstSetting: string
}

interface SelectedItem {
  billItemId: number
  itemCode: string
  name: string
  description: string
  billItemType: string
  quantity: number
  unitPrice: number
  amount: number
  taxRate: number
  taxAmount: number
  totalAmount: number
  measurement: string
}

export default function CreateQuotationPage() {
  const router = useRouter()

  // Mode: 'existing' = select existing file, 'new' = create new client/draft file
  const [mode, setMode] = useState<'existing' | 'new'>('existing')

  // File selection (existing mode)
  const [availableFiles, setAvailableFiles] = useState<FileOption[]>([])
  const [loadingFiles, setLoadingFiles] = useState(true)
  const [selectedFileId, setSelectedFileId] = useState<string>('')

  // New client form (new mode)
  const [newClientData, setNewClientData] = useState<NewClientData>({
    clientName: '',
    clientPhone: '',
    clientEmail: '',
    fileType: ''
  })

  // Bill items
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([])
  const [billItems, setBillItems] = useState<BillItem[]>([])
  const [loadingBillItems, setLoadingBillItems] = useState(true)
  const [selectedItems, setSelectedItems] = useState<SelectedItem[]>([])
  const [activeTypeTab, setActiveTypeTab] = useState<string>('all')
  const [billItemSearch, setBillItemSearch] = useState('')

  // Quotation
  const [quotationRemarks, setQuotationRemarks] = useState('')
  const [savingQuotation, setSavingQuotation] = useState(false)

  // Fetch files on mount
  useEffect(() => {
    const fetchFiles = async () => {
      try {
        const response = await fetch('/api/files?limit=100&status=Active')
        const result = await response.json()
        if (result.success && Array.isArray(result.data)) {
          setAvailableFiles(result.data.map((f: { id: number; refNumber: string; client?: { name?: string }; fileType: string }) => ({
            id: f.id,
            refNumber: f.refNumber,
            clientName: f.client?.name || 'Unknown Client',
            fileType: f.fileType
          })))
        }
      } catch (error) {
        console.error('Error fetching files:', error)
        toast.error('Failed to load files')
      } finally {
        setLoadingFiles(false)
      }
    }
    fetchFiles()
  }, [])

  // Fetch bill items on mount
  useEffect(() => {
    const fetchBillItems = async () => {
      try {
        const [typesResponse, itemsResponse] = await Promise.all([
          fetch('/api/accounts/types'),
          fetch('/api/accounts/items')
        ])

        const typesResult = await typesResponse.json()
        const itemsResult = await itemsResponse.json()

        if (typesResult.success) {
          setAccountTypes(typesResult.data)
        }
        if (itemsResult.success) {
          setBillItems(itemsResult.data)
        }
      } catch (error) {
        console.error('Error fetching bill items:', error)
        toast.error('Failed to load bill items')
      } finally {
        setLoadingBillItems(false)
      }
    }
    fetchBillItems()
  }, [])

  // Add bill item
  const handleAddBillItem = (item: BillItem) => {
    if (selectedItems.find(si => si.billItemId === item.id)) {
      toast.error('Item already added')
      return
    }

    const quantity = item.defaultUnit || 1
    const unitPrice = item.defaultPrice || 0
    const amount = quantity * unitPrice
    const taxAmount = amount * (item.taxRate / 100)
    const totalAmount = amount + taxAmount

    setSelectedItems([...selectedItems, {
      billItemId: item.id,
      itemCode: item.itemCode,
      name: item.name,
      description: item.description || '',
      billItemType: item.billItemType,
      quantity,
      unitPrice,
      amount,
      taxRate: item.taxRate,
      taxAmount,
      totalAmount,
      measurement: item.measurement
    }])
    toast.success('Item added')
  }

  // Update selected item
  const handleUpdateItem = (index: number, field: 'quantity' | 'unitPrice', value: number) => {
    const updated = [...selectedItems]
    const item = updated[index]

    if (field === 'quantity') {
      item.quantity = value
    } else {
      item.unitPrice = value
    }

    item.amount = item.quantity * item.unitPrice
    item.taxAmount = item.amount * (item.taxRate / 100)
    item.totalAmount = item.amount + item.taxAmount

    setSelectedItems(updated)
  }

  // Remove item
  const handleRemoveItem = (index: number) => {
    setSelectedItems(selectedItems.filter((_, i) => i !== index))
  }

  // Calculate totals
  const calculateTotals = () => {
    const subtotal = selectedItems.reduce((sum, item) => sum + item.amount, 0)
    const totalTax = selectedItems.reduce((sum, item) => sum + item.taxAmount, 0)
    const grandTotal = selectedItems.reduce((sum, item) => sum + item.totalAmount, 0)

    const professionalFees = selectedItems
      .filter(i => i.billItemType === 'Professional Fee')
      .reduce((sum, item) => sum + item.totalAmount, 0)
    const disbursements = selectedItems
      .filter(i => i.billItemType === 'Disbursement' || i.billItemType === 'Non-bill item + Disb')
      .reduce((sum, item) => sum + item.totalAmount, 0)
    const reimbursements = selectedItems
      .filter(i => i.billItemType === 'Reimbursement')
      .reduce((sum, item) => sum + item.totalAmount, 0)

    return { subtotal, totalTax, grandTotal, professionalFees, disbursements, reimbursements }
  }

  // Filter bill items
  const filteredBillItems = billItems.filter(item => {
    const matchesType = activeTypeTab === 'all' || item.accountTypeId.toString() === activeTypeTab
    const matchesSearch = !billItemSearch ||
      item.name.toLowerCase().includes(billItemSearch.toLowerCase()) ||
      item.itemCode.toLowerCase().includes(billItemSearch.toLowerCase())
    return matchesType && matchesSearch
  })

  // Validate form based on mode
  const isFormValid = () => {
    if (mode === 'existing') {
      return selectedFileId && selectedItems.length > 0
    } else {
      return newClientData.clientName && newClientData.fileType && selectedItems.length > 0
    }
  }

  // Save quotation
  const handleSaveQuotation = async () => {
    if (mode === 'existing' && !selectedFileId) {
      toast.error('Please select a file')
      return
    }

    if (mode === 'new') {
      if (!newClientData.clientName) {
        toast.error('Please enter client name')
        return
      }
      if (!newClientData.fileType) {
        toast.error('Please select file type')
        return
      }
    }

    if (selectedItems.length === 0) {
      toast.error('Please add at least one bill item')
      return
    }

    setSavingQuotation(true)
    try {
      const totals = calculateTotals()

      const requestBody: Record<string, unknown> = {
        items: selectedItems.map((item, index) => ({
          accountItemId: item.billItemId,
          itemCode: item.itemCode,
          name: item.name,
          description: item.description,
          billItemType: item.billItemType,
          quantity: item.quantity,
          unitPrice: item.unitPrice,
          amount: item.amount,
          taxRate: item.taxRate,
          taxAmount: item.taxAmount,
          totalAmount: item.totalAmount,
          measurement: item.measurement,
          sortOrder: index
        })),
        legalFees: totals.professionalFees,
        disbursement: totals.disbursements,
        sst: totals.totalTax,
        totalQuotation: totals.grandTotal,
        remarks: quotationRemarks
      }

      if (mode === 'existing') {
        requestBody.fileId = parseInt(selectedFileId)
      } else {
        // New client mode - create draft file
        requestBody.createDraftFile = true
        requestBody.clientName = newClientData.clientName
        requestBody.clientPhone = newClientData.clientPhone
        requestBody.clientEmail = newClientData.clientEmail
        requestBody.fileType = newClientData.fileType
      }

      const response = await fetch('/api/quotations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestBody)
      })

      const result = await response.json()
      if (result.success) {
        if (mode === 'new') {
          toast.success('Draft quotation created! Front Desk will finalize the file.')
        } else {
          toast.success('Quotation created successfully')
        }
        router.push('/dashboard/accounts/quotations')
      } else {
        toast.error(result.error || 'Failed to create quotation')
      }
    } catch (error) {
      console.error('Error creating quotation:', error)
      toast.error('Failed to create quotation')
    } finally {
      setSavingQuotation(false)
    }
  }

  const totals = calculateTotals()
  const selectedFile = availableFiles.find(f => f.id.toString() === selectedFileId)

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Link href="/dashboard/accounts/quotations">
            <Button variant="ghost" size="sm">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          </Link>
          <div>
            <h1 className="text-2xl font-bold">Create Quotation</h1>
            <p className="text-sm text-muted-foreground">Select a file and add bill items</p>
          </div>
        </div>
        <Button
          onClick={handleSaveQuotation}
          disabled={savingQuotation || !isFormValid()}
        >
          {savingQuotation ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          Create Quotation
        </Button>
      </div>

      {/* Main Content - 3 Column Layout */}
      <div className="grid grid-cols-12 gap-6">
        {/* Left Column: File Selection & Bill Items */}
        <div className="col-span-4 space-y-4">
          {/* File Selection / New Client */}
          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">1</div>
                Client / File
              </CardTitle>
              {/* Mode Toggle */}
              <div className="flex rounded-lg border bg-muted/50 p-1 mt-2">
                <button
                  type="button"
                  onClick={() => { setMode('existing'); setNewClientData({ clientName: '', clientPhone: '', clientEmail: '', fileType: '' }) }}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    mode === 'existing'
                      ? 'bg-background shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <FolderOpen className="w-3.5 h-3.5" />
                  Existing File
                </button>
                <button
                  type="button"
                  onClick={() => { setMode('new'); setSelectedFileId('') }}
                  className={`flex-1 flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
                    mode === 'new'
                      ? 'bg-background shadow-sm text-foreground'
                      : 'text-muted-foreground hover:text-foreground'
                  }`}
                >
                  <UserPlus className="w-3.5 h-3.5" />
                  New Client
                </button>
              </div>
            </CardHeader>
            <CardContent>
              {mode === 'existing' ? (
                // Existing File Selection
                <>
                  {loadingFiles ? (
                    <div className="flex items-center gap-2 text-sm text-muted-foreground py-2">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      Loading files...
                    </div>
                  ) : (
                    <Select value={selectedFileId} onValueChange={setSelectedFileId}>
                      <SelectTrigger>
                        <SelectValue placeholder="Choose a file..." />
                      </SelectTrigger>
                      <SelectContent>
                        {availableFiles.map((file) => (
                          <SelectItem key={file.id} value={file.id.toString()}>
                            <div className="flex items-center gap-2">
                              <span className="font-medium">{file.refNumber}</span>
                              <span className="text-muted-foreground text-xs">- {file.clientName}</span>
                            </div>
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  )}
                  {selectedFile && (
                    <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                      <p className="text-sm font-medium">{selectedFile.refNumber}</p>
                      <p className="text-xs text-muted-foreground">{selectedFile.clientName}</p>
                      <Badge variant="secondary" className="mt-1 text-xs">{selectedFile.fileType}</Badge>
                    </div>
                  )}
                </>
              ) : (
                // New Client Form
                <div className="space-y-3">
                  <div>
                    <Label className="text-xs text-muted-foreground">Client Name *</Label>
                    <Input
                      value={newClientData.clientName}
                      onChange={(e) => setNewClientData({ ...newClientData, clientName: e.target.value })}
                      placeholder="Enter client name"
                      className="mt-1 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Phone</Label>
                    <Input
                      value={newClientData.clientPhone}
                      onChange={(e) => setNewClientData({ ...newClientData, clientPhone: e.target.value })}
                      placeholder="e.g. 012-3456789"
                      className="mt-1 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">Email</Label>
                    <Input
                      type="email"
                      value={newClientData.clientEmail}
                      onChange={(e) => setNewClientData({ ...newClientData, clientEmail: e.target.value })}
                      placeholder="client@email.com"
                      className="mt-1 h-9"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground">File Type *</Label>
                    <Select
                      value={newClientData.fileType}
                      onValueChange={(val) => setNewClientData({ ...newClientData, fileType: val })}
                    >
                      <SelectTrigger className="mt-1 h-9">
                        <SelectValue placeholder="Select file type" />
                      </SelectTrigger>
                      <SelectContent>
                        {FILE_TYPES.map((type) => (
                          <SelectItem key={type} value={type}>{type}</SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  {newClientData.clientName && newClientData.fileType && (
                    <div className="mt-3 p-3 bg-muted/50 rounded-lg">
                      <p className="text-xs font-medium text-muted-foreground">Draft File Preview</p>
                      <p className="text-sm font-medium mt-1">{newClientData.clientName}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <Badge variant="secondary" className="text-xs">
                          {newClientData.fileType}
                        </Badge>
                        <Badge variant="outline" className="text-xs">
                          Draft
                        </Badge>
                      </div>
                      <p className="text-[10px] text-muted-foreground mt-2">
                        A draft file will be created for Front Desk to finalize
                      </p>
                    </div>
                  )}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Bill Items */}
          <Card className="flex-1 ">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">2</div>
                Bill Items
              </CardTitle>
              <div className="relative mt-2">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search items..."
                  value={billItemSearch}
                  onChange={(e) => setBillItemSearch(e.target.value)}
                  className="pl-9 h-9"
                />
              </div>
            </CardHeader>
            <CardContent className="pt-0">
              {loadingBillItems ? (
                <div className="flex items-center justify-center py-8">
                  <Loader2 className="w-6 h-6 animate-spin" />
                </div>
              ) : (
                <Tabs value={activeTypeTab} onValueChange={setActiveTypeTab}>
                  <TabsList className="w-full justify-start flex-wrap h-auto gap-1 p-1 bg-muted/50">
                    <TabsTrigger value="all" className="text-xs px-2 py-1">All</TabsTrigger>
                    {accountTypes.map((type) => (
                      <TabsTrigger key={type.id} value={type.id.toString()} className="text-xs px-2 py-1">
                        {type.name.split(' ')[0]}
                      </TabsTrigger>
                    ))}
                  </TabsList>

                  <div className="mt-3 border rounded-lg max-h-[320px] min-h-[280px] overflow-y-auto">
                    {filteredBillItems.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-6">No items found</p>
                    ) : (
                      <div className="divide-y">
                        {filteredBillItems.map((item) => (
                          <div
                            key={item.id}
                            className="flex items-center justify-between p-2 hover:bg-muted/50 cursor-pointer transition-colors"
                            onClick={() => handleAddBillItem(item)}
                          >
                            <div className="flex-1 min-w-0">
                              <p className="text-sm font-medium truncate">{item.name}</p>
                              <div className="flex items-center gap-1 mt-0.5">
                                <span className="text-[10px] font-mono text-muted-foreground">{item.itemCode}</span>
                                <span className="text-[10px] text-muted-foreground">
                                  {formatCurrency(item.defaultPrice)}
                                </span>
                              </div>
                            </div>
                            <Button size="sm" variant="ghost" className="h-7 w-7 p-0">
                              <Plus className="w-4 h-4" />
                            </Button>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </Tabs>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Middle Column: Selected Items */}
        <div className="col-span-5">
          <Card className="h-full ">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">3</div>
                Selected Items
                <Badge variant="secondary" className="ml-auto">{selectedItems.length} items</Badge>
              </CardTitle>
            </CardHeader>
            <CardContent>
              {selectedItems.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-12 text-muted-foreground border rounded-lg border-dashed">
                  <Package className="w-12 h-12 mb-3 opacity-30" />
                  <p className="font-medium">No items added yet</p>
                  <p className="text-sm">Click on items from the left to add</p>
                </div>
              ) : (
                <div className="space-y-2 max-h-[640px] min-h-[360px] overflow-y-auto pr-2">
                  {selectedItems.map((item, index) => (
                    <div key={index} className="p-3 border rounded-lg bg-background">
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex-1 min-w-0">
                          <p className="text-sm font-medium">{item.name}</p>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-[10px] font-mono text-muted-foreground">{item.itemCode}</span>
                            <Badge variant="outline" className="text-[10px]">{item.billItemType}</Badge>
                          </div>
                        </div>
                        <Button
                          size="sm"
                          variant="ghost"
                          className="h-6 w-6 p-0 text-destructive hover:text-destructive"
                          onClick={() => handleRemoveItem(index)}
                        >
                          <Trash2 className="w-3 h-3" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-4 gap-2 mt-3">
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Qty</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.quantity}
                            onChange={(e) => handleUpdateItem(index, 'quantity', parseFloat(e.target.value) || 0)}
                            className="h-7 text-sm mt-0.5"
                          />
                        </div>
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Price (RM)</Label>
                          <Input
                            type="number"
                            step="0.01"
                            value={item.unitPrice}
                            onChange={(e) => handleUpdateItem(index, 'unitPrice', parseFloat(e.target.value) || 0)}
                            className="h-7 text-sm mt-0.5"
                          />
                        </div>
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Tax ({item.taxRate}%)</Label>
                          <div className="h-7 mt-0.5 flex items-center text-xs text-muted-foreground">
                            {formatCurrency(item.taxAmount)}
                          </div>
                        </div>
                        <div>
                          <Label className="text-[10px] text-muted-foreground">Total</Label>
                          <div className="h-7 mt-0.5 flex items-center text-sm font-semibold text-primary">
                            {formatCurrency(item.totalAmount)}
                          </div>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Summary */}
        <div className="col-span-3 space-y-4">
          {/* Remarks */}
          <Card className="">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <div className="w-6 h-6 rounded-full bg-primary/10 flex items-center justify-center text-primary text-xs font-bold">4</div>
                Remarks
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Textarea
                value={quotationRemarks}
                onChange={(e) => setQuotationRemarks(e.target.value)}
                placeholder="Additional notes..."
                rows={3}
                className="resize-none text-sm"
              />
            </CardContent>
          </Card>

          {/* Summary */}
          <Card className="bg-muted/30 ">
            <CardHeader className="pb-3">
              <CardTitle className="text-base flex items-center gap-2">
                <FileText className="w-5 h-5 text-green-600" />
                Summary
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Professional Fees:</span>
                  <span className="font-medium">{formatCurrency(totals.professionalFees)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Disbursements:</span>
                  <span className="font-medium">{formatCurrency(totals.disbursements)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Reimbursements:</span>
                  <span className="font-medium">{formatCurrency(totals.reimbursements)}</span>
                </div>
              </div>

              <Separator />

              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">Subtotal:</span>
                  <span className="font-medium">{formatCurrency(totals.subtotal)}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-muted-foreground">SST/Tax:</span>
                  <span className="font-medium">{formatCurrency(totals.totalTax)}</span>
                </div>
              </div>

              <Separator />

              <div className="pt-2">
                <div className="flex justify-between items-center">
                  <span className="font-semibold">Grand Total:</span>
                  <span className="text-2xl font-bold text-primary">{formatCurrency(totals.grandTotal)}</span>
                </div>
              </div>

              <Button
                className="w-full mt-4"
                onClick={handleSaveQuotation}
                disabled={savingQuotation || !isFormValid()}
              >
                {savingQuotation ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                Create Quotation
              </Button>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  )
}
