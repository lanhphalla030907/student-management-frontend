import { useState } from 'react'
import './honor-roll.css'
import type { HonorRollRecipient } from '../honor-roll-utils'
import type { HonorRollStudentDetail } from '../hooks/useHonorRollPhotos'

interface HonorRollBoardProps {
  recipients: HonorRollRecipient[]
  details: Map<number, HonorRollStudentDetail>
  academicYearName: string
  academicTermName: string | null
  className: string
  topN: number
  printDate: string
}

const SCHOOL_LOGO = '/school-branding/atb-school-logo.png'
const MOEYS_LOGO = '/school-branding/moeys-logo.png'

// Exact Vector Trophy SVG
const TrophySVG = () => (
  <svg viewBox="0 0 100 100" className="w-32 h-32 drop-shadow-xl">
    {/* Handles */}
    <path d="M20,30 C5,30 5,50 20,50 M80,30 C95,30 95,50 80,50" fill="none" stroke="#EAB308" strokeWidth="4" />
    {/* Cup */}
    <path d="M25,20 L75,20 L70,60 C70,70 60,80 50,80 C40,80 30,70 30,60 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" />
    {/* Stem */}
    <rect x="45" y="80" width="10" height="15" fill="#CA8A04" />
    {/* Base */}
    <rect x="30" y="95" width="40" height="5" rx="2" fill="#854D0E" />
    {/* Shield Graphic on Cup */}
    <path d="M45,35 L55,35 L55,45 C55,50 50,55 50,55 C50,55 45,50 45,45 Z" fill="#15803D" />
  </svg>
)

// Exact Vector Laurel Wreath SVG
const LaurelSVG = ({ rank }: { rank: number }) => (
  <svg viewBox="0 0 100 100" className={`absolute -top-12 w-24 h-24 ${rank === 1 ? 'scale-125 -top-16' : ''}`}>
    {/* Left Branch */}
    <path d="M50,90 C20,80 10,40 30,20" fill="none" stroke="#CA8A04" strokeWidth="2" />
    {/* Leaves Left */}
    {[30, 20, 30, 40, 50, 60, 70].map((y, i) => (
      <ellipse key={`l${i}`} cx={30 - (i * 2)} cy={y} rx="6" ry="3" fill="#15803D" transform={`rotate(${i * 15 - 30}, ${30 - (i * 2)}, ${y})`} />
    ))}
    {/* Right Branch */}
    <path d="M50,90 C80,80 90,40 70,20" fill="none" stroke="#CA8A04" strokeWidth="2" />
    {/* Leaves Right */}
    {[30, 20, 30, 40, 50, 60, 70].map((y, i) => (
      <ellipse key={`r${i}`} cx={70 + (i * 2)} cy={y} rx="6" ry="3" fill="#15803D" transform={`rotate(${i * -15 + 30}, ${70 + (i * 2)}, ${y})`} />
    ))}
  </svg>
)

function StudentPhoto({ name, photoUrl, sizeClass }: { name: string, photoUrl: string | null, sizeClass: string }) {
  const [failed, setFailed] = useState(false)
  if (photoUrl && !failed) {
    return <img alt={name} className={`${sizeClass} object-cover border-2 border-yellow-500 p-0.5 bg-white`} onError={() => setFailed(true)} src={photoUrl} />
  }
  return <div className={`${sizeClass} flex items-center justify-center bg-gray-100 text-2xl font-serif text-gray-400 border-2 border-yellow-500 p-0.5`}>{name.charAt(0)}</div>
}

