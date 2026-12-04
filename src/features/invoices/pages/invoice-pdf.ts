import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'
import type { Payment } from '../../payments/types'
import type { Invoice } from '../types'

export function generateInvoicePDF(invoice: Invoice, payments: Payment[] = []) {
  const doc = new jsPDF()
  
  // Brand Colors
  const textColor: [number, number, number] = [15, 23, 42] // Tailwind Slate-900
  const mutedColor: [number, number, number] = [100, 116, 139] // Tailwind Slate-500

  // Helper function to format long dates safely (removes the 'T' and time part)
  const formatDate = (dateString: string | null) => {
    if (!dateString) return '—'
    if (dateString.includes('T')) {
      return dateString.split('T')[0]
    }
    return dateString
  }
  // 1. TOP HEADER (Logo, School Info, Contact)  
  // Placeholder Logo Box
  doc.setFillColor(100, 100, 100)
  doc.rect(14, 14, 16, 16, 'F')
  doc.setDrawColor(255, 255, 255)
  doc.line(16, 26, 22, 18)
  
  // School Name & Address
  doc.setDrawColor(0, 0, 0) // Reset to black
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('Happy Day Department', 34, 18)
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('45000 Pleasant Street', 34, 23)
  doc.text('Concord, NH 03301', 34, 27)

  // Contact Info (Right) - Adjusted margins and font size
  doc.setFontSize(8)
  doc.text('Phone: 555-555-5555', 190, 18, { align: 'right' })
  doc.text('Fax: 555-555-5555', 190, 22, { align: 'right' })
  doc.text('E-mail:', 190, 26, { align: 'right' })
  
  // Reduce font size slightly for the email so it fits perfectly
  doc.setFontSize(7.5)
  doc.text('someone@example.com', 190, 30, { align: 'right' })

  // Top Right Accent Bracket - Moved to the very edge (195) so it doesn't touch the text
  doc.setLineWidth(1.5)
  doc.line(195, 14, 200, 14)
  doc.line(200, 14, 200, 20)
  doc.setLineWidth(0.2) // Reset
  // 2. TITLE & BILL TO
  // Invoice Title
  doc.setFontSize(22)
  doc.setFont('helvetica', 'bold')
  doc.setTextColor(0, 0, 0)
  doc.text('Invoice', 14, 52)

  // Bill To Section
  doc.setFontSize(9)
  doc.text('Bill To:', 14, 60)
  
  // Use splitTextToSize to prevent long names from overlapping
  doc.setFontSize(10)
  const studentName = doc.splitTextToSize(invoice.student.name || 'Student Name', 80)
  doc.text(studentName, 14, 66)
  
  doc.setFont('helvetica', 'normal')
  doc.setFontSize(9)
  doc.text(invoice.class_group.name || 'Class Group', 14, 66 + (studentName.length * 4))

  // Student Meta
  doc.setFont('helvetica', 'bold')
  doc.text('NAME:', 14, 78)
  doc.setFont('helvetica', 'normal')
  doc.text(invoice.student.name || '—', 30, 78)
  
  doc.setFont('helvetica', 'bold')
  doc.text('SASID#:', 14, 84)
  doc.setFont('helvetica', 'normal')
  doc.text(`123456789`, 30, 84)

  // Invoice Details (Right Side)
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  doc.text('Invoice #:', 110, 66)
  doc.text('Invoice Date:', 110, 72)
  
  doc.setFont('helvetica', 'normal')
  doc.text(invoice.invoice_number, 145, 66)
  doc.text(formatDate(invoice.issued_at), 145, 72)
  // 3. FEE TABLE  
  const tableData = [
    [
      formatDate(invoice.issued_at), 
      formatDate(invoice.due_date), 
      invoice.fee_structure.name || 'Fee Structure',
      '1.00',
      invoice.total_amount,
      invoice.total_amount
    ]
  ]

  autoTable(doc, {
    startY: 95,
    head: [['Begin Service Date', 'End Service Date', 'Description', 'Quantity/Units', 'Unit Price', 'Total']],
    body: tableData,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      textColor: [0, 0, 0],
      lineColor: [0, 0, 0], // Hard black borders
      lineWidth: 0.5,
      fontSize: 9,
      cellPadding: 4,
      valign: 'middle',
    },
    headStyles: {
      fillColor: [255, 255, 255], // White background for classic look
      textColor: [0, 0, 0],
      fontStyle: 'bold',
      lineWidth: 0.5,
      lineColor: [0, 0, 0],
    },
    columnStyles: {
      0: { cellWidth: 30 },
      1: { cellWidth: 30 },
      2: { cellWidth: 'auto' }, // Pushes other columns to the right safely
      3: { cellWidth: 25, halign: 'center' },
      4: { cellWidth: 25, halign: 'right' },
      5: { cellWidth: 25, halign: 'right' },
    },
    margin: { left: 14, right: 14 }
  })
  // 4. SUMMARY BOX (Right Aligned)  
  // @ts-ignore
  const finalY = doc.lastAutoTable.finalY + 10
  
  // Draw Summary Grid (Black borders)
  doc.setLineWidth(0.5)
  doc.setDrawColor(0, 0, 0)
  doc.setTextColor(0, 0, 0)

  // -- Row 1: Total Invoice Amount --
  doc.rect(110, finalY, 85, 12) 
  doc.line(130, finalY, 130, finalY + 12) // Vertical divider
  
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  // Label (Left column)
  doc.text('TOTAL', 112, finalY + 4)
  doc.text('INVOICE', 112, finalY + 7)
  doc.text('AMOUNT', 112, finalY + 10)
  // Value (Right column)
  doc.setFontSize(10)
  doc.text(`${invoice.total_amount} ${invoice.currency}`, 193, finalY + 8, { align: 'right' })

  // -- Row 2: Payment/Credit Applied --
  doc.rect(110, finalY + 12, 85, 12)
  doc.line(130, finalY + 12, 130, finalY + 24)
  
  doc.setFontSize(9)
  doc.setFont('helvetica', 'normal')
  // Label
  doc.text('Payment/Credit', 112, finalY + 16)
  doc.text('Applied', 112, finalY + 20)
  // Value
  doc.setFontSize(10)
  doc.text(`${invoice.amount_paid} ${invoice.currency}`, 193, finalY + 20, { align: 'right' })

  // -- Row 3: TOTAL (Bottom line) --
  doc.rect(110, finalY + 24, 85, 12)
  doc.line(130, finalY + 24, 130, finalY + 36)
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  // Label
  doc.text('TOTAL', 112, finalY + 31)
  // Value (Highlighted)
  doc.text(`${invoice.outstanding_amount} ${invoice.currency}`, 193, finalY + 31, { align: 'right' })
  // 5. FOOTER NOTES
  doc.setFontSize(9)
  doc.setFont('helvetica', 'bold')
  doc.text('*If appropriate, please indicate', 14, finalY + 16)
  doc.text("'Individual' or 'Group'.", 14, finalY + 21)
  // 6. PAYMENT HISTORY
  if (payments.length > 0) {
    let py = finalY + 45
    
    // Check for page break before drawing payment history
    if (py > 250) {
      doc.addPage()
      py = 20
    }

    doc.setFontSize(11)
    doc.setFont('helvetica', 'bold')
    doc.text('Payment History', 14, py)

    const paymentData = payments.map(p => [
      `#${p.id}`,
      formatDate(p.paid_at),
      p.method.toUpperCase(),
      `${p.amount} ${p.currency}`
    ])

    autoTable(doc, {
      startY: py + 5,
      head: [['Payment ID', 'Date Paid', 'Method', 'Amount']],
      body: paymentData,
      theme: 'grid',
      styles: {
        textColor: [0, 0, 0],
        lineColor: [0, 0, 0],
        lineWidth: 0.5,
        fontSize: 9,
        cellPadding: 3,
      },
      headStyles: { 
        fillColor: [240, 240, 240], // Light gray header for historical data
        textColor: [0, 0, 0],
        fontStyle: 'bold'
      },
      margin: { left: 14, right: 14 }
    })
  }
  // 7. SAVE  
  doc.save(`Invoice-${invoice.invoice_number}.pdf`)
}