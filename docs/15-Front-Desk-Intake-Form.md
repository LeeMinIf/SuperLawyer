# Front Desk File Intake Form

## Overview
The **Front Desk File Intake Form** is a modern, user-friendly replacement for the Excel-based file tracking system. It provides a streamlined wizard-style interface that guides front desk staff through the process of creating new file entries.

## Design Features

### 🎨 Modern Aesthetic Design
- **Gradient backgrounds**: Soft blue-to-indigo gradient for visual appeal
- **Step-by-step wizard**: 5-step progressive form with visual indicators
- **Responsive layout**: Fully mobile-friendly design
- **Clean typography**: Clear labels and helpful placeholders
- **Icon-enhanced UI**: Lucide React icons for better visual communication

### 📋 5-Step Wizard Process

#### Step 1: File Type & Source
**Purpose**: Classify the file and track its origin

**Fields**:
- **File Type** *(Required)* - Select from:
  - LOAN - Loan Application
  - SPA - Sale & Purchase Agreement
  - LITIGATION - Legal Case
  - POC - Perfection of Charge
  - POT - Perfection of Transfer
  - DEVELOPER - Developer Sale
- **Type of Case** *(Required)* - Subsale, Refinancing, Auction, etc.
- **File From** *(Required)* - WhatsApp, Email, Courier, Walk-in, Phone
- **Internal Introducer** - Staff member who brought in the file
- **Pairing File** (SPA/LOAN only) - YES/NO if there's a matching SPA/LOAN
- **Acting For** (SPA only) - Purchaser, Vendor, or Both

#### Step 2: Client Information
**Purpose**: Capture client/purchaser details

**Fields**:
- **Client/Purchaser Name** *(Required)*
- **NRIC / Company No**
- **Contact Number**
- **Address**

**For SPA files only**:
- **Vendor Name**
- **Vendor NRIC**
- **Vendor Contact**

#### Step 3: Property Details
**Purpose**: Record property information

**Fields**:
- **Property Type** - Apartment, Terrace, Semi-D, Bungalow, Flat, Commercial
- **Property Address** - Full address with textarea for easy input

#### Step 4: Financial & Agency Details
**Purpose**: Track financial and agency/bank information

**Fields**:
- **Purchase Price** (SPA) or **Loan Amount** (LOAN)
- **Bank** (LOAN) or **Agency** (SPA)
- **Agent/Banker Name**
- **Agent/Banker Contact**
- **Bank Branch** (LOAN only)
- **Remarks** - Additional notes

#### Step 5: Review & Submit
**Purpose**: Final review before submission

**Features**:
- Summary of all entered information
- Easy navigation back to edit any step
- Visual confirmation before submission

## Smart Features

### 1. **Dynamic Form Fields**
The form intelligently shows/hides fields based on file type:
- **SPA files** see vendor fields and "Acting For" dropdown
- **LOAN files** see bank-specific fields
- **All types** see relevant fields only

### 2. **Auto-Generated Reference Numbers**
Format: `AHS/[FILE_TYPE]/[NUMBER]/[MONTH]-[YEAR]/AUTO`

Example: `AHS/LOAN/01/12-24/AUTO`

### 3. **Smart Database Integration**
The form automatically:
- Creates or finds existing clients by NRIC
- Links related records (Client → Property → Financial → File)
- Handles vendor as separate client for SPA files
- Prevents duplicate client entries

### 4. **Validation & Error Handling**
- Real-time form validation using Zod schema
- Required field indicators (red asterisk)
- Helpful error messages
- Submit button disabled until valid

## Technical Implementation

### Component Location
```
src/components/forms/FileIntakeForm.tsx
```

### Page Location
```
src/app/dashboard/(shared)/new-file/page.tsx
```

### API Endpoint
```
POST /api/files/intake
```

### Request Body Example
```json
{
  "fileType": "LOAN",
  "fileFrom": "WHATSAPP",
  "internalIntroducer": "ROSE",
  "typeOfCase": "SUBSALE",
  "clientName": "AHMAD BIN ALI",
  "clientNric": "900101-01-1234",
  "clientPhone": "60123456789",
  "clientAddress": "123 JALAN EXAMPLE",
  "propertyType": "APARTMENT",
  "propertyAddress": "A-10-5 RESIDENSI EXAMPLE",
  "loanAmount": "450000",
  "agencyBank": "MAYBANK ISLAMIC",
  "agentBanker": "SARAH",
  "agentPhone": "60198765432",
  "bankBranch": "KL SENTRAL",
  "remarks": "Urgent processing required"
}
```

### Response Example
```json
{
  "success": true,
  "message": "File created successfully",
  "data": {
    "refNumber": "AHS/LOAN/01/12-24/AUTO",
    "fileId": 123
  }
}
```

