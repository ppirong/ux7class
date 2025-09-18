"use client";

import { ContractorWithSummary } from "@/db/queries/contractors";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { LoadingButton } from "@/components/ui/loading-button";
import Image from "next/image";
import { 
  Star, 
  MapPin, 
  Users, 
  Clock, 
  Shield, 
  Rocket, 
  Building,
  Camera,
  FileText,
  ChevronRight,
  Award,
  User
} from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import navigationHistory from "@/lib/navigationHistory";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";

interface ContractorGridProps {
  contractors: ContractorWithSummary[];
}

export default function ContractorGrid({ contractors }: ContractorGridProps) {
  const router = useRouter();
  const [loadingStates, setLoadingStates] = useState<Record<number, boolean>>({});

  const handleContractorClick = async (contractor: ContractorWithSummary) => {
    console.log('클릭됨, 로딩 시작:', contractor.id); // 디버깅용
    setLoadingStates(prev => {
      const newState = { ...prev, [contractor.id]: true };
      console.log('새로운 로딩 상태:', newState); // 디버깅용
      return newState;
    });
    
    // 약간의 지연을 두어 로딩 상태가 UI에 반영되도록 함
    await new Promise(resolve => setTimeout(resolve, 100));
    
    try {
      // 업체 프로필 브레드크럼 정보 미리 저장
      const contractorBreadcrumb = defaultBreadcrumbItems.contractorProfile(
        contractor.id, 
        contractor.businessName
      );
      
      navigationHistory.logPageVisit(
        "contractor-profile",
        `/contractor/${contractor.id}`,
        {},
        contractorBreadcrumb
      );
      
      router.push(`/contractor/${contractor.id}`);
    } finally {
      // 네비게이션 완료 후 로딩 상태 해제 (약간의 지연 후)
      setTimeout(() => {
        setLoadingStates(prev => ({ ...prev, [contractor.id]: false }));
      }, 1500);
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
      {contractors.map((contractor) => (
        <Card 
          key={contractor.id} 
          className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 hover:border-gray-600/50 transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl cursor-pointer"
          onClick={() => handleContractorClick(contractor)}
        >
          <CardContent className="p-6">
            {/* Header */}
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 p-1">
                  <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center">
                    <User className="w-6 h-6 text-gray-400" />
                  </div>
                </div>
                <div>
                  <h3 className="text-lg font-bold text-white truncate max-w-[200px]">
                    {contractor.businessName}
                  </h3>
                  <div className="flex items-center space-x-1 text-sm text-gray-400">
                    <MapPin className="w-3 h-3" />
                    <span className="truncate">{contractor.location}</span>
                  </div>
                </div>
              </div>
              
              {/* Rating */}
              <div className="flex items-center space-x-1 bg-yellow-500/20 px-2 py-1 rounded-lg">
                <Star className="w-3 h-3 text-yellow-400 fill-current" />
                <span className="text-sm font-medium text-yellow-400">
                  {contractor.averageRating}
                </span>
              </div>
            </div>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mb-4">
              {contractor.isVerified && (
                <Badge className="bg-green-500/20 text-green-400 border-green-500/30 text-xs">
                  <Shield className="w-3 h-3 mr-1" />
                  인증
                </Badge>
              )}
              {contractor.isRocketResponse && (
                <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
                  <Rocket className="w-3 h-3 mr-1" />
                  로켓응답
                </Badge>
              )}
              {contractor.hasBusinessLicense && (
                <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30 text-xs">
                  <Building className="w-3 h-3 mr-1" />
                  사업자
                </Badge>
              )}
            </div>

            {/* Description */}
            <p className="text-gray-300 text-sm leading-relaxed mb-4 line-clamp-3">
              {contractor.description || "전문적인 시공 서비스를 제공합니다."}
            </p>

            {/* Stats */}
            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="flex items-center space-x-2">
                <Users className="w-4 h-4 text-blue-400" />
                <div>
                  <div className="text-sm text-white font-medium">{contractor.totalJobs}회</div>
                  <div className="text-xs text-gray-400">고용 횟수</div>
                </div>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="w-4 h-4 text-green-400" />
                <div>
                  <div className="text-sm text-white font-medium">{contractor.responseTimeHours}시간</div>
                  <div className="text-xs text-gray-400">평균 응답</div>
                </div>
              </div>
            </div>

            {/* Portfolio & Media Count */}
            <div className="flex items-center justify-between mb-4 p-3 bg-gray-800/50 rounded-lg">
              <div className="flex items-center space-x-2">
                <FileText className="w-4 h-4 text-purple-400" />
                <span className="text-sm text-gray-300">포트폴리오 {contractor.portfolioCount}개</span>
              </div>
              <div className="flex items-center space-x-2">
                <Camera className="w-4 h-4 text-pink-400" />
                <span className="text-sm text-gray-300">사진 {contractor.mediaCount}개</span>
              </div>
            </div>

            {/* Portfolio List */}
            {contractor.portfolioList && contractor.portfolioList.length > 0 && (
              <div className="mb-4 p-3 bg-gradient-to-r from-purple-600/10 to-blue-600/10 rounded-lg border border-purple-500/20">
                <div className="flex items-center space-x-2 mb-3">
                  <Award className="w-4 h-4 text-purple-400" />
                  <span className="text-sm font-medium text-purple-400">포트폴리오 목록</span>
                </div>
                <div className="max-h-32 overflow-y-auto space-y-2 [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-800 [&::-webkit-scrollbar-thumb]:bg-gray-600 [&::-webkit-scrollbar-thumb]:rounded-full [&::-webkit-scrollbar-thumb:hover]:bg-gray-500">
                  {contractor.portfolioList.map((portfolio) => (
                    <div key={portfolio.id} className="border-l-2 border-purple-400/30 pl-3 py-1">
                      <h4 className="text-sm font-medium text-white truncate">
                        {portfolio.title}
                      </h4>
                      <div className="flex items-center space-x-2 text-xs text-gray-400 mt-1">
                        <span>{portfolio.serviceType}</span>
                        {portfolio.projectCost && (
                          <>
                            <span>•</span>
                            <span>{portfolio.projectCost?.toLocaleString()}원</span>
                          </>
                        )}
                        {portfolio.projectYear && (
                          <>
                            <span>•</span>
                            <span>{portfolio.projectYear}년</span>
                          </>
                        )}
                      </div>
                      {portfolio.location && (
                        <div className="flex items-center space-x-1 text-xs text-gray-500 mt-1">
                          <MapPin className="w-3 h-3" />
                          <span>{portfolio.location}</span>
                        </div>
                      )}
                      {portfolio.customerSatisfaction && (
                        <div className="flex items-center space-x-1 text-xs text-yellow-500 mt-1">
                          <Star className="w-3 h-3 fill-current" />
                          <span>만족도 {portfolio.customerSatisfaction}%</span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Recent Media Preview */}
            {contractor.recentMedia.length > 0 && (
              <div className="mb-4">
                <div className="flex items-center space-x-2 mb-2">
                  <Camera className="w-4 h-4 text-pink-400" />
                  <span className="text-sm font-medium text-pink-400">최근 작업 사진</span>
                </div>
                <div className="flex space-x-2">
                  {contractor.recentMedia.slice(0, 3).map((media) => (
                    <div 
                      key={media.id} 
                      className="w-16 h-16 bg-gray-800 rounded-lg overflow-hidden relative"
                    >
                      {media.type === 'image' ? (
                        <Image
                          src={media.filePath}
                          alt={media.originalFileName}
                          fill
                          className="object-cover"
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            target.style.display = 'none';
                            // 에러 발생 시 기본 아이콘 표시
                            const errorDiv = document.createElement('div');
                            errorDiv.className = 'w-full h-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center';
                            errorDiv.innerHTML = `<svg class="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>`;
                            if (target.parentNode) {
                              target.parentNode.appendChild(errorDiv);
                            }
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center">
                          <Camera className="w-4 h-4 text-purple-400" />
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Action Button */}
            <LoadingButton 
              className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-2 rounded-lg font-medium transition-all duration-200 hover:scale-[1.02] shadow-lg hover:shadow-xl"
              loading={loadingStates[contractor.id] || false}
              loadingText="프로필 로딩 중..."
              onClick={(e) => {
                e.stopPropagation();
                console.log('버튼 클릭, 현재 로딩 상태:', loadingStates[contractor.id]); // 디버깅용
                handleContractorClick(contractor);
              }}
            >
              프로필 보기
              <ChevronRight className={`w-4 h-4 ml-1 ${loadingStates[contractor.id] ? 'hidden' : ''}`} />
            </LoadingButton>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
