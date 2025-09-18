"use client";

import { Search, Star, Shield, Zap } from "lucide-react";
import { LoadingButton } from "@/components/LoadingButton";
import { Input } from "@/components/ui/input";
import { toast } from "sonner";

export default function HeroSection() {
  const handleSearch = async () => {
    // 검색 로직 시뮬레이션 (2초 지연)
    await new Promise(resolve => setTimeout(resolve, 2000))
    toast.success('검색이 완료되었습니다!')
  }

  return (
    <section className="relative py-20 px-6 overflow-hidden">
      {/* Background Animation */}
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
              따온
            </span>
            <br />
            <span className="bg-gradient-to-r from-purple-400 via-blue-400 to-teal-400 bg-clip-text text-transparent">
              따뜻한 온기에 머물다
            </span>
            <br />
            <span className="text-2xl md:text-3xl lg:text-4xl font-normal text-gray-300">
              전문 시공업체를 찾아보세요
            </span>
          </h1>
          
          <p className="text-xl text-gray-400 max-w-3xl mx-auto mb-12 leading-relaxed">
            단열 전문가들과 함께하세요. 
            검증된 업체의 포트폴리오를 확인하고 맞춤 견적을 받아보세요.
          </p>

          {/* Search Bar */}
          <div className="max-w-2xl mx-auto mb-12">
            <div className="relative">
              <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
              <Input
                placeholder="지역 또는 업체명으로 검색하세요..."
                className="pl-12 pr-4 py-4 text-lg bg-gray-900/50 border-gray-700 text-white placeholder-gray-400 focus:border-purple-500 focus:ring-purple-500/20 rounded-xl"
              />
              <LoadingButton 
                className="absolute right-2 top-1/2 transform -translate-y-1/2 bg-gradient-to-r from-gray-500 to-gray-600 rounded-lg px-6 cursor-not-allowed opacity-50"
                disabled={true}
                onClick={() => {}}
                useGlobalLoading={false}
                loadingText="검색 중..."
              >
                검색
              </LoadingButton>
            </div>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
            {[
              { icon: Star, label: "평균 만족도", value: "4.9★", color: "text-yellow-400" },
              { icon: Shield, label: "검증된 업체", value: "5+", color: "text-green-400" },
              { icon: Zap, label: "빠른 응답", value: "2시간 내", color: "text-blue-400" }
            ].map((stat, index) => (
              <div key={index} className="text-center">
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

      {/* Floating Elements */}
      <div className="absolute top-20 left-10 w-20 h-20 bg-purple-500/10 rounded-full animate-pulse"></div>
      <div className="absolute top-40 right-20 w-16 h-16 bg-blue-500/10 rounded-full animate-pulse delay-1000"></div>
      <div className="absolute bottom-20 left-1/4 w-12 h-12 bg-teal-500/10 rounded-full animate-pulse delay-2000"></div>
    </section>
  );
}
