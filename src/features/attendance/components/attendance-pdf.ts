import jsPDF from 'jspdf'
import autoTable from 'jspdf-autotable'

interface PDFMonthlySummary {
  month: string
  class_group: { name: string; code: string }
  summary: {
    total_records: number
    attendance_percentage: number
    present_count?: number
    absent_count?: number
  }
  daily_breakdown: any[]
}

interface PDFDailyRow {
  date: string
  hasRecords: boolean
  present: number
  absent: number
  late: number
  excused: number
  total_records: number
}

export function generateMonthlyAttendancePDF(
  summary: PDFMonthlySummary,
  monthLabel: string,
  year: string,
  dailyBreakdown: PDFDailyRow[]
) {
  const doc = new jsPDF()

  // Strict Professional Colors
  const black: [number, number, number] = [0, 0, 0]
  const darkGray: [number, number, number] = [51, 51, 51]
  const lightGray: [number, number, number] = [240, 240, 240]
  
  doc.setTextColor(black[0], black[1], black[2])
  doc.setDrawColor(black[0], black[1], black[2])

  // ==========================================
  // 1. OFFICIAL HEADER
  // ==========================================
  
  // Top Border Line
  doc.setLineWidth(1.5)
  doc.line(14, 15, 196, 15)
  doc.setLineWidth(0.2)

  // School Name
  doc.setFontSize(16)
  doc.setFont('times', 'bold')
  doc.text('SCHOOL MANAGEMENT SYSTEM', 105, 25, { align: 'center' })

  // Report Title
  doc.setFontSize(12)
  doc.setFont('helvetica', 'bold')
  doc.text('MONTHLY ATTENDANCE REPORT', 105, 33, { align: 'center' })

  doc.setFont('helvetica', 'normal')
  doc.setFontSize(10)
  doc.text('Official Student Record', 105, 38, { align: 'center' })

  // Bottom Border Line of Header
  doc.setLineWidth(0.5)
  doc.line(14, 42, 196, 42)
  doc.setLineWidth(0.2)

  // ==========================================
  // 2. REPORT METADATA (Two Columns)
  // ==========================================
  
  let yPos = 52
  
  doc.setFontSize(10)
  doc.setFont('helvetica', 'bold')
  
  // Left Column
  doc.text('CLASS GROUP:', 14, yPos)
  doc.text('REPORTING PERIOD:', 14, yPos + 7)
  doc.text('GENERATED ON:', 14, yPos + 14)

  doc.setFont('helvetica', 'normal')
  doc.text(`${summary.class_group.name} (${summary.class_group.code})`, 50, yPos)
  doc.text(`${monthLabel} ${year}`, 50, yPos + 7)
  doc.text(new Date().toLocaleDateString(), 50, yPos + 14)

  // Right Column
  doc.setFont('helvetica', 'bold')
  doc.text('TOTAL RECORDS:', 120, yPos)
  doc.text('ATTENDANCE RATE:', 120, yPos + 7)
  doc.text('TOTAL PRESENT:', 120, yPos + 14)
  
  doc.setFont('helvetica', 'normal')
  doc.text(String(summary.summary.total_records), 160, yPos)
  doc.text(`${summary.summary.attendance_percentage}%`, 160, yPos + 7)
  doc.text(String(summary.summary.present_count || 0), 160, yPos + 14)

  // ==========================================
  // 3. DAILY BREAKDOWN TABLE
  // ==========================================
  
  yPos += 22
  doc.setFontSize(11)
  doc.setFont('helvetica', 'bold')
  doc.text('Daily Attendance Breakdown', 14, yPos)
  
  doc.setLineWidth(0.5)
  doc.line(14, yPos + 2, 196, yPos + 2)
  doc.setLineWidth(0.2)

  const tableData = dailyBreakdown.map((row) => [
    row.date,
    row.hasRecords ? 'Recorded' : 'No records',
    row.hasRecords ? String(row.present) : '—',
    row.hasRecords ? String(row.absent) : '—',
    row.hasRecords ? String(row.late) : '—',
    row.hasRecords ? String(row.excused) : '—',
    row.hasRecords ? String(row.total_records) : '—',
  ])

  autoTable(doc, {
    startY: yPos + 6,
    head: [['Date', 'Status', 'Present', 'Absent', 'Late', 'Excused', 'Total']],
    body: tableData,
    theme: 'grid',
    styles: {
      font: 'helvetica',
      fontSize: 9,
      cellPadding: 4,
      lineColor: black,
      lineWidth: 0.1,
      textColor: black,
      valign: 'middle',
    },
    headStyles: {
      fillColor: lightGray,
      textColor: black,
      fontStyle: 'bold',
      halign: 'center',
    },
    columnStyles: {
      0: { halign: 'left' }, // Date left aligned
      1: { halign: 'center' },
      2: { halign: 'center' },
      3: { halign: 'center' },
      4: { halign: 'center' },
      5: { halign: 'center' },
      6: { halign: 'right', fontStyle: 'bold' }, // Total right aligned
    },
    margin: { left: 14, right: 14 },
  })

  // ==========================================
  // 4. SIGNATURE & FOOTER
  // ==========================================
  
  // @ts-ignore
  let finalY = doc.lastAutoTable.finalY + 20

  // Check if we need a new page for signatures
  if (finalY > 250) {
    doc.addPage()
    finalY = 20
  }

  // Signature Blocks
  doc.setFontSize(10)
  doc.setFont('helvetica', 'normal')
  
  // Line 1
  doc.line(14, finalY + 15, 80, finalY + 15)
  doc.text('Class Teacher Signature', 14, finalY + 20)
  doc.text('Date: ______________________', 14, finalY + 25)

  // Line 2
  doc.line(120, finalY + 15, 196, finalY + 15)
  doc.text('Principal / Admin Signature', 120, finalY + 20)
  doc.text('Date: ______________________', 120, finalY + 25)

  // Footer Border
  doc.setLineWidth(1)
  doc.line(14, 280, 196, 280)
  doc.setLineWidth(0.2)

  doc.setFontSize(8)
  doc.setTextColor(darkGray[0], darkGray[1], darkGray[2])
  doc.setFont('helvetica', 'normal')
  
  doc.text(
    `Official System Document • Generated on ${new Date().toLocaleString()}`,
    14,
    287
  )
  
  // Save
  const fileName = `Attendance_${summary.class_group.code}_${monthLabel}_${year}.pdf`
  doc.save(fileName)
}