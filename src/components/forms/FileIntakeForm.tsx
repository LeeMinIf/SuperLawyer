"use client"

import { useState } from "react"
import { useForm, useFieldArray } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Label } from "@/components/ui/label"
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { Textarea } from "@/components/ui/textarea"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import {
  FileText,
  User,
  Home,
  DollarSign,
  Building2,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  Loader2,
  Plus,
  Trash2
} from "lucide-react"
import { cn } from "@/lib/utils"

// Form validation schema
const fileIntakeSchema = z.object({
  // File Basic Information (NEW FIELDS)
  refNumber: z.string().min(1, "Reference number is required"), // Manual input by Front Desk
  pic: z.string().min(1, "PIC is required"), // Person In Charge
  dof: z.string().min(1, "Date of File is required"), // Date of File
  handoverDate: z.string().optional(), // Handover Date
  denningNumber: z.string().optional(), // Denning Number (optional)
  quotationNumber: z.string().optional(), // Quotation Number (optional)
  fileStatus: z.string().optional(), // File Status

  // File Type & Source Info
  fileType: z.enum(["LOAN", "SPA", "LITIGATION", "POT", "POC", "POT&POC", "DEVELOPER", "DOC/DRR", "AUCTION", "SANCO"], {
    required_error: "Please select a file type",
  }),
  sancoFileType: z.enum(["LOAN", "SPA", "QH PERAK"]).optional(), // SANCO sub-type
  fileFrom: z.string().min(1, "Required"),
  internalIntroducer: z.string().optional(),
  typeOfCase: z.string().min(1, "Required"),
  pairingFile: z.enum(["YES", "NO"]).optional(),

  // Litigation-specific fields
  typeOfMatter: z.string().optional(), // For LITIGATION: COSEC, PUSAKA, CIVIL, HIBAH, SYARIAH or custom
  customTypeOfMatter: z.string().optional(), // Custom type of matter if user adds new one

  // Client Information (MULTIPLE CLIENTS SUPPORT)
  clients: z.array(
    z.object({
      name: z.string().min(1, "Client name is required"),
      nric: z.string().optional(),
      phone: z.string().optional(),
      address: z.string().optional(),
    })
  ).min(1, "At least one client is required"),

  // For SPA - Vendor Information
  vendorName: z.string().optional(),
  vendorNric: z.string().optional(),
  vendorPhone: z.string().optional(),
  actingFor: z.enum(["PURCHASER", "VENDOR", "BOTH"]).optional(),

  // Property Information
  propertyType: z.string().optional(),
  propertyAddress: z.string().optional(),
  titleType: z.enum(["FREEHOLD", "LEASEHOLD", "STRATA"]).optional(), // NEW: Title Type
  projectName: z.string().optional(), // NEW: Project Name (dynamic based on file type)
  purchasePrice: z.string().optional(),
  loanAmount: z.string().optional(),

  // Agency/Bank Information
  agencyBank: z.string().optional(),
  agentBanker: z.string().optional(),
  agentPhone: z.string().optional(),
  bankBranch: z.string().optional(),

  // Additional Information
  remarks: z.string().optional(),
})

type FileIntakeFormData = z.infer<typeof fileIntakeSchema>

const steps = [
  { id: 1, name: "File Type", icon: FileText },
  { id: 2, name: "Client Info", icon: User },
  { id: 3, name: "Property", icon: Home },
  { id: 4, name: "Financial", icon: DollarSign },
  { id: 5, name: "Review", icon: CheckCircle2 },
]

