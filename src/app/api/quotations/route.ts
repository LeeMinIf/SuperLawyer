import { NextRequest } from "next/server"
import { query, insert, execute } from "@/lib/db"
import {
  successResponse,
  requireAuth,
  handleApiError,
} from "@/lib/api-utils"

// GET /api/quotations - List quotations with role-based filtering
// PIC Conveyancing/Litigation: Only see their own files' quotations
// Accounts/Admin/Manager: See all quotations
// Now supports multiple quotations per file via quotations table
export async function GET(req: NextRequest) {
  try {
    const session = await requireAuth()

    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)
    const userRole = session.user.role as string
    const userDepartment = session.user.department as string

    const { searchParams } = new URL(req.url)

    // Pagination
    const page = parseInt(searchParams.get('page') || '1')
    const limit = parseInt(searchParams.get('limit') || '20')
    const offset = (page - 1) * limit

    // Search
    const search = searchParams.get('search') || ''

    // Filters
    const status = searchParams.get('status') || ''
    const fileType = searchParams.get('fileType') || ''

    // Check if quotations table exists
    let useQuotationsTable = false
    try {
      await query('SELECT 1 FROM quotations LIMIT 1')
      useQuotationsTable = true
    } catch {
      useQuotationsTable = false
    }

    let quotations: any[] = []
    let total = 0

    if (useQuotationsTable) {
      // NEW FLOW: Query from quotations table (supports multiple quotations per file)
      let whereClause = 'WHERE q.companyId = ? AND q.deletedAt IS NULL AND f.deletedAt IS NULL'
      const params: any[] = [companyId]

      // Role-based filtering
      const isPIC = userRole === 'PIC'
      const isConveyancingOrLitigation = userDepartment === 'Conveyancing' || userDepartment === 'Litigation'

      if (isPIC && isConveyancingOrLitigation) {
        whereClause += ' AND f.picId = ?'
        params.push(userId)
      }

      // Search filter
      if (search) {
        whereClause += ` AND (
          f.refNumber LIKE ? OR
          q.quotationNumber LIKE ? OR
          c.name LIKE ? OR
          c.email LIKE ?
        )`
        const searchPattern = `%${search}%`
        params.push(searchPattern, searchPattern, searchPattern, searchPattern)
      }

      // Status filter
      if (status && status !== 'all') {
        whereClause += ' AND q.status = ?'
        params.push(status)
      }

      // File type filter
      if (fileType && fileType !== 'all') {
        whereClause += ' AND f.fileType = ?'
        params.push(fileType)
      }

      // Get total count
      const countResult = await query(`
        SELECT COUNT(*) as total
        FROM quotations q
        LEFT JOIN files f ON q.fileId = f.id
        LEFT JOIN clients c ON f.clientId = c.id
        ${whereClause}
      `, params)

      total = countResult[0]?.total || 0

      // Get quotations from quotations table
      quotations = await query(`
        SELECT
          q.id as quotationId,
          q.quotationNumber,
          q.purpose,
          q.legalFees,
          q.disbursement,
          q.reimbursement,
          q.sst,
          q.totalQuotation,
          q.status,
          q.validUntil,
          q.remarks,
          q.createdAt,
          f.id as fileId,
          f.refNumber,
          f.fileType,
          f.fileStatus,
          c.id as clientId,
          c.name as clientName,
          c.email as clientEmail,
          c.phone as clientPhone,
          pic.name as picName
        FROM quotations q
        LEFT JOIN files f ON q.fileId = f.id
        LEFT JOIN clients c ON f.clientId = c.id
        LEFT JOIN users pic ON f.picId = pic.id
        ${whereClause}
        ORDER BY q.createdAt DESC
        LIMIT ? OFFSET ?
      `, [...params, limit, offset])

      // Transform to match frontend format
      quotations = quotations.map((q: any) => ({
        id: q.quotationId,
        fileId: q.fileId,
        refNumber: q.refNumber || 'Draft File',
        clientName: q.clientName || 'Unknown Client',
        clientEmail: q.clientEmail || '',
        clientPhone: q.clientPhone || '',
        fileType: q.fileType,
        quotationNumber: q.quotationNumber || '',
        purpose: q.purpose || '',
        createdAt: q.createdAt,
        validUntil: q.validUntil,
        legalFees: parseFloat(q.legalFees) || 0,
        disbursement: parseFloat(q.disbursement) || 0,
        reimbursement: parseFloat(q.reimbursement) || 0,
        sst: parseFloat(q.sst) || 0,
        totalAmount: parseFloat(q.totalQuotation) || 0,
        status: q.status || 'Draft',
        picName: q.picName || ''
      }))

    } else {
      // LEGACY FLOW: Query from files table (single quotation per file)
      let whereClause = 'WHERE f.companyId = ? AND f.deletedAt IS NULL'
      const params: any[] = [companyId]

      const isPIC = userRole === 'PIC'
      const isConveyancingOrLitigation = userDepartment === 'Conveyancing' || userDepartment === 'Litigation'

      if (isPIC && isConveyancingOrLitigation) {
        whereClause += ' AND f.picId = ?'
        params.push(userId)
      }

      if (search) {
        whereClause += ` AND (
          f.refNumber LIKE ? OR
          f.quotationNumber LIKE ? OR
          c.name LIKE ? OR
          c.email LIKE ?
        )`
        const searchPattern = `%${search}%`
        params.push(searchPattern, searchPattern, searchPattern, searchPattern)
      }

      if (status && status !== 'all') {
        if (status === 'Draft') {
          whereClause += ' AND (f.quotationNumber IS NULL OR f.quotationNumber = "")'
        } else if (status === 'Sent') {
          whereClause += ' AND f.quotationNumber IS NOT NULL AND f.quotationNumber != "" AND (fin.balanceUnpaid > 0 OR fin.balanceUnpaid IS NULL)'
        } else if (status === 'Accepted') {
          whereClause += ' AND fin.paidToDate > 0'
        } else if (status === 'Expired') {
          whereClause += ' AND f.quotationNumber IS NOT NULL AND DATEDIFF(NOW(), f.dof) > 30 AND (fin.paidToDate IS NULL OR fin.paidToDate = 0)'
        }
      }

      if (fileType && fileType !== 'all') {
        whereClause += ' AND f.fileType = ?'
        params.push(fileType)
      }

      const countResult = await query(`
        SELECT COUNT(DISTINCT f.id) as total
        FROM files f
        LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
        LEFT JOIN clients c ON f.clientId = c.id
        ${whereClause}
      `, params)

      total = countResult[0]?.total || 0

      quotations = await query(`
        SELECT
          f.id as fileId,
          f.refNumber,
          f.fileType,
          f.fileStatus,
          f.quotationNumber,
          f.dof,
          f.createdAt,
          c.id as clientId,
          c.name as clientName,
          c.email as clientEmail,
          c.phone as clientPhone,
          fin.id as financialId,
          fin.legalFees,
          fin.subsidiaryFees,
          fin.disbursement,
          fin.sst,
          fin.stampDuty,
          fin.totalQuotation,
          fin.paidToDate,
          fin.balanceUnpaid,
          fin.statusPayment,
          pic.name as picName
        FROM files f
        LEFT JOIN financials fin ON fin.fileId = f.id AND fin.deletedAt IS NULL
        LEFT JOIN clients c ON f.clientId = c.id
        LEFT JOIN users pic ON f.picId = pic.id
        ${whereClause}
        ORDER BY f.createdAt DESC
        LIMIT ? OFFSET ?
      `, [...params, limit, offset])

      // Transform data to match frontend expectations (LEGACY)
      quotations = quotations.map((q: any) => {
        // Calculate total amount
        const legalFees = parseFloat(q.legalFees) || 0
        const disbursement = parseFloat(q.disbursement) || 0
        const sst = parseFloat(q.sst) || 0
        const stampDuty = parseFloat(q.stampDuty) || 0
        const totalAmount = q.totalQuotation ? parseFloat(q.totalQuotation) : (legalFees + disbursement + sst + stampDuty)

        // Determine status
        let status = 'Draft'
        if (q.quotationNumber && q.quotationNumber !== '') {
          if (q.paidToDate && parseFloat(q.paidToDate) > 0) {
            status = 'Accepted'
          } else if (q.dof) {
            const dof = new Date(q.dof)
            const now = new Date()
            const diffDays = Math.floor((now.getTime() - dof.getTime()) / (1000 * 60 * 60 * 24))
            if (diffDays > 30 && (!q.paidToDate || parseFloat(q.paidToDate) === 0)) {
              status = 'Expired'
            } else {
              status = 'Sent'
            }
          } else {
            status = 'Sent'
          }
        }

        // Calculate validUntil (30 days from creation)
        let validUntil = null
        if (q.createdAt) {
          const created = new Date(q.createdAt)
          validUntil = new Date(created.getTime() + 30 * 24 * 60 * 60 * 1000).toISOString()
        }

        return {
          id: q.financialId || q.fileId,
          fileId: q.fileId,
          refNumber: q.refNumber,
          clientName: q.clientName || 'Unknown Client',
          clientEmail: q.clientEmail || '',
          clientPhone: q.clientPhone || '',
          fileType: q.fileType,
          quotationNumber: q.quotationNumber || '',
          purpose: '',
          createdAt: q.createdAt,
          validUntil,
          legalFees: parseFloat(q.legalFees) || 0,
          subsidiaryFees: parseFloat(q.subsidiaryFees) || 0,
          disbursement: parseFloat(q.disbursement) || 0,
          sst: parseFloat(q.sst) || 0,
          stampDuty: parseFloat(q.stampDuty) || 0,
          totalAmount,
          paidToDate: parseFloat(q.paidToDate) || 0,
          balanceUnpaid: parseFloat(q.balanceUnpaid) || 0,
          statusPayment: q.statusPayment,
          status,
          picName: q.picName || ''
        }
      })
    }

    // Calculate stats (works for both flows)
    const draftCount = quotations.filter((q: any) => q.status === 'Draft').length
    const sentCount = quotations.filter((q: any) => q.status === 'Sent').length
    const acceptedCount = quotations.filter((q: any) => q.status === 'Accepted').length
    const totalValue = quotations.reduce((sum: number, q: any) => sum + (q.totalAmount || 0), 0)

    // Get unique file types for filter dropdown
    const fileTypesResult = await query(`
      SELECT DISTINCT fileType
      FROM files
      WHERE companyId = ? AND fileType IS NOT NULL AND fileType != '' AND deletedAt IS NULL
      ORDER BY fileType
    `, [companyId])

    return successResponse({
      quotations,
      stats: {
        draftCount,
        sentCount,
        acceptedCount,
        totalValue
      },
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit)
      },
      filters: {
        fileTypes: fileTypesResult.map((ft: any) => ft.fileType)
      }
    })

  } catch (error: any) {
    return handleApiError(error)
  }
}

