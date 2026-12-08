import jsPDF from 'jspdf'
import type { HonorRollRecipient } from '../honor-roll-utils'
import type { HonorRollStudentDetail } from '../hooks/useHonorRollPhotos'

// ONLY export the function, NOT the types
export async function generateHonorRollPDF(
  recipients: HonorRollRecipient[],
  details: Map<number, HonorRollStudentDetail>,
  className: string,
  printDate: string,
  schoolLogoUrl: string,
  moeysLogoUrl: string
) {
  const doc = new jsPDF('p', 'mm', 'a4')
  // ... (rest of the PDF generation code is exactly the same as before)
  const pageWidth = 210
  const pageHeight = 297
  const centerX = pageWidth / 2

  const green = [21, 128, 61]
  const dark = [17, 24, 39]
  const red = [220, 38, 38]
  const blue = [30, 64, 175]
  const gold = [202, 138, 4]

  const getBase64ImageFromUrl = async (imageUrl: string) => {
    try {
      const res = await fetch(imageUrl)
      const blob = await res.blob()
      return new Promise<string>((resolve, reject) => {
        const reader = new FileReader()
        reader.onloadend = () => resolve(reader.result as string)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })
    } catch (e) {
      return null
    }
  }

  // BORDERS & CORNERS
  doc.setDrawColor(green[0], green[1], green[2])
  doc.setLineWidth(2)
  doc.rect(5, 5, pageWidth - 10, pageHeight - 10)
  doc.setLineWidth(0.5)
  doc.rect(8, 8, pageWidth - 16, pageHeight - 16)
  doc.setFillColor(green[0], green[1], green[2])
  doc.triangle(5, 5, 45, 5, 5, 45, 'F')
  doc.triangle(205, 5, 205, 45, 165, 5, 'F')
  doc.triangle(5, 292, 45, 292, 5, 252, 'F')
  doc.triangle(205, 292, 205, 252, 165, 292, 'F')

  // HEADER
  doc.setTextColor(dark[0], dark[1], dark[2])
  doc.setFontSize(12)
  doc.setFont('times', 'bold')
  doc.text('KINGDOM OF CAMBODIA', centerX, 18, { align: 'center' })
  doc.setFontSize(10)
  doc.text('NATION RELIGION KING', centerX, 24, { align: 'center' })

  const schoolBase64 = await getBase64ImageFromUrl(schoolLogoUrl)
  const moeysBase64 = await getBase64ImageFromUrl(moeysLogoUrl)
  if (schoolBase64) doc.addImage(schoolBase64, 'PNG', 20, 30, 25, 25)
  if (moeysBase64) doc.addImage(moeysBase64, 'PNG', 165, 30, 25, 25)

  doc.setTextColor(green[0], green[1], green[2])
  doc.setFontSize(38)
  doc.setFont('times', 'bold')
  doc.text('HONOR ROLL', centerX, 48, { align: 'center' })
  doc.setTextColor(dark[0], dark[1], dark[2])
  doc.setFontSize(16)
  doc.setFont('times', 'italic')
  doc.text('Outstanding Students', centerX, 58, { align: 'center' })
  doc.text('of the month', centerX, 66, { align: 'center' })
  doc.setTextColor(red[0], red[1], red[2])
  doc.setFontSize(24)
  doc.setFont('times', 'bold')
  doc.text(className, centerX, 80, { align: 'center' })

  // PODIUM
  const podiumIds = new Set<number>()
  const drawStudent = async (x: number, y: number, rank: number, recipient: HonorRollRecipient | undefined, size: 'large' | 'small') => {
    if (!recipient) return
    podiumIds.add(recipient.studentId)
    const w = size === 'large' ? 35 : 25
    const h = size === 'large' ? 45 : 35
    const photoX = x - w / 2
    const photoY = y
    doc.setDrawColor(gold[0], gold[1], gold[2])
    doc.setLineWidth(1.5)
    doc.rect(photoX - 1, photoY - 1, w + 2, h + 2)
    const detail = details.get(recipient.studentId)
    if (detail?.photoUrl) {
      const base64 = await getBase64ImageFromUrl(detail.photoUrl)
      if (base64) doc.addImage(base64, 'JPEG', photoX, photoY, w, h)
      else { doc.setFillColor(240, 240, 240); doc.rect(photoX, photoY, w, h, 'F') }
    } else { doc.setFillColor(240, 240, 240); doc.rect(photoX, photoY, w, h, 'F') }
    const r = size === 'large' ? 6 : 5
    const badgeY = photoY - r
    doc.setFillColor(rank === 1 ? 234 : rank === 2 ? 148 : 180, rank === 1 ? 179 : rank === 2 ? 163 : 83, rank === 1 ? 8 : rank === 2 ? 184 : 9)
    doc.circle(x, badgeY, r, 'F')
    doc.setDrawColor(255, 255, 255)
    doc.setLineWidth(0.5)
    doc.circle(x, badgeY, r, 'S')
    doc.setTextColor(255, 255, 255)
    doc.setFontSize(size === 'large' ? 14 : 12)
    doc.setFont('helvetica', 'bold')
    doc.text(String(rank), x, badgeY + (size === 'large' ? 2 : 1.5), { align: 'center' })
    doc.setTextColor(blue[0], blue[1], blue[2])
    doc.setFontSize(size === 'large' ? 12 : 10)
    doc.text(recipient.name, x, photoY + h + 6, { align: 'center' })
  }

  await drawStudent(centerX - 45, 105, 2, recipients.find(r => r.rank === 2), 'small')
  await drawStudent(centerX + 45, 105, 3, recipients.find(r => r.rank === 3), 'small')
  await drawStudent(centerX, 95, 1, recipients.find(r => r.rank === 1), 'large')

  // TROPHY
  const trophyY = 160
  doc.setFillColor(253, 224, 71)
  doc.setDrawColor(gold[0], gold[1], gold[2])
  doc.setLineWidth(1)
  doc.ellipse(centerX, trophyY, 12, 8, 'FD')
  doc.rect(centerX - 12, trophyY, 24, 10, 'FD')
  doc.rect(centerX - 2, trophyY + 10, 4, 10, 'F')
  doc.rect(centerX - 10, trophyY + 20, 20, 4, 'FD')

  // EXTRA STUDENTS
  const remaining = recipients.filter(r => !podiumIds.has(r.studentId))
  if (remaining.length > 0) {
    const startX = centerX - ((remaining.length - 1) * 30) / 2
    const extraY = 200
    for (let i = 0; i < remaining.length; i++) {
      const student = remaining[i]
      const x = startX + i * 30
      doc.setDrawColor(gold[0], gold[1], gold[2])
      doc.setLineWidth(1)
      doc.rect(x - 10, extraY, 20, 25)
      const detail = details.get(student.studentId)
      if (detail?.photoUrl) {
        const base64 = await getBase64ImageFromUrl(detail.photoUrl)
        if (base64) doc.addImage(base64, 'JPEG', x - 10, extraY, 20, 25)
        else { doc.setFillColor(240, 240, 240); doc.rect(x - 10, extraY, 20, 25, 'F') }
      } else { doc.setFillColor(240, 240, 240); doc.rect(x - 10, extraY, 20, 25, 'F') }
      doc.setFillColor(234, 179, 8)
      doc.circle(x - 8, extraY, 3, 'F')
      doc.setTextColor(255, 255, 255)
      doc.setFontSize(8)
      doc.text(String(student.rank), x - 8, extraY + 1, { align: 'center' })
      doc.setTextColor(blue[0], blue[1], blue[2])
      doc.setFontSize(8)
      doc.text(student.name, x, extraY + 30, { align: 'center' })
    }
  }

  // SIGNATURES
  const sigY = 250
  doc.setTextColor(dark[0], dark[1], dark[2])
  doc.setFontSize(10)
  doc.setFont('times', 'bold')
  doc.text('Seen and approved', 30, sigY)
  doc.setDrawColor(150, 150, 150)
  doc.line(20, sigY + 20, 70, sigY + 20)
  doc.setFontSize(10)
  doc.text('Kren Darong', 45, sigY + 25, { align: 'center' })
  doc.setFontSize(8)
  doc.setTextColor(red[0], red[1], red[2])
  doc.text('Director', 45, sigY + 30, { align: 'center' })
  doc.setTextColor(dark[0], dark[1], dark[2])
  doc.setFontSize(10)
  doc.text('Class Teacher', 155, sigY)
  doc.setDrawColor(150, 150, 150)
  doc.line(135, sigY + 20, 185, sigY + 20)
  doc.setFontSize(10)
  doc.text('Choeun Sokviet', 160, sigY + 25, { align: 'center' })
  doc.setFontSize(10)
  doc.text(`Phnom Penh, ${printDate}`, centerX, sigY + 15, { align: 'center' })

  doc.save(`Honor_Roll_${className}.pdf`)
}