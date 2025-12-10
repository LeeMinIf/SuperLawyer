"use client"

import { useState } from "react"
import { useForm } from "react-hook-form"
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
  Loader2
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
  fileType: z.enum(["LOAN", "SPA", "LITIGATION", "POC", "POT", "DEVELOPER"], {
    required_error: "Please select a file type",
  }),
  fileFrom: z.string().min(1, "Required"),
  internalIntroducer: z.string().optional(),
  typeOfCase: z.string().min(1, "Required"),
  pairingFile: z.enum(["YES", "NO"]).optional(),

  // Client Information
  clientName: z.string().min(1, "Client name is required"),
  clientNric: z.string().optional(),
  clientPhone: z.string().optional(),
  clientAddress: z.string().optional(),

  // For SPA - Vendor Information
  vendorName: z.string().optional(),
  vendorNric: z.string().optional(),
  vendorPhone: z.string().optional(),
  actingFor: z.enum(["PURCHASER", "VENDOR", "BOTH"]).optional(),

  // Property Information
  propertyType: z.string().optional(),
  propertyAddress: z.string().optional(),
  titleType: z.enum(["FREEHOLD", "LEASEHOLD", "STRATA"]).optional(), // NEW: Title Type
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

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    setValue,
  } = useForm<FileIntakeFormData>({
    resolver: zodResolver(fileIntakeSchema),
    defaultValues: {
      pairingFile: "NO",
    },
  })

  const watchedFileType = watch("fileType")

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
                    : "bg-white border-gray-300 text-gray-400"
                )}
              >
                <step.icon className="w-5 h-5" />
              </div>
              <span
                className={cn(
                  "text-xs mt-2 font-medium",
                  currentStep >= step.id ? "text-blue-600" : "text-gray-400"
                )}
              >
                {step.name}
              </span>
            </div>
            {index < steps.length - 1 && (
              <div
                className={cn(
                  "h-1 flex-1 mx-2 transition-all",
                  currentStep > step.id ? "bg-blue-600" : "bg-gray-200"
                )}
              />
            )}
          </div>
        ))}
      </div>

      {/* Form Content */}
      <form onSubmit={handleSubmit(onSubmit)}>
        <Card className="shadow-lg">
          <CardHeader className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <CardTitle className="text-2xl">New File Intake</CardTitle>
            <CardDescription>
              Fill in the details to create a new file entry
            </CardDescription>
          </CardHeader>
          <CardContent className="pt-6">
            {/* Step 1: File Type */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-in fade-in-50 duration-300">
                <h3 className="text-lg font-semibold text-gray-900">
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
                        <SelectItem value="POC">POC - Perfection of Charge</SelectItem>
                        <SelectItem value="POT">POT - Perfection of Transfer</SelectItem>
                        <SelectItem value="DEVELOPER">DEVELOPER - Developer Sale</SelectItem>
                      </SelectContent>
                    </Select>
                    {errors.fileType && (
                      <p className="text-sm text-red-500">{errors.fileType.message}</p>
                    )}
                  </div>

                  {/* Type of Case */}
                  <div className="space-y-2">
                    <Label htmlFor="typeOfCase" className="text-sm font-medium">
                      Type of Case <span className="text-red-500">*</span>
                    </Label>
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
                <h3 className="text-lg font-semibold text-gray-900">
                  {isSPA ? "Purchaser Information" : "Client Information"}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="clientName" className="text-sm font-medium">
                      {isSPA ? "Purchaser" : "Client"} Name <span className="text-red-500">*</span>
                    </Label>
                    <Input
                      id="clientName"
                      placeholder="Full name"
                      {...register("clientName")}
                      className={errors.clientName ? "border-red-500" : ""}
                    />
                    {errors.clientName && (
                      <p className="text-sm text-red-500">{errors.clientName.message}</p>
                    )}
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="clientNric" className="text-sm font-medium">
                      NRIC / Company No
                    </Label>
                    <Input
                      id="clientNric"
                      placeholder="e.g., 901010-05-1234"
                      {...register("clientNric")}
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="clientPhone" className="text-sm font-medium">
                      Contact Number
                    </Label>
                    <Input
                      id="clientPhone"
                      placeholder="e.g., 60123456789"
                      {...register("clientPhone")}
                    />
                  </div>

                  <div className="space-y-2 md:col-span-2">
                    <Label htmlFor="clientAddress" className="text-sm font-medium">
                      Address
                    </Label>
                    <Textarea
                      id="clientAddress"
                      placeholder="Full address"
                      rows={2}
                      {...register("clientAddress")}
                    />
                  </div>
                </div>

                {/* Vendor Information (SPA only) */}
                {isSPA && (
                  <>
                    <hr className="my-6" />
                    <h3 className="text-lg font-semibold text-gray-900">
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
                <h3 className="text-lg font-semibold text-gray-900">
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
                <h3 className="text-lg font-semibold text-gray-900">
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
                <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
                  <CheckCircle2 className="w-5 h-5 text-green-600" />
                  Review & Submit
                </h3>
                <p className="text-sm text-gray-600">
                  Please review all information before submitting. Empty fields will be shown as "-"
                </p>

                {/* File Type & Source Section */}
                <div className="bg-blue-50 rounded-lg p-6 space-y-4 border border-blue-200">
                  <h4 className="font-semibold text-blue-900 flex items-center gap-2">
                    <FileText className="w-4 h-4" />
                    File Type & Source Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Reference Number:</span>
                      <p className="text-gray-900 mt-1">{watch("refNumber") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">File Type:</span>
                      <p className="text-gray-900 mt-1">{watch("fileType") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Type of Case:</span>
                      <p className="text-gray-900 mt-1">{watch("typeOfCase") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">PIC (Person In Charge):</span>
                      <p className="text-gray-900 mt-1">{watch("pic") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Date of File (D.O.F):</span>
                      <p className="text-gray-900 mt-1">
                        {watch("dof") ? new Date(watch("dof") as string).toLocaleDateString("en-MY") : "-"}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Handover Date:</span>
                      <p className="text-gray-900 mt-1">
                        {watch("handoverDate") ? new Date(watch("handoverDate") as string).toLocaleDateString("en-MY") : "-"}
                      </p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Denning Number:</span>
                      <p className="text-gray-900 mt-1">{watch("denningNumber") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Quotation Number:</span>
                      <p className="text-gray-900 mt-1">{watch("quotationNumber") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">File Status:</span>
                      <p className="text-gray-900 mt-1">{watch("fileStatus") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">File From:</span>
                      <p className="text-gray-900 mt-1">{watch("fileFrom") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Internal Introducer:</span>
                      <p className="text-gray-900 mt-1">{watch("internalIntroducer") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Pairing File:</span>
                      <p className="text-gray-900 mt-1">{watch("pairingFile") || "-"}</p>
                    </div>
                    {isSPA && (
                      <div>
                        <span className="font-medium text-gray-700">Acting For:</span>
                        <p className="text-gray-900 mt-1">{watch("actingFor") || "-"}</p>
                      </div>
                    )}
                  </div>
                </div>

                {/* Client Information Section */}
                <div className="bg-green-50 rounded-lg p-6 space-y-4 border border-green-200">
                  <h4 className="font-semibold text-green-900 flex items-center gap-2">
                    <User className="w-4 h-4" />
                    {isSPA ? "Purchaser" : "Client"} Information
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">{isSPA ? "Purchaser" : "Client"} Name:</span>
                      <p className="text-gray-900 mt-1">{watch("clientName") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">NRIC / Company No:</span>
                      <p className="text-gray-900 mt-1">{watch("clientNric") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Contact Number:</span>
                      <p className="text-gray-900 mt-1">{watch("clientPhone") || "-"}</p>
                    </div>
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-700">Address:</span>
                      <p className="text-gray-900 mt-1">{watch("clientAddress") || "-"}</p>
                    </div>
                  </div>
                </div>

                {/* Vendor Information (SPA only) */}
                {isSPA && (
                  <div className="bg-purple-50 rounded-lg p-6 space-y-4 border border-purple-200">
                    <h4 className="font-semibold text-purple-900 flex items-center gap-2">
                      <User className="w-4 h-4" />
                      Vendor Information
                    </h4>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                      <div>
                        <span className="font-medium text-gray-700">Vendor Name:</span>
                        <p className="text-gray-900 mt-1">{watch("vendorName") || "-"}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Vendor NRIC:</span>
                        <p className="text-gray-900 mt-1">{watch("vendorNric") || "-"}</p>
                      </div>
                      <div>
                        <span className="font-medium text-gray-700">Vendor Contact:</span>
                        <p className="text-gray-900 mt-1">{watch("vendorPhone") || "-"}</p>
                      </div>
                    </div>
                  </div>
                )}

                {/* Property Information Section */}
                <div className="bg-orange-50 rounded-lg p-6 space-y-4 border border-orange-200">
                  <h4 className="font-semibold text-orange-900 flex items-center gap-2">
                    <Home className="w-4 h-4" />
                    Property Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div>
                      <span className="font-medium text-gray-700">Property Type:</span>
                      <p className="text-gray-900 mt-1">{watch("propertyType") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">Title Type:</span>
                      <p className="text-gray-900 mt-1">{watch("titleType") || "-"}</p>
                    </div>
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-700">Property Address:</span>
                      <p className="text-gray-900 mt-1">{watch("propertyAddress") || "-"}</p>
                    </div>
                  </div>
                </div>

                {/* Financial & Agency Information Section */}
                <div className="bg-yellow-50 rounded-lg p-6 space-y-4 border border-yellow-200">
                  <h4 className="font-semibold text-yellow-900 flex items-center gap-2">
                    <DollarSign className="w-4 h-4" />
                    Financial & Agency Details
                  </h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    {isSPA && (
                      <div>
                        <span className="font-medium text-gray-700">Purchase Price (RM):</span>
                        <p className="text-gray-900 mt-1">
                          {watch("purchasePrice") ? `RM ${Number(watch("purchasePrice")).toLocaleString()}` : "-"}
                        </p>
                      </div>
                    )}
                    {isLoan && (
                      <div>
                        <span className="font-medium text-gray-700">Loan Amount (RM):</span>
                        <p className="text-gray-900 mt-1">
                          {watch("loanAmount") ? `RM ${Number(watch("loanAmount")).toLocaleString()}` : "-"}
                        </p>
                      </div>
                    )}
                    <div>
                      <span className="font-medium text-gray-700">{isLoan ? "Bank" : "Agency"}:</span>
                      <p className="text-gray-900 mt-1">{watch("agencyBank") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">{isLoan ? "Banker Name" : "Agent Name"}:</span>
                      <p className="text-gray-900 mt-1">{watch("agentBanker") || "-"}</p>
                    </div>
                    <div>
                      <span className="font-medium text-gray-700">{isLoan ? "Banker Contact" : "Agent Contact"}:</span>
                      <p className="text-gray-900 mt-1">{watch("agentPhone") || "-"}</p>
                    </div>
                    {isLoan && (
                      <div>
                        <span className="font-medium text-gray-700">Bank Branch:</span>
                        <p className="text-gray-900 mt-1">{watch("bankBranch") || "-"}</p>
                      </div>
                    )}
                    <div className="md:col-span-2">
                      <span className="font-medium text-gray-700">Remarks / Notes:</span>
                      <p className="text-gray-900 mt-1">{watch("remarks") || "-"}</p>
                    </div>
                  </div>
                </div>

                {/* Warning for empty required fields */}
                <div className="bg-amber-50 border border-amber-300 rounded-lg p-4">
                  <p className="text-sm text-amber-800">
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
