'use client'

import { useState, useEffect } from 'react'
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog"
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Badge } from "@/components/ui/badge"
import { Textarea } from "@/components/ui/textarea"
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group"
import { Checkbox } from "@/components/ui/checkbox"
import { Separator } from "@/components/ui/separator"
import {
  Plus,
  Pencil,
  Trash2,
  RefreshCw,
  Receipt,
  DollarSign,
  Settings2,
  Loader2,
  ChevronDown,
  ChevronUp
} from "lucide-react"
import { formatCurrency } from "@/lib/utils"
import { useToast } from "@/hooks/use-toast"

interface AccountType {
  id: number
  code: string
  name: string
  description: string | null
  color: string
  itemCount: number
  sortOrder: number
}

interface AccountItem {
  id: number
  accountTypeId: number
  accountTypeName: string
  accountTypeCode: string
  accountTypeColor: string
  billItemType: string
  itemCode: string
  name: string
  description: string | null
  defaultPrice: number
  defaultUnit: number
  measurement: string
  sstSetting: string
  taxRate: number
  isTaxExempt: boolean
  originalTaxRate: number
  taxExemptionDetails: string | null
  supplyTaxCode: string
  supplyTaxRate: number
  purchaseTaxCode: string
  purchaseTaxRate: number
  state: string
  category: string
  inheritFrom: number | null
  hasFormula: boolean
  formulaCode: string | null
  isNotApplicable: boolean
  voucherDefaultUnit: number
  voucherDefaultCost: number
  defaultPayTo: string | null
  serviceOrigin: string
  priority: number
  remark: string | null
  sortOrder: number
  createdByName: string | null
  updatedByName: string | null
  createdAt: string
  updatedAt: string
}

const defaultItemForm = {
  id: 0,
  accountTypeId: 0,
  billItemType: 'Disbursement',
  itemCode: '',
  name: '',
  description: '',
  defaultPrice: 0,
  defaultUnit: 1,
  measurement: 'Unit',
  sstSetting: 'No Tax (0%)',
  taxRate: 0,
  isTaxExempt: false,
  originalTaxRate: 0,
  taxExemptionDetails: '',
  supplyTaxCode: 'OS',
  supplyTaxRate: 0,
  purchaseTaxCode: 'OP',
  purchaseTaxRate: 0,
  state: 'Common',
  category: 'Conveyancing',
  inheritFrom: null as number | null,
  hasFormula: false,
  formulaCode: '',
  isNotApplicable: false,
  voucherDefaultUnit: 0,
  voucherDefaultCost: 0,
  defaultPayTo: '',
  serviceOrigin: 'MYS - Malaysia',
  priority: 1,
  remark: ''
}

// Fixed 5 account types
const FIXED_ACCOUNT_TYPES = [
  { code: 'CL', name: 'Client', color: '#3B82F6' },
  { code: 'D', name: 'Disbursement', color: '#10B981' },
  { code: 'OA', name: 'Office Advance', color: '#F59E0B' },
  { code: 'FD', name: 'Fixed Deposit', color: '#8B5CF6' },
  { code: 'OT', name: 'Other', color: '#6B7280' },
]