## How Front Desk Staff Use It

### Access
1. Login to dashboard
2. Click **"New File"** button (top-right of dashboard)
3. Form opens in full-screen wizard mode

### Workflow
1. **Select file type** and source → Click "Next"
2. **Enter client details** → Click "Next"
3. **Add property info** (if applicable) → Click "Next"
4. **Enter financial details** → Click "Next"
5. **Review all information** → Click "Submit"
6. **Success!** File is created with auto-generated reference number

### Navigation
- **Next** button: Move to next step
- **Previous** button: Go back to edit
- **Visual progress**: Progress bar shows current step
- **Color-coded steps**: Completed steps are blue, current step highlighted

## Advantages Over Excel

| Feature | Excel Sheet | New Form |
|---------|-------------|----------|
| **Data Entry** | Manual typing in cells | Guided wizard with dropdowns |
| **Validation** | None | Real-time validation |
| **Reference Numbers** | Manual generation | Auto-generated |
| **Duplicate Clients** | Common problem | Automatic detection |
| **Data Relationships** | Manual linking | Automatic database relations |
| **User Experience** | Cluttered, confusing | Clean, modern, step-by-step |
| **Mobile Friendly** | Not responsive | Fully responsive |
| **Data Integrity** | Prone to errors | Validated and structured |
| **Backup** | Manual file backup | Database auto-backup |
| **Multi-user** | File locking issues | Real-time concurrent access |

## Database Tables Updated

When a file is submitted, the form creates/updates records in:

1. **Client** table - Purchaser/client record
2. **Client** table (again) - Vendor record (SPA only)
3. **Property** table - Property details
4. **Financial** table - Financial record
5. **File** table - Main file record linking all above

## Customization Notes

### Adding New File Types
Edit `FileIntakeForm.tsx`:
```tsx
<Select>
  <SelectItem value="NEW_TYPE">NEW_TYPE - Description</SelectItem>
</Select>
```

### Adding New Case Types
Edit the `typeOfCase` dropdown:
```tsx
<SelectItem value="NEW_CASE">New Case Type</SelectItem>
```

### Modifying Field Labels
All labels use the `<Label>` component - easy to update:
```tsx
<Label htmlFor="fieldName">Your New Label</Label>
```

## Browser Compatibility
- ✅ Chrome/Edge 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Mobile browsers (iOS Safari, Chrome Mobile)

## Performance
- Fast loading (< 1 second)
- Smooth animations (CSS transitions)
- Optimized form validation
- Minimal re-renders using React Hook Form

## Future Enhancements

### Planned Features
1. **File upload** - Attach documents during intake
2. **Client search** - Autocomplete for existing clients
3. **Duplicate detection** - Warn if similar file exists
4. **Quick edit** - Edit submitted files
5. **Templates** - Save common file configurations
6. **Batch import** - Import multiple files from Excel
7. **Email notification** - Auto-notify PIC when file assigned

### Integration Opportunities
- **WhatsApp API** - Direct file intake from WhatsApp Business
- **OCR** - Auto-extract data from uploaded documents
- **E-signature** - Digital signature for client confirmation
- **Payment gateway** - Direct fee payment during intake

## Troubleshooting

### Common Issues

**1. Form won't submit**
- Check all required fields (marked with *)
- Ensure valid email/phone formats
- Check browser console for errors

**2. "Unauthorized" error**
- User session expired - refresh and login again
- Check user has proper permissions

**3. Reference number not generated**
- Database connection issue
- Check Prisma connection
- Verify `year` field is set correctly

**4. Client not found/created**
- NRIC format validation issue
- Check client table for existing records
- Verify companyId is correct

## Support & Maintenance

### Code Owners
- Frontend: `FileIntakeForm.tsx`
- Backend: `api/files/intake/route.ts`
- Page: `dashboard/(shared)/new-file/page.tsx`

### Testing Checklist
- [ ] Test all file types (LOAN, SPA, POC, POT, LITIGATION, DEVELOPER)
- [ ] Test required field validation
- [ ] Test vendor fields for SPA
- [ ] Test pairing file toggle
- [ ] Test reference number generation
- [ ] Test duplicate client detection
- [ ] Test mobile responsiveness
- [ ] Test back/next navigation
- [ ] Test form reset after submission

### Deployment Notes
- No additional dependencies required
- Uses existing shadcn/ui components
- No environment variables needed
- Works with current database schema

## Conclusion

The Front Desk File Intake Form represents a **major upgrade** from the Excel-based system:

✅ **Better UX** - Clean, modern interface
✅ **Faster** - Guided workflow reduces time
✅ **Accurate** - Validation prevents errors
✅ **Scalable** - Database handles growth
✅ **Maintainable** - Clean, reusable code

This form is the **foundation** for future digital transformation of the Super Lawyer System.
