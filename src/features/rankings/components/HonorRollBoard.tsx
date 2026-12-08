import { useState } from 'react'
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

const TrophySVG = () => (
  <svg viewBox="0 0 100 100" className="w-24 h-24 drop-shadow-md">
    <path d="M20,30 C5,30 5,50 20,50 M80,30 C95,30 95,50 80,50" fill="none" stroke="#EAB308" strokeWidth="4" />
    <path d="M25,20 L75,20 L70,60 C70,70 60,80 50,80 C40,80 30,70 30,60 Z" fill="#FDE047" stroke="#CA8A04" strokeWidth="3" />
    <rect x="45" y="80" width="10" height="15" fill="#CA8A04" />
    <rect x="30" y="95" width="40" height="5" rx="2" fill="#854D0E" />
    <path d="M45,35 L55,35 L55,45 C55,50 50,55 50,55 C50,55 45,50 45,45 Z" fill="#15803D" />
  </svg>
)

const LaurelSVG = ({ rank }: { rank: number }) => (
  <svg viewBox="0 0 100 100" className={`absolute -top-10 w-20 h-20 ${rank === 1 ? 'scale-110 -top-12' : ''}`}>
    <path d="M50,90 C20,80 10,40 30,20" fill="none" stroke="#CA8A04" strokeWidth="2" />
    {[30, 20, 30, 40, 50, 60, 70].map((y, i) => (
      <ellipse key={`l${i}`} cx={30 - (i * 2)} cy={y} rx="6" ry="3" fill="#15803D" transform={`rotate(${i * 15 - 30}, ${30 - (i * 2)}, ${y})`} />
    ))}
    <path d="M50,90 C80,80 90,40 70,20" fill="none" stroke="#CA8A04" strokeWidth="2" />
    {[30, 20, 30, 40, 50, 60, 70].map((y, i) => (
      <ellipse key={`r${i}`} cx={70 + (i * 2)} cy={y} rx="6" ry="3" fill="#15803D" transform={`rotate(${i * -15 + 30}, ${70 + (i * 2)}, ${y})`} />
    ))}
  </svg>
)

function StudentPhoto({ name, photoUrl, sizeClass }: { name: string, photoUrl: string | null, sizeClass: string }) {
  const [failed, setFailed] = useState(false)
  if (photoUrl && !failed) {
    return <img alt={name} className={`${sizeClass} object-cover border-2 border-yellow-500 p-0.5 bg-white shadow-sm`} onError={() => setFailed(true)} src={photoUrl} />
  }
  return <div className={`${sizeClass} flex items-center justify-center bg-gray-100 text-xl font-serif text-gray-400 border-2 border-yellow-500 p-0.5 shadow-sm`}>{name.charAt(0)}</div>
}