// POST /api/quotations - Create new quotation with bill items
// Now supports multiple quotations per file
export async function POST(req: NextRequest) {
  try {
    const session = await requireAuth()
    const companyId = parseInt(session.user.companyId as string)
    const userId = parseInt(session.user.id as string)

    const body = await req.json()
    const {
      fileId,
      items,
      legalFees,
      disbursement,
      reimbursement,
      sst,
      totalQuotation,
      remarks,
      purpose, // Optional: e.g. "Vendor", "Purchaser", "P&V"
      // New client / draft file fields
      createDraftFile,
      clientName,
      clientPhone,
      clientEmail,
      fileType
    } = body

    let actualFileId = fileId

    // Handle draft file creation for new clients
    if (createDraftFile) {
      if (!clientName) {
        return successResponse(null, 'Client name is required')
      }
      if (!fileType) {
        return successResponse(null, 'File type is required')
      }

      // Create client first
      const clientResult = await insert(
        `INSERT INTO clients (name, phone, email, companyId, createdAt, updatedAt)
         VALUES (?, ?, ?, ?, NOW(), NOW())`,
        [clientName, clientPhone || null, clientEmail || null, companyId]
      )
      const newClientId = clientResult

      // Create draft file (no refNumber yet - will be assigned by Front Desk)
      const draftFileResult = await insert(
        `INSERT INTO files (
          clientId, companyId, fileType, fileStatus, department,
          picId, dof, createdAt, updatedAt
        ) VALUES (?, ?, ?, 'Draft', 'Conveyancing', ?, NOW(), NOW(), NOW())`,
        [newClientId, companyId, fileType, userId]
      )
      actualFileId = draftFileResult
    } else {
      if (!fileId) {
        return successResponse(null, 'File ID is required')
      }
    }

    // Verify file belongs to this company
    const file = await query(
      'SELECT id, refNumber, quotationNumber FROM files WHERE id = ? AND companyId = ? AND deletedAt IS NULL',
      [actualFileId, companyId]
    )

    if (!file || file.length === 0) {
      return successResponse(null, 'File not found')
    }

    const isDraftFile = file[0].refNumber === null || file[0].refNumber === ''

    // Check if quotations table exists (for backward compatibility)
    let useQuotationsTable = false
    try {
      await query('SELECT 1 FROM quotations LIMIT 1')
      useQuotationsTable = true
    } catch {
      // Table doesn't exist, use legacy mode
      useQuotationsTable = false
    }

    let quotationNumber: string
    let quotationId: number | null = null

    if (useQuotationsTable) {
      // NEW FLOW: Create entry in quotations table
      // Generate unique quotation number
      const year = new Date().getFullYear()
      const countResult = await query(
        'SELECT COUNT(*) as count FROM quotations WHERE companyId = ? AND YEAR(createdAt) = ?',
        [companyId, year]
      )
      const sequence = (countResult[0]?.count || 0) + 1
      quotationNumber = `QUO-${year}-${String(sequence).padStart(4, '0')}`

      // Calculate valid until (30 days from now)
      const validUntil = new Date()
      validUntil.setDate(validUntil.getDate() + 30)

      // Create quotation record
      quotationId = await insert(
        `INSERT INTO quotations (
          fileId, quotationNumber, purpose, legalFees, disbursement, reimbursement,
          sst, totalQuotation, status, validUntil, remarks, companyId, createdBy,
          createdAt, updatedAt
        ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, 'Draft', ?, ?, ?, ?, NOW(), NOW())`,
        [
          actualFileId,
          quotationNumber,
          purpose || null,
          legalFees || 0,
          disbursement || 0,
          reimbursement || 0,
          sst || 0,
          totalQuotation || 0,
          validUntil.toISOString().split('T')[0],
          remarks || null,
          companyId,
          userId
        ]
      )

      // Update file's quotationNumber with the latest one (for display purposes)
      await execute(
        'UPDATE files SET quotationNumber = ? WHERE id = ?',
        [quotationNumber, actualFileId]
      )

      // Insert quotation items linked to this quotation
      if (items && Array.isArray(items) && items.length > 0) {
        for (const item of items) {
          await insert(
            `INSERT INTO quotation_items (
              fileId, quotationId, accountItemId, itemCode, name, description, billItemType,
              quantity, unitPrice, amount, taxRate, taxAmount, totalAmount,
              measurement, sortOrder, companyId, createdBy, createdAt, updatedAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [
              actualFileId,
              quotationId,
              item.accountItemId,
              item.itemCode,
              item.name,
              item.description || null,
              item.billItemType,
              item.quantity,
              item.unitPrice,
              item.amount,
              item.taxRate,
              item.taxAmount,
              item.totalAmount,
              item.measurement,
              item.sortOrder || 0,
              companyId,
              userId
            ]
          )
        }
      }

    } else {
      // LEGACY FLOW: Use financials table (single quotation per file)
      quotationNumber = file[0].quotationNumber

      if (!quotationNumber && !isDraftFile) {
        const year = new Date().getFullYear()
        const countResult = await query(
          'SELECT COUNT(*) as count FROM files WHERE companyId = ? AND quotationNumber IS NOT NULL AND YEAR(createdAt) = ?',
          [companyId, year]
        )
        const sequence = (countResult[0]?.count || 0) + 1
        quotationNumber = `QUO-${year}-${String(sequence).padStart(4, '0')}`

        await execute(
          'UPDATE files SET quotationNumber = ? WHERE id = ?',
          [quotationNumber, actualFileId]
        )
      }

      // Check if financial record exists
      const existingFinancial = await query(
        'SELECT id FROM financials WHERE fileId = ? AND deletedAt IS NULL',
        [actualFileId]
      )

      if (existingFinancial && existingFinancial.length > 0) {
        await execute(
          `UPDATE financials SET
            legalFees = ?,
            disbursement = ?,
            sst = ?,
            totalQuotation = ?,
            balanceUnpaid = ?,
            updatedAt = NOW()
          WHERE fileId = ?`,
          [legalFees, disbursement, sst, totalQuotation, totalQuotation, actualFileId]
        )
      } else {
        await insert(
          `INSERT INTO financials (fileId, companyId, legalFees, disbursement, sst, totalQuotation, balanceUnpaid, paidToDate, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())`,
          [actualFileId, companyId, legalFees, disbursement, sst, totalQuotation, totalQuotation]
        )
      }

      // Delete existing and insert new items (legacy behavior)
      if (items && Array.isArray(items) && items.length > 0) {
        await execute(
          'DELETE FROM quotation_items WHERE fileId = ?',
          [actualFileId]
        )

        for (const item of items) {
          await insert(
            `INSERT INTO quotation_items (
              fileId, accountItemId, itemCode, name, description, billItemType,
              quantity, unitPrice, amount, taxRate, taxAmount, totalAmount,
              measurement, sortOrder, companyId, createdBy, createdAt, updatedAt
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, NOW(), NOW())`,
            [
              actualFileId,
              item.accountItemId,
              item.itemCode,
              item.name,
              item.description || null,
              item.billItemType,
              item.quantity,
              item.unitPrice,
              item.amount,
              item.taxRate,
              item.taxAmount,
              item.totalAmount,
              item.measurement,
              item.sortOrder || 0,
              companyId,
              userId
            ]
          )
        }
      }
    }

    // Also update/create financials for summary (even with new quotations table)
    // This ensures backward compatibility for file details page
    const existingFinancial = await query(
      'SELECT id, totalQuotation, paidToDate FROM financials WHERE fileId = ? AND deletedAt IS NULL',
      [actualFileId]
    )

    if (useQuotationsTable) {
      // NEW FLOW: Recalculate totals from all quotations in quotations table
      const quotationTotals = await query(
        `SELECT
          COALESCE(SUM(legalFees), 0) as totalLegalFees,
          COALESCE(SUM(disbursement), 0) as totalDisbursement,
          COALESCE(SUM(sst), 0) as totalSst,
          COALESCE(SUM(totalQuotation), 0) as grandTotal
        FROM quotations
        WHERE fileId = ? AND deletedAt IS NULL`,
        [actualFileId]
      )

      const totals = quotationTotals[0] || { totalLegalFees: 0, totalDisbursement: 0, totalSst: 0, grandTotal: 0 }
      const grandTotal = parseFloat(totals.grandTotal) || 0
      const paidToDate = existingFinancial?.[0]?.paidToDate ? parseFloat(existingFinancial[0].paidToDate) : 0
      const balanceUnpaid = grandTotal - paidToDate

      if (existingFinancial && existingFinancial.length > 0) {
        await execute(
          `UPDATE financials SET
            legalFees = ?,
            disbursement = ?,
            sst = ?,
            totalQuotation = ?,
            balanceUnpaid = ?,
            updatedAt = NOW()
          WHERE fileId = ?`,
          [
            parseFloat(totals.totalLegalFees) || 0,
            parseFloat(totals.totalDisbursement) || 0,
            parseFloat(totals.totalSst) || 0,
            grandTotal,
            balanceUnpaid,
            actualFileId
          ]
        )
      } else {
        await insert(
          `INSERT INTO financials (fileId, companyId, legalFees, disbursement, sst, totalQuotation, balanceUnpaid, paidToDate, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())`,
          [
            actualFileId,
            companyId,
            parseFloat(totals.totalLegalFees) || 0,
            parseFloat(totals.totalDisbursement) || 0,
            parseFloat(totals.totalSst) || 0,
            grandTotal,
            grandTotal
          ]
        )
      }
    } else {
      // LEGACY FLOW: Add to existing total
      if (existingFinancial && existingFinancial.length > 0) {
        const newTotal = parseFloat(existingFinancial[0].totalQuotation || 0) + parseFloat(totalQuotation || 0)
        await execute(
          `UPDATE financials SET
            legalFees = legalFees + ?,
            disbursement = disbursement + ?,
            sst = sst + ?,
            totalQuotation = ?,
            balanceUnpaid = ?,
            updatedAt = NOW()
          WHERE fileId = ?`,
          [legalFees || 0, disbursement || 0, sst || 0, newTotal, newTotal, actualFileId]
        )
      } else {
        await insert(
          `INSERT INTO financials (fileId, companyId, legalFees, disbursement, sst, totalQuotation, balanceUnpaid, paidToDate, createdAt, updatedAt)
           VALUES (?, ?, ?, ?, ?, ?, ?, 0, NOW(), NOW())`,
          [actualFileId, companyId, legalFees || 0, disbursement || 0, sst || 0, totalQuotation || 0, totalQuotation || 0]
        )
      }
    }

    return successResponse({
      fileId: actualFileId,
      quotationId,
      quotationNumber: quotationNumber || null,
      totalQuotation,
      itemCount: items?.length || 0,
      isDraft: createDraftFile || false
    }, createDraftFile ? 'Draft quotation created successfully' : 'Quotation created successfully')

  } catch (error: any) {
    return handleApiError(error)
  }
}
