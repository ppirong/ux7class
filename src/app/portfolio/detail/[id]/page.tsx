"use client";

import React, { useState, useEffect, useCallback } from "react";
import { useRouter, useParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import Image from "next/image";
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
  ZoomIn,
  ChevronLeft,
  ChevronRight,
  X,
  Building,
  Award,
  TrendingUp,
  CheckCircle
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

interface PortfolioNavigation {
  prevPortfolio: { id: number; title: string } | null;
  nextPortfolio: { id: number; title: string } | null;
  totalCount: number;
  currentIndex: number;
}

export default function PortfolioDetailPage() {
  const router = useRouter();
  const params = useParams();
  useUser();
  
  // 네비게이션 히스토리 관리
  const navigationHistory = useNavigationHistory({
    pageName: 'portfolio-detail',
    enableTabTracking: false,
  });
  const [portfolio, setPortfolio] = useState<PortfolioDetailData | null>(null);
  const [navigation, setNavigation] = useState<PortfolioNavigation | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [selectedImageIndex, setSelectedImageIndex] = useState(0);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  
  const portfolioId = Array.isArray(params.id) ? params.id[0] : params.id;

  // 포트폴리오 데이터 로드
  const fetchPortfolio = useCallback(async () => {
    try {
      setIsLoading(true);
      
      // 포트폴리오 정보와 네비게이션 정보를 병렬로 로드
      const [portfolioResponse, navigationResponse] = await Promise.all([
        fetch(`/api/portfolio/public/${portfolioId}`),
        fetch(`/api/portfolio/navigation/${portfolioId}`)
      ]);
      
      if (!portfolioResponse.ok) {
        if (portfolioResponse.status === 404) {
          toast.error("포트폴리오를 찾을 수 없습니다.", {
            description: "삭제되었거나 존재하지 않는 포트폴리오입니다.",
            duration: 4000,
          });
          router.push('/contractor-profile?tab=포트폴리오');
          return;
        }
        throw new Error('포트폴리오를 가져오는데 실패했습니다.');
      }
      
      const portfolioData = await portfolioResponse.json();
      setPortfolio(portfolioData.portfolio);
      
      // 네비게이션 정보 설정 (실패해도 포트폴리오는 표시)
      if (navigationResponse.ok) {
        const navigationData = await navigationResponse.json();
        setNavigation(navigationData.navigation);
      }
      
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

  // 페이지 로드 시 스크롤을 상단으로 이동
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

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

  // 포트폴리오 네비게이션
  const navigateToPortfolio = useCallback((portfolioId: number) => {
    // 네비게이션 전에 스크롤을 상단으로 이동
    window.scrollTo(0, 0);
    
    // 중요: 포트폴리오 간 네비게이션 시에도 기존 히스토리를 보존
    // navigationHistory 라이브러리에 contractor-profile 히스토리가 있는지 확인하고 보존
    const contractorProfilePath = navigationHistory.getReturnPath('contractor-profile');
    
    if (contractorProfilePath) {
      console.log('contractor-profile 히스토리 보존됨:', contractorProfilePath);
    }
    
    router.push(`/portfolio/detail/${portfolioId}`);
  }, [router, navigationHistory]);

  // 키보드 네비게이션
  useEffect(() => {
    const handleKeyPress = (event: KeyboardEvent) => {
      if (!navigation) return;
      
      // ESC키로 갤러리 닫기
      if (event.key === 'Escape' && isGalleryOpen) {
        closeGallery();
        return;
      }
      
      // 갤러리가 열려있으면 다른 키보드 이벤트 무시
      if (isGalleryOpen) return;
      
      // 좌우 화살표로 포트폴리오 네비게이션
      if (event.key === 'ArrowLeft' && navigation.prevPortfolio) {
        event.preventDefault();
        navigateToPortfolio(navigation.prevPortfolio.id);
      } else if (event.key === 'ArrowRight' && navigation.nextPortfolio) {
        event.preventDefault();
        navigateToPortfolio(navigation.nextPortfolio.id);
      }
    };

    window.addEventListener('keydown', handleKeyPress);
    return () => window.removeEventListener('keydown', handleKeyPress);
  }, [navigation, isGalleryOpen, navigateToPortfolio]);

  // 뒤로가기
  const handleBack = () => {
    // 히스토리를 확인하여 이전 페이지로 돌아가기
    const contractorProfilePath = navigationHistory.getReturnPath('contractor-profile');
    const contractorRegisterPath = navigationHistory.getReturnPath('contractor-register');
    
    if (contractorProfilePath) {
      router.push(contractorProfilePath);
    } else if (contractorRegisterPath) {
      router.push(contractorRegisterPath);
    } else {
      // 기본값으로 contractor-profile 포트폴리오 탭으로 이동
      router.push('/contractor-profile?tab=포트폴리오');
    }
  };



  // 가격 포맷팅
  const formatPrice = (price: number | null) => {
    if (!price || price === 0) return '가격 협의';
    return price.toLocaleString() + '원';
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


      <div className="max-w-7xl mx-auto px-4 md:px-6 py-6 md:py-8">
        {/* 포트폴리오 네비게이션 */}
        {navigation && navigation.totalCount > 1 && (
          <>
            {/* 데스크톱 네비게이션 */}
            <div className="mb-8 hidden md:block">
              <div className="flex items-center justify-between bg-gradient-to-r from-gray-900/60 to-gray-800/60 backdrop-blur-sm border border-gray-700/50 rounded-2xl p-4 md:p-6 shadow-2xl">
                {/* 이전 포트폴리오 */}
                <div className="flex-1">
                  {navigation.prevPortfolio ? (
                    <button
                      onClick={() => navigateToPortfolio(navigation.prevPortfolio!.id)}
                      className="group flex items-center space-x-3 text-left w-full hover:bg-gray-800/50 rounded-xl p-3 transition-all duration-300 hover:scale-105"
                    >
                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                        <ChevronLeft className="w-5 h-5 text-white" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400 mb-1">이전 포트폴리오</p>
                        <p className="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                          {navigation.prevPortfolio.title}
                        </p>
                      </div>
                    </button>
                  ) : (
                    <div className="p-3">
                      <div className="flex items-center space-x-3 opacity-30">
                        <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                          <ChevronLeft className="w-5 h-5 text-gray-500" />
                        </div>
                        <div>
                          <p className="text-xs text-gray-500">이전 포트폴리오</p>
                          <p className="text-sm text-gray-500">첫 번째 포트폴리오</p>
                        </div>
                      </div>
                    </div>
                  )}
                </div>

                {/* 중앙 인디케이터 */}
                <div className="flex-shrink-0 mx-4 md:mx-8">
                  <div className="text-center">
                    <div className="bg-gradient-to-r from-purple-600 to-blue-600 text-white text-xs font-bold px-4 py-2 rounded-full shadow-lg">
                      {navigation.currentIndex} / {navigation.totalCount}
                    </div>
                    <p className="text-xs text-gray-400 mt-2">포트폴리오</p>
                  </div>
                </div>

                {/* 다음 포트폴리오 */}
                <div className="flex-1">
                  {navigation.nextPortfolio ? (
                    <button
                      onClick={() => navigateToPortfolio(navigation.nextPortfolio!.id)}
                      className="group flex items-center justify-end space-x-3 text-right w-full hover:bg-gray-800/50 rounded-xl p-3 transition-all duration-300 hover:scale-105"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="text-xs text-gray-400 mb-1">다음 포트폴리오</p>
                        <p className="text-sm font-medium text-white truncate group-hover:text-purple-300 transition-colors">
                          {navigation.nextPortfolio.title}
                        </p>
                      </div>
                      <div className="flex-shrink-0 w-10 h-10 bg-gradient-to-r from-purple-600 to-blue-600 rounded-full flex items-center justify-center group-hover:shadow-lg group-hover:shadow-purple-500/25 transition-all duration-300">
                        <ChevronRight className="w-5 h-5 text-white" />
                      </div>
                    </button>
                  ) : (
                    <div className="p-3">
                      <div className="flex items-center justify-end space-x-3 opacity-30">
                        <div>
                          <p className="text-xs text-gray-500">다음 포트폴리오</p>
                          <p className="text-sm text-gray-500">마지막 포트폴리오</p>
                        </div>
                        <div className="w-10 h-10 bg-gray-600 rounded-full flex items-center justify-center">
                          <ChevronRight className="w-5 h-5 text-gray-500" />
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* 모바일 네비게이션 */}
            <div className="mb-6 md:hidden">
              <div className="bg-gradient-to-r from-gray-900/80 to-gray-800/80 backdrop-blur-sm border border-gray-700/50 rounded-xl p-3 shadow-xl">
                <div className="flex items-center justify-between">
                  {/* 이전 버튼 */}
                  <button
                    onClick={() => navigation.prevPortfolio && navigateToPortfolio(navigation.prevPortfolio.id)}
                    disabled={!navigation.prevPortfolio}
                    className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                      navigation.prevPortfolio
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25'
                        : 'bg-gray-600 opacity-30 cursor-not-allowed'
                    }`}
                  >
                    <ChevronLeft className="w-5 h-5 text-white" />
                  </button>

                  {/* 현재 위치 및 제목 */}
                  <div className="flex-1 mx-3 text-center">
                    <div className="bg-gradient-to-r from-purple-600/20 to-blue-600/20 border border-purple-500/30 rounded-lg px-3 py-1 mb-1">
                      <span className="text-xs font-bold text-purple-300">
                        {navigation.currentIndex} / {navigation.totalCount}
                      </span>
                    </div>
                    <p className="text-xs text-gray-400 truncate">포트폴리오 탐색</p>
                  </div>

                  {/* 다음 버튼 */}
                  <button
                    onClick={() => navigation.nextPortfolio && navigateToPortfolio(navigation.nextPortfolio.id)}
                    disabled={!navigation.nextPortfolio}
                    className={`flex items-center justify-center w-10 h-10 rounded-full transition-all duration-300 ${
                      navigation.nextPortfolio
                        ? 'bg-gradient-to-r from-purple-600 to-blue-600 hover:scale-110 hover:shadow-lg hover:shadow-purple-500/25'
                        : 'bg-gray-600 opacity-30 cursor-not-allowed'
                    }`}
                  >
                    <ChevronRight className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8">
          {/* 메인 콘텐츠 */}
          <div className="lg:col-span-8">
            {/* 포트폴리오 헤더 */}
            <div className="mb-6 md:mb-8">
              <h1 className="text-2xl md:text-3xl lg:text-4xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-4 md:mb-6 leading-tight">
                {portfolio.title}
              </h1>
              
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
              
              {portfolio.description ? (
                <p className="text-gray-300 text-base md:text-lg leading-relaxed">
                  {portfolio.description.length > 500 
                    ? portfolio.description.substring(0, 500) + '...' 
                    : portfolio.description}
                </p>
              ) : null}
            </div>

            {/* 이미지 갤러리 */}
            {portfolio.images && Array.isArray(portfolio.images) && portfolio.images.length > 0 ? (
              <Card className="mb-8 bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl overflow-hidden">
                <CardContent className="p-0">
                  {/* 메인 이미지 */}
                  <div className="relative aspect-video bg-gray-800 overflow-hidden cursor-pointer group">
                    <Image
                      src={(portfolio.images as string[])[selectedImageIndex]}
                      alt={`${portfolio.title} - 이미지 ${selectedImageIndex + 1}`}
                      fill
                      className="object-cover transition-transform duration-300 group-hover:scale-105"
                      sizes="(max-width: 768px) 100vw, (max-width: 1200px) 80vw, 70vw"
                      priority={selectedImageIndex === 0}
                      unoptimized={true}
                      placeholder="blur"
                      blurDataURL="data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2wBDAAYEBQYFBAYGBQYHBwYIChAKCgkJChQODwwQFxQYGBcUFhYaHSUfGhsjHBYWICwgIyYnKSopGR8tMC0oMCUoKSj/2wBDAQcHBwoIChMKChMoGhYaKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCgoKCj/wAARCAAIAAoDASIAAhEBAxEB/8QAFQABAQAAAAAAAAAAAAAAAAAAAAv/xAAhEAACAQMDBQAAAAAAAAAAAAABAgMABAUGIWGRkbHB0f/EABUBAQEAAAAAAAAAAAAAAAAAAAMF/8QAGhEAAgIDAAAAAAAAAAAAAAAAAAECEgMRkf/aAAwDAQACEQMRAD8AltJagyeH0AthI5xdrLcNM91BF5pX2HaH9bcfaSXWGaRmknyJckliyjqTzSlT54b6bk+h0R7KOd3y+xLNSBAMo5s0+TQINjEjcLxrQ5pKOmfSLVJ1jjLF5HcZlP8AGE7Qpk3VQhQQRV+mFe80A8r83fL5GD33Y8fDCxwsQl8tD90qBLJIDO4hbWHYVJlFjON1z8kXdGYPPD+eqrXmj68q8BqhRzgPFWCw=="
                      onClick={() => openGallery(selectedImageIndex)}
                      onError={(e) => {
                        console.error('메인 이미지 로드 실패:', (portfolio.images as string[])[selectedImageIndex]);
                        const target = e.target as HTMLImageElement;
                        target.style.display = 'none';
                      }}
                      onLoad={() => {
                        console.log('메인 이미지 로드 성공:', (portfolio.images as string[])[selectedImageIndex]);
                      }}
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
                            className={`flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 relative ${
                              selectedImageIndex === index
                                ? 'border-purple-500 ring-2 ring-purple-500/30'
                                : 'border-gray-600 hover:border-gray-500'
                            }`}
                          >
                            <Image
                              src={image}
                              alt={`썸네일 ${index + 1}`}
                              fill
                              className="object-cover"
                              sizes="64px"
                              priority={false}
                              unoptimized={true}
                              onError={(e) => {
                                console.error('썸네일 이미지 로드 실패:', image);
                                const target = e.target as HTMLImageElement;
                                target.style.display = 'none';
                              }}
                              onLoad={() => {
                                console.log('썸네일 이미지 로드 성공:', image);
                              }}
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

                  {/* 작업 연도 */}
                  <div className="space-y-2">
                    <div className="flex items-center text-gray-400">
                      <Calendar className="w-4 h-4 mr-2" />
                      <span className="text-sm font-medium">작업 연도</span>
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
              <Image
                src={(portfolio.images as string[])[selectedImageIndex]}
                alt={`${portfolio.title} - 이미지 ${selectedImageIndex + 1}`}
                width={1200}
                height={800}
                className="max-w-full max-h-full object-contain"
                sizes="100vw"
                priority={true}
                unoptimized={true}
                onError={(e) => {
                  console.error('갤러리 모달 이미지 로드 실패:', (portfolio.images as string[])[selectedImageIndex]);
                  const target = e.target as HTMLImageElement;
                  target.style.display = 'none';
                }}
                onLoad={() => {
                  console.log('갤러리 모달 이미지 로드 성공:', (portfolio.images as string[])[selectedImageIndex]);
                }}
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

      {/* 플로팅 네비게이션 (양쪽 사이드) */}
      {navigation && navigation.totalCount > 1 && (
        <>
          {/* 왼쪽 사이드 - 이전 포트폴리오 */}
          {navigation.prevPortfolio && (
            <button
              onClick={() => navigateToPortfolio(navigation.prevPortfolio!.id)}
              className="fixed left-4 top-1/2 transform -translate-y-1/2 z-40 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full p-3 shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 hover:scale-110 group hidden lg:flex items-center justify-center"
              title={`이전: ${navigation.prevPortfolio.title}`}
            >
              <ChevronLeft className="w-6 h-6 text-white" />
              <div className="absolute left-full ml-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="bg-gray-900 text-white text-sm rounded-lg px-3 py-2 shadow-xl border border-gray-700 max-w-48">
                  <p className="text-xs text-gray-400 mb-1">이전 포트폴리오</p>
                  <p className="font-medium truncate">{navigation.prevPortfolio.title}</p>
                </div>
              </div>
            </button>
          )}

          {/* 오른쪽 사이드 - 다음 포트폴리오 */}
          {navigation.nextPortfolio && (
            <button
              onClick={() => navigateToPortfolio(navigation.nextPortfolio!.id)}
              className="fixed right-4 top-1/2 transform -translate-y-1/2 z-40 bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 rounded-full p-3 shadow-2xl hover:shadow-purple-500/25 transition-all duration-300 hover:scale-110 group hidden lg:flex items-center justify-center"
              title={`다음: ${navigation.nextPortfolio.title}`}
            >
              <ChevronRight className="w-6 h-6 text-white" />
              <div className="absolute right-full mr-4 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none">
                <div className="bg-gray-900 text-white text-sm rounded-lg px-3 py-2 shadow-xl border border-gray-700 max-w-48">
                  <p className="text-xs text-gray-400 mb-1">다음 포트폴리오</p>
                  <p className="font-medium truncate">{navigation.nextPortfolio.title}</p>
                </div>
              </div>
            </button>
          )}
        </>
      )}
    </BreadcrumbWrapper>
  );
}
