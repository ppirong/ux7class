"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import {
  PlusCircle,
  Eye,
  Calendar,
  MapPin,
  Coins,
  Clock,
  Trash2,
  Edit,
  ExternalLink
} from "lucide-react";

// 포트폴리오 데이터 타입 정의
export interface Portfolio {
  id: number;
  contractorId: number;
  title: string;
  description: string | null;
  serviceType: string;
  projectDuration: number | null;
  projectCost: string | null;
  projectYear: number | null;
  location: string | null;
  images: unknown;
  videos: unknown;
  customerSatisfaction: number | null;
  customerTestimonial: string | null;
  isPublic: boolean | null;
  createdAt: Date;
  updatedAt: Date;
}

interface PortfolioTabProps {
  contractorId?: number;
  portfolios?: Portfolio[]; // 이미 가져온 포트폴리오 데이터 (contractor-profile에서 사용)
  isEditMode?: boolean; // true: contractor-register edit 모드 (수정/삭제 버튼), false: contractor-profile 탭 (상세보기 버튼)
}

export default function PortfolioTab({ portfolios: propPortfolios, isEditMode = false }: PortfolioTabProps) {
  const [portfolios, setPortfolios] = useState<Portfolio[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [editingPortfolioId, setEditingPortfolioId] = useState<number | null>(null);
  const router = useRouter();

  // 포트폴리오 목록 가져오기
  const fetchPortfolios = async () => {
    try {
      setIsLoading(true);
      const response = await fetch('/api/portfolio');
      if (!response.ok) {
        throw new Error('포트폴리오를 가져오는데 실패했습니다.');
      }
      const data = await response.json();
      setPortfolios(data.portfolios || []);
    } catch (error) {
      console.error('포트폴리오 로딩 오류:', error);
      toast.error("포트폴리오를 불러오는데 실패했습니다.", {
        description: "잠시 후 다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    // 이미 포트폴리오 데이터가 prop으로 전달된 경우 (contractor-profile에서 사용)
    if (propPortfolios && !isEditMode) {
      setPortfolios(propPortfolios);
      setIsLoading(false);
    } else {
      // 편집 모드이거나 prop으로 데이터가 없는 경우 API 호출
      fetchPortfolios();
    }
  }, [propPortfolios, isEditMode]);

  // 새 포트폴리오 추가 페이지로 이동
  const handleAddPortfolio = () => {
    router.push('/portfolio/create');
  };

  // 포트폴리오 삭제
  const handleDeletePortfolio = async (portfolioId: number) => {
    // 삭제 확인을 위한 토스트 알림 사용
    const confirmed = window.confirm('정말로 이 포트폴리오를 삭제하시겠습니까?');
    if (!confirmed) {
      return;
    }

    try {
      const response = await fetch(`/api/portfolio/${portfolioId}`, {
        method: 'DELETE',
      });

      if (!response.ok) {
        throw new Error('포트폴리오 삭제에 실패했습니다.');
      }

      toast.success("포트폴리오가 삭제되었습니다.", {
        duration: 3000,
      });

      // 목록 새로고침
      fetchPortfolios();
    } catch (error) {
      console.error('포트폴리오 삭제 오류:', error);
      toast.error("포트폴리오 삭제에 실패했습니다.", {
        description: "잠시 후 다시 시도해주세요.",
        duration: 4000,
      });
    }
  };

  // 새로 개발된 포트폴리오 수정 기능 - contractor-profile 참조하여 개선
  const handleEditPortfolio = async (portfolioId: number) => {
    try {
      // 수정 버튼 로딩 상태 설정
      setEditingPortfolioId(portfolioId);
      
      // 수정 페이지로 이동하기 전 사용자 친화적 토스트 표시
      toast.success("포트폴리오 수정 페이지로 이동합니다.", {
        description: "잠시만 기다려주세요...",
        duration: 2000,
      });
      
      // 약간의 지연을 추가하여 사용자가 피드백을 인지할 수 있도록 함
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // contractor-profile에서 잘 작동하는 것과 동일한 방식으로 이동
      router.push(`/portfolio/edit/${portfolioId}`);
    } catch (error) {
      console.error('포트폴리오 수정 페이지 이동 오류:', error);
      toast.error("페이지 이동 중 오류가 발생했습니다.", {
        description: "다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      // 로딩 상태 해제
      setEditingPortfolioId(null);
    }
  };

  // 가격 포맷팅
  const formatPrice = (price: string) => {
    if (!price) return '가격 미정';
    const numPrice = parseInt(price);
    return numPrice.toLocaleString() + '원';
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <div className="space-y-8">
        <div className="space-y-4">
          <h2 className="text-2xl font-bold text-gray-200">등록된 포트폴리오</h2>
          <p className="text-gray-400 text-base leading-relaxed">
            포트폴리오를 관리하고 새로운 포트폴리오를 추가할 수 있습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* 로딩 스켈레톤 */}
          {Array.from({ length: 6 }).map((_, index) => (
            <Card key={index} className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 animate-pulse">
              <div className="aspect-video bg-gray-700 rounded-t-lg"></div>
              <CardContent className="p-4 space-y-3">
                <div className="h-4 bg-gray-700 rounded w-3/4"></div>
                <div className="h-3 bg-gray-700 rounded w-1/2"></div>
                <div className="h-3 bg-gray-700 rounded w-2/3"></div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* 헤더 섹션 */}
      <div className="space-y-4">
        <h2 className="text-2xl font-bold text-gray-200">등록된 포트폴리오</h2>
        <p className="text-gray-400 text-base leading-relaxed">
          포트폴리오를 관리하고 새로운 포트폴리오를 추가할 수 있습니다.
        </p>
      </div>

      {/* 포트폴리오 그리드 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {/* 새 포트폴리오 추가 버튼 */}
        <Card 
          className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 border-dashed hover:border-purple-500/50 cursor-pointer transition-all duration-200 hover:shadow-lg"
          onClick={handleAddPortfolio}
        >
          <CardContent className="p-8 flex flex-col items-center justify-center text-center space-y-4 min-h-[280px]">
            <div className="w-16 h-16 bg-purple-600/20 rounded-full flex items-center justify-center">
              <PlusCircle className="w-8 h-8 text-purple-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-semibold text-white">새 포트폴리오 추가</h3>
              <p className="text-gray-400 text-sm">
                새로운 작업 포트폴리오를<br />등록해보세요
              </p>
            </div>
          </CardContent>
        </Card>

        {/* 등록된 포트폴리오 목록 */}
        {portfolios.map((portfolio) => (
          <Card key={portfolio.id} className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl hover:shadow-2xl transition-all duration-200 overflow-hidden">
            {/* 포트폴리오 이미지 */}
            <div className="aspect-video bg-gray-800 relative overflow-hidden">
              {portfolio.images && Array.isArray(portfolio.images) && portfolio.images.length > 0 ? (
                <img
                  src={(portfolio.images as string[])[0]}
                  alt={portfolio.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center">
                  <Eye className="w-8 h-8 text-gray-500" />
                </div>
              )}
              

            </div>

            <CardContent className="p-4 space-y-3">
              {/* 서비스 종류 배지 */}
              <div className="inline-flex items-center px-2 py-1 bg-purple-600/20 text-purple-300 text-xs font-medium rounded-md">
                {portfolio.serviceType}
              </div>

              {/* 제목 */}
              <h3 className="text-white font-semibold text-base line-clamp-2 leading-tight">
                {portfolio.title}
              </h3>

              {/* 설명 */}
              {portfolio.description && (
                <p className="text-gray-400 text-sm line-clamp-2">
                  {portfolio.description}
                </p>
              )}

              {/* 상세 정보 */}
              <div className="space-y-2 text-xs text-gray-400">
                {portfolio.location && (
                  <div className="flex items-center space-x-1">
                    <MapPin className="w-3 h-3" />
                    <span>{portfolio.location}</span>
                  </div>
                )}
                
                {portfolio.projectDuration && (
                  <div className="flex items-center space-x-1">
                    <Clock className="w-3 h-3" />
                    <span>{portfolio.projectDuration}개월</span>
                  </div>
                )}
                
                {portfolio.projectCost && (
                  <div className="flex items-center space-x-1">
                    <Coins className="w-3 h-3" />
                    <span>{formatPrice(portfolio.projectCost)}</span>
                  </div>
                )}
                
                <div className="flex items-center space-x-1">
                  <Calendar className="w-3 h-3" />
                  <span>{portfolio.projectYear}년 완료</span>
                </div>
              </div>

              {/* 액션 버튼 */}
              <div className="pt-3 border-t border-gray-700/50">
                <div className="flex space-x-2">
                  {/* 상세보기 버튼 - 편집 모드가 아닐 때만 표시 (contractor-profile?tab=포트폴리오) */}
                  {!isEditMode && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="h-8 px-3 text-purple-400 border-purple-500/30 hover:bg-purple-500/10 hover:border-purple-400 hover:text-purple-300 transition-all duration-200 flex-1"
                      onClick={(e) => {
                        e.stopPropagation();
                        router.push(`/portfolio/detail/${portfolio.id}`);
                      }}
                      title="포트폴리오 상세보기"
                    >
                      <ExternalLink className="w-3 h-3 mr-1" />
                      상세보기
                    </Button>
                  )}

                  {/* 수정/삭제 버튼 - 편집 모드일 때만 표시 (contractor-register?mode=edit) */}
                  {isEditMode && (
                    <>
                      {/* 수정 버튼 - 새로운 디자인과 기능 (로딩 상태 포함) */}
                      <Button
                        size="sm"
                        variant="outline"
                        disabled={editingPortfolioId === portfolio.id}
                        className="h-8 px-3 text-blue-400 border-blue-500/30 hover:bg-blue-500/10 hover:border-blue-400 hover:text-blue-300 transition-all duration-200 disabled:opacity-70 disabled:cursor-not-allowed flex-1"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleEditPortfolio(portfolio.id);
                        }}
                        title="포트폴리오 수정하기"
                      >
                        {editingPortfolioId === portfolio.id ? (
                          <>
                            <div className="animate-spin rounded-full h-3 w-3 border-b-2 border-blue-400 mr-1"></div>
                            이동중...
                          </>
                        ) : (
                          <>
                            <Edit className="w-3 h-3 mr-1" />
                            수정
                          </>
                        )}
                      </Button>
                      {/* 삭제 버튼 */}
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-8 px-3 text-red-400 border-red-500/30 hover:bg-red-500/10 hover:border-red-400 hover:text-red-300 transition-all duration-200"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleDeletePortfolio(portfolio.id);
                        }}
                        title="포트폴리오 삭제하기"
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        삭제
                      </Button>
                    </>
                  )}
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* 포트폴리오가 없는 경우 */}
      {portfolios.length === 0 && !isLoading && (
        <div className="text-center py-16 space-y-4">
          <div className="w-20 h-20 bg-gray-700/50 rounded-full flex items-center justify-center mx-auto">
            <PlusCircle className="w-10 h-10 text-gray-500" />
          </div>
          <div className="space-y-2">
            <h3 className="text-xl font-semibold text-gray-300">등록된 포트폴리오가 없습니다</h3>
            <p className="text-gray-500">첫 번째 포트폴리오를 등록해보세요.</p>
          </div>
          <Button
            onClick={handleAddPortfolio}
            className="bg-[#320ba5] hover:bg-[#4a1aa8] text-white px-6 py-2 rounded-lg font-semibold"
          >
            포트폴리오 추가하기
          </Button>
        </div>
      )}
    </div>
  );
}