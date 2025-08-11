"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { useUser, UserButton } from "@clerk/nextjs";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { SavedMediaFile } from "@/components/MediaUploadTab";
import MediaGalleryCarousel from "@/components/MediaGalleryCarousel";
import { 
  Star, 
  MapPin, 
  Users, 
  Clock, 
  CreditCard, 
  FileText, 
  ArrowRight, 
  Phone, 
  Shield, 
  CheckCircle,
  Heart,
  Share2,
  MessageCircle,
  User,
  Rocket,
  Badge as BadgeIcon,
  Building,
  Camera,
  Award,
  TrendingUp,
  Calendar,
  Filter,
  ChevronDown,
  ChevronRight,
  Image as ImageIcon,
  Play,
  MoreHorizontal,
  ThumbsUp,
  Verified,
  Crown,
  Zap,
  Target,
  CheckCircle2,
  Video
} from "lucide-react";

interface ContractorData {
  id: number;
  businessName: string;
  description: string;
  serviceDetails?: string;
  experienceDetails?: string;
  location: string;
  serviceRadius: number;
  phone: string;
  totalExperience: number | null;
  employeeCount: number;
  contactHours: string;
  isVerified: boolean;
  hasBusinessLicense: boolean;
  hasSumgoPayVerification: boolean;
  isRocketResponse: boolean;
  totalJobs: number;
  averageRating: string;
  totalReviews: number;
  responseTimeHours: number;
  completionRate: number;
  rehireRate: number;
  acceptsCard: boolean;
  acceptsTransfer: boolean;
  acceptsCash: boolean;
  acceptsSumgoPay: boolean;
  canIssueTaxInvoice: boolean;
}

