"use client";

import { useState, useEffect } from "react";
import { useRouter, useParams } from "next/navigation";
import { toast } from "sonner";
import { useNavigationHistory } from "@/hooks/useNavigationHistory";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import {
  ArrowLeft,
  Camera,
  PlusCircle,
  X,
  AlertCircle,
  FileText,
  MapPin,
  Calendar,
  Clock,
  Coins
} from "lucide-react";

// 타입 정의
interface PortfolioFormData {
  serviceType: string;
  title: string;
  description: string;
  location: string;
  projectCost: string;
  projectDuration: string;
  workYear: string;
  representativeImage: File | null;
  detailImages: File[];
  existingImages: string[];
}

interface ExistingPortfolio {
  id: number;
  title: string;
  description: string;
  serviceType: string;
  projectDuration: number;
  projectCost: string;
  projectYear: number;
  location: string;
  images: string[];
  createdAt: string;
  isPublic: boolean;
}

const regions = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", 
  "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원도", 
  "충청북도", "충청남도", "전라북도", "전라남도", "경상북도", 
  "경상남도", "제주특별자치도", "전국"
];

const workYears = Array.from({ length: 11 }, (_, i) => (2024 - i).toString());

export default function EditPortfolioPage() {
  const router = useRouter();
  const params = useParams();
  const portfolioId = params.id as string;
  
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  
  const [formData, setFormData] = useState<PortfolioFormData>({
    serviceType: "",
    title: "",
    description: "",
    location: "",
    projectCost: "",
    projectDuration: "",
    workYear: "",
    representativeImage: null,
    detailImages: [],
    existingImages: []
  });

  const [representativePreview, setRepresentativePreview] = useState<string | null>(null);
  const [detailPreviews, setDetailPreviews] = useState<string[]>([]);
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [portfolioData, setPortfolioData] = useState<ExistingPortfolio | null>(null);

  // 네비게이션 히스토리 관리 - 브레드크럼 포함
  const { getReturnPath } = useNavigationHistory({
    pageName: 'portfolio-edit',
    enableTabTracking: false,
    breadcrumbItem: portfolioData 
      ? defaultBreadcrumbItems.portfolioEdit(portfolioData.id.toString(), portfolioData.title)
      : undefined,
  });

  // 포트폴리오 데이터 로드
  useEffect(() => {
    const loadPortfolio = async () => {
      if (!portfolioId) {
        setLoadError("포트폴리오 ID가 없습니다.");
        setIsLoading(false);
        return;
      }

      try {
        const response = await fetch(`/api/portfolio/${portfolioId}`);
        
        if (!response.ok) {
          const errorData = await response.json();
          throw new Error(errorData.error || '포트폴리오를 불러오는데 실패했습니다.');
        }
        
        const data = await response.json();
        const portfolio: ExistingPortfolio = data.portfolio;
        
        if (!portfolio) {
          throw new Error('포트폴리오 데이터가 없습니다.');
        }
        
        // 포트폴리오 데이터 저장 (브레드크럼을 위해)
        setPortfolioData(portfolio);
        
        // 폼 데이터 설정
        setFormData({
          serviceType: portfolio.serviceType || "",
          title: portfolio.title || "",
          description: portfolio.description || "",
          location: portfolio.location || "",
          projectCost: portfolio.projectCost || "",
          projectDuration: portfolio.projectDuration?.toString() || "",
          workYear: portfolio.projectYear?.toString() || new Date(portfolio.createdAt).getFullYear().toString(),
          representativeImage: null,
          detailImages: [],
          existingImages: portfolio.images || []
        });

        // 기존 이미지 미리보기 설정
        if (portfolio.images && portfolio.images.length > 0) {
          setRepresentativePreview(portfolio.images[0]);
          if (portfolio.images.length > 1) {
            setDetailPreviews(portfolio.images.slice(1));
          }
        }

      } catch (error) {
        console.error('포트폴리오 로딩 오류:', error);
        const errorMessage = error instanceof Error ? error.message : "알 수 없는 오류가 발생했습니다.";
        setLoadError(errorMessage);
        
        toast.error("포트폴리오를 불러오는데 실패했습니다.", {
          description: errorMessage,
          duration: 4000,
        });
      } finally {
        setIsLoading(false);
      }
    };

    loadPortfolio();
  }, [portfolioId]);

  // 입력 값 변경 핸들러
  const handleInputChange = (field: keyof PortfolioFormData, value: string | File[] | File | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 대표 이미지 업로드
  const handleRepresentativeImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 검증
    if (file.size > 4 * 1024 * 1024) {
      toast.error("파일 크기가 너무 큽니다.", {
        description: "4MB 이하의 파일을 업로드해주세요.",
        duration: 3000,
      });
      return;
    }

    if (!file.type.startsWith('image/')) {
      toast.error("이미지 파일만 업로드 가능합니다.", {
        description: "jpg, png 형식의 파일을 선택해주세요.",
        duration: 3000,
      });
      return;
    }

    handleInputChange('representativeImage', file);
    
    // 미리보기 생성
    const reader = new FileReader();
    reader.onload = (event) => {
      setRepresentativePreview(event.target?.result as string);
    };
    reader.readAsDataURL(file);

    toast.success("대표 이미지가 업로드되었습니다!", {
      duration: 2000,
    });
  };

  // 상세 이미지 업로드
  const handleDetailImagesUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // 총 이미지 개수 체크
    const currentDetailCount = detailPreviews.length;
    const totalImages = currentDetailCount + files.length;
    
    if (totalImages > 9) {
      toast.error("상세 이미지는 최대 9개까지만 업로드 가능합니다.", {
        duration: 3000,
      });
      return;
    }

    const validFiles = files.filter(file => {
      if (file.size > 4 * 1024 * 1024) {
        toast.error(`${file.name}: 파일 크기가 너무 큽니다. (4MB 이하)`, {
          duration: 3000,
        });
        return false;
      }
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name}: 이미지 파일만 업로드 가능합니다.`, {
          duration: 3000,
        });
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // 새 파일들을 기존 파일 목록에 추가
    const newDetailImages = [...formData.detailImages, ...validFiles];
    handleInputChange('detailImages', newDetailImages);

    // 미리보기 생성
    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        setDetailPreviews(prev => [...prev, event.target?.result as string]);
      };
      reader.readAsDataURL(file);
    });

    toast.success(`${validFiles.length}개의 이미지가 업로드되었습니다!`, {
      duration: 2000,
    });
  };

  // 대표 이미지 삭제
  const removeRepresentativeImage = () => {
    if (formData.representativeImage) {
      // 새로 업로드한 이미지 삭제
      handleInputChange('representativeImage', null);
      
      // 기존 이미지로 되돌리기
      if (formData.existingImages.length > 0 && !imagesToDelete.includes(formData.existingImages[0])) {
        setRepresentativePreview(formData.existingImages[0]);
      } else {
        setRepresentativePreview(null);
      }
    } else {
      // 기존 이미지 삭제 표시
      if (formData.existingImages.length > 0) {
        setImagesToDelete(prev => [...prev, formData.existingImages[0]]);
        setRepresentativePreview(null);
      }
    }
    
    toast.success("대표 이미지가 삭제되었습니다.", {
      duration: 2000,
    });
  };

  // 상세 이미지 삭제
  const removeDetailImage = (index: number) => {
    const existingDetailCount = formData.existingImages.length - 1 - imagesToDelete.filter(img => 
      formData.existingImages.indexOf(img) > 0).length;
    
    if (index < existingDetailCount) {
      // 기존 이미지 삭제
      const imageToDelete = formData.existingImages[index + 1];
      setImagesToDelete(prev => [...prev, imageToDelete]);
    } else {
      // 새로 업로드한 이미지 삭제
      const newImageIndex = index - existingDetailCount;
      const newDetailImages = formData.detailImages.filter((_, i) => i !== newImageIndex);
      handleInputChange('detailImages', newDetailImages);
    }
    
    // 미리보기에서 제거
    setDetailPreviews(prev => prev.filter((_, i) => i !== index));
    
    toast.success("이미지가 삭제되었습니다.", {
      duration: 2000,
    });
  };

  // 폼 제출
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 필수 항목 검증
    if (!formData.serviceType.trim()) {
      toast.error("서비스 종류를 입력해주세요.", { duration: 4000 });
      return;
    }
    
    if (!formData.title.trim() || formData.title.trim().length < 5) {
      toast.error("포트폴리오 제목을 5자 이상 입력해주세요.", { duration: 4000 });
      return;
    }
    
    // 이미지 검증
    const hasRepresentativeImage = formData.representativeImage || 
      (formData.existingImages.length > 0 && !imagesToDelete.includes(formData.existingImages[0]));
    
    if (!hasRepresentativeImage) {
      toast.error("대표 이미지를 업로드해주세요.", { duration: 4000 });
      return;
    }
    
    const existingDetailImages = formData.existingImages.slice(1).filter(img => !imagesToDelete.includes(img));
    const totalDetailImages = existingDetailImages.length + formData.detailImages.length;
    
    if (totalDetailImages === 0) {
      toast.error("상세 이미지를 최소 1개 이상 업로드해주세요.", { duration: 4000 });
      return;
    }

    try {
      setIsSubmitting(true);

      // FormData 생성
      const submitData = new FormData();
      submitData.append('serviceType', formData.serviceType);
      submitData.append('title', formData.title);
      submitData.append('description', formData.description);
      submitData.append('location', formData.location);
      submitData.append('projectCost', formData.projectCost);
      submitData.append('projectDuration', formData.projectDuration);
      submitData.append('workYear', formData.workYear);
      
      // 삭제할 이미지 목록
      submitData.append('imagesToDelete', JSON.stringify(imagesToDelete));
      
      // 새 대표 이미지
      if (formData.representativeImage) {
        submitData.append('representativeImage', formData.representativeImage);
      }
      
      // 새 상세 이미지들
      formData.detailImages.forEach((file, index) => {
        submitData.append(`detailImage_${index}`, file);
      });

      const response = await fetch(`/api/portfolio/${portfolioId}`, {
        method: 'PUT',
        body: submitData
      });

      if (!response.ok) {
        const errorData = await response.json();
        throw new Error(errorData.error || '포트폴리오 수정에 실패했습니다.');
      }

      toast.success("포트폴리오가 성공적으로 수정되었습니다!", {
        description: "포트폴리오 목록으로 이동합니다.",
        duration: 3000,
      });

      // 성공 시 이전 페이지로 이동 (히스토리 복원)
      const contractorProfilePath = getReturnPath('contractor-profile');
      const contractorRegisterPath = getReturnPath('contractor-register', '포트폴리오');
      
      if (contractorRegisterPath) {
        // contractor-register 페이지의 포트폴리오 탭으로 우선 이동
        router.push(contractorRegisterPath);
      } else if (contractorProfilePath) {
        router.push(contractorProfilePath);
      } else {
        // 기본값으로 contractor-register 포트폴리오 탭으로 이동
        router.push('/contractor-register?mode=edit&tab=포트폴리오');
      }

    } catch (error) {
      console.error('포트폴리오 수정 오류:', error);
      toast.error("포트폴리오 수정에 실패했습니다.", {
        description: error instanceof Error ? error.message : "잠시 후 다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    // 히스토리를 확인하여 이전 페이지로 돌아가기
    const contractorRegisterPath = getReturnPath('contractor-register', '포트폴리오');
    const contractorProfilePath = getReturnPath('contractor-profile');
    
    if (contractorRegisterPath) {
      // contractor-register 페이지의 포트폴리오 탭으로 우선 이동
      router.push(contractorRegisterPath);
    } else if (contractorProfilePath) {
      router.push(contractorProfilePath);
    } else {
      // 기본값으로 contractor-register 포트폴리오 탭으로 이동
      router.push('/contractor-register?mode=edit&tab=포트폴리오');
    }
  };

  // 로딩 상태
  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] p-6">
        <BreadcrumbWrapper 
          pageName="portfolio-edit"
          className="max-w-4xl mx-auto"
        >
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={handleBack}
                className="text-gray-400 hover:text-white hover:bg-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                돌아가기
              </Button>
            </div>
            
            <div className="animate-pulse space-y-4">
              <div className="h-8 bg-gray-700 rounded w-1/4"></div>
              <div className="h-6 bg-gray-700 rounded w-1/2"></div>
              <div className="h-96 bg-gray-700 rounded"></div>
            </div>
          </div>
        </BreadcrumbWrapper>
      </div>
    );
  }

  // 에러 상태
  if (loadError) {
    return (
      <div className="min-h-screen bg-[#0a0b0d] p-6">
        <BreadcrumbWrapper 
          pageName="portfolio-edit"
          className="max-w-4xl mx-auto"
        >
          <div className="max-w-4xl mx-auto space-y-8">
            <div className="flex items-center space-x-4">
              <Button
                variant="ghost"
                onClick={handleBack}
                className="text-gray-400 hover:text-white hover:bg-gray-800"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                돌아가기
              </Button>
            </div>
            
            <Card className="bg-gradient-to-br from-red-900/95 to-red-800/95 border-red-700/50 shadow-xl">
              <CardContent className="p-8 text-center space-y-4">
                <div className="w-16 h-16 bg-red-600/20 rounded-full flex items-center justify-center mx-auto">
                  <AlertCircle className="w-8 h-8 text-red-400" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-semibold text-white">포트폴리오를 불러올 수 없습니다</h3>
                  <p className="text-red-200 text-base">{loadError}</p>
                </div>
                <div className="flex justify-center space-x-4 pt-4">
                  <Button
                    variant="outline"
                    onClick={() => window.location.reload()}
                    className="border-red-500 text-red-300 hover:bg-red-500/10"
                  >
                    다시 시도
                  </Button>
                  <Button
                    onClick={handleBack}
                    className="bg-red-600 hover:bg-red-700 text-white"
                  >
                    목록으로 돌아가기
                  </Button>
                </div>
              </CardContent>
            </Card>
          </div>
        </BreadcrumbWrapper>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#0a0b0d] p-6">
      <BreadcrumbWrapper 
        pageName="portfolio-edit"
        breadcrumbItem={portfolioData 
          ? defaultBreadcrumbItems.portfolioEdit(portfolioData.id.toString(), portfolioData.title)
          : undefined
        }
        className="max-w-4xl mx-auto"
      >
        <div className="max-w-4xl mx-auto space-y-8">
          {/* 헤더 */}
          <div className="flex items-center space-x-4">
            <Button
              variant="ghost"
              onClick={handleBack}
              className="text-gray-400 hover:text-white hover:bg-gray-800"
              disabled={isSubmitting}
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              돌아가기
            </Button>
          </div>

          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-gray-200">포트폴리오 수정</h1>
            <p className="text-gray-400 text-base leading-relaxed">
              포트폴리오 정보를 수정하여 더 나은 결과를 얻어보세요.
            </p>
          </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* 필수 정보 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <AlertCircle className="w-5 h-5 mr-2 text-red-400" />
                필수 정보
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 서비스 종류 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium">서비스 종류 *</Label>
                <Input
                  value={formData.serviceType}
                  onChange={(e) => handleInputChange('serviceType', e.target.value)}
                  placeholder="예: 단열 시공"
                  className="bg-gray-800/50 border-gray-600 text-white h-12"
                  maxLength={30}
                  disabled={isSubmitting}
                />
              </div>

              {/* 포트폴리오 제목 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium">포트폴리오 제목 *</Label>
                <Input
                  value={formData.title}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                  placeholder="예: 30평 아파트 내단열 시공 완료"
                  className="bg-gray-800/50 border-gray-600 text-white h-12"
                  maxLength={30}
                  disabled={isSubmitting}
                />
                <div className="text-right">
                  <span className="text-purple-400 text-sm">
                    {formData.title.length}/30자
                  </span>
                </div>
              </div>

              {/* 대표 이미지 */}
              <div className="space-y-4">
                <Label className="text-gray-300 text-base font-medium">대표 이미지 *</Label>
                
                <div className="flex gap-4">
                  {representativePreview ? (
                    <div className="relative group">
                      <div className="w-28 h-28 rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800">
                        <img
                          src={representativePreview}
                          alt="대표 이미지"
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {!isSubmitting && (
                        <button
                          type="button"
                          onClick={removeRepresentativeImage}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ) : (
                    <label className="w-28 h-28 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-gray-800/30 transition-all">
                      <Camera className="w-8 h-8 text-gray-400 mb-2" />
                      <span className="text-gray-400 text-xs text-center">
                        대표 이미지<br />업로드
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleRepresentativeImageUpload}
                        className="hidden"
                        disabled={isSubmitting}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* 상세 이미지 */}
              <div className="space-y-4">
                <Label className="text-gray-300 text-base font-medium">
                  상세 이미지 (1개 필수, 최대 9개) *
                </Label>
                
                <div className="grid grid-cols-5 gap-3">
                  {detailPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <div className="w-full aspect-square rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800">
                        <img
                          src={preview}
                          alt={`상세 이미지 ${index + 1}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {!isSubmitting && (
                        <button
                          type="button"
                          onClick={() => removeDetailImage(index)}
                          className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-3 h-3" />
                        </button>
                      )}
                    </div>
                  ))}
                  
                  {detailPreviews.length < 9 && !isSubmitting && (
                    <label className="w-full aspect-square border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-gray-800/30 transition-all">
                      <PlusCircle className="w-6 h-6 text-gray-400 mb-1" />
                      <span className="text-gray-400 text-xs">추가</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleDetailImagesUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
                
                <p className="text-gray-500 text-sm">
                  {detailPreviews.length}/9개 이미지 업로드됨
                </p>
              </div>
            </CardContent>
          </Card>

          {/* 상세 정보 */}
          <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
            <CardHeader>
              <CardTitle className="text-xl text-white flex items-center">
                <FileText className="w-5 h-5 mr-2 text-blue-400" />
                상세 정보
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              {/* 지역 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  지역 정보
                </Label>
                <Select 
                  value={formData.location}
                  onValueChange={(value) => handleInputChange('location', value)}
                  disabled={isSubmitting}
                >
                  <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white h-12">
                    <SelectValue placeholder="지역을 선택해주세요" />
                  </SelectTrigger>
                  <SelectContent className="bg-gray-800 border-gray-600">
                    {regions.map((region) => (
                      <SelectItem key={region} value={region} className="text-white hover:bg-gray-700">
                        {region}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* 작업 연도, 소요기간, 계약 금액 */}
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
                {/* 작업 연도 */}
                <div className="space-y-2">
                  <Label className="text-gray-300 text-base font-medium flex items-center">
                    <Calendar className="w-4 h-4 mr-1" />
                    작업 연도
                  </Label>
                  <Select 
                    value={formData.workYear}
                    onValueChange={(value) => handleInputChange('workYear', value)}
                    disabled={isSubmitting}
                  >
                    <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white h-12">
                      <SelectValue placeholder="연도 선택" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {workYears.map((year) => (
                        <SelectItem key={year} value={year} className="text-white hover:bg-gray-700">
                          {year}년
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {/* 작업 소요기간 */}
                <div className="space-y-2">
                  <Label className="text-gray-300 text-base font-medium flex items-center">
                    <Clock className="w-4 h-4 mr-1" />
                    작업 소요기간
                  </Label>
                  <div className="flex">
                    <Input
                      type="number"
                      value={formData.projectDuration}
                      onChange={(e) => handleInputChange('projectDuration', e.target.value)}
                      placeholder="6"
                      className="bg-gray-800/50 border-gray-600 text-white h-12 rounded-r-none text-right"
                      min="1"
                      max="99"
                      disabled={isSubmitting}
                    />
                    <div className="bg-gray-800/50 border border-l-0 border-gray-600 px-3 flex items-center rounded-r-md">
                      <span className="text-gray-400 text-sm">개월</span>
                    </div>
                  </div>
                </div>

                {/* 계약 금액 */}
                <div className="space-y-2">
                  <Label className="text-gray-300 text-base font-medium flex items-center">
                    <Coins className="w-4 h-4 mr-1" />
                    계약 금액
                  </Label>
                  <div className="flex">
                    <Input
                      type="number"
                      value={formData.projectCost}
                      onChange={(e) => handleInputChange('projectCost', e.target.value)}
                      placeholder="1000000"
                      className="bg-gray-800/50 border-gray-600 text-white h-12 rounded-r-none text-right"
                      disabled={isSubmitting}
                    />
                    <div className="bg-gray-800/50 border border-l-0 border-gray-600 px-3 flex items-center rounded-r-md">
                      <span className="text-gray-400 text-sm">원</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 상세 설명 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium">상세 설명</Label>
                <Textarea
                  value={formData.description}
                  onChange={(e) => handleInputChange('description', e.target.value)}
                  placeholder="포트폴리오에 대한 상세한 설명을 입력해주세요."
                  className="bg-gray-800/50 border-gray-600 text-white min-h-[120px] resize-none"
                  maxLength={500}
                  disabled={isSubmitting}
                />
                <div className="text-right">
                  <span className="text-purple-400 text-sm">
                    {formData.description.length}/500자
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 제출 버튼 */}
          <div className="sticky bottom-0 bg-gradient-to-t from-[#0a0b0d] via-[#0a0b0d]/95 to-transparent pt-8 pb-6">
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                className="px-8 py-3 h-12"
                disabled={isSubmitting}
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#320ba5] hover:bg-[#4a1aa8] text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed h-12"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>수정 중...</span>
                  </div>
                ) : (
                  <span>수정 완료</span>
                )}
              </Button>
            </div>
          </div>
        </form>
        </div>
      </BreadcrumbWrapper>
    </div>
  );
}