export function FileIntakeForm() {
  const [currentStep, setCurrentStep] = useState(1)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [fileType, setFileType] = useState<string>("")
  const [customMatters, setCustomMatters] = useState<string[]>([]) // Store custom type of matters
  const [showCustomMatterInput, setShowCustomMatterInput] = useState(false)

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
    control,
  } = useForm<FileIntakeFormData>({
    resolver: zodResolver(fileIntakeSchema),
    defaultValues: {
      pairingFile: "NO",
      clients: [{ name: "", nric: "", phone: "", address: "" }], // Start with 1 client
    },
  })

  // For dynamic client fields
  const { fields: clientFields, append: appendClient, remove: removeClient } = useFieldArray({
    control,
    name: "clients",
  })

  const watchedFileType = watch("fileType")
  const watchedTypeOfMatter = watch("typeOfMatter")

  const onSubmit = async (data: FileIntakeFormData) => {
    setIsSubmitting(true)
    try {
      const response = await fetch("/api/files/intake", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(data),
      })

      if (!response.ok) throw new Error("Failed to submit")

      alert("File created successfully!")
      window.location.reload()
    } catch (error) {
      alert("Error creating file. Please try again.")
    } finally {
      setIsSubmitting(false)
    }
  }

  const nextStep = () => {
    if (currentStep < steps.length) {
      setCurrentStep(currentStep + 1)
    }
  }

  const prevStep = () => {
    if (currentStep > 1) {
      setCurrentStep(currentStep - 1)
    }
  }

  const isSPA = watchedFileType === "SPA"
  const isLoan = watchedFileType === "LOAN"
  const isLitigation = watchedFileType === "LITIGATION"
  const isPOTandPOC = watchedFileType === "POT&POC"
  const isPOCOnly = watchedFileType === "POC"
  const isSANCO = watchedFileType === "SANCO"

  // Project Name options based on File Type
  const getProjectOptions = () => {
    switch (watchedFileType) {
      case "LOAN":
        return ["Projek Kubang Kerian", "Quality Homes", "Perakku"]
      case "SPA":
        return ["Perakku"]
      case "LITIGATION":
        return ["Hanawasi"] // NEW: Project name for Litigation
      case "POT&POC":
        return [
          "Setapak Rivierra",
          "Vista Dedanau",
          "Adelia2",
          "PPAM Dalur",
          "Idaman Abadi",
          "Taman Mutiara Impian",
          "Jintan",
          "Bandar Bukit Mahkota",
          "Youth City",
          "Alpinia",
          "Nexus",
          "Aura Residence",
          "Seri Temenggung",
          "Masreca 19",
        ]
      case "POC":
        return [
          "PPAM Ketumbar",
          "Residensi Mutiara",
          "Residensi Skyawani-V",
          "Gamuda",
          "Pudina",
          "PPAM Kasturi",
          "Casa Bayu",
        ]
      case "DEVELOPER":
        return [
          "Projek Taman Salak Idaman",
          "PPAM Setapak",
          "Mutiara Hill",
          "Shorea Garden",
          "Residensi Flora Hijauan",
          "Business Loan",
        ]
      default:
        return []
    }
  }

  return (
    <div className="w-full max-w-5xl mx-auto p-6 space-y-6">
      {/* Progress Steps */}
      <div className="flex justify-between items-center mb-8">
        {steps.map((step, index) => (
          <div key={step.id} className="flex items-center flex-1">
            <div className="flex flex-col items-center flex-1">
              <div
                className={cn(
                  "w-12 h-12 rounded-full flex items-center justify-center border-2 transition-all",
                  currentStep >= step.id
                    ? "bg-blue-600 border-blue-600 text-white"
                    : "bg-background dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-400 dark:text-gray-500"
                )}
              >
                <step.icon className="w-5 h-5" />
              </div>
              <span
                className={cn(
                  "text-xs mt-2 font-medium",
                  currentStep >= step.id ? "text-blue-600 dark:text-blue-400" : "text-gray-400 dark:text-gray-500"
                )}
              >
                {step.name}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-1 flex-1 mx-2 transition-all",
                  currentStep > step.id ? "bg-blue-600" : "bg-gray-200 dark:bg-gray-700"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50 dark:from-blue-950/30 dark:to-indigo-950/30">
            <CardTitle className="text-2xl">New File Intake</CardTitle>
            <CardDescription>
              Fill in the details to create a new file entry
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Step 1: File Type */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <h3 className="text-lg font-semibold text-foreground">
                  File Type & Source
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* File Type */}
                  <div className="space-y-2">
                    <Label htmlFor="fileType" className="text-sm font-medium">
                      File Type <span className="text-red-500">*</span>
                    </Label>
                    <Select
                      onValueChange={(value) => {
                        setValue("fileType", value as any)
                        setFileType(value)
                      }}
                    >
                      <SelectTrigger className="w-full">
                        <SelectValue placeholder="Select file type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="LOAN">LOAN - Loan Application</SelectItem>
                        <SelectItem value="SPA">SPA - Sale & Purchase Agreement</SelectItem>
                        <SelectItem value="LITIGATION">LITIGATION - Legal Case</SelectItem>
                        <SelectItem value="POT">POT - Perfection of Transfer</SelectItem>
                        <SelectItem value="POC">POC - Perfection of Charge</SelectItem>
                        <SelectItem value="POT&POC">POT & POC - Combined</SelectItem>
                        <SelectItem value="DEVELOPER">DEVELOPER - Developer Sale</SelectItem>
                        <SelectItem value="DOC/DRR">DOC/DRR - Documentation & Registration</SelectItem>
                        <SelectItem value="AUCTION">AUCTION - Auction Sale</SelectItem>
                        <SelectItem value="SANCO">SANCO</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.fileType && (
                      <p className="text-sm text-red-500">{errors.fileType.message}</p>
                    )}
                  </div>

                  {/* SANCO File Type - Shown when SANCO is selected */}
                  {isSANCO && (
                    <div className="space-y-2">
                      <Label htmlFor="sancoFileType" className="text-sm font-medium">
                        SANCO File Type <span className="text-red-500">*</span>
                      </Label>
                      <Select onValueChange={(value) => setValue("sancoFileType", value as any)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select SANCO file type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="LOAN">Loan</SelectItem>
                          <SelectItem value="SPA">SPA</SelectItem>
                          <SelectItem value="QH PERAK">QH Perak</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Project Name - Dynamic based on File Type */}
                  {getProjectOptions().length > 0 && (
                    <div className="space-y-2">
                      <Label htmlFor="projectName" className="text-sm font-medium">
                        Project Name
                      </Label>
                      <Select onValueChange={(value) => setValue("projectName", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select project name" />
                        </SelectTrigger>
                        <SelectContent>
                          {getProjectOptions().map((project) => (
                            <SelectItem key={project} value={project}>
                              {project}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Type of Matter (LITIGATION only) */}
                  {isLitigation && (
                    <div className="space-y-2">
                      <Label htmlFor="typeOfMatter" className="text-sm font-medium">
                        Type of Matter <span className="text-red-500">*</span>
                      </Label>
                      <div className="flex gap-2">
                        <Select
                          onValueChange={(value) => {
                            if (value === "ADD_CUSTOM") {
                              setShowCustomMatterInput(true)
                            } else {
                              setValue("typeOfMatter", value)
                              setShowCustomMatterInput(false)
                            }
                          }}
                        >
                          <SelectTrigger className="flex-1">
                            <SelectValue placeholder="Select matter type" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="COSEC">COSEC</SelectItem>
                            <SelectItem value="PUSAKA">PUSAKA</SelectItem>
                            <SelectItem value="CIVIL">CIVIL</SelectItem>
                            <SelectItem value="HIBAH">HIBAH</SelectItem>
                            <SelectItem value="SYARIAH">SYARIAH</SelectItem>
                            {customMatters.map((matter) => (
                              <SelectItem key={matter} value={matter}>
                                {matter}
                              </SelectItem>
                            ))}
                            <SelectItem value="ADD_CUSTOM" className="text-blue-600 font-medium">
                              + Add Custom Type
                            </SelectItem>
                          </SelectContent>
                        </Select>
                      </div>

                      {/* Custom Type of Matter Input */}
                      {showCustomMatterInput && (
                        <div className="flex gap-2 mt-2">
                          <Input
                            id="customTypeOfMatter"
                            placeholder="Enter custom type of matter"
                            {...register("customTypeOfMatter")}
                            className="flex-1"
                          />
                          <Button
                            type="button"
                            size="sm"
                            onClick={() => {
                              const customValue = watch("customTypeOfMatter")
                              if (customValue && customValue.trim()) {
                                setCustomMatters([...customMatters, customValue.trim().toUpperCase()])
                                setValue("typeOfMatter", customValue.trim().toUpperCase())
                                setValue("customTypeOfMatter", "")
                                setShowCustomMatterInput(false)
                              }
                            }}
                            className="bg-green-600 hover:bg-green-700"
                          >
                            <Plus className="w-4 h-4 mr-1" />
                            Add
                          </Button>
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            onClick={() => {
                              setShowCustomMatterInput(false)
                              setValue("customTypeOfMatter", "")
                            }}
                          >
                            Cancel
                          </Button>
                        </div>
                      )}

                      {watchedTypeOfMatter && (
                        <p className="text-sm text-green-600">
                          Selected: <strong>{watchedTypeOfMatter}</strong>
                        </p>
                      )}
                    </div>
                  )}

                  {/* Type of Case */}
                  <div className="space-y-2">
                    <Label htmlFor="typeOfCase" className="text-sm font-medium">
                      Type of Case <span className="text-red-500">*</span>
                    </Label>

                    {/* LITIGATION: Text Input */}
                    {isLitigation ? (
                      <Input
                        id="typeOfCase"
                        placeholder="Enter type of case"
                        {...register("typeOfCase")}
                        className={errors.typeOfCase ? "border-red-500" : ""}
                      />
                    ) : (
                      /* Non-LITIGATION: Dropdown */
                      <Select onValueChange={(value) => setValue("typeOfCase", value)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Select case type" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="SUBSALE">Subsale</SelectItem>
                          <SelectItem value="REFINANCING">Refinancing</SelectItem>
                          <SelectItem value="AUCTION">Auction</SelectItem>
                          <SelectItem value="DEVELOPER">Developer</SelectItem>
                          <SelectItem value="BUSINESS LOAN">Business Loan</SelectItem>
                        </SelectContent>
                      </Select>
                    )}

                    {errors.typeOfCase && (
                      <p className="text-sm text-red-500">{errors.typeOfCase.message}</p>
                    )}
                  </div>

                  {/* File From */}
                  <div className="space-y-2">
                    <Label htmlFor="fileFrom" className="text-sm font-medium">
                      File From <span className="text-red-500">*</span>
                    </Label>
                    <Select onValueChange={(value) => setValue("fileFrom", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="How did you receive this?" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="WHATSAPP">WhatsApp</SelectItem>
                        <SelectItem value="EMAIL">Email</SelectItem>
                        <SelectItem value="COURIER">Courier</SelectItem>
                        <SelectItem value="WALK-IN">Walk-in</SelectItem>
                        <SelectItem value="PHONE">Phone Call</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.fileFrom && (
                      <p className="text-sm text-red-500">{errors.fileFrom.message}</p>
                    )}
                  </div>

                  {/* Internal Introducer */}
                  <div className="space-y-2">
                    <Label htmlFor="internalIntroducer" className="text-sm font-medium">
                      Internal Introducer
                    </Label>
                    <Input
                      id="internalIntroducer"
                      placeholder="Staff who brought in this file"
                      {...register("internalIntroducer")}
                    />
                  </div>

                  {/* REF NUMBER - Manual input */}
                  <div className="space-y-2">
                    <Label htmlFor="refNumber" className="text-sm font-medium">
                      Reference Number <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="refNumber"
                      placeholder="e.g., AHS/SPA/01/12-24/IAM"
                      {...register("refNumber")}
                    />
                    {errors.refNumber && (
                      <p className="text-sm text-red-500">{errors.refNumber.message}</p>
                    )}
                  </div>

                  {/* PIC - Person In Charge */}
                  <div className="space-y-2">
                    <Label htmlFor="pic" className="text-sm font-medium">
                      PIC (Person In Charge) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="pic"
                      placeholder="e.g., LINA, ANIS, FAZ"
                      {...register("pic")}
                    />
                    {errors.pic && (
                      <p className="text-sm text-red-500">{errors.pic.message}</p>
                    )}
                  </div>

                  {/* D.O.F - Date of File */}
                  <div className="space-y-2">
                    <Label htmlFor="dof" className="text-sm font-medium">
                      Date of File (D.O.F) <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="dof"
                      type="date"
                      {...register("dof")}
                    />
                    {errors.dof && (
                      <p className="text-sm text-red-500">{errors.dof.message}</p>
                    )}
                  </div>

                  {/* Handover Date */}
                  <div className="space-y-2">
                    <Label htmlFor="handoverDate" className="text-sm font-medium">
                      Handover Date
                    </Label>
                    <Input
                      id="handoverDate"
                      type="date"
                      {...register("handoverDate")}
                    />
                  </div>

                  {/* Denning Number */}
                  <div className="space-y-2">
                    <Label htmlFor="denningNumber" className="text-sm font-medium">
                      Denning Number
                    </Label>
                    <Input
                      id="denningNumber"
                      placeholder="e.g., 1000-4645"
                      {...register("denningNumber")}
                    />
                  </div>

                  {/* Quotation Number */}
                  <div className="space-y-2">
                    <Label htmlFor="quotationNumber" className="text-sm font-medium">
                      Quotation Number
                    </Label>
                    <Input
                      id="quotationNumber"
                      placeholder="e.g., Q07719/Q07720"
                      {...register("quotationNumber")}
                    />
                  </div>

                  {/* File Status */}
                  <div className="space-y-2">
                    <Label htmlFor="fileStatus" className="text-sm font-medium">
                      File Status
                    </Label>
                    <Select onValueChange={(value) => setValue("fileStatus", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select file status" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="NEW">NEW</SelectItem>
                        <SelectItem value="PENDING">PENDING</SelectItem>
                        <SelectItem value="ACTIVE">ACTIVE</SelectItem>
                        <SelectItem value="ADVISE">ADVISE</SelectItem>
                        <SelectItem value="CLOSE">CLOSE</SelectItem>
                        <SelectItem value="CANCEL">CANCEL</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Pairing File (for SPA/LOAN) */}
                  {(isSPA || isLoan) && (
                    <div className="space-y-2">
                      <Label htmlFor="pairingFile" className="text-sm font-medium">
                        Pairing File?
                      </Label>
                      <Select
                        onValueChange={(value) => setValue("pairingFile", value as any)}
                        defaultValue="NO"
                      >
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="YES">Yes - Has pairing SPA/LOAN</SelectItem>
                          <SelectItem value="NO">No - Standalone</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}

                  {/* Acting For (SPA only) */}
                  {isSPA && (
                    <div className="space-y-2">
                      <Label htmlFor="actingFor" className="text-sm font-medium">
                        Acting For
                      </Label>
                      <Select onValueChange={(value) => setValue("actingFor", value as any)}>
                        <SelectTrigger>
                          <SelectValue placeholder="Who are you representing?" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="PURCHASER">Purchaser Only</SelectItem>
                          <SelectItem value="VENDOR">Vendor Only</SelectItem>
                          <SelectItem value="BOTH">Both Parties</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* Step 2: Client Information */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <div className="flex items-center justify-between">
                  <h3 className="text-lg font-semibold text-foreground">
                    {isSPA ? "Purchaser Information" : "Client Information"}
                  </h3>
                  <Button
                    type="button"
                    size="sm"
                    onClick={() => appendClient({ name: "", nric: "", phone: "", address: "" })}
                    className="bg-blue-600 hover:bg-blue-700"
                  >
                    <Plus className="w-4 h-4 mr-1" />
                    Add Client
                  </Button>
                </div>

                {/* Multiple Clients */}
                {clientFields.map((field, index) => (
                  <div key={field.id} className="border border-border dark:border-gray-700 rounded-lg p-4 space-y-4 bg-white dark:bg-gray-800/30">
                    <div className="flex items-center justify-between mb-2">
                      <h4 className="font-medium text-foreground">
                        Client #{index + 1}
                      </h4>
                      {clientFields.length > 1 && (
                        <Button
                          type="button"
                          size="sm"
                          variant="destructive"
                          onClick={() => removeClient(index)}
                        >
                          <Trash2 className="w-4 h-4 mr-1" />
                          Remove
                        </Button>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor={`clients.${index}.name`} className="text-sm font-medium">
                          {isSPA ? "Purchaser" : "Client"} Name <span className="text-red-500">*</span>
                        </Label>
                        <Input
                          id={`clients.${index}.name`}
                          placeholder="Full name"
                          {...register(`clients.${index}.name` as const)}
                          className={errors.clients?.[index]?.name ? "border-red-500" : ""}
                        />
                        {errors.clients?.[index]?.name && (
                          <p className="text-sm text-red-500">{errors.clients[index]?.name?.message}</p>
                        )}
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`clients.${index}.nric`} className="text-sm font-medium">
                          NRIC / Company No
                        </Label>
                        <Input
                          id={`clients.${index}.nric`}
                          placeholder="e.g., 901010-05-1234"
                          {...register(`clients.${index}.nric` as const)}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor={`clients.${index}.phone`} className="text-sm font-medium">
                          Contact Number
                        </Label>
                        <Input
                          id={`clients.${index}.phone`}
                          placeholder="e.g., 60123456789"
                          {...register(`clients.${index}.phone` as const)}
                        />
                      </div>

                      <div className="space-y-2 md:col-span-2">
                        <Label htmlFor={`clients.${index}.address`} className="text-sm font-medium">
                          Address
                        </Label>
                        <Textarea
                          id={`clients.${index}.address`}
                          placeholder="Full address"
                          rows={2}
                          {...register(`clients.${index}.address` as const)}
                        />
                      </div>
                    </div>
                  </div>
                ))}

                {/* Vendor Information (SPA only) */}
                {isSPA && (
                  <>
                    <hr className="my-6 border-border dark:border-gray-700" />
                    <h3 className="text-lg font-semibold text-foreground">
                      Vendor Information
                    </h3>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                      <div className="space-y-2">
                        <Label htmlFor="vendorName" className="text-sm font-medium">
                          Vendor Name
                        </Label>
                        <Input
                          id="vendorName"
                          placeholder="Full name"
                          {...register("vendorName")}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="vendorNric" className="text-sm font-medium">
                          Vendor NRIC
                        </Label>
                        <Input
                          id="vendorNric"
                          placeholder="e.g., 901010-05-1234"
                          {...register("vendorNric")}
                        />
                      </div>

                      <div className="space-y-2">
                        <Label htmlFor="vendorPhone" className="text-sm font-medium">
                          Vendor Contact
                        </Label>
                        <Input
                          id="vendorPhone"
                          placeholder="e.g., 60123456789"
                          {...register("vendorPhone")}
                        />
                      </div>
                    </div>
                  </>
                )}
              </div>
            )}

            {/* Step 3: Property Information */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <h3 className="text-lg font-semibold text-foreground">
                  Property Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="propertyType" className="text-sm font-medium">
                      Property Type
                    </Label>
                    <Select onValueChange={(value) => setValue("propertyType", value)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select property type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="APARTMENT">Apartment</SelectItem>
                        <SelectItem value="TERRACE">Terrace House</SelectItem>
                        <SelectItem value="DOUBLE STOREY TERRACE">Double Storey Terrace</SelectItem>
                        <SelectItem value="SINGLE STOREY TERRACE">Single Storey Terrace</SelectItem>
                        <SelectItem value="SEMI-D">Semi-Detached</SelectItem>
                        <SelectItem value="DOUBLE STOREY SEMI-D">Double Storey Semi-D</SelectItem>
                        <SelectItem value="BUNGALOW">Bungalow</SelectItem>
                        <SelectItem value="FLAT">Flat / Pangsapuri</SelectItem>
                        <SelectItem value="COMMERCIAL">Commercial</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  {/* Title Type - NEW FIELD */}
                  <div className="space-y-2">
                    <Label htmlFor="titleType" className="text-sm font-medium">
                      Title Type
                    </Label>
                    <Select onValueChange={(value) => setValue("titleType", value as any)}>
                      <SelectTrigger>
                        <SelectValue placeholder="Select title type" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="FREEHOLD">Freehold</SelectItem>
                        <SelectItem value="LEASEHOLD">Leasehold</SelectItem>
                        <SelectItem value="STRATA">Strata Title</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="propertyAddress" className="text-sm font-medium">
                      Property Address
                    </Label>
                    <Textarea
                      id="propertyAddress"
                      placeholder="Full property address"
                      rows={3}
                      {...register("propertyAddress")}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 4: Financial Information */}
            {currentStep === 4 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <h3 className="text-lg font-semibold text-foreground">
                  Financial & Agency Details
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {isSPA && (
                    <div className="space-y-2">
                      <Label htmlFor="purchasePrice" className="text-sm font-medium">
                        Purchase Price (RM)
                      </Label>
                      <Input
                        id="purchasePrice"
                        type="number"
                        placeholder="e.g., 500000"
                        {...register("purchasePrice")}
                      />
                    </div>
                  )}

                  {isLoan && (
                    <div className="space-y-2">
                      <Label htmlFor="loanAmount" className="text-sm font-medium">
                        Loan Amount (RM)
                      </Label>
                      <Input
                        id="loanAmount"
                        type="number"
                        placeholder="e.g., 400000"
                        {...register("loanAmount")}
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <Label htmlFor="agencyBank" className="text-sm font-medium">
                      {isLoan ? "Bank" : "Agency"}
                    </Label>
                    <Input
                      id="agencyBank"
                      placeholder={isLoan ? "e.g., Maybank Islamic" : "e.g., IQI Realty"}
                      {...register("agencyBank")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="agentBanker" className="text-sm font-medium">
                      {isLoan ? "Banker Name" : "Agent Name"}
                    </Label>
                    <Input
                      id="agentBanker"
                      placeholder="Name of agent/banker"
                      {...register("agentBanker")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="agentPhone" className="text-sm font-medium">
                      {isLoan ? "Banker" : "Agent"} Contact
                    </Label>
                    <Input
                      id="agentPhone"
                      placeholder="e.g., 60123456789"
                      {...register("agentPhone")}
                    />
                  </div>

                  {isLoan && (
                    <div className="space-y-2">
                      <Label htmlFor="bankBranch" className="text-sm font-medium">
                        Bank Branch
                      </Label>
                      <Input
                        id="bankBranch"
                        placeholder="e.g., KL Sentral"
                        {...register("bankBranch")}
                      />
                    </div>
                  )}

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="remarks" className="text-sm font-medium">
                      Remarks / Notes
                    </Label>
                    <Textarea
                      id="remarks"
                      placeholder="Any additional information..."
                      rows={3}
                      {...register("remarks")}
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Step 5: Review */}
            {currentStep === 5 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <h3 className="text-lg font-semibold text-foreground flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600 dark:text-green-400" />
                  Review & Submit
                </h3>
                <p className="text-sm text-muted-foreground">
                  Please review all information before submitting. Empty fields will be shown as "-"
                </p>

                {/* File Type & Source Section */}
                <div className="bg-blue-50 dark:bg-blue-950/20 rounded-lg p-6 space-y-4 border border-blue-200 dark:border-blue-900">
                  <h4 className="font-semibold text-blue-900 dark:text-blue-200 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    File Type & Source Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Reference Number:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("refNumber") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">File Type:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("fileType") || "-"}</p>
                    </div>
                    {isSANCO && watch("sancoFileType") && (
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">SANCO File Type:</span>
                        <p className="text-blue-700 dark:text-blue-400 mt-1 font-semibold">{watch("sancoFileType")}</p>
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Type of Case:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("typeOfCase") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">PIC (Person In Charge):</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("pic") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Date of File (D.O.F):</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">
                        {watch("dof") ? new Date(watch("dof") as string).toLocaleDateString("en-MY") : "-"}
                      </p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Handover Date:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">
                        {watch("handoverDate") ? new Date(watch("handoverDate") as string).toLocaleDateString("en-MY") : "-"}
                      </p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Denning Number:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("denningNumber") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Quotation Number:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("quotationNumber") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">File Status:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("fileStatus") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">File From:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("fileFrom") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Internal Introducer:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("internalIntroducer") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Pairing File:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("pairingFile") || "-"}</p>
                    </div>
                    {isSPA && (
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Acting For:</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("actingFor") || "-"}</p>
                      </div>
                    )}
                    {/* Type of Matter for LITIGATION */}
                    {isLitigation && (
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Type of Matter:</span>
                        <p className="text-blue-700 dark:text-blue-400 mt-1 font-semibold">
                          {watch("typeOfMatter") || "-"}
                        </p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Client Information Section - MULTIPLE CLIENTS */}
                <div className="bg-green-50 dark:bg-green-950/20 rounded-lg p-6 space-y-4 border border-green-200 dark:border-green-900">
                  <h4 className="font-semibold text-green-900 dark:text-green-200 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {isSPA ? "Purchaser" : "Client"} Information ({watch("clients")?.length || 0} Client{(watch("clients")?.length || 0) > 1 ? 's' : ''})
                  </h4>

                  {/* Loop through all clients */}
                  {watch("clients")?.map((client, index) => (
                    <div key={index} className="border-l-4 border-green-600 dark:border-green-400 pl-4 py-2">
                      <p className="font-semibold text-green-800 dark:text-green-300 mb-2">Client #{index + 1}</p>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                        <div>
                          <span className="font-semibold text-gray-900 dark:text-gray-300">Name:</span>
                          <p className="text-gray-800 dark:text-gray-100 mt-1">{client.name || "-"}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-900 dark:text-gray-300">NRIC / Company No:</span>
                          <p className="text-gray-800 dark:text-gray-100 mt-1">{client.nric || "-"}</p>
                        </div>
                        <div>
                          <span className="font-semibold text-gray-900 dark:text-gray-300">Contact Number:</span>
                          <p className="text-gray-800 dark:text-gray-100 mt-1">{client.phone || "-"}</p>
                        </div>
                        <div className="md:col-span-2">
                          <span className="font-semibold text-gray-900 dark:text-gray-300">Address:</span>
                          <p className="text-gray-800 dark:text-gray-100 mt-1">{client.address || "-"}</p>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Vendor Information (SPA only) */}
                {isSPA && (
                  <div className="bg-purple-50 dark:bg-purple-950/20 rounded-lg p-6 space-y-4 border border-purple-200 dark:border-purple-900">
                    <h4 className="font-semibold text-purple-900 dark:text-purple-200 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Vendor Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Vendor Name:</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("vendorName") || "-"}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Vendor NRIC:</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("vendorNric") || "-"}</p>
                      </div>
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Vendor Contact:</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("vendorPhone") || "-"}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Property Information Section */}
                <div className="bg-orange-50 dark:bg-orange-950/20 rounded-lg p-6 space-y-4 border border-orange-200 dark:border-orange-900">
                  <h4 className="font-semibold text-orange-900 dark:text-orange-200 flex items-center gap-2">
                    <Home className="w-4 h-4" />
                    Property Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {watch("projectName") && (
                      <div className="md:col-span-2">
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Project Name:</span>
                        <p className="text-orange-700 dark:text-orange-400 mt-1 font-semibold">
                          {watch("projectName")}
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Property Type:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("propertyType") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Title Type:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("titleType") || "-"}</p>
                    </div>
                    <div className="md:col-span-2">
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Property Address:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("propertyAddress") || "-"}</p>
                    </div>
                  </div>
                </div>

                {/* Financial & Agency Information Section */}
                <div className="bg-yellow-50 dark:bg-yellow-950/20 rounded-lg p-6 space-y-4 border border-yellow-200 dark:border-yellow-900">
                  <h4 className="font-semibold text-yellow-900 dark:text-yellow-200 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Financial & Agency Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {isSPA && (
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Purchase Price (RM):</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">
                          {watch("purchasePrice") ? `RM ${Number(watch("purchasePrice")).toLocaleString()}` : "-"}
                        </p>
                      </div>
                    )}
                    {isLoan && (
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Loan Amount (RM):</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">
                          {watch("loanAmount") ? `RM ${Number(watch("loanAmount")).toLocaleString()}` : "-"}
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">{isLoan ? "Bank" : "Agency"}:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("agencyBank") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">{isLoan ? "Banker Name" : "Agent Name"}:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("agentBanker") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-semibold text-gray-900 dark:text-gray-300">{isLoan ? "Banker Contact" : "Agent Contact"}:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("agentPhone") || "-"}</p>
                    </div>
                    {isLoan && (
                      <div>
                        <span className="font-semibold text-gray-900 dark:text-gray-300">Bank Branch:</span>
                        <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("bankBranch") || "-"}</p>
                      </div>
                    )}
                    <div className="md:col-span-2">
                      <span className="font-semibold text-gray-900 dark:text-gray-300">Remarks / Notes:</span>
                      <p className="text-gray-800 dark:text-gray-100 mt-1">{watch("remarks") || "-"}</p>
                    </div>
                  </div>
                </div>

                {/* Warning for empty required fields */}
                <div className="bg-amber-50 dark:bg-amber-950/20 border border-amber-300 dark:border-amber-900 rounded-lg p-4">
                  <p className="text-sm text-amber-800 dark:text-amber-200">
                    <strong>Note:</strong> Please ensure all required fields (marked with *) are filled.
                    Empty optional fields will be saved as blank.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Navigation Buttons */}
        <div className="flex justify-between mt-6">
          <Button
            type="button"
            variant="outline"
            onClick={prevStep}
            disabled={currentStep === 1}
            className="w-32"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Previous
          </Button>

          {currentStep < steps.length ? (
            <Button
              type="button"
              onClick={nextStep}
              className="w-32 bg-blue-600 hover:bg-blue-700"
            >
              Next
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          ) : (
            <Button
              type="submit"
              disabled={isSubmitting}
              className="w-32 bg-green-600 hover:bg-green-700"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Submitting...
                </>
              ) : (
                <>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Submit
                </>
              )}
            </Button>
          )}
        </div>
      </form>
    </div>
  )
}
