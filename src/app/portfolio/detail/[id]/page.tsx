"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { useNavigationHistory } from "@/hooks/useNavigationHistory";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Calendar,
  MapPin,
  Coins,
  Clock,
  User,
  Star,
  Share2,
  Heart,

  ZoomIn,
  ChevronLeft,
  ChevronRight,
  X,
  Building,
  Award,
  TrendingUp,
  CheckCircle,

  ExternalLink
} from "lucide-react";
import { Portfolio } from "@/components/PortfolioTab";

interface PortfolioDetailData extends Portfolio {
  contractor?: {
    businessName: string;
    averageRating: string;
    totalReviews: number;
    isVerified: boolean;
    responseTimeHours: number;
  };
}

export default function PortfolioDetailPage() {
  const router = useRouter();
  const params = useParams();
  useUser();
  
  // 네비게이션 히스토리 관리
  const { getReturnPath } = useNavigationHistory({
    pageName: 'portfolio-detail',
    enableTabTracking: false,
  });
  const [portfolio, setPortfolio] = useState<PortfolioDetailData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [isLiked, setIsLiked] = useState(false);
  
  const portfolioId = Array.isArray(params.id) ? params.id[0] : params.id;

  // 포트폴리오 데이터 로드
  const fetchPortfolio = useCallback(async () => {
    try {
      setIsLoading(true);
      // 공개 API를 사용하여 인증 없이도 접근 가능하게 함
      const response = await fetch(`/api/portfolio/public/${portfolioId}`);
      
      if (!response.ok) {
        if (response.status === 404) {
          toast.error("포트폴리오를 찾을 수 없습니다.", {
            description: "삭제되었거나 존재하지 않는 포트폴리오입니다.",
            duration: 4000,
          });
          router.push('/contractor-profile?tab=포트폴리오');
          return;
        }
        throw new Error('포트폴리오를 가져오는데 실패했습니다.');
      }
      
      const data = await response.json();
      setPortfolio(data.portfolio);
      
    } catch (error) {
      console.error('포트폴리오 로딩 오류:', error);
      toast.error("포트폴리오를 불러오는데 실패했습니다.", {
        description: "잠시 후 다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      setIsLoading(false);
    }
  }, [portfolioId, router]);

  useEffect(() => {
    if (portfolioId) {
      fetchPortfolio();
    }
  }, [portfolioId, fetchPortfolio]);

  // 갤러리 열기
  const openGallery = (index: number) => {
    setSelectedImageIndex(index);
    setIsGalleryOpen(true);
  };

  // 갤러리 닫기
  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  // 이전/다음 이미지
  const navigateImage = (direction: 'prev' | 'next') => {
    const images = portfolio?.images;
    if (!images || !Array.isArray(images) || images.length === 0) return;
    
    const totalImages = images.length;
    if (direction === 'next') {
      setSelectedImageIndex((prev) => (prev + 1) % totalImages);
    } else {
      setSelectedImageIndex((prev) => (prev - 1 + totalImages) % totalImages);
    }
  };

  // 뒤로가기
  const handleBack = () => {
    // 히스토리를 확인하여 이전 페이지로 돌아가기
    const contractorProfilePath = getReturnPath('contractor-profile');
    const contractorRegisterPath = getReturnPath('contractor-register');
    
    if (contractorProfilePath) {
      router.push(contractorProfilePath);
    } else if (contractorRegisterPath) {
      router.push(contractorRegisterPath);
    } else {
      // 기본값으로 contractor-profile 포트폴리오 탭으로 이동
      router.push('/contractor-profile?tab=포트폴리오');
    }
  };

  // 공유하기
  const handleShare = async () => {
    try {
      if (navigator.share) {
        await navigator.share({
          title: `${portfolio?.title} - 포트폴리오`,
          text: portfolio?.description || '',
          url: window.location.href,
        });
      } else {
        await navigator.clipboard.writeText(window.location.href);
        toast.success("링크가 클립보드에 복사되었습니다!");
      }
    } catch (error) {
      console.error('공유 오류:', error);
    }
  };

  // 찜하기
  const handleLike = () => {
    setIsLiked(!isLiked);
    toast.success(isLiked ? "찜에서 제거되었습니다" : "찜 목록에 추가되었습니다");
  };

  // 가격 포맷팅
  const formatPrice = (price: string | null) => {
    if (!price || price === '0') return '가격 협의';
    const numPrice = parseInt(price);
    return numPrice.toLocaleString() + '원';
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <BreadcrumbWrapper 
        pageName="portfolio-detail"
        enableTabTracking={false}
        className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center"
      >
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <p className="text-gray-400">포트폴리오 로딩 중...</p>
        </div>
      </BreadcrumbWrapper>
    );
  }

  if (!portfolio) {
    return (
      <BreadcrumbWrapper 
        pageName="portfolio-detail"
        enableTabTracking={false}
        className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center"
      >
        <div className="text-center space-y-4">
          <p className="text-gray-400">포트폴리오를 찾을 수 없습니다.</p>
          <Button onClick={handleBack} className="bg-purple-600 hover:bg-purple-700">
            돌아가기
          </Button>
        </div>
      </BreadcrumbWrapper>
    );
  }

  return (
    <BreadcrumbWrapper 
      pageName="portfolio-detail"
      breadcrumbItem={portfolio ? defaultBreadcrumbItems.portfolioDetail(portfolioId!, portfolio.title) : undefined}
      enableTabTracking={false}
      className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white"
    >
      {/* Enhanced Header */}
      <header className="border-b border-gray-800/50 bg-[#0f1012]/95 backdrop-blur-md sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* 빈 공간 */}
            <div className="flex items-center space-x-4">
            </div>

            {/* 액션 버튼들 */}
            <div className="flex items-center space-x-3">
              <Button
                variant="ghost"
                size="sm"
                onClick={handleShare}
                className="text-gray-400 hover:text-white hover:bg-gray-800/50"
              >
                <Share2 className="w-4 h-4 mr-1" />
                공유
              </Button>
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLike}
                className={`hover:bg-gray-800/50 ${
                  isLiked ? 'text-red-400' : 'text-gray-400 hover:text-red-400'
                }`}
              >
                <Heart className={`w-4 h-4 mr-1 ${isLiked ? 'fill-current' : ''}`} />
                찜하기
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* 메인 콘텐츠 */}
          <div className="lg:col-span-8">
            {/* 포트폴리오 헤더 */}
            <div className="mb-6 md:mb-8">
              <div className="flex flex-wrap items-center gap-2 md:gap-3 mb-4">
                <Badge className="bg-purple-600/20 text-purple-300 border-purple-500/30 text-xs md:text-sm">
                  {portfolio.serviceType}
                </Badge>
                <div className="flex items-center text-gray-400 text-xs md:text-sm">
                  <Calendar className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                  {portfolio.projectYear || new Date(portfolio.createdAt).getFullYear()}년
                </div>
                {portfolio.location ? (
                  <div className="flex items-center text-gray-400 text-xs md:text-sm">
                    <MapPin className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                    {portfolio.location}
                  </div>
                ) : null}
              </div>
              
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-3 md:mb-4 leading-tight">
                {portfolio.title}
              </h1>
              
              {portfolio.description ? (
                <p className="text-gray-300 text-base md:text-lg leading-relaxed">
                  {portfolio.description}
                </p>
              ) : null}
            </div>

            {/* 이미지 갤러리 */}
            {portfolio.images && Array.isArray(portfolio.images) && portfolio.images.length > 0 ? (
              <Card className="mb-8 bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl overflow-hidden">
                <CardContent className="p-0">
                  {/* 메인 이미지 */}
                  <div className="relative aspect-video bg-gray-800 overflow-hidden cursor-pointer group">
                    <img
                      src={(portfolio.images as string[])[selectedImageIndex]}
                      alt={`${portfolio.title} - 이미지 ${selectedImageIndex + 1}`}
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                      onClick={() => openGallery(selectedImageIndex)}
                    />
                    
                    {/* 줌 인 아이콘 */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-all duration-300 flex items-center justify-center">
                      <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                        <div className="bg-black/70 rounded-full p-3">
                          <ZoomIn className="w-6 h-6 text-white" />
                        </div>
                      </div>
                    </div>

                    {/* 이미지 네비게이션 버튼 */}
                    {Array.isArray(portfolio.images) && portfolio.images.length > 1 ? (
                      <>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateImage('prev');
                          }}
                          className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-300"
                        >
                          <ChevronLeft className="w-5 h-5 text-white" />
                        </button>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            navigateImage('next');
                          }}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 rounded-full p-2 opacity-0 group-hover:opacity-100 transition-all duration-300"
                        >
                          <ChevronRight className="w-5 h-5 text-white" />
                        </button>
                      </>
                    ) : null}

                    {/* 이미지 카운터 */}
                    <div className="absolute bottom-4 right-4 bg-black/70 rounded-lg px-3 py-1">
                      <span className="text-white text-sm font-medium">
                        {selectedImageIndex + 1} / {Array.isArray(portfolio.images) ? portfolio.images.length : 0}
                      </span>
                    </div>
                  </div>

                  {/* 썸네일 갤러리 */}
                  {Array.isArray(portfolio.images) && portfolio.images.length > 1 ? (
                    <div className="p-4">
                      <div className="flex space-x-3 overflow-x-auto scrollbar-hide">
                        {(portfolio.images as string[]).map((image, index) => (
                          <button
                            key={index}
                            onClick={() => setSelectedImageIndex(index)}
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                              selectedImageIndex === index
                                ? 'border-purple-500 ring-2 ring-purple-500/30'
                                : 'border-gray-600 hover:border-gray-500'
                            }`}
                          >
                            <img
                              src={image}
                              alt={`썸네일 ${index + 1}`}
                              className="w-full h-full object-cover"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>
            ) : null}

            {/* 프로젝트 세부 정보 */}
            <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl">
              <CardHeader>
                <CardTitle className="text-xl text-white flex items-center">
                  <Building className="w-5 h-5 mr-2 text-blue-400" />
                  프로젝트 정보
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {/* 작업 기간 */}
                  {portfolio.projectDuration ? (
                    <div className="space-y-2">
                      <div className="flex items-center text-gray-400">
                        <Clock className="w-4 h-4 mr-2" />
                        <span className="text-sm font-medium">작업 기간</span>
                      </div>
                      <p className="text-white text-lg font-semibold">
                        {portfolio.projectDuration}개월
                      </p>
                    </div>
                  ) : null}

                  {/* 프로젝트 비용 */}
                  <div className="space-y-2">
                    <div className="flex items-center text-gray-400">
                      <Coins className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">프로젝트 비용</span>
                    </div>
                    <p className="text-white text-lg font-semibold">
                      {formatPrice(portfolio.projectCost)}
                    </p>
                  </div>

                  {/* 완료 연도 */}
                  <div className="space-y-2">
                    <div className="flex items-center text-gray-400">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">완료 연도</span>
                    </div>
                    <p className="text-white text-lg font-semibold">
                      {portfolio.projectYear || new Date(portfolio.createdAt).getFullYear()}년
                    </p>
                  </div>
                </div>

                {/* 위치 정보 */}
                {portfolio.location ? (
                  <div className="pt-4 border-t border-gray-700/50">
                    <div className="flex items-start space-x-3">
                      <MapPin className="w-5 h-5 text-gray-400 mt-1" />
                      <div>
                        <h3 className="text-white font-medium mb-1">프로젝트 위치</h3>
                        <p className="text-gray-300">{portfolio.location}</p>
                      </div>
                    </div>
                  </div>
                ) : null}
              </CardContent>
            </Card>
          </div>

          {/* 사이드바 */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* 시공업체 정보 카드 */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl">
                <CardContent className="p-6">
                  <div className="flex items-center space-x-4 mb-6">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
                      <User className="w-6 h-6 text-white" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-white">
                        {portfolio.contractor?.businessName || '시공업체'}
                      </h3>
                      {portfolio.contractor?.averageRating ? (
                        <div className="flex items-center space-x-1">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-yellow-400 font-medium">
                            {portfolio.contractor.averageRating}
                          </span>
                          <span className="text-gray-400 text-sm">
                            ({portfolio.contractor.totalReviews}개 리뷰)
                          </span>
                        </div>
                      ) : null}
                    </div>
                  </div>

                  {/* 인증 뱃지 */}
                  {portfolio.contractor?.isVerified ? (
                    <div className="flex flex-wrap gap-2 mb-6">
                      <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                        <CheckCircle className="w-3 h-3 mr-1" />
                        인증업체
                      </Badge>
                    </div>
                  ) : null}

                  {/* 연락하기 버튼 */}
                  <div className="space-y-3">
                    <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                      견적 요청하기
                    </Button>
                    <Button 
                      variant="outline" 
                      className="w-full border-gray-600 text-gray-300 hover:bg-gray-800/50 hover:border-purple-500/50 transition-all duration-200"
                      onClick={() => router.push('/contractor-profile')}
                    >
                      <ExternalLink className="w-4 h-4 mr-2" />
                      업체 프로필 보기
                    </Button>
                  </div>

                  {/* 응답 시간 */}
                  {portfolio.contractor?.responseTimeHours ? (
                    <div className="mt-4 pt-4 border-t border-gray-700/50">
                      <div className="flex items-center text-sm text-gray-400">
                        <TrendingUp className="w-4 h-4 mr-2" />
                        평균 {portfolio.contractor.responseTimeHours}시간 내 응답
                      </div>
                    </div>
                  ) : null}
                </CardContent>
              </Card>

              {/* 포트폴리오 통계 */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl">
                <CardHeader>
                  <CardTitle className="text-lg text-white flex items-center">
                    <Award className="w-5 h-5 mr-2 text-yellow-400" />
                    포트폴리오 정보
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">등록일</span>
                    <span className="text-white font-medium">
                      {new Date(portfolio.createdAt).toLocaleDateString('ko-KR')}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">이미지 수</span>
                    <span className="text-white font-medium">
                      {Array.isArray(portfolio.images) ? portfolio.images.length : 0}개
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-400">서비스 분야</span>
                    <span className="text-purple-400 font-medium">
                      {portfolio.serviceType}
                    </span>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* 이미지 갤러리 모달 */}
      {isGalleryOpen && portfolio.images && Array.isArray(portfolio.images) ? (
        <div className="fixed inset-0 bg-black/95 z-50 flex items-center justify-center">
          <div className="relative w-full h-full flex items-center justify-center p-4">
            {/* 닫기 버튼 */}
            <button
              onClick={closeGallery}
              className="absolute top-4 right-4 z-10 bg-black/50 hover:bg-black/70 rounded-full p-2 transition-colors"
            >
              <X className="w-6 h-6 text-white" />
            </button>

            {/* 이미지 */}
            <div className="relative max-w-5xl max-h-full">
              <img
                src={(portfolio.images as string[])[selectedImageIndex]}
                alt={`${portfolio.title} - 이미지 ${selectedImageIndex + 1}`}
                className="max-w-full max-h-full object-contain"
              />

              {/* 네비게이션 버튼 */}
              {Array.isArray(portfolio.images) && portfolio.images.length > 1 ? (
                <>
                  <button
                    onClick={() => navigateImage('prev')}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 rounded-full p-3 transition-colors"
                  >
                    <ChevronLeft className="w-6 h-6 text-white" />
                  </button>
                  <button
                    onClick={() => navigateImage('next')}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-black/50 hover:bg-black/70 rounded-full p-3 transition-colors"
                  >
                    <ChevronRight className="w-6 h-6 text-white" />
                  </button>
                </>
              ) : null}

              {/* 이미지 카운터 */}
              <div className="absolute bottom-4 left-1/2 transform -translate-x-1/2 bg-black/70 rounded-lg px-4 py-2">
                <span className="text-white font-medium">
                  {selectedImageIndex + 1} / {Array.isArray(portfolio.images) ? portfolio.images.length : 0}
                </span>
              </div>
            </div>
          </div>
        </div>
      ) : null}
    </BreadcrumbWrapper>
  );
}