export function HonorRollBoard({
  recipients,
  details,
  className,
  printDate,
}: HonorRollBoardProps) {

  // Podium shows one representative per distinct rank for the top 3 ranks.
  const podiumByRank = new Map<number, (typeof recipients)[number]>()
  for (const recipient of recipients) {
    if (recipient.rank <= 3 && !podiumByRank.has(recipient.rank)) {
      podiumByRank.set(recipient.rank, recipient)
    }
  }
  const rank1 = podiumByRank.get(1)
  const rank2 = podiumByRank.get(2)
  const rank3 = podiumByRank.get(3)

  // Everyone not on the podium (ranks 4+, plus any extra tied students at
  // ranks 1-3) is rendered in the grid below, so Top 1/3/5 and tied-cutoff
  // inclusion are all respected without hardcoding a maximum of 3.
  const podiumIds = new Set(
    [rank1, rank2, rank3]
      .filter((recipient): recipient is (typeof recipients)[number] =>
        Boolean(recipient),
      )
      .map((recipient) => recipient.studentId),
  )
  const remaining = recipients.filter(
    (recipient) => !podiumIds.has(recipient.studentId),
  )

  return (
    <div className="honor-roll-wrapper no-print">
      <section className="honor-roll-paper text-black">
        
        {/* Corner Ribbons */}
        <div className="corner-ribbon corner-tl" />
        <div className="corner-ribbon corner-tr" />
        <div className="corner-ribbon corner-bl" />
        <div className="corner-ribbon corner-br" />

        {/* Inner Frame */}
        <div className="honor-roll-frame" />

        {/* --- HEADER --- */}
        <div className="absolute top-[20mm] left-0 right-0 flex flex-col items-center">
          <h1 className="text-sm font-bold uppercase tracking-widest text-gray-800">Kingdom of Cambodia</h1>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mt-1">Nation Religion King</h2>
          
          <div className="w-full flex justify-between px-[20mm] mt-4">
            {/* Left Logo */}
            <div className="flex flex-col items-center w-32">
              <img src={SCHOOL_LOGO} alt="School" className="h-34 object-contain" />
            </div>
            
            {/* Center Title */}
            <div className="flex-1 flex flex-col items-center">
               <h3 className="text-4xl font-black text-green-700 uppercase tracking-widest font-serif drop-shadow-md">Honor Roll</h3>
               <p className="text-lg italic font-serif text-gray-700 mt-1">Outstanding Students</p>
               <p className="text-lg italic font-serif text-gray-700">of the month</p>
               <p className="text-2xl font-bold text-red-600 mt-1 font-serif">{className}</p>
            </div>

            {/* Right Logo */}
            <div className="flex flex-col items-center w-32">
              <img src={MOEYS_LOGO} alt="MoEYS" className="h-16 object-contain" />
              <p className="mt-1 text-[9px] font-bold text-blue-800 text-center leading-tight">Ministry of Education<br/>Youth and Sport</p>
            </div>
          </div>
        </div>

        {/* --- PODIUM (1, 2, 3) --- */}
        <div className="absolute top-[95mm] left-0 right-0 flex justify-center items-end gap-10">
          
          {/* Rank 2 */}
          {rank2 && (
            <div className="flex flex-col items-center pb-4 relative w-36">
              <LaurelSVG rank={2} />
              <div className="w-8 h-8 rounded-full bg-slate-400 text-white flex items-center justify-center font-bold text-lg border-2 border-white absolute -top-6 z-10">2</div>
              <StudentPhoto name={rank2.name} photoUrl={details.get(rank2.studentId)?.photoUrl ?? null} sizeClass="w-24 h-32" />
              <p className="mt-2 text-sm font-bold text-blue-700">{rank2.name}</p>
            </div>
          )}

          {/* Rank 1 */}
          {rank1 && (
            <div className="flex flex-col items-center relative z-20 w-44">
              <LaurelSVG rank={1} />
              <div className="w-10 h-10 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-xl border-2 border-white absolute -top-8 z-10">1</div>
              <StudentPhoto name={rank1.name} photoUrl={details.get(rank1.studentId)?.photoUrl ?? null} sizeClass="w-32 h-40" />
              <p className="mt-2 text-base font-bold text-blue-700">{rank1.name}</p>
            </div>
          )}

          {/* Rank 3 */}
          {rank3 && (
            <div className="flex flex-col items-center pb-4 relative w-36">
              <LaurelSVG rank={3} />
              <div className="w-8 h-8 rounded-full bg-amber-700 text-white flex items-center justify-center font-bold text-lg border-2 border-white absolute -top-6 z-10">3</div>
              <StudentPhoto name={rank3.name} photoUrl={details.get(rank3.studentId)?.photoUrl ?? null} sizeClass="w-24 h-32" />
              <p className="mt-2 text-sm font-bold text-blue-700">{rank3.name}</p>
            </div>
          )}
        </div>

        {/* --- ADDITIONAL RECIPIENTS (rank 4+, and extra tied students) --- */}
        {remaining.length > 0 && (
          <div className="absolute top-[138mm] left-[20mm] right-[20mm] grid grid-cols-3 gap-x-6 gap-y-3 justify-items-center">
            {remaining.map((recipient) => (
              <div key={recipient.studentId} className="flex flex-col items-center">
                <div className="relative">
                  <div className="w-12 h-12 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-sm border-2 border-white absolute -top-2 -left-2 z-10">
                    {recipient.rank}
                  </div>
                  <StudentPhoto
                    name={recipient.name}
                    photoUrl={details.get(recipient.studentId)?.photoUrl ?? null}
                    sizeClass="w-16 h-20"
                  />
                </div>
                <p className="mt-1 text-xs font-bold text-blue-700 text-center leading-tight">
                  {recipient.name}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* --- TROPHY --- */}
        <div className="absolute top-[170mm] left-1/2 -translate-x-1/2">
          <TrophySVG />
        </div>

        {/* --- SIGNATURES --- */}
        <div className="absolute bottom-[25mm] left-[25mm] right-[25mm] flex justify-between items-end">
          
          {/* Left Signature */}
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold mb-14">Seen and approved</p>
            <p className="text-[10px] font-bold text-blue-900 -mb-1">Director of English Program</p>
            <p className="text-[10px] font-bold text-blue-900 mb-8">Deputy Director</p>
            <div className="w-32 h-10 border-b border-gray-400 relative">
              {/* Stamp Placeholder */}
              <div className="absolute -top-10 -left-6 w-20 h-20 rounded-full border-4 border-red-600/30 flex items-center justify-center text-[8px] font-bold text-red-600/30 text-center transform -rotate-12">
                SCHOOL<br/>STAMP
              </div>
              {/* Signature */}
              <span className="absolute bottom-1 left-4 font-serif italic text-2xl text-blue-900">Darong</span>
            </div>
            <p className="mt-2 text-xs font-bold text-red-700 uppercase">Kren Darong</p>
          </div>

          {/* Center Date */}
          <div className="flex flex-col items-center pb-8">
             <p className="text-sm font-bold text-gray-800">Phnom Penh, {printDate}</p>
          </div>

          {/* Right Signature */}
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold mb-24">Class Teacher</p>
            <div className="w-32 h-10 border-b border-gray-400 relative">
               {/* Signature */}
               <span className="absolute bottom-1 left-4 font-serif italic text-2xl text-gray-800">Sokviet</span>
            </div>
            <p className="mt-2 text-xs font-bold text-gray-800 uppercase">Choeun Sokviet</p>
          </div>

        </div>

      </section>
    </div>
  )
}