export default function ContractorPage() {
  const router = useRouter();
  const { user, isLoaded } = useUser();
  const [contractorData, setContractorData] = useState<ContractorData | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("질문답변");
  const [likedReviews, setLikedReviews] = useState<Set<number>>(new Set());
  const [expandedAnswers, setExpandedAnswers] = useState<Set<number>>(new Set());
  const [mediaFiles, setMediaFiles] = useState<SavedMediaFile[]>([]);
  const [isLoadingMedia, setIsLoadingMedia] = useState(false);
  const [isGalleryOpen, setIsGalleryOpen] = useState(false);
  const [galleryInitialIndex, setGalleryInitialIndex] = useState(0);

  const toggleLike = (reviewId: number) => {
    const newLiked = new Set(likedReviews);
    if (newLiked.has(reviewId)) {
      newLiked.delete(reviewId);
    } else {
      newLiked.add(reviewId);
    }
    setLikedReviews(newLiked);
  };

  const toggleAnswer = (answerId: number) => {
    const newExpanded = new Set(expandedAnswers);
    if (newExpanded.has(answerId)) {
      newExpanded.delete(answerId);
    } else {
      newExpanded.add(answerId);
    }
    setExpandedAnswers(newExpanded);
  };

  // 갤러리 열기 핸들러
  const openGallery = (index: number) => {
    setGalleryInitialIndex(index);
    setIsGalleryOpen(true);
  };

  // 갤러리 닫기 핸들러
  const closeGallery = () => {
    setIsGalleryOpen(false);
  };

  // 미디어 파일 로드
  const loadMediaFiles = async () => {
    setIsLoadingMedia(true);
    try {
      const response = await fetch('/api/media?category=gallery');
      if (response.ok) {
        const data = await response.json();
        setMediaFiles(data.mediaFiles || []);
      } else {
        console.error('미디어 파일 로드 실패');
      }
    } catch (error) {
      console.error('미디어 파일 로드 오류:', error);
    } finally {
      setIsLoadingMedia(false);
    }
  };

  // 시공업체 데이터 로드
  useEffect(() => {
    async function loadContractorData() {
      if (!isLoaded) return;
      
      if (!user) {
        router.push('/');
        return;
      }

      try {
        const response = await fetch('/api/contractor/register');
        if (response.ok) {
          const data = await response.json();
          setContractorData(data.contractor);
          // 시공업체 데이터 로드 후 미디어 파일도 로드
          await loadMediaFiles();
        } else if (response.status === 404) {
          // 등록되지 않은 경우 등록 페이지로 리디렉션
          router.push('/contractor-register');
          return;
        }
      } catch (error) {
        console.error('시공업체 데이터 로드 오류:', error);
      } finally {
        setIsLoading(false);
      }
    }

    loadContractorData();
  }, [user, isLoaded, router]);

  const tabs = ["고수 정보", "포트폴리오", "사진/동영상", "리뷰 69", "질문답변"];

  // 로딩 상태 표시
  if (!isLoaded || isLoading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <p className="text-gray-400">시공업체 정보 로드 중...</p>
        </div>
      </div>
    );
  }

  if (!contractorData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center">
        <div className="text-center space-y-4">
          <p className="text-gray-400">시공업체 정보를 불러올 수 없습니다.</p>
          <Button onClick={() => router.push('/contractor-register')} className="bg-purple-600 hover:bg-purple-700">
            다시 등록하기
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white">
      {/* Enhanced Header */}
      <header className="border-b border-gray-800/50 bg-[#0f1012]/95 backdrop-blur-md sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            {/* Logo Section */}
            <div className="flex items-center space-x-8">
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
                아이따셔
              </div>
              <nav className="hidden md:flex space-x-6">
                {["견적요청", "고수찾기", "마켓", "커뮤니티"].map((item) => (
                  <a 
                    key={item}
                    href="#" 
                    className="text-gray-300 hover:text-white transition-all duration-200 hover:scale-105 font-medium"
                  >
                    {item}
                  </a>
                ))}
              </nav>
            </div>

            {/* Right Section */}
            <div className="flex items-center space-x-4">
              <div className="hidden lg:flex items-center space-x-1 text-sm text-gray-400">
                <Phone className="w-4 h-4" />
                <span>1599-5319</span>
              </div>
              
              {/* Enhanced Navigation */}
              <div className="flex items-center space-x-3">
                {["받은요청", "바로견적"].map((item) => (
                  <Button key={item} variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800/50">
                    {item}
                  </Button>
                ))}
                
                <div className="relative">
                  <Button variant="ghost" size="sm" className="text-gray-300 hover:text-white hover:bg-gray-800/50">
                    <MessageCircle className="w-4 h-4 mr-1" />
                    채팅
                  </Button>
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                    3
                  </span>
                </div>
                
                <Button 
                  variant="ghost" 
                  size="sm" 
                  onClick={() => router.push('/contractor-register?mode=edit')}
                  className="text-gray-300 hover:text-white hover:bg-gray-800/50"
                >
                  프로필
                </Button>
              </div>

              <UserButton />
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Main Content */}
          <div className="lg:col-span-8">
            {/* Enhanced Profile Header */}
            <div className="relative mb-8">
              {/* Background with gradient overlay */}
              <div className="h-32 bg-gradient-to-r from-purple-600/20 via-blue-600/20 to-teal-600/20 rounded-t-2xl relative overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-br from-black/40 to-transparent" />
                <div className="absolute bottom-4 right-4">
                  <div className="flex flex-col items-end space-y-3">
                    {/* 설명 말풍선 */}
                    <div className="relative">
                      <div className="bg-white/95 text-gray-800 text-xs px-3 py-2 rounded-lg shadow-lg backdrop-blur-sm border border-white/20">
                        마음에 드는 고수를 찜해보세요
                      </div>
                      {/* 말풍선 꼬리 */}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2">
                        <div className="w-0 h-0 border-l-4 border-r-4 border-t-4 border-transparent border-t-white/95"></div>
                      </div>
                      {/* 연결선 */}
                      <div className="absolute top-full left-1/2 transform -translate-x-1/2 w-px h-2 bg-white/30"></div>
                    </div>
                    
                    {/* 버튼들 */}
                    <div className="flex space-x-2">
                      <Button size="sm" variant="outline" className="bg-black/50 border-gray-700 hover:bg-black/70 hover:border-pink-500/50 transition-all duration-200">
                        <Heart className="w-4 h-4 mr-1" />
                        찜하기
                      </Button>
                      <Button size="sm" variant="outline" className="bg-black/50 border-gray-700 hover:bg-black/70">
                        <Share2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </div>

              {/* Profile Content */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 rounded-t-none shadow-2xl backdrop-blur-sm">
                <CardContent className="p-6">
                  <div className="flex flex-col md:flex-row items-start md:items-center space-y-4 md:space-y-0 md:space-x-6">
                    {/* Profile Image */}
                    <div className="relative -mt-12 md:-mt-16">
                      <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 p-1">
                        <div className="w-full h-full rounded-full bg-gray-800 flex items-center justify-center">
                          <User className="w-12 h-12 md:w-16 md:h-16 text-gray-400" />
                        </div>
                      </div>
                      <div className="absolute -bottom-1 -right-1 bg-green-500 rounded-full p-1">
                        <Verified className="w-4 h-4 text-white" />
                      </div>
                    </div>

                    {/* Profile Info */}
                    <div className="flex-1 space-y-3">
                      <div>
                        <h1 className="text-2xl md:text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-2">
                          {contractorData.businessName}
                        </h1>
                        <p className="text-gray-300 text-lg">단열/결로 시공 전문가</p>
                      </div>

                      <div className="flex items-center space-x-2 text-gray-400">
                        <MapPin className="w-4 h-4" />
                        <span>{contractorData.location} / {contractorData.serviceRadius}km 이동가능</span>
                      </div>

                      {/* Enhanced Badges */}
                      <div className="flex flex-wrap gap-2">
                        {contractorData.isRocketResponse && (
                          <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30">
                            <Rocket className="w-3 h-3 mr-1" />
                            로켓응답
                          </Badge>
                        )}
                        {contractorData.isVerified && (
                          <Badge className="bg-green-500/20 text-green-400 border-green-500/30">
                            <Shield className="w-3 h-3 mr-1" />
                            본인인증
                          </Badge>
                        )}
                        {contractorData.hasBusinessLicense && (
                          <Badge className="bg-yellow-500/20 text-yellow-400 border-yellow-500/30">
                            <Building className="w-3 h-3 mr-1" />
                            사업자등록증
                          </Badge>
                        )}
                        {contractorData.hasSumgoPayVerification && (
                          <Badge className="bg-purple-500/20 text-purple-400 border-purple-500/30">
                            <Crown className="w-3 h-3 mr-1" />
                            숨고페이
                          </Badge>
                        )}
                      </div>
                    </div>
                  </div>


                </CardContent>
              </Card>
            </div>

            {/* Description */}
            <Card className="mb-6 bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
              <CardContent className="p-6">
                <p className="text-gray-300 leading-relaxed">
                  {contractorData.description}
                </p>
              </CardContent>
            </Card>

            {/* Enhanced Stats */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-8">
              {[
                { label: "고용", value: `${contractorData.totalJobs}회`, icon: Users, color: "blue" },
                { label: "리뷰", value: contractorData.averageRating, subValue: `(${contractorData.totalReviews})`, icon: Star, color: "yellow" },
                { label: "총 경력", value: contractorData.totalExperience ? `${contractorData.totalExperience}년` : "정보없음", icon: Award, color: "purple" }
              ].map((stat, index) => (
                <Card key={index} className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 hover:border-gray-600/50 transition-all duration-300 hover:scale-105 shadow-xl hover:shadow-2xl">
                  <CardContent className="p-6 text-center">
                    <div className={`inline-flex p-3 rounded-full bg-${stat.color}-500/20 mb-3`}>
                      <stat.icon className={`w-6 h-6 text-${stat.color}-400`} />
                    </div>
                    <div className="text-2xl font-bold text-white">{stat.value}</div>
                    <div className="text-sm text-gray-400">{stat.label}</div>
                    {stat.subValue && (
                      <div className="text-xs text-gray-500 mt-1">{stat.subValue}</div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>

            {/* Enhanced Navigation Tabs */}
            <div className="sticky top-16 z-40 mb-8">
              <Card className="bg-gray-900/95 border-gray-700/50 backdrop-blur-md shadow-xl">
                <CardContent className="p-0">
                  <div className="flex overflow-x-auto scrollbar-hide">
                    {tabs.map((tab) => (
                      <button
                        key={tab}
                        onClick={() => setActiveTab(tab)}
                        className={`px-6 py-4 whitespace-nowrap font-medium transition-all duration-200 border-b-2 ${
                          activeTab === tab
                            ? "border-blue-500 text-blue-400 bg-blue-500/10"
                            : "border-transparent text-gray-400 hover:text-gray-200 hover:bg-gray-800/50"
                        }`}
                      >
                        {tab}
                      </button>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* Tab Content */}
            {activeTab === "고수 정보" && (
              <div className="space-y-8">
                {/* Professional Info */}
                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-xl text-white flex items-center">
                      <User className="w-5 h-5 mr-2 text-blue-400" />
                      고수 정보
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {[
                      { icon: Users, text: `직원수 ${contractorData.employeeCount}명` },
                      { icon: Clock, text: `연락 가능 시간 : ${contractorData.contactHours}` },
                      { 
                        icon: CreditCard, 
                        text: [
                          contractorData.acceptsSumgoPay && "숨고페이",
                          contractorData.acceptsCard && "카드결제",
                          contractorData.acceptsTransfer && "계좌이체",
                          contractorData.acceptsCash && "현금결제"
                        ].filter(Boolean).join(", ") + " 가능" 
                      },
                      { icon: FileText, text: contractorData.canIssueTaxInvoice ? "세금계산서 발행 가능" : "세금계산서 발행 불가" }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center space-x-3 p-3 rounded-lg bg-gray-800/50 hover:bg-gray-800/70 transition-colors">
                        <item.icon className="w-5 h-5 text-gray-400" />
                        <span className="text-gray-300">{item.text}</span>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                {/* Service Details */}
                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-xl text-white">서비스 상세설명</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="text-gray-300 leading-relaxed space-y-4">
                      {contractorData.serviceDetails ? (
                        contractorData.serviceDetails.split('\n').map((line, index) => (
                          <p key={index}>{line}</p>
                        ))
                      ) : (
                        <>
                          <p>안녕하세요<br />문의주셔서 감사드립니다</p>
                          <p>사진 부탁드립니다<br />견적하는데 필요합니다<br />(촬영방법:근접사진+벽 또는 천장 전체적으로 보이게)<br />확인후 견적서 올리겠습니다</p>
                          <p>010문자나 카톡으로도 가능합니다<br />5142 9929</p>
                        </>
                      )}
                    </div>

                  </CardContent>
                </Card>

                {/* Experience */}
                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-xl text-white flex items-center">
                      <Award className="w-5 h-5 mr-2 text-yellow-400" />
                      경력
                    </CardTitle>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-start space-x-3">
                        <CheckCircle className="w-5 h-5 text-purple-400 mt-1" />
                        <div>
                          <h3 className="font-medium text-purple-400">
                            총 경력 {contractorData.totalExperience ? `${contractorData.totalExperience}년` : '정보없음'}
                          </h3>
                          {contractorData.experienceDetails ? (
                            <div className="mt-2 space-y-2">
                              {contractorData.experienceDetails.split('\n').map((line, index) => (
                                <p key={index} className="text-gray-300 text-sm">{line}</p>
                              ))}
                            </div>
                          ) : (
                            <>
                              <h4 className="text-white mt-2">시스템단열대표. 미국스틸하우스기술연수</h4>
                              <p className="text-gray-400 text-sm">2000년 2월 - 현재 · 25년 7개월</p>
                              <p className="text-gray-300 text-sm mt-1">단열 설계,시공. 특허12개.국가건설핵심기술연구업체선정(주택설계100개)</p>
                            </>
                          )}
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
            )}

            {activeTab === "포트폴리오" && (
              <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <ImageIcon className="w-5 h-5 mr-2 text-green-400" />
                    포트폴리오
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    {Array.from({ length: 6 }).map((_, index) => (
                      <div key={index} className="group relative aspect-video bg-gray-800 rounded-lg overflow-hidden hover:scale-105 transition-transform duration-300 cursor-pointer">
                        <div className="absolute inset-0 bg-gradient-to-br from-purple-600/20 to-blue-600/20" />
                        <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                          <Play className="w-8 h-8 text-white" />
                        </div>
                        <div className="absolute bottom-0 left-0 right-0 p-3 bg-gradient-to-t from-black/80 to-transparent">
                          <h4 className="text-white text-sm font-medium">베란다외벽과 천장...</h4>
                          <p className="text-gray-300 text-xs">단열/결로 시공</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            )}

            {activeTab === "사진/동영상" && (
              <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center justify-between">
                    <div className="flex items-center">
                      <Camera className="w-5 h-5 mr-2 text-pink-400" />
                      사진 및 동영상
                    </div>
                    <span className="text-sm text-gray-400">{mediaFiles.length}개 파일</span>
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  {isLoadingMedia ? (
                    <div className="flex items-center justify-center py-12">
                      <div className="flex flex-col items-center space-y-4">
                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-pink-400"></div>
                        <span className="text-gray-400">미디어 파일 로딩 중...</span>
                      </div>
                    </div>
                  ) : mediaFiles.length === 0 ? (
                    <div className="text-center py-12">
                      <div className="flex flex-col items-center space-y-4">
                        <div className="w-16 h-16 bg-gray-800/50 rounded-full flex items-center justify-center">
                          <ImageIcon className="w-8 h-8 text-gray-400" />
                        </div>
                        <div className="space-y-2">
                          <h3 className="text-lg font-medium text-gray-400">등록된 사진이나 동영상이 없습니다</h3>
                          <p className="text-gray-500 text-sm">시공업체 등록 페이지에서 사진과 동영상을 추가해보세요</p>
                        </div>
                        <Button 
                          variant="outline" 
                          className="border-gray-600 text-purple-400 hover:bg-purple-500/10"
                          onClick={() => router.push('/contractor-register?mode=edit')}
                        >
                          사진/동영상 추가하기
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                        {mediaFiles.slice(0, 3).map((media, index) => (
                          <div 
                            key={media.id} 
                            className="aspect-video bg-gray-800 rounded-lg hover:scale-105 transition-transform duration-300 cursor-pointer overflow-hidden relative group"
                            onClick={() => openGallery(index)}
                          >
                            {media.type === 'image' ? (
                              <img
                                src={media.filePath}
                                alt={media.originalFileName}
                                className="w-full h-full object-cover"
                                onError={(e) => {
                                  const target = e.target as HTMLImageElement;
                                  target.style.display = 'none';
                                  // 에러 발생 시 기본 아이콘 표시
                                  const errorDiv = document.createElement('div');
                                  errorDiv.className = 'w-full h-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center';
                                  errorDiv.innerHTML = `<svg class="w-8 h-8 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z"></path></svg>`;
                                  target.parentNode?.appendChild(errorDiv);
                                }}
                              />
                            ) : (
                              <div className="w-full h-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center">
                                <div className="text-center">
                                  <Video className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                                  <span className="text-xs text-gray-400">동영상</span>
                                </div>
                              </div>
                            )}
                            
                            {/* 파일 타입 아이콘 */}
                            <div className="absolute top-2 left-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <div className={`w-6 h-6 rounded-full flex items-center justify-center ${
                                media.type === 'image' 
                                  ? 'bg-green-500/80 text-white' 
                                  : 'bg-purple-500/80 text-white'
                              }`}>
                                {media.type === 'image' ? (
                                  <ImageIcon className="w-3 h-3" />
                                ) : (
                                  <Video className="w-3 h-3" />
                                )}
                              </div>
                            </div>

                            {/* 파일 정보 오버레이 */}
                            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent p-2 opacity-0 group-hover:opacity-100 transition-opacity">
                              <p className="text-white text-xs font-medium truncate">
                                {media.originalFileName}
                              </p>
                              <p className="text-gray-300 text-xs">
                                {(media.fileSize / (1024 * 1024)).toFixed(1)} MB
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      
                      {mediaFiles.length > 3 && (
                        <div className="text-center mt-6">
                          <Button 
                            variant="outline" 
                            className="border-gray-600 text-purple-400 hover:bg-purple-500/10"
                            onClick={() => openGallery(0)}
                          >
                            <ImageIcon className="w-4 h-4 mr-2" />
                            더보기 ({mediaFiles.length - 3}개 더)
                            <ChevronRight className="w-4 h-4 ml-1" />
                          </Button>
                        </div>
                      )}
                    </>
                  )}
                </CardContent>
              </Card>
            )}

            {activeTab === "리뷰 69" && (
              <div className="space-y-6">
                {/* Review Stats */}
                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardContent className="p-6">
                    <div className="flex items-center space-x-4 mb-6">
                      <div className="flex items-center space-x-2">
                        <Star className="w-8 h-8 text-yellow-400 fill-current" />
                        <span className="text-3xl font-bold text-white">4.9</span>
                        <span className="text-gray-400">(69)</span>
                      </div>
                    </div>

                    <div className="space-y-3">
                      {[
                        { label: "결과물 완성도가 높아요", count: 34, percentage: 94 },
                        { label: "가격 대비 만족스러워요", count: 23, percentage: 64 },
                        { label: "약속 시간을 잘 지켜요", count: 23, percentage: 64 },
                        { label: "응대가 친절해요", count: 23, percentage: 64 }
                      ].map((item, index) => (
                        <div key={index} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="text-gray-300">{item.label}</span>
                            <span className="text-gray-400">{item.count}</span>
                          </div>
                          <div className="w-full bg-gray-700 rounded-full h-2">
                            <div 
                              className="bg-gradient-to-r from-blue-500 to-purple-500 h-2 rounded-full transition-all duration-300"
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>

                {/* Review Filters */}
                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-gray-300">사진 리뷰</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <input type="checkbox" className="rounded" />
                          <span className="text-gray-300">거래인증 리뷰</span>
                        </div>
                      </div>
                      <Button variant="outline" size="sm" className="border-gray-600">
                        최신순
                        <ChevronDown className="w-4 h-4 ml-1" />
                      </Button>
                    </div>
                  </CardContent>
                </Card>

                {/* Reviews */}
                <div className="space-y-6">
                  {[
                    {
                      id: 1,
                      name: "정**",
                      rating: 5.0,
                      date: "2달 전",
                      verified: true,
                      content: "창고가 단열이 안되어있어 겨울동안 폼블럭을 붙이고 지내다 떼었더니 곰팡이가 난리가 났습니다",
                      tags: ["결과물 완성도가 높아요", "상담이 자세해요", "약속 시간을 잘 지켜요", "요청사항을 정확히 반영해요", "응대가 친절해요"],
                      images: 2
                    },
                    {
                      id: 2,
                      name: "서**",
                      rating: 5.0,
                      date: "2달 전",
                      verified: false,
                      content: "셀프단열했는데 벽지가 떨어져서 부탁드렸는데 너무 깔끔하게 잘해주셨습니다",
                      tags: ["가격 대비 만족스러워요", "결과물 완성도가 높아요", "경험과 노하우가 많아요"],
                      images: 0
                    }
                  ].map((review) => (
                    <Card key={review.id} className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl hover:border-gray-600/50 transition-all duration-300">
                      <CardContent className="p-6">
                        <div className="flex items-start justify-between mb-4">
                          <div className="flex items-center space-x-3">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
                              <User className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="flex items-center space-x-2">
                                <span className="font-medium text-white">{review.name}</span>
                                {review.verified && (
                                  <Badge className="bg-blue-500/20 text-blue-400 border-blue-500/30 text-xs">
                                    숨고페이 거래 인증
                                  </Badge>
                                )}
                              </div>
                              <div className="text-sm text-gray-400">{review.date}</div>
                            </div>
                          </div>
                          <Button variant="ghost" size="sm">
                            <MoreHorizontal className="w-4 h-4" />
                          </Button>
                        </div>

                        <div className="flex items-center space-x-2 mb-3">
                          <Star className="w-4 h-4 text-yellow-400 fill-current" />
                          <span className="text-white font-medium">{review.rating}</span>
                          <span className="text-blue-400 font-medium">단열/결로 시공</span>
                        </div>

                        {review.images > 0 && (
                          <div className="flex space-x-2 mb-4">
                            {Array.from({ length: review.images }).map((_, index) => (
                              <div key={index} className="w-20 h-20 bg-gray-800 rounded-lg hover:scale-105 transition-transform cursor-pointer overflow-hidden">
                                <div className="w-full h-full bg-gradient-to-br from-purple-600/20 to-blue-600/20 flex items-center justify-center">
                                  <ImageIcon className="w-6 h-6 text-gray-400" />
                                </div>
                              </div>
                            ))}
                          </div>
                        )}

                        <p className="text-gray-300 mb-4 leading-relaxed">{review.content}</p>

                        <div className="flex flex-wrap gap-2 mb-4">
                          {review.tags.map((tag, index) => (
                            <Badge key={index} variant="outline" className="border-gray-600 text-gray-400 hover:border-gray-500">
                              {tag}
                            </Badge>
                          ))}
                        </div>

                        <div className="flex items-center justify-between">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => toggleLike(review.id)}
                            className={`${likedReviews.has(review.id) ? 'text-red-400' : 'text-gray-400'} hover:text-red-400`}
                          >
                            <ThumbsUp className="w-4 h-4 mr-1" />
                            도움돼요
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  ))}
                </div>

                <div className="text-center">
                  <Button variant="outline" className="border-gray-600 text-gray-400 hover:bg-gray-800/50">
                    리뷰 더보기
                    <ChevronRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              </div>
            )}

            {activeTab === "질문답변" && (
              <div className="space-y-6">
                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-xl text-white flex items-center">
                      <MessageCircle className="w-5 h-5 mr-2 text-green-400" />
                      질문답변
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-6">
                    {[
                      {
                        id: 1,
                        question: "서비스가 시작되기 전 어떤 절차로 진행하나요?",
                        answer: "1)고객님께서 주신사진으로 확인\n*방문상담이 필요한경우* = 출장비발생(3만원)\nA: 사진으로 발생원인파악이 안되는경우\nB: 작업해야되는곳이 여러곳이거나 물량이 많은경우"
                      },
                      {
                        id: 2,
                        question: "어떤 서비스를 전문적으로 제공하나요?",
                        answer: "결로 및 단열시공을 전문적으로합니다. 곰팡이생긴경우 곰팡이제거 약품처리후 단열시공합니다\n\n* 환기시키면 결로와 곰팡이발생 막을수있을까요? > 어렵습니다\n* 건설 또는 인테러어 업체에서 책임회피용으로 사용하는 단어 \"환기\" 환기로 곰팡이, 결로 방지 불가능합니다"
                      },
                      {
                        id: 3,
                        question: "서비스의 견적은 어떤 방식으로 산정 되나요?",
                        answer: "사진견적이 가능한경우 사진주시면 확인후 견적드립니다. (근접사진. 전체벽면보이게)\n탑층,1층,지하층,필로티2층인경우는 방문점검이 필요합니다. 방문견적시3~5만원의 출장비가 발생합니다\n기타 사무실,창고등의 건물도 방문이 필요할수있습니다"
                      },
                      {
                        id: 4,
                        question: "완료한 서비스 중 대표적인 서비스는 무엇인가요? 소요 시간은 얼마나 소요 되었나요?",
                        answer: "침실,거실,베란다,다락방,천장,사무실,치과,병원등 단열공사에 집중하고있습니다\n작업시간은 보통하루이며 많은경우 이틀~사흘정도입니다"
                      },
                      {
                        id: 5,
                        question: "A/S 또는 환불 규정은 어떻게 되나요?",
                        answer: "보증기간은 2년입니다. 기간내 같은증상이 발생하면 무상수리해드립니다."
                      }
                    ].map((qa) => (
                      <div key={qa.id} className="border border-gray-700 rounded-lg overflow-hidden">
                        <div className="p-4 bg-gray-800/50">
                          <h3 className="text-white font-medium">Q. {qa.question}</h3>
                        </div>
                        <div className="p-4 relative">
                          <div className={`text-gray-300 leading-relaxed transition-all duration-300 ${
                            expandedAnswers.has(qa.id) ? '' : 'max-h-20 overflow-hidden'
                          }`}>
                            {qa.answer.split('\n').map((line, index) => (
                              <p key={index} className={index > 0 ? 'mt-2' : ''}>{line}</p>
                            ))}
                          </div>
                          {!expandedAnswers.has(qa.id) && qa.answer.length > 100 && (
                            <div className="absolute bottom-0 left-0 right-0 h-12 bg-gradient-to-t from-gray-900 to-transparent flex items-end justify-end p-4">
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => toggleAnswer(qa.id)}
                                className="text-purple-400 hover:text-purple-300"
                              >
                                더보기
                              </Button>
                            </div>
                          )}
                          {expandedAnswers.has(qa.id) && (
                            <div className="mt-4 text-right">
                              <Button
                                variant="link"
                                size="sm"
                                onClick={() => toggleAnswer(qa.id)}
                                className="text-purple-400 hover:text-purple-300"
                              >
                                접기
                              </Button>
                            </div>
                          )}
                        </div>
                      </div>
                    ))}
                  </CardContent>
                </Card>

                <Card className="bg-gradient-to-br from-gray-900/90 to-gray-800/90 border-gray-700/50 shadow-xl">
                  <CardContent className="p-6 text-center">
                    <Button variant="outline" className="border-gray-600 text-gray-300 hover:bg-gray-800/50">
                      사업자 정보 확인
                    </Button>
                  </CardContent>
                </Card>
              </div>
            )}
          </div>

          {/* Enhanced Sidebar */}
          <div className="lg:col-span-4">
            <div className="sticky top-24 space-y-6">
              {/* Quote Request Card */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-2xl backdrop-blur-sm">
                <CardContent className="p-6">
                  <h3 className="text-lg font-medium text-white mb-4">
                    {contractorData.businessName} 고수에게 원하는 서비스의<br />견적을 받아보세요
                  </h3>
                  <Button className="w-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-3 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105">
                    견적 요청하기
                  </Button>
                  <p className="text-center text-sm text-gray-400 mt-4">
                    평균 {contractorData.responseTimeHours}시간 내 응답하는 고수입니다
                  </p>
                </CardContent>
              </Card>

              {/* Quick Stats */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                <CardContent className="p-6">
                  <h4 className="font-medium text-white mb-4 flex items-center">
                    <TrendingUp className="w-4 h-4 mr-2 text-green-400" />
                    빠른 정보
                  </h4>
                  <div className="space-y-3">
                    {[
                      { icon: Zap, label: "응답 시간", value: `${contractorData.responseTimeHours}시간 내` },
                      { icon: Target, label: "완료율", value: `${contractorData.completionRate}%` },
                      { icon: CheckCircle2, label: "재고용률", value: `${contractorData.rehireRate}%` }
                    ].map((item, index) => (
                      <div key={index} className="flex items-center justify-between p-3 bg-gray-800/50 rounded-lg">
                        <div className="flex items-center space-x-2">
                          <item.icon className="w-4 h-4 text-gray-400" />
                          <span className="text-gray-300 text-sm">{item.label}</span>
                        </div>
                        <span className="text-white font-medium text-sm">{item.value}</span>
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>

              {/* Recent Activity */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                <CardContent className="p-6">
                  <h4 className="font-medium text-white mb-4 flex items-center">
                    <Calendar className="w-4 h-4 mr-2 text-blue-400" />
                    최근 활동
                  </h4>
                  <div className="space-y-3">
                    {[
                      "새로운 포트폴리오 추가",
                      "고객 리뷰 답글 작성",
                      "견적서 발송 완료"
                    ].map((activity, index) => (
                      <div key={index} className="text-sm text-gray-400 p-2 bg-gray-800/30 rounded">
                        {activity}
                      </div>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* 미디어 갤러리 캐러셀 모달 */}
      <MediaGalleryCarousel
        isOpen={isGalleryOpen}
        onClose={closeGallery}
        mediaFiles={mediaFiles}
        initialIndex={galleryInitialIndex}
      />
    </div>
  );
}