export default function ManageBillListingPage() {
  const { toast } = useToast()
  const [accountTypes, setAccountTypes] = useState<AccountType[]>([])
  const [accountItems, setAccountItems] = useState<AccountItem[]>([])
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState<string>('all') // Default to "All"

  // Dialog states
  const [isAddItemOpen, setIsAddItemOpen] = useState(false)
  const [isEditItemOpen, setIsEditItemOpen] = useState(false)
  const [deleteItemId, setDeleteItemId] = useState<number | null>(null)
  const [saving, setSaving] = useState(false)

  // Collapsible sections
  const [showTaxExemption, setShowTaxExemption] = useState(false)
  const [showVoucher, setShowVoucher] = useState(false)
  const [showGst, setShowGst] = useState(false)

  // Form states
  const [itemForm, setItemForm] = useState(defaultItemForm)
  const [selectedTypeForAdd, setSelectedTypeForAdd] = useState<number>(0)

  useEffect(() => {
    fetchData()
  }, [])

  async function fetchData() {
    setLoading(true)
    try {
      const [typesRes, itemsRes] = await Promise.all([
        fetch('/api/accounts/types'),
        fetch('/api/accounts/items')
      ])

      const typesData = await typesRes.json()
      const itemsData = await itemsRes.json()

      if (typesData.success) {
        setAccountTypes(typesData.data)
      }
      if (itemsData.success) {
        setAccountItems(itemsData.data)
      }
    } catch (error) {
      console.error('Error fetching data:', error)
      toast({
        title: "Error",
        description: "Failed to load data",
        variant: "destructive"
      })
    } finally {
      setLoading(false)
    }
  }

  // Filter account types to only show the 5 fixed types
  const filteredAccountTypes = accountTypes.filter(type =>
    FIXED_ACCOUNT_TYPES.some(ft => ft.name === type.name)
  )

  // Filter items by active tab (or show all)
  const filteredItems = activeTab === 'all'
    ? accountItems.filter(item =>
        filteredAccountTypes.some(type => type.id === item.accountTypeId)
      )
    : accountItems.filter(item => item.accountTypeId.toString() === activeTab)

  // Get current account type (null for "All")
  const currentType = activeTab === 'all' ? null : accountTypes.find(t => t.id.toString() === activeTab)

  // Generate next item code based on selected type
  function generateItemCode(typeId?: number) {
    const type = typeId ? accountTypes.find(t => t.id === typeId) : currentType
    if (!type) return ''

    // Get prefix based on type name
    const fixedType = FIXED_ACCOUNT_TYPES.find(ft => ft.name === type.name)
    const prefix = fixedType?.code || 'OT'

    // Get items for this type
    const typeItems = accountItems.filter(i => i.accountTypeId === type.id)
    const maxNum = typeItems.reduce((max, item) => {
      const match = item.itemCode.match(/\d+/)
      const num = match ? parseInt(match[0]) : 0
      return num > max ? num : max
    }, 1000)
    return `${prefix}${maxNum + 1}`
  }

  // Add new item
  async function handleAddItem() {
    if (!itemForm.itemCode.trim() || !itemForm.name.trim()) {
      toast({ title: "Error", description: "Item code and name are required", variant: "destructive" })
      return
    }

    if (!selectedTypeForAdd) {
      toast({ title: "Error", description: "Please select an account type", variant: "destructive" })
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/accounts/items', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...itemForm,
          accountTypeId: selectedTypeForAdd
        })
      })

      const data = await res.json()

      if (data.success) {
        toast({ title: "Success", description: "Item added successfully" })
        setIsAddItemOpen(false)
        setItemForm(defaultItemForm)
        fetchData()
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to add item", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  // Edit item
  async function handleEditItem() {
    if (!itemForm.itemCode.trim() || !itemForm.name.trim()) {
      toast({ title: "Error", description: "Item code and name are required", variant: "destructive" })
      return
    }

    setSaving(true)
    try {
      const res = await fetch('/api/accounts/items', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(itemForm)
      })

      const data = await res.json()

      if (data.success) {
        toast({ title: "Success", description: "Item updated successfully" })
        setIsEditItemOpen(false)
        setItemForm(defaultItemForm)
        fetchData()
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to update item", variant: "destructive" })
    } finally {
      setSaving(false)
    }
  }

  // Delete item
  async function handleDeleteItem() {
    if (!deleteItemId) return

    try {
      const res = await fetch(`/api/accounts/items?id=${deleteItemId}`, {
        method: 'DELETE'
      })

      const data = await res.json()

      if (data.success) {
        toast({ title: "Success", description: "Item deleted successfully" })
        fetchData()
      } else {
        toast({ title: "Error", description: data.error, variant: "destructive" })
      }
    } catch (error) {
      toast({ title: "Error", description: "Failed to delete item", variant: "destructive" })
    } finally {
      setDeleteItemId(null)
    }
  }


  function openAddDialog(typeId?: number) {
    const targetTypeId = typeId || (activeTab !== 'all' ? parseInt(activeTab) : filteredAccountTypes[0]?.id)
    setSelectedTypeForAdd(targetTypeId || 0)
    setItemForm({
      ...defaultItemForm,
      accountTypeId: targetTypeId || 0,
      itemCode: generateItemCode(targetTypeId)
    })
    setIsAddItemOpen(true)
  }

  function openEditDialog(item: AccountItem) {
    setItemForm({
      id: item.id,
      accountTypeId: item.accountTypeId,
      billItemType: item.billItemType,
      itemCode: item.itemCode,
      name: item.name,
      description: item.description || '',
      defaultPrice: item.defaultPrice,
      defaultUnit: item.defaultUnit,
      measurement: item.measurement,
      sstSetting: item.sstSetting,
      taxRate: item.taxRate,
      isTaxExempt: item.isTaxExempt,
      originalTaxRate: item.originalTaxRate,
      taxExemptionDetails: item.taxExemptionDetails || '',
      supplyTaxCode: item.supplyTaxCode,
      supplyTaxRate: item.supplyTaxRate,
      purchaseTaxCode: item.purchaseTaxCode,
      purchaseTaxRate: item.purchaseTaxRate,
      state: item.state,
      category: item.category,
      inheritFrom: item.inheritFrom,
      hasFormula: item.hasFormula,
      formulaCode: item.formulaCode || '',
      isNotApplicable: item.isNotApplicable,
      voucherDefaultUnit: item.voucherDefaultUnit,
      voucherDefaultCost: item.voucherDefaultCost,
      defaultPayTo: item.defaultPayTo || '',
      serviceOrigin: item.serviceOrigin,
      priority: item.priority,
      remark: item.remark || ''
    })
    setShowTaxExemption(item.isTaxExempt)
    setShowVoucher(item.isNotApplicable)
    setIsEditItemOpen(true)
  }

  // Bill Item Form Component - Force Light Theme styling
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const BillItemForm = ({ isEdit: _isEdit = false }: { isEdit?: boolean }) => (
    <div className="space-y-4 max-h-[60vh] overflow-y-auto pr-2">
      {/* Bill Item Type */}
      <div className="space-y-2">
        <Label className="text-sm font-medium !text-slate-700">Bill Item Type</Label>
        <RadioGroup
          value={itemForm.billItemType}
          onValueChange={(value) => setItemForm({ ...itemForm, billItemType: value })}
          className="flex flex-wrap gap-3"
        >
          <div className="flex items-center space-x-1.5">
            <RadioGroupItem value="Professional Fee" id="pf" className="h-3.5 w-3.5 !border-slate-400 !text-slate-900" />
            <Label htmlFor="pf" className="cursor-pointer text-sm font-normal !text-slate-600">Professional Fee</Label>
          </div>
          <div className="flex items-center space-x-1.5">
            <RadioGroupItem value="Reimbursement" id="reimb" className="h-3.5 w-3.5 !border-slate-400 !text-slate-900" />
            <Label htmlFor="reimb" className="cursor-pointer text-sm font-normal !text-slate-600">Reimbursement</Label>
          </div>
          <div className="flex items-center space-x-1.5">
            <RadioGroupItem value="Disbursement" id="disb" className="h-3.5 w-3.5 !border-slate-400 !text-slate-900" />
            <Label htmlFor="disb" className="cursor-pointer text-sm font-normal !text-slate-600">Disbursement</Label>
          </div>
          <div className="flex items-center space-x-1.5">
            <RadioGroupItem value="Non-bill item + Disb" id="nonbill" className="h-3.5 w-3.5 !border-slate-400 !text-slate-900" />
            <Label htmlFor="nonbill" className="cursor-pointer text-sm font-normal !text-slate-600">Non-bill item + Disb</Label>
          </div>
        </RadioGroup>
      </div>

      <Separator className="my-3 !bg-slate-200" />

      {/* Basic Info */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Item Code *</Label>
          <Input
            value={itemForm.itemCode}
            onChange={(e) => setItemForm({ ...itemForm, itemCode: e.target.value })}
            placeholder="e.g., D1001"
            className="h-9 !bg-white !border-slate-300 !text-slate-900 placeholder:!text-slate-400"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Class Code</Label>
          <div className="flex items-center gap-2">
            <Input value={currentType?.code || ''} disabled className="w-16 h-9 !bg-slate-100 !border-slate-200 !text-slate-500" />
            <span className="text-sm !text-slate-500">{currentType?.name}</span>
          </div>
        </div>
      </div>

      <div className="space-y-1.5">
        <Label className="text-sm !text-slate-700">Description *</Label>
        <Textarea
          value={itemForm.name}
          onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
          placeholder="Item description"
          rows={2}
          className="resize-none !bg-white !border-slate-300 !text-slate-900 placeholder:!text-slate-400"
        />
      </div>

      <Separator className="my-3 !bg-slate-200" />

      {/* Pricing & Tax */}
      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">SST Setting</Label>
          <div className="flex items-center gap-2">
            <Select
              value={itemForm.sstSetting}
              onValueChange={(value) => {
                const rate = value === 'No Tax (0%)' ? 0 :
                            value === 'Standard Rate (6%)' ? 6 :
                            value === 'Service Tax (6%)' ? 6 : itemForm.taxRate
                setItemForm({ ...itemForm, sstSetting: value, taxRate: rate })
              }}
            >
              <SelectTrigger className="h-9 !bg-white !border-slate-300 !text-slate-900">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="!bg-white !border-slate-200">
                <SelectItem value="No Tax (0%)" className="!text-slate-900">No Tax (0%)</SelectItem>
                <SelectItem value="Standard Rate (6%)" className="!text-slate-900">Standard Rate (6%)</SelectItem>
                <SelectItem value="Service Tax (6%)" className="!text-slate-900">Service Tax (6%)</SelectItem>
                <SelectItem value="Custom" className="!text-slate-900">Custom</SelectItem>
              </SelectContent>
            </Select>
            <span className="text-xs !text-slate-500 whitespace-nowrap">
              {(Number(itemForm.taxRate) || 0).toFixed(2)}%
            </span>
          </div>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Default Price</Label>
          <div className="flex items-center gap-2">
            <span className="text-sm !text-slate-500">RM</span>
            <Input
              type="number"
              step="0.01"
              value={itemForm.defaultPrice}
              onChange={(e) => setItemForm({ ...itemForm, defaultPrice: parseFloat(e.target.value) || 0 })}
              className="h-9 !bg-white !border-slate-300 !text-slate-900"
            />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Default Unit</Label>
          <Input
            type="number"
            step="0.01"
            value={itemForm.defaultUnit}
            onChange={(e) => setItemForm({ ...itemForm, defaultUnit: parseFloat(e.target.value) || 1 })}
            className="h-9 !bg-white !border-slate-300 !text-slate-900"
          />
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Measurement</Label>
          <Select
            value={itemForm.measurement}
            onValueChange={(value) => setItemForm({ ...itemForm, measurement: value })}
          >
            <SelectTrigger className="h-9 !bg-white !border-slate-300 !text-slate-900">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="!bg-white !border-slate-200">
              <SelectItem value="Unit" className="!text-slate-900">Unit</SelectItem>
              <SelectItem value="Page" className="!text-slate-900">Page</SelectItem>
              <SelectItem value="Hour" className="!text-slate-900">Hour</SelectItem>
              <SelectItem value="Day" className="!text-slate-900">Day</SelectItem>
              <SelectItem value="Percentage" className="!text-slate-900">Percentage</SelectItem>
              <SelectItem value="Lot" className="!text-slate-900">Lot</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">State</Label>
          <Select
            value={itemForm.state}
            onValueChange={(value) => setItemForm({ ...itemForm, state: value })}
          >
            <SelectTrigger className="h-9 !bg-white !border-slate-300 !text-slate-900">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="!bg-white !border-slate-200">
              <SelectItem value="Common" className="!text-slate-900">Common</SelectItem>
              <SelectItem value="Selangor" className="!text-slate-900">Selangor</SelectItem>
              <SelectItem value="Kuala Lumpur" className="!text-slate-900">Kuala Lumpur</SelectItem>
              <SelectItem value="Johor" className="!text-slate-900">Johor</SelectItem>
              <SelectItem value="Penang" className="!text-slate-900">Penang</SelectItem>
              <SelectItem value="Sabah" className="!text-slate-900">Sabah</SelectItem>
              <SelectItem value="Sarawak" className="!text-slate-900">Sarawak</SelectItem>
              <SelectItem value="Other" className="!text-slate-900">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Category</Label>
          <Select
            value={itemForm.category}
            onValueChange={(value) => setItemForm({ ...itemForm, category: value })}
          >
            <SelectTrigger className="h-9 !bg-white !border-slate-300 !text-slate-900">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="!bg-white !border-slate-200">
              <SelectItem value="Conveyancing" className="!text-slate-900">Conveyancing</SelectItem>
              <SelectItem value="Litigation" className="!text-slate-900">Litigation</SelectItem>
              <SelectItem value="Corporate" className="!text-slate-900">Corporate</SelectItem>
              <SelectItem value="Banking" className="!text-slate-900">Banking</SelectItem>
              <SelectItem value="General" className="!text-slate-900">General</SelectItem>
              <SelectItem value="Other" className="!text-slate-900">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Service Origin</Label>
          <Select
            value={itemForm.serviceOrigin}
            onValueChange={(value) => setItemForm({ ...itemForm, serviceOrigin: value })}
          >
            <SelectTrigger className="h-9 !bg-white !border-slate-300 !text-slate-900">
              <SelectValue />
            </SelectTrigger>
            <SelectContent className="!bg-white !border-slate-200">
              <SelectItem value="MYS - Malaysia" className="!text-slate-900">MYS - Malaysia</SelectItem>
              <SelectItem value="SGP - Singapore" className="!text-slate-900">SGP - Singapore</SelectItem>
              <SelectItem value="Other" className="!text-slate-900">Other</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="space-y-1.5">
          <Label className="text-sm !text-slate-700">Priority</Label>
          <Input
            type="number"
            value={itemForm.priority}
            onChange={(e) => setItemForm({ ...itemForm, priority: parseInt(e.target.value) || 1 })}
            className="h-9 !bg-white !border-slate-300 !text-slate-900"
          />
        </div>
      </div>

      <Separator className="my-3 !bg-slate-200" />

      {/* Tax Exemption Section */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="taxExempt"
            checked={itemForm.isTaxExempt}
            onCheckedChange={(checked) => {
              setItemForm({ ...itemForm, isTaxExempt: !!checked })
              setShowTaxExemption(!!checked)
            }}
            className="h-4 w-4 !border-slate-400"
          />
          <Label htmlFor="taxExempt" className="cursor-pointer text-sm !text-slate-700">Tax Exempt</Label>
        </div>

        {showTaxExemption && (
          <Card className="!bg-slate-50 !border-slate-200">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-xs font-medium !text-slate-700">Setting for Tax Exemption</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 py-2 px-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs !text-slate-600">Original Tax Rate</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      type="number"
                      step="0.01"
                      value={itemForm.originalTaxRate}
                      onChange={(e) => setItemForm({ ...itemForm, originalTaxRate: parseFloat(e.target.value) || 0 })}
                      className="h-8 !bg-white !border-slate-300 !text-slate-900"
                    />
                    <span className="text-xs !text-slate-500">%</span>
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs !text-slate-600">Details of Tax Exemption</Label>
                <Input
                  value={itemForm.taxExemptionDetails}
                  onChange={(e) => setItemForm({ ...itemForm, taxExemptionDetails: e.target.value })}
                  className="h-8 !bg-white !border-slate-300 !text-slate-900"
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* Voucher/Supplier Section */}
      <div className="space-y-2">
        <div className="flex items-center space-x-2">
          <Checkbox
            id="notApplicable"
            checked={itemForm.isNotApplicable}
            onCheckedChange={(checked) => {
              setItemForm({ ...itemForm, isNotApplicable: !!checked })
              setShowVoucher(!!checked)
            }}
            className="h-4 w-4 !border-slate-400"
          />
          <Label htmlFor="notApplicable" className="cursor-pointer text-sm !text-slate-700">Not Applicable (Voucher Settings)</Label>
        </div>

        {showVoucher && (
          <Card className="!bg-blue-50 !border-blue-200">
            <CardHeader className="py-2 px-3">
              <CardTitle className="text-xs font-medium !text-blue-700">Setting for Voucher (Supplier)</CardTitle>
            </CardHeader>
            <CardContent className="space-y-2 py-2 px-3">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs !text-blue-600">Default Unit</Label>
                  <Input
                    type="number"
                    step="0.01"
                    value={itemForm.voucherDefaultUnit}
                    onChange={(e) => setItemForm({ ...itemForm, voucherDefaultUnit: parseFloat(e.target.value) || 0 })}
                    className="h-8 !bg-white !border-blue-300 !text-slate-900"
                  />
                </div>
                <div className="space-y-1">
                  <Label className="text-xs !text-blue-600">Default Cost</Label>
                  <div className="flex items-center gap-2">
                    <span className="text-xs !text-blue-500">RM</span>
                    <Input
                      type="number"
                      step="0.01"
                      value={itemForm.voucherDefaultCost}
                      onChange={(e) => setItemForm({ ...itemForm, voucherDefaultCost: parseFloat(e.target.value) || 0 })}
                      className="h-8 !bg-white !border-blue-300 !text-slate-900"
                    />
                  </div>
                </div>
              </div>
              <div className="space-y-1">
                <Label className="text-xs !text-blue-600">Default Pay To</Label>
                <Input
                  value={itemForm.defaultPayTo}
                  onChange={(e) => setItemForm({ ...itemForm, defaultPayTo: e.target.value })}
                  className="h-8 !bg-white !border-blue-300 !text-slate-900"
                  placeholder="Supplier name"
                />
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      {/* GST Settings (Collapsible) */}
      <div className="space-y-2">
        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => setShowGst(!showGst)}
          className="p-0 h-auto text-sm !text-slate-600 hover:!text-slate-800 hover:!bg-transparent"
        >
          {showGst ? <ChevronUp className="w-3.5 h-3.5 mr-1" /> : <ChevronDown className="w-3.5 h-3.5 mr-1" />}
          GST Setting (Legacy)
        </Button>

        {showGst && (
          <Card className="!bg-slate-50 !border-slate-200">
            <CardContent className="pt-3 pb-2 px-3 space-y-2">
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1">
                  <Label className="text-xs !text-slate-600">Supply Tax Code</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={itemForm.supplyTaxCode}
                      onChange={(e) => setItemForm({ ...itemForm, supplyTaxCode: e.target.value })}
                      className="h-8 w-20 !bg-white !border-slate-300 !text-slate-900"
                    />
                    <span className="text-xs !text-slate-500">{itemForm.supplyTaxRate}%</span>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs !text-slate-600">Purchase Tax Code</Label>
                  <div className="flex items-center gap-2">
                    <Input
                      value={itemForm.purchaseTaxCode}
                      onChange={(e) => setItemForm({ ...itemForm, purchaseTaxCode: e.target.value })}
                      className="h-8 w-20 !bg-white !border-slate-300 !text-slate-900"
                    />
                    <span className="text-xs !text-slate-500">{itemForm.purchaseTaxRate}%</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <Separator className="my-3 !bg-slate-200" />

      {/* Remark */}
      <div className="space-y-1.5">
        <Label className="text-sm !text-slate-700">Remark</Label>
        <Textarea
          value={itemForm.remark}
          onChange={(e) => setItemForm({ ...itemForm, remark: e.target.value })}
          placeholder="Additional notes..."
          rows={2}
          className="resize-none !bg-white !border-slate-300 !text-slate-900 placeholder:!text-slate-400"
        />
      </div>
    </div>
  )

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <RefreshCw className="w-8 h-8 animate-spin text-muted-foreground" />
      </div>
    )
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Manage Bill Listing</h1>
          <p className="text-muted-foreground">Customize account types and billing items</p>
        </div>
        <div className="flex gap-2">
          <Button onClick={fetchData} variant="outline" size="sm">
            <RefreshCw className="w-4 h-4 mr-2" />
            Refresh
          </Button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Account Types</CardTitle>
            <Settings2 className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accountTypes.length}</div>
            <p className="text-xs text-muted-foreground">Categories</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Items</CardTitle>
            <Receipt className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{accountItems.length}</div>
            <p className="text-xs text-muted-foreground">Billing items</p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Taxable Items</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {accountItems.filter(i => i.taxRate > 0).length}
            </div>
            <p className="text-xs text-muted-foreground">With SST</p>
          </CardContent>
        </Card>
      </div>

      {/* Tabs for Account Types */}
      <Card>
        <CardHeader>
          <CardTitle>Billing Items by Account Type</CardTitle>
          <CardDescription>
            Select an account type tab to view and manage its items
          </CardDescription>
        </CardHeader>
        <CardContent>
          {filteredAccountTypes.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              <Settings2 className="w-12 h-12 mx-auto mb-3 opacity-50" />
              <p>No account types found. Please run database migration.</p>
            </div>
          ) : (
            <Tabs value={activeTab} onValueChange={setActiveTab}>
              <TabsList className="mb-4 flex-wrap h-auto gap-1">
                {/* All Tab */}
                <TabsTrigger
                  value="all"
                  className="data-[state=active]:bg-gray-800 data-[state=active]:text-white"
                >
                  All
                  <Badge variant="secondary" className="ml-2 text-xs">
                    {accountItems.filter(i => filteredAccountTypes.some(t => t.id === i.accountTypeId)).length}
                  </Badge>
                </TabsTrigger>
                {/* 5 Fixed Account Type Tabs */}
                {filteredAccountTypes.map((type) => {
                  const fixedType = FIXED_ACCOUNT_TYPES.find(ft => ft.name === type.name)
                  return (
                    <TabsTrigger
                      key={type.id}
                      value={type.id.toString()}
                      className="data-[state=active]:text-white"
                      style={{
                        backgroundColor: activeTab === type.id.toString() ? (fixedType?.color || type.color) : undefined
                      }}
                    >
                      {type.name}
                      <Badge variant="secondary" className="ml-2 text-xs">
                        {accountItems.filter(i => i.accountTypeId === type.id).length}
                      </Badge>
                    </TabsTrigger>
                  )
                })}
              </TabsList>

              {/* All Tab Content */}
              <TabsContent value="all">
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <p className="text-sm text-muted-foreground">All billing items across account types</p>
                    <Button size="sm" onClick={() => openAddDialog()}>
                      <Plus className="w-4 h-4 mr-2" />
                      Add Bill Item
                    </Button>
                  </div>

                  {filteredItems.length > 0 ? (
                    <div className="rounded-md border overflow-x-auto">
                      <Table>
                        <TableHeader>
                          <TableRow>
                            <TableHead>Item Code</TableHead>
                            <TableHead>Description</TableHead>
                            <TableHead>Account Type</TableHead>
                            <TableHead>Type</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead className="text-right">Default Price</TableHead>
                            <TableHead className="text-center">Tax</TableHead>
                            <TableHead className="text-right">Actions</TableHead>
                          </TableRow>
                        </TableHeader>
                        <TableBody>
                          {filteredItems.map((item) => (
                            <TableRow key={item.id}>
                              <TableCell className="font-mono font-medium">{item.itemCode}</TableCell>
                              <TableCell>{item.name}</TableCell>
                              <TableCell>
                                <Badge
                                  style={{
                                    backgroundColor: FIXED_ACCOUNT_TYPES.find(ft => ft.name === item.accountTypeName)?.color || item.accountTypeColor,
                                    color: 'white'
                                  }}
                                  className="text-xs"
                                >
                                  {item.accountTypeName}
                                </Badge>
                              </TableCell>
                              <TableCell>
                                <Badge variant="outline" className="text-xs">
                                  {item.billItemType}
                                </Badge>
                              </TableCell>
                              <TableCell className="text-muted-foreground text-sm">
                                {item.category}
                              </TableCell>
                              <TableCell className="text-right">
                                {item.defaultPrice > 0 ? formatCurrency(item.defaultPrice) : '-'}
                              </TableCell>
                              <TableCell className="text-center">
                                {item.taxRate > 0 ? (
                                  <Badge>{item.taxRate}%</Badge>
                                ) : (
                                  <Badge variant="secondary">0%</Badge>
                                )}
                              </TableCell>
                              <TableCell className="text-right">
                                <div className="flex justify-end gap-1">
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    onClick={() => openEditDialog(item)}
                                  >
                                    <Pencil className="w-4 h-4" />
                                  </Button>
                                  <Button
                                    variant="ghost"
                                    size="icon"
                                    className="text-destructive"
                                    onClick={() => setDeleteItemId(item.id)}
                                  >
                                    <Trash2 className="w-4 h-4" />
                                  </Button>
                                </div>
                              </TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    </div>
                  ) : (
                    <div className="text-center py-8 text-muted-foreground border rounded-md">
                      <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                      <p>No items found</p>
                      <p className="text-sm">Click &quot;Add Bill Item&quot; to create one</p>
                    </div>
                  )}
                </div>
              </TabsContent>

              {/* Individual Account Type Tab Contents */}
              {filteredAccountTypes.map((type) => (
                <TabsContent key={type.id} value={type.id.toString()}>
                  <div className="space-y-4">
                    <div className="flex justify-between items-center">
                      <p className="text-sm text-muted-foreground">{type.description || `${type.name} billing items`}</p>
                      <Button size="sm" onClick={() => openAddDialog(type.id)}>
                        <Plus className="w-4 h-4 mr-2" />
                        Add Bill Item
                      </Button>
                    </div>

                    {filteredItems.length > 0 ? (
                      <div className="rounded-md border overflow-x-auto">
                        <Table>
                          <TableHeader>
                            <TableRow>
                              <TableHead>Item Code</TableHead>
                              <TableHead>Description</TableHead>
                              <TableHead>Type</TableHead>
                              <TableHead>Category</TableHead>
                              <TableHead className="text-right">Default Price</TableHead>
                              <TableHead className="text-center">Tax</TableHead>
                              <TableHead className="text-right">Actions</TableHead>
                            </TableRow>
                          </TableHeader>
                          <TableBody>
                            {filteredItems.map((item) => (
                              <TableRow key={item.id}>
                                <TableCell className="font-mono font-medium">{item.itemCode}</TableCell>
                                <TableCell>{item.name}</TableCell>
                                <TableCell>
                                  <Badge variant="outline" className="text-xs">
                                    {item.billItemType}
                                  </Badge>
                                </TableCell>
                                <TableCell className="text-muted-foreground text-sm">
                                  {item.category}
                                </TableCell>
                                <TableCell className="text-right">
                                  {item.defaultPrice > 0 ? formatCurrency(item.defaultPrice) : '-'}
                                </TableCell>
                                <TableCell className="text-center">
                                  {item.taxRate > 0 ? (
                                    <Badge>{item.taxRate}%</Badge>
                                  ) : (
                                    <Badge variant="secondary">0%</Badge>
                                  )}
                                </TableCell>
                                <TableCell className="text-right">
                                  <div className="flex justify-end gap-1">
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      onClick={() => openEditDialog(item)}
                                    >
                                      <Pencil className="w-4 h-4" />
                                    </Button>
                                    <Button
                                      variant="ghost"
                                      size="icon"
                                      className="text-destructive"
                                      onClick={() => setDeleteItemId(item.id)}
                                    >
                                      <Trash2 className="w-4 h-4" />
                                    </Button>
                                  </div>
                                </TableCell>
                              </TableRow>
                            ))}
                          </TableBody>
                        </Table>
                      </div>
                    ) : (
                      <div className="text-center py-8 text-muted-foreground border rounded-md">
                        <Receipt className="w-12 h-12 mx-auto mb-3 opacity-50" />
                        <p>No items in this category</p>
                        <p className="text-sm">Click &quot;Add Bill Item&quot; to create one</p>
                      </div>
                    )}
                  </div>
                </TabsContent>
              ))}
            </Tabs>
          )}
        </CardContent>
      </Card>

      {/* Add Item Dialog - Force Light Theme */}
      <Dialog open={isAddItemOpen} onOpenChange={setIsAddItemOpen}>
        <DialogContent className="max-w-2xl !bg-white !border-slate-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="!text-slate-900 text-lg font-semibold">Add Bill Item</DialogTitle>
            <DialogDescription className="!text-slate-500">
              Add a new billing item {selectedTypeForAdd ? `to ${filteredAccountTypes.find(t => t.id === selectedTypeForAdd)?.name || ''}` : ''}
            </DialogDescription>
          </DialogHeader>

          {/* Account Type Selection (shown when adding from All tab) */}
          {activeTab === 'all' && (
            <div className="space-y-1.5 mb-4">
              <Label className="text-sm !text-slate-700">Account Type *</Label>
              <Select
                value={selectedTypeForAdd?.toString() || ''}
                onValueChange={(value) => {
                  const typeId = parseInt(value)
                  setSelectedTypeForAdd(typeId)
                  setItemForm({
                    ...itemForm,
                    accountTypeId: typeId,
                    itemCode: generateItemCode(typeId)
                  })
                }}
              >
                <SelectTrigger className="h-9 !bg-white !border-slate-300 !text-slate-900">
                  <SelectValue placeholder="Select account type" />
                </SelectTrigger>
                <SelectContent className="!bg-white !border-slate-200">
                  {filteredAccountTypes.map((type) => (
                    <SelectItem key={type.id} value={type.id.toString()} className="!text-slate-900 hover:!bg-slate-100">
                      {type.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}

          <BillItemForm />
          <DialogFooter className="border-t border-slate-200 pt-4">
            <Button variant="outline" onClick={() => setIsAddItemOpen(false)} className="!border-slate-300 !text-slate-700 hover:!bg-slate-100">Cancel</Button>
            <Button onClick={handleAddItem} disabled={saving} className="!bg-slate-900 hover:!bg-slate-800 !text-white">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin !text-white" />}
              Add Item
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Edit Item Dialog - Force Light Theme */}
      <Dialog open={isEditItemOpen} onOpenChange={setIsEditItemOpen}>
        <DialogContent className="max-w-2xl !bg-white !border-slate-200 shadow-xl">
          <DialogHeader>
            <DialogTitle className="!text-slate-900 text-lg font-semibold">Edit Bill Item</DialogTitle>
            <DialogDescription className="!text-slate-500">Update billing item details</DialogDescription>
          </DialogHeader>
          <BillItemForm isEdit />
          <DialogFooter className="border-t border-slate-200 pt-4">
            <Button variant="outline" onClick={() => setIsEditItemOpen(false)} className="!border-slate-300 !text-slate-700 hover:!bg-slate-100">Cancel</Button>
            <Button onClick={handleEditItem} disabled={saving} className="!bg-slate-900 hover:!bg-slate-800 !text-white">
              {saving && <Loader2 className="w-4 h-4 mr-2 animate-spin !text-white" />}
              Save Changes
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Delete Confirmation Dialog - Force Light Theme */}
      <AlertDialog open={!!deleteItemId} onOpenChange={() => setDeleteItemId(null)}>
        <AlertDialogContent className="!bg-white !border-slate-200">
          <AlertDialogHeader>
            <AlertDialogTitle className="!text-slate-900">Delete Item</AlertDialogTitle>
            <AlertDialogDescription className="!text-slate-500">
              Are you sure you want to delete this item? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="!border-slate-300 !text-slate-700 hover:!bg-slate-100">Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDeleteItem} className="!bg-red-600 !text-white hover:!bg-red-700">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
