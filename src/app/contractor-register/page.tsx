"use client";

import { useState, useEffect } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { useUser } from "@clerk/nextjs";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Building,
  Users,
  CreditCard,
  FileText,
  Shield,
  Rocket,
  Crown,
  Save,
  ArrowLeft,
  User,
  Award
} from "lucide-react";
import MediaUploadTab, { MediaFile, SavedMediaFile } from "@/components/MediaUploadTab";
import PortfolioTab, { PortfolioData } from "@/components/PortfolioTab";

export default function ContractorRegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { user, isLoaded } = useUser();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isCheckingRegistration, setIsCheckingRegistration] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [formData, setFormData] = useState({
    businessName: "",
    description: "",
    serviceDetails: "",
    experienceDetails: "",
    location: "",
    serviceRadius: 50,
    phone: "",
    totalExperience: "",
    employeeCount: 1,
    contactHours: "오전 9시 - 오후 6시",
    
    // 인증 및 자격
    isVerified: false,
    hasBusinessLicense: false,
    hasSumgoPayVerification: false,
    isRocketResponse: false,
    
    // 결제 설정
    acceptsCard: false,
    acceptsTransfer: false,
    acceptsCash: true,
    acceptsSumgoPay: false,
    canIssueTaxInvoice: false,
  });

  // 미디어 파일 상태 관리
  const [mediaFiles, setMediaFiles] = useState<MediaFile[]>([]);
  const [isUploading, setIsUploading] = useState(false);

  // 포트폴리오 상태 관리
  const [portfolioData, setPortfolioData] = useState<PortfolioData | null>(null);
  const [isSavingPortfolio, setIsSavingPortfolio] = useState(false);

  const locations = [
    "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", 
    "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원도", 
    "충청북도", "충청남도", "전라북도", "전라남도", "경상북도", 
    "경상남도", "제주특별자치도"
  ];

  // 기존 등록 여부 확인 및 편집 모드 처리
  useEffect(() => {
    async function checkExistingRegistration() {
      if (!isLoaded) return;
      
      if (!user) {
        router.push('/');
        return;
      }

      const mode = searchParams.get('mode');
      const editMode = mode === 'edit';
      setIsEditMode(editMode);

      try {
        const response = await fetch('/api/contractor/register');
        if (response.ok) {
          const data = await response.json();
          
          if (editMode) {
            // 편집 모드일 때 기존 데이터로 폼 채우기
            setIsLoadingData(true);
            setFormData({
              businessName: data.contractor.businessName || "",
              description: data.contractor.description || "",
              serviceDetails: data.contractor.serviceDetails || "",
              experienceDetails: data.contractor.experienceDetails || "",
              location: data.contractor.location || "",
              serviceRadius: data.contractor.serviceRadius || 50,
              phone: data.contractor.phone || "",
              totalExperience: data.contractor.totalExperience?.toString() || "",
              employeeCount: data.contractor.employeeCount || 1,
              contactHours: data.contractor.contactHours || "오전 9시 - 오후 6시",
              
              // 인증 및 자격
              isVerified: data.contractor.isVerified || false,
              hasBusinessLicense: data.contractor.hasBusinessLicense || false,
              hasSumgoPayVerification: data.contractor.hasSumgoPayVerification || false,
              isRocketResponse: data.contractor.isRocketResponse || false,
              
              // 결제 설정
              acceptsCard: data.contractor.acceptsCard || false,
              acceptsTransfer: data.contractor.acceptsTransfer || false,
              acceptsCash: data.contractor.acceptsCash || true,
              acceptsSumgoPay: data.contractor.acceptsSumgoPay || false,
              canIssueTaxInvoice: data.contractor.canIssueTaxInvoice || false,
            });
            
            // 기존 미디어 파일도 로드
            await loadExistingMediaFiles();
            
            setIsLoadingData(false);
            setIsCheckingRegistration(false);
          } else {
            // 이미 등록된 경우 프로필 페이지로 리디렉션
            router.push('/contractor-profile');
          }
        } else if (response.status === 404) {
          if (editMode) {
            // 편집 모드인데 등록되지 않은 경우 프로필 페이지로 리디렉션
            router.push('/contractor-profile');
          } else {
            // 등록되지 않은 경우 정상적으로 페이지 표시
            setIsCheckingRegistration(false);
          }
        }
      } catch (error) {
        console.error('등록 상태 확인 오류:', error);
        setIsCheckingRegistration(false);
      }
    }

    checkExistingRegistration();
  }, [user, isLoaded, router, searchParams]);

  // 기존 미디어 파일 로드
  const loadExistingMediaFiles = async () => {
    try {
      const response = await fetch('/api/media?category=gallery');
      if (response.ok) {
        const data = await response.json();
        const savedFiles: SavedMediaFile[] = data.mediaFiles || [];
        
        // SavedMediaFile을 MediaFile 형태로 변환
        const convertedFiles: MediaFile[] = await Promise.all(
          savedFiles.map(async (savedFile) => {
            // 서버에 저장된 파일의 경우 File 객체를 생성할 수 없으므로 
            // 빈 File 객체를 만들고 필요한 정보만 저장
            const dummyFile = new File([], savedFile.originalFileName, {
              type: savedFile.mimeType,
              lastModified: new Date(savedFile.createdAt).getTime(),
            });
            
            return {
              id: `saved-${savedFile.id}`,
              file: dummyFile,
              type: savedFile.type as 'image' | 'video',
              preview: savedFile.filePath, // 서버 파일 경로를 미리보기로 사용
              uploadProgress: 100,
              isLoading: false,
              isUploaded: true,
              serverId: savedFile.id,
            };
          })
        );
        
        setMediaFiles(convertedFiles);
      } else {
        console.error('미디어 파일 로드 실패');
      }
    } catch (error) {
      console.error('미디어 파일 로드 오류:', error);
    }
  };

  const handleInputChange = (field: string, value: string | number | boolean) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 포트폴리오 저장 함수
  const handlePortfolioSave = async (data: PortfolioData) => {
    setIsSavingPortfolio(true);
    
    try {
      // TODO: 실제 API 호출로 포트폴리오 저장
      // 현재는 상태만 업데이트
      setPortfolioData(data);
      
      toast.success("포트폴리오가 성공적으로 저장되었습니다!", {
        description: "변경사항이 저장되었습니다.",
        duration: 3000,
      });
      
      console.log('Portfolio data saved:', data);
    } catch (error) {
      console.error('Portfolio save error:', error);
      toast.error("포트폴리오 저장 중 오류가 발생했습니다.", {
        description: "다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      setIsSavingPortfolio(false);
    }
  };



  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      toast.error("로그인이 필요합니다.", {
        description: "먼저 로그인을 해주세요.",
        duration: 3000,
      });
      return;
    }

    setIsSubmitting(true);
    
    try {
      const method = isEditMode ? 'PUT' : 'POST';
      const response = await fetch('/api/contractor/register', {
        method: method,
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          ...formData,
          clerkUserId: user.id,
        }),
      });

      if (response.ok) {
        const successMessage = isEditMode 
          ? "시공업체 정보가 성공적으로 수정되었습니다!" 
          : "시공업체 등록이 완료되었습니다!";
        toast.success(successMessage, {
          description: "변경사항이 저장되었습니다.",
          duration: 3000,
        });
        router.push('/contractor-profile');
      } else {
        const errorMessage = isEditMode ? '수정에 실패했습니다.' : '등록에 실패했습니다.';
        throw new Error(errorMessage);
      }
    } catch (error) {
      console.error('Error:', error);
      const errorMessage = isEditMode 
        ? "수정 중 오류가 발생했습니다. 다시 시도해주세요." 
        : "등록 중 오류가 발생했습니다. 다시 시도해주세요.";
      toast.error(errorMessage, {
        description: "문제가 지속되면 고객센터에 문의해주세요.",
        duration: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // 로딩 상태 표시
  if (!isLoaded || isCheckingRegistration || isLoadingData) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center">
        <div className="flex flex-col items-center space-y-4">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500"></div>
          <p className="text-gray-400">
            {isLoadingData ? "업체 정보 불러오는 중..." : "등록 상태 확인 중..."}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white">
      {/* Header */}
      <header className="border-b border-gray-800/50 bg-[#0f1012]/95 backdrop-blur-md sticky top-0 z-50 shadow-2xl">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center space-x-4">
              <Button 
                variant="ghost" 
                size="sm" 
                onClick={() => router.back()}
                className="text-gray-300 hover:text-white"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                뒤로
              </Button>
              <div className="text-2xl font-bold bg-gradient-to-r from-purple-400 to-blue-500 bg-clip-text text-transparent">
                아이따셔
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="text-sm text-gray-400">
                {user?.emailAddresses[0]?.emailAddress}
              </div>
              <div className="w-8 h-8 rounded-full bg-gradient-to-r from-purple-500 to-blue-500 flex items-center justify-center">
                <User className="w-4 h-4 text-white" />
              </div>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-4xl mx-auto px-6 py-8">
        {/* Page Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl font-bold bg-gradient-to-r from-white to-gray-300 bg-clip-text text-transparent mb-4">
            {isEditMode ? "시공업체 정보 수정" : "시공업체 정보 입력"}
          </h1>
          <p className="text-gray-400 text-lg">
            {isEditMode ? "업체 정보를 수정해주세요" : "고객에게 표시될 업체 정보를 입력해주세요"}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {isEditMode ? (
            // 편집 모드: 탭으로 구성
            <Tabs defaultValue="고수정보" className="w-full">
              <TabsList className="grid w-full grid-cols-4 bg-gray-800/50 border border-gray-700">
                <TabsTrigger value="고수정보" className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white">고수 정보</TabsTrigger>
                <TabsTrigger value="포트폴리오" className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white">포트폴리오</TabsTrigger>
                <TabsTrigger value="사진동영상" className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white">사진/동영상</TabsTrigger>
                <TabsTrigger value="질문답변" className="text-gray-300 data-[state=active]:bg-blue-600 data-[state=active]:text-white">질문답변</TabsTrigger>
              </TabsList>
              
              <TabsContent value="고수정보" className="space-y-8 mt-8">
                {/* 고수 정보 탭 내용 */}
                {/* 기본 정보 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <Building className="w-5 h-5 mr-2 text-blue-400" />
                기본 정보
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="businessName" className="text-gray-300">업체명 *</Label>
                  <Input
                    id="businessName"
                    value={formData.businessName}
                    onChange={(e) => handleInputChange('businessName', e.target.value)}
                    placeholder="예: 시스템단열"
                    className="bg-gray-800/50 border-gray-600 text-white"
                    required
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="phone" className="text-gray-300">연락처 *</Label>
                  <Input
                    id="phone"
                    type="tel"
                    value={formData.phone}
                    onChange={(e) => handleInputChange('phone', e.target.value)}
                    placeholder="010-1234-5678"
                    className="bg-gray-800/50 border-gray-600 text-white"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="description" className="text-gray-300">업체 소개 *</Label>
                <Textarea
                  id="description"
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="결로,곰팡이 방지단열시공, 쾌적하고 새로운 집으로 만들어드립니다..."
                  className="bg-gray-800/50 border-gray-600 text-white min-h-[120px]"
                  required
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="location" className="text-gray-300">주요 활동 지역 *</Label>
                  <Select 
                    value={formData.location}
                    onValueChange={(value) => handleInputChange('location', value)}
                  >
                    <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                      <SelectValue placeholder="지역을 선택해주세요" />
                    </SelectTrigger>
                    <SelectContent>
                      {locations.map((location) => (
                        <SelectItem key={location} value={location}>
                          {location}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="serviceRadius" className="text-gray-300">이동 가능 거리 (km)</Label>
                  <Input
                    id="serviceRadius"
                    type="number"
                    value={formData.serviceRadius}
                    onChange={(e) => handleInputChange('serviceRadius', parseInt(e.target.value) || 50)}
                    className="bg-gray-800/50 border-gray-600 text-white"
                    min="1"
                    max="200"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 업체 상세 정보 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <Users className="w-5 h-5 mr-2 text-green-400" />
                업체 상세 정보
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="space-y-2">
                  <Label htmlFor="totalExperience" className="text-gray-300">총 경력 (년)</Label>
                  <Input
                    id="totalExperience"
                    type="number"
                    value={formData.totalExperience}
                    onChange={(e) => handleInputChange('totalExperience', e.target.value)}
                    placeholder="25"
                    className="bg-gray-800/50 border-gray-600 text-white"
                    min="0"
                    max="50"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="employeeCount" className="text-gray-300">직원수 (명)</Label>
                  <Input
                    id="employeeCount"
                    type="number"
                    value={formData.employeeCount}
                    onChange={(e) => handleInputChange('employeeCount', parseInt(e.target.value) || 1)}
                    className="bg-gray-800/50 border-gray-600 text-white"
                    min="1"
                    max="100"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="contactHours" className="text-gray-300">연락 가능 시간</Label>
                  <Input
                    id="contactHours"
                    value={formData.contactHours}
                    onChange={(e) => handleInputChange('contactHours', e.target.value)}
                    placeholder="오전 7시 - 오후 10시"
                    className="bg-gray-800/50 border-gray-600 text-white"
                  />
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 인증 및 자격 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <Shield className="w-5 h-5 mr-2 text-yellow-400" />
                인증 및 자격
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="isVerified"
                    checked={formData.isVerified}
                    onCheckedChange={(checked) => handleInputChange('isVerified', checked)}
                  />
                  <Label htmlFor="isVerified" className="text-gray-300 flex items-center">
                    <Shield className="w-4 h-4 mr-2 text-green-400" />
                    본인인증 완료
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="hasBusinessLicense"
                    checked={formData.hasBusinessLicense}
                    onCheckedChange={(checked) => handleInputChange('hasBusinessLicense', checked)}
                  />
                  <Label htmlFor="hasBusinessLicense" className="text-gray-300 flex items-center">
                    <Building className="w-4 h-4 mr-2 text-yellow-400" />
                    사업자등록증 보유
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="isRocketResponse"
                    checked={formData.isRocketResponse}
                    onCheckedChange={(checked) => handleInputChange('isRocketResponse', checked)}
                  />
                  <Label htmlFor="isRocketResponse" className="text-gray-300 flex items-center">
                    <Rocket className="w-4 h-4 mr-2 text-blue-400" />
                    로켓응답 서비스
                  </Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="hasSumgoPayVerification"
                    checked={formData.hasSumgoPayVerification}
                    onCheckedChange={(checked) => handleInputChange('hasSumgoPayVerification', checked)}
                  />
                  <Label htmlFor="hasSumgoPayVerification" className="text-gray-300 flex items-center">
                    <Crown className="w-4 h-4 mr-2 text-purple-400" />
                    아이따셔페이 인증
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 결제 설정 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <CreditCard className="w-5 h-5 mr-2 text-pink-400" />
                결제 설정
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="acceptsCash"
                    checked={formData.acceptsCash}
                    onCheckedChange={(checked) => handleInputChange('acceptsCash', checked)}
                  />
                  <Label htmlFor="acceptsCash" className="text-gray-300">현금결제</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="acceptsCard"
                    checked={formData.acceptsCard}
                    onCheckedChange={(checked) => handleInputChange('acceptsCard', checked)}
                  />
                  <Label htmlFor="acceptsCard" className="text-gray-300">카드결제</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="acceptsTransfer"
                    checked={formData.acceptsTransfer}
                    onCheckedChange={(checked) => handleInputChange('acceptsTransfer', checked)}
                  />
                  <Label htmlFor="acceptsTransfer" className="text-gray-300">계좌이체</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                  <Checkbox
                    id="acceptsSumgoPay"
                    checked={formData.acceptsSumgoPay}
                    onCheckedChange={(checked) => handleInputChange('acceptsSumgoPay', checked)}
                  />
                  <Label htmlFor="acceptsSumgoPay" className="text-gray-300">아이따셔페이</Label>
                </div>
                <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg md:col-span-2 lg:col-span-1">
                  <Checkbox
                    id="canIssueTaxInvoice"
                    checked={formData.canIssueTaxInvoice}
                    onCheckedChange={(checked) => handleInputChange('canIssueTaxInvoice', checked)}
                  />
                  <Label htmlFor="canIssueTaxInvoice" className="text-gray-300 flex items-center">
                    <FileText className="w-4 h-4 mr-2" />
                    세금계산서 발행
                  </Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 서비스 상세설명 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <FileText className="w-5 h-5 mr-2 text-purple-400" />
                서비스 상세설명
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="serviceDetails" className="text-gray-300">서비스 상세설명</Label>
                <Textarea
                  id="serviceDetails"
                  value={formData.serviceDetails}
                  onChange={(e) => handleInputChange('serviceDetails', e.target.value)}
                  placeholder="안녕하세요&#10;문의주셔서 감사드립니다&#10;&#10;사진 부탁드립니다&#10;견적하는데 필요합니다..."
                  className="bg-gray-800/50 border-gray-600 text-white min-h-[200px]"
                />
              </div>
            </CardContent>
          </Card>

          {/* 경력 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <Award className="w-5 h-5 mr-2 text-yellow-400" />
                경력
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="experienceDetails" className="text-gray-300">상세 경력 정보</Label>
                <Textarea
                  id="experienceDetails"
                  value={formData.experienceDetails}
                  onChange={(e) => handleInputChange('experienceDetails', e.target.value)}
                  placeholder="시스템단열대표. 미국스틸하우스기술연수&#10;단열 설계,시공. 특허12개.국가건설핵심기술연구업체선정(주택설계100개)..."
                  className="bg-gray-800/50 border-gray-600 text-white min-h-[150px]"
                />
              </div>
            </CardContent>
          </Card>
              </TabsContent>

              <TabsContent value="포트폴리오" className="space-y-8 mt-8">
                <PortfolioTab
                  onSave={handlePortfolioSave}
                  isSubmitting={isSavingPortfolio}
                />
              </TabsContent>

              <TabsContent value="사진동영상" className="space-y-8 mt-8">
                <MediaUploadTab
                  mediaFiles={mediaFiles}
                  setMediaFiles={setMediaFiles}
                  isUploading={isUploading}
                  setIsUploading={setIsUploading}
                />
              </TabsContent>

              <TabsContent value="질문답변" className="space-y-8 mt-8">
                <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                  <CardHeader>
                    <CardTitle className="text-xl text-white">질문답변 관리</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <p className="text-gray-400">자주 묻는 질문과 답변 관리 기능은 추후 추가될 예정입니다.</p>
                  </CardContent>
                </Card>
              </TabsContent>
            </Tabs>
          ) : (
            // 신규 등록 모드: 기존 단일 폼
            <>
              {/* 기본 정보 */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <Building className="w-5 h-5 mr-2 text-blue-400" />
                    기본 정보
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="businessName" className="text-gray-300">업체명 *</Label>
                      <Input
                        id="businessName"
                        value={formData.businessName}
                        onChange={(e) => handleInputChange('businessName', e.target.value)}
                        placeholder="예: 시스템단열"
                        className="bg-gray-800/50 border-gray-600 text-white"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="phone" className="text-gray-300">연락처 *</Label>
                      <Input
                        id="phone"
                        type="tel"
                        value={formData.phone}
                        onChange={(e) => handleInputChange('phone', e.target.value)}
                        placeholder="010-1234-5678"
                        className="bg-gray-800/50 border-gray-600 text-white"
                        required
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="description" className="text-gray-300">업체 소개 *</Label>
                    <Textarea
                      id="description"
                      value={formData.description}
                      onChange={(e) => handleInputChange('description', e.target.value)}
                      placeholder="결로,곰팡이 방지단열시공, 쾌적하고 새로운 집으로 만들어드립니다..."
                      className="bg-gray-800/50 border-gray-600 text-white min-h-[120px]"
                      required
                    />
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="location" className="text-gray-300">주요 활동 지역 *</Label>
                      <Select 
                        value={formData.location}
                        onValueChange={(value) => handleInputChange('location', value)}
                      >
                        <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white">
                          <SelectValue placeholder="지역을 선택해주세요" />
                        </SelectTrigger>
                        <SelectContent>
                          {locations.map((location) => (
                            <SelectItem key={location} value={location}>
                              {location}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="serviceRadius" className="text-gray-300">이동 가능 거리 (km)</Label>
                      <Input
                        id="serviceRadius"
                        type="number"
                        value={formData.serviceRadius}
                        onChange={(e) => handleInputChange('serviceRadius', parseInt(e.target.value) || 50)}
                        className="bg-gray-800/50 border-gray-600 text-white"
                        min="1"
                        max="200"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 업체 상세 정보 */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <Users className="w-5 h-5 mr-2 text-green-400" />
                    업체 상세 정보
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="totalExperience" className="text-gray-300">총 경력 (년)</Label>
                      <Input
                        id="totalExperience"
                        type="number"
                        value={formData.totalExperience}
                        onChange={(e) => handleInputChange('totalExperience', e.target.value)}
                        placeholder="25"
                        className="bg-gray-800/50 border-gray-600 text-white"
                        min="0"
                        max="50"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="employeeCount" className="text-gray-300">직원수 (명)</Label>
                      <Input
                        id="employeeCount"
                        type="number"
                        value={formData.employeeCount}
                        onChange={(e) => handleInputChange('employeeCount', parseInt(e.target.value) || 1)}
                        className="bg-gray-800/50 border-gray-600 text-white"
                        min="1"
                        max="100"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="contactHours" className="text-gray-300">연락 가능 시간</Label>
                      <Input
                        id="contactHours"
                        value={formData.contactHours}
                        onChange={(e) => handleInputChange('contactHours', e.target.value)}
                        placeholder="오전 7시 - 오후 10시"
                        className="bg-gray-800/50 border-gray-600 text-white"
                      />
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 인증 및 자격 */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <Shield className="w-5 h-5 mr-2 text-yellow-400" />
                    인증 및 자격
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="isVerified"
                        checked={formData.isVerified}
                        onCheckedChange={(checked) => handleInputChange('isVerified', checked)}
                      />
                      <Label htmlFor="isVerified" className="text-gray-300 flex items-center">
                        <Shield className="w-4 h-4 mr-2 text-green-400" />
                        본인인증 완료
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="hasBusinessLicense"
                        checked={formData.hasBusinessLicense}
                        onCheckedChange={(checked) => handleInputChange('hasBusinessLicense', checked)}
                      />
                      <Label htmlFor="hasBusinessLicense" className="text-gray-300 flex items-center">
                        <Building className="w-4 h-4 mr-2 text-yellow-400" />
                        사업자등록증 보유
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="isRocketResponse"
                        checked={formData.isRocketResponse}
                        onCheckedChange={(checked) => handleInputChange('isRocketResponse', checked)}
                      />
                      <Label htmlFor="isRocketResponse" className="text-gray-300 flex items-center">
                        <Rocket className="w-4 h-4 mr-2 text-blue-400" />
                        로켓응답 서비스
                      </Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="hasSumgoPayVerification"
                        checked={formData.hasSumgoPayVerification}
                        onCheckedChange={(checked) => handleInputChange('hasSumgoPayVerification', checked)}
                      />
                      <Label htmlFor="hasSumgoPayVerification" className="text-gray-300 flex items-center">
                        <Crown className="w-4 h-4 mr-2 text-purple-400" />
                        아이따셔페이 인증
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 결제 설정 */}
              <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
                <CardHeader>
                  <CardTitle className="text-xl text-white flex items-center">
                    <CreditCard className="w-5 h-5 mr-2 text-pink-400" />
                    결제 설정
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="acceptsCash"
                        checked={formData.acceptsCash}
                        onCheckedChange={(checked) => handleInputChange('acceptsCash', checked)}
                      />
                      <Label htmlFor="acceptsCash" className="text-gray-300">현금결제</Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="acceptsCard"
                        checked={formData.acceptsCard}
                        onCheckedChange={(checked) => handleInputChange('acceptsCard', checked)}
                      />
                      <Label htmlFor="acceptsCard" className="text-gray-300">카드결제</Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="acceptsTransfer"
                        checked={formData.acceptsTransfer}
                        onCheckedChange={(checked) => handleInputChange('acceptsTransfer', checked)}
                      />
                      <Label htmlFor="acceptsTransfer" className="text-gray-300">계좌이체</Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg">
                      <Checkbox
                        id="acceptsSumgoPay"
                        checked={formData.acceptsSumgoPay}
                        onCheckedChange={(checked) => handleInputChange('acceptsSumgoPay', checked)}
                      />
                      <Label htmlFor="acceptsSumgoPay" className="text-gray-300">아이따셔페이</Label>
                    </div>
                    <div className="flex items-center space-x-3 p-4 bg-gray-800/50 rounded-lg md:col-span-2 lg:col-span-1">
                      <Checkbox
                        id="canIssueTaxInvoice"
                        checked={formData.canIssueTaxInvoice}
                        onCheckedChange={(checked) => handleInputChange('canIssueTaxInvoice', checked)}
                      />
                      <Label htmlFor="canIssueTaxInvoice" className="text-gray-300 flex items-center">
                        <FileText className="w-4 h-4 mr-2" />
                        세금계산서 발행
                      </Label>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </>
          )}

          {/* Submit Button */}
          <div className="flex justify-center pt-6">
            <Button
              type="submit"
              disabled={isSubmitting || !formData.businessName || !formData.description || !formData.location || !formData.phone}
              className="w-full max-w-md bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-700 hover:to-blue-700 text-white py-4 rounded-lg font-medium shadow-lg hover:shadow-xl transition-all duration-200 hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? (
                <div className="flex items-center space-x-2">
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                  <span>{isEditMode ? "수정 중..." : "등록 중..."}</span>
                </div>
              ) : (
                <div className="flex items-center space-x-2">
                  <Save className="w-5 h-5" />
                  <span>{isEditMode ? "정보 수정 완료" : "시공업체 등록 완료"}</span>
                </div>
              )}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}