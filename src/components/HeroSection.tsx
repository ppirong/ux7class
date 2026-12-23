import React from "react"
import { ClipboardList, Download, Upload } from "lucide-react"
import type { ClientHomepageStats } from "@/lib/dto-mappers"

interface HeroSectionProps {
  stats: ClientHomepageStats
}

function formatStatValue(value: number): string {
  return value.toLocaleString("ko-KR")
}

export default function HeroSection({ stats }: HeroSectionProps): React.ReactNode {
  const statItems = [
    {
      icon: Upload,
      label: "UX 평가 보고서 업로드 수",
      value: formatStatValue(stats.reportUploadCount),
      color: "text-teal-400",
    },
    {
      icon: Download,
      label: "UX 평가 보고서 다운로드 수",
      value: formatStatValue(stats.reportDownloadCount),
      color: "text-blue-400",
    },
    {
      icon: ClipboardList,
      label: "UX 평가 요청 수",
      value: formatStatValue(stats.evaluationRequestCount),
      color: "text-purple-400",
    },
  ]

  return (
    <section className="relative py-20 px-6 overflow-hidden">
      <div className="absolute inset-0 bg-gradient-to-br from-purple-600/10 via-blue-600/10 to-teal-600/10"></div>
      <div className="absolute inset-0 opacity-10">
        <div className="w-full h-full bg-gradient-to-r from-gray-800/20 via-gray-700/20 to-gray-800/20" 
             style={{
               backgroundImage: `radial-gradient(circle at 1px 1px, rgba(255,255,255,0.15) 1px, transparent 0)`,
               backgroundSize: '20px 20px'
             }}
        ></div>
      </div>
      
      <div className="max-w-7xl mx-auto relative z-10">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl lg:text-7xl font-bold text-white mb-6">
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
              UX7CLASS
            </span>
            <br />
            <span className="text-2xl md:text-3xl lg:text-4xl font-normal text-gray-300">
              AI가 평가하는 웹사이트 UX Class
            </span>
          </h1>
          
          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            웹 사이트의 UX 수준을 7가지 평가 기준으로 AI가 평가해서
            7 Class 중에서 어느 단계인지 평가하고,
            웹 사이트 어디에 어떤 문제가 있는지를 AI가 찾아서 알려줍니다.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {statItems.map((stat) => (
              <div key={stat.label} className="text-center">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-gray-800/50 border border-gray-700/50 mb-4">
                  <stat.icon className={`w-8 h-8 ${stat.color}`} />
                </div>
                <div className="text-2xl font-bold text-white mb-1">{stat.value}</div>
                <div className="text-gray-400">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="absolute top-20 left-10 w-20 h-20 bg-purple-500/10 rounded-full animate-pulse"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-blue-500/10 rounded-full animate-pulse delay-1000"></div>
      <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-teal-500/10 rounded-full animate-pulse delay-2000"></div>
    </section>
  )
}