export function HonorRollBoard({
  recipients,
  details,
  className,
  printDate,
}: HonorRollBoardProps) {
  const podiumByRank = new Map<number, (typeof recipients)[number]>()
  for (const recipient of recipients) {
    if (recipient.rank <= 3 && !podiumByRank.has(recipient.rank)) {
      podiumByRank.set(recipient.rank, recipient)
    }
  }
  const rank1 = podiumByRank.get(1)
  const rank2 = podiumByRank.get(2)
  const rank3 = podiumByRank.get(3)

  const podiumIds = new Set(
    [rank1, rank2, rank3]
      .filter((recipient): recipient is (typeof recipients)[number] => Boolean(recipient))
      .map((recipient) => recipient.studentId),
  )
  const remaining = recipients.filter((recipient) => !podiumIds.has(recipient.studentId))

  return (
    <div className="mx-auto max-w-4xl bg-white border-4 border-green-700 p-8 shadow-xl">
      
      {/* Inner Frame */}
      <div className="border border-green-700 p-8 flex flex-col min-h-[900px]">
        
        {/* --- HEADER --- */}
        <div className="flex flex-col items-center text-center">
          <h1 className="text-sm font-bold uppercase tracking-widest text-gray-800">Kingdom of Cambodia</h1>
          <h2 className="text-[10px] font-bold uppercase tracking-widest text-gray-600 mt-1">Nation Religion King</h2>
          
          <div className="w-full flex justify-between items-start mt-6">
            <div className="w-32 flex justify-center">
              <img src={SCHOOL_LOGO} alt="School" className="h-20 object-contain" />
            </div>
            
            <div className="flex-1 flex flex-col items-center">
               <h3 className="text-4xl font-black text-green-700 uppercase tracking-widest font-serif">Honor Roll</h3>
               <p className="text-lg italic font-serif text-gray-700 mt-1">Outstanding Students</p>
               <p className="text-lg italic font-serif text-gray-700">of the month</p>
               <p className="text-2xl font-bold text-red-600 mt-2 font-serif">{className}</p>
            </div>

            <div className="w-32 flex flex-col items-center">
              <img src={MOEYS_LOGO} alt="MoEYS" className="h-20 object-contain" />
              <p className="mt-2 text-[9px] font-bold text-blue-800 text-center leading-tight">Ministry of Education<br/>Youth and Sport</p>
            </div>
          </div>
        </div>

        {/* --- PODIUM (1, 2, 3) --- */}
        <div className="mt-12 flex justify-center items-end gap-8">
          {/* Rank 2 */}
          {rank2 && (
            <div className="flex flex-col items-center pb-4 relative w-32">
              <LaurelSVG rank={2} />
              <div className="w-7 h-7 rounded-full bg-slate-400 text-white flex items-center justify-center font-bold text-sm border-2 border-white absolute -top-4 z-10">2</div>
              <StudentPhoto name={rank2.name} photoUrl={details.get(rank2.studentId)?.photoUrl ?? null} sizeClass="w-20 h-28" />
              <p className="mt-2 text-sm font-bold text-blue-700 text-center">{rank2.name}</p>
            </div>
          )}

          {/* Rank 1 */}
          {rank1 && (
            <div className="flex flex-col items-center relative z-20 w-40">
              <LaurelSVG rank={1} />
              <div className="w-8 h-8 rounded-full bg-yellow-500 text-white flex items-center justify-center font-bold text-base border-2 border-white absolute -top-5 z-10">1</div>
              <StudentPhoto name={rank1.name} photoUrl={details.get(rank1.studentId)?.photoUrl ?? null} sizeClass="w-28 h-36" />
              <p className="mt-2 text-base font-bold text-blue-700 text-center">{rank1.name}</p>
            </div>
          )}

          {/* Rank 3 */}
          {rank3 && (
            <div className="flex flex-col items-center pb-4 relative w-32">
              <LaurelSVG rank={3} />
              <div className="w-7 h-7 rounded-full bg-amber-700 text-white flex items-center justify-center font-bold text-sm border-2 border-white absolute -top-4 z-10">3</div>
              <StudentPhoto name={rank3.name} photoUrl={details.get(rank3.studentId)?.photoUrl ?? null} sizeClass="w-20 h-28" />
              <p className="mt-2 text-sm font-bold text-blue-700 text-center">{rank3.name}</p>
            </div>
          )}
        </div>

        {/* --- TROPHY --- */}
        <div className="mt-8 flex justify-center">
          <TrophySVG />
        </div>

        {/* --- ADDITIONAL RECIPIENTS --- */}
        {remaining.length > 0 && (
          <div className="mt-8 flex flex-wrap justify-center gap-6 px-4">
            {remaining.map((recipient) => (
              <div key={recipient.studentId} className="flex flex-col items-center w-20">
                <div className="relative">
                  <div className="w-6 h-6 rounded-full bg-yellow-600 text-white flex items-center justify-center font-bold text-[10px] border-2 border-white absolute -top-1 -left-1 z-10 shadow-sm">
                    {recipient.rank}
                  </div>
                  <StudentPhoto
                    name={recipient.name}
                    photoUrl={details.get(recipient.studentId)?.photoUrl ?? null}
                    sizeClass="w-14 h-16"
                  />
                </div>
                <p className="mt-2 text-[10px] font-bold text-blue-700 text-center leading-tight">
                  {recipient.name}
                </p>
              </div>
            ))}
          </div>
        )}

        {/* --- SIGNATURES --- */}
        <div className="mt-auto pt-16 flex justify-between items-end px-4">
          {/* Left Signature */}
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold mb-12">Seen and approved</p>
            <div className="w-28 h-8 border-b border-gray-400 relative">
               <span className="absolute bottom-0 left-2 font-serif italic text-xl text-blue-900">Darong</span>
            </div>
            <p className="mt-2 text-[10px] font-bold text-red-700 uppercase">Kren Darong</p>
          </div>

          {/* Center Date */}
          <div className="flex flex-col items-center pb-6">
             <p className="text-sm font-bold text-gray-800">Phnom Penh, {printDate}</p>
          </div>

          {/* Right Signature */}
          <div className="flex flex-col items-center">
            <p className="text-xs font-bold mb-20">Class Teacher</p>
            <div className="w-28 h-8 border-b border-gray-400 relative">
               <span className="absolute bottom-0 left-2 font-serif italic text-xl text-gray-800">Sokviet</span>
            </div>
            <p className="mt-2 text-[10px] font-bold text-gray-800 uppercase">Choeun Sokviet</p>
          </div>
        </div>

      </div>
    </div>
  )
}