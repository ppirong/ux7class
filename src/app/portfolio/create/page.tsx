"use client";

import { useState, useEffect, Suspense } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Image from "next/image";
import { useNavigationHistory } from "@/hooks/useNavigationHistory";
import BreadcrumbWrapper from "@/components/BreadcrumbWrapper";
import { defaultBreadcrumbItems } from "@/lib/breadcrumb-items";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";
import { compressImage, compressMultipleImages, formatFileSize, isSupportedImageFile } from "@/lib/image-compression";
import ImageCompressionProgress from "@/components/ImageCompressionProgress";
import {
  X,
  MapPin,
  Calendar,
  Clock,
  Coins,
  FileText,
  Camera,
  PlusCircle,
  AlertCircle,
  ArrowLeft
} from "lucide-react";

// 포트폴리오 데이터 타입 정의
export interface PortfolioData {
  serviceType: string;
  title: string;
  representativeImage: File | null;
  detailImages: File[];
  region: string;
  finalPrice: string;
  workYear: string;
  workDuration: string;
  durationType: string;
  description: string;
}

const regions = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", 
  "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원도", 
  "충청북도", "충청남도", "전라북도", "전라남도", "경상북도", 
  "경상남도", "제주특별자치도", "전국"
];

const workYears = Array.from({ length: 12 }, (_, i) => (2025 - i).toString());

function CreatePortfolioContent() {
  const router = useRouter();
  const [isClient, setIsClient] = useState(false);
  
  // 클라이언트 사이드에서만 실행되도록 보장
  useEffect(() => {
    setIsClient(true);
  }, []);
  
  // 네비게이션 히스토리 관리
  const { getReturnPath } = useNavigationHistory({
    pageName: 'portfolio-create',
    enableTabTracking: false,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  const [portfolioData, setPortfolioData] = useState<PortfolioData>({
    serviceType: "",
    title: "",
    representativeImage: null,
    detailImages: [],
    region: "",
    finalPrice: "",
    workYear: "",
    workDuration: "",
    durationType: "개월",
    description: ""
  });

  const [representativeImagePreview, setRepresentativeImagePreview] = useState<string | null>(null);
  const [detailImagePreviews, setDetailImagePreviews] = useState<string[]>([]);
  
  // 이미지 압축 관련 상태
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [currentCompressionFile, setCurrentCompressionFile] = useState<string>("");
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [compressionCompleted, setCompressionCompleted] = useState(false);

  const handleInputChange = (field: keyof PortfolioData, value: string | File[] | File | null) => {
    setPortfolioData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleRepresentativeImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 형식 체크
    if (!file.type.startsWith('image/')) {
      toast.error("이미지 파일만 업로드 가능합니다.", {
        description: "jpg, png 형식의 파일을 선택해주세요.",
        duration: 3000,
      });
      return;
    }

    // 지원되는 이미지 형식 체크
    if (!isSupportedImageFile(file)) {
      toast.error("지원되지 않는 이미지 형식입니다.", {
        description: "JPEG, PNG, WebP 형식의 파일을 선택해주세요.",
        duration: 3000,
      });
      return;
    }

    let processedFile = file;
    
    // 파일 크기가 450KB를 초과하는 경우 압축
    if (file.size > 450 * 1024) {
      try {
        setIsCompressing(true);
        setCompressionProgress(0);
        setCurrentCompressionFile(file.name);
        setOriginalSize(file.size);
        setTotalFiles(1);
        setCurrentFileIndex(0);

        // 이미지 압축
        processedFile = await compressImage(file, {}, (progress) => {
          setCompressionProgress(progress);
        });

        setCompressedSize(processedFile.size);
        setCompressionCompleted(true);

        // 압축 완료 후 잠시 대기
        await new Promise(resolve => setTimeout(resolve, 1500));
        
      } catch (error) {
        console.error('이미지 압축 실패:', error);
        toast.error("이미지 압축에 실패했습니다.", {
          description: "다른 이미지를 선택해주세요.",
          duration: 3000,
        });
        return;
      } finally {
        setIsCompressing(false);
        setCompressionCompleted(false);
        setCompressionProgress(0);
      }
    }

    handleInputChange('representativeImage', processedFile);
    
    // 미리보기 생성
    const reader = new FileReader();
    reader.onload = (event) => {
      setRepresentativeImagePreview(event.target?.result as string);
    };
    reader.readAsDataURL(processedFile);

    // 압축이 되었는지에 따라 다른 메시지 표시
    if (processedFile.size !== file.size) {
      toast.success("이미지가 최적화되어 업로드되었습니다!", {
        description: `파일 크기: ${formatFileSize(file.size)} → ${formatFileSize(processedFile.size)}`,
        duration: 3000,
      });
    } else {
      toast.success("대표 이미지가 업로드되었습니다!", {
        duration: 2000,
      });
    }
  };

  const handleDetailImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    
    // 현재 이미지 수 + 새로 업로드할 이미지 수가 10개를 초과하는지 체크
    if (portfolioData.detailImages.length + files.length > 10) {
      toast.error("최대 10개의 이미지만 업로드 가능합니다.", {
        duration: 3000,
      });
      return;
    }

    // 파일 형식 검증
    const validFiles = files.filter(file => {
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name}: 이미지 파일만 업로드 가능합니다.`, {
          duration: 3000,
        });
        return false;
      }
      if (!isSupportedImageFile(file)) {
        toast.error(`${file.name}: 지원되지 않는 이미지 형식입니다.`, {
          duration: 3000,
        });
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    // 압축이 필요한 파일들 확인
    const filesToCompress = validFiles.filter(file => file.size > 450 * 1024);
    let processedFiles = validFiles;

    // 압축이 필요한 파일이 있는 경우
    if (filesToCompress.length > 0) {
      try {
        setIsCompressing(true);
        setCompressionProgress(0);
        setTotalFiles(filesToCompress.length);
        setOriginalSize(filesToCompress.reduce((sum, file) => sum + file.size, 0));

        // 여러 이미지 압축
        const compressedFiles = await compressMultipleImages(
          filesToCompress,
          {},
          (totalProgress, currentIndex, currentFileName) => {
            setCompressionProgress(totalProgress);
            setCurrentFileIndex(currentIndex);
            setCurrentCompressionFile(currentFileName);
          }
        );

        setCompressedSize(compressedFiles.reduce((sum, file) => sum + file.size, 0));
        setCompressionCompleted(true);

        // 압축된 파일로 교체
        processedFiles = validFiles.map(originalFile => {
          const compressedFile = compressedFiles.find(cf => 
            cf.name.includes(originalFile.name.split('.')[0])
          );
          return compressedFile || originalFile;
        });

        // 압축 완료 후 잠시 대기
        await new Promise(resolve => setTimeout(resolve, 1500));

      } catch (error) {
        console.error('이미지 압축 실패:', error);
        toast.error("일부 이미지 압축에 실패했습니다.", {
          description: "압축에 실패한 파일은 제외되었습니다.",
          duration: 3000,
        });
        // 압축에 실패한 경우 원본 파일 중 450KB 이하인 것만 사용
        processedFiles = validFiles.filter(file => file.size <= 450 * 1024);
      } finally {
        setIsCompressing(false);
        setCompressionCompleted(false);
        setCompressionProgress(0);
      }
    }

    const newDetailImages = [...portfolioData.detailImages, ...processedFiles];
    handleInputChange('detailImages', newDetailImages);

    // 미리보기 생성
    const newPreviews = [...detailImagePreviews];
    let loadedCount = 0;

    processedFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        newPreviews.push(event.target?.result as string);
        loadedCount++;
        
        if (loadedCount === processedFiles.length) {
          setDetailImagePreviews(newPreviews);
        }
      };
      reader.readAsDataURL(file);
    });

    // 압축 여부에 따라 다른 메시지 표시
    if (filesToCompress.length > 0) {
      const totalOriginalSize = validFiles.reduce((sum, file) => sum + file.size, 0);
      const totalProcessedSize = processedFiles.reduce((sum, file) => sum + file.size, 0);
      
      toast.success(`${processedFiles.length}개의 이미지가 최적화되어 업로드되었습니다!`, {
        description: `전체 크기: ${formatFileSize(totalOriginalSize)} → ${formatFileSize(totalProcessedSize)}`,
        duration: 3000,
      });
    } else {
      toast.success(`${processedFiles.length}개의 이미지가 업로드되었습니다!`, {
        duration: 2000,
      });
    }
  };

  const removeDetailImage = (index: number) => {
    const newDetailImages = portfolioData.detailImages.filter((_, i) => i !== index);
    const newPreviews = detailImagePreviews.filter((_, i) => i !== index);
    
    handleInputChange('detailImages', newDetailImages);
    setDetailImagePreviews(newPreviews);

    toast.success("이미지가 삭제되었습니다.", {
      duration: 2000,
    });
  };

  const removeRepresentativeImage = () => {
    handleInputChange('representativeImage', null);
    setRepresentativeImagePreview(null);
    
    toast.success("대표 이미지가 삭제되었습니다.", {
      duration: 2000,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    // 필수 항목 체크 및 스크롤
    const scrollToError = (message: string) => {
      toast.error(message, {
        duration: 4000,
      });
      // 폼 최상단으로 스크롤
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    
    if (!portfolioData.serviceType.trim()) {
      scrollToError("서비스 종류를 입력해주세요.");
      return;
    }
    
    if (portfolioData.serviceType.trim().length < 2) {
      scrollToError("서비스 종류는 최소 2자 이상 입력해주세요.");
      return;
    }
    
    if (!portfolioData.title.trim()) {
      scrollToError("포트폴리오 제목을 입력해주세요.");
      return;
    }
    
    if (portfolioData.title.trim().length < 5) {
      scrollToError("포트폴리오 제목은 최소 5자 이상 입력해주세요.");
      return;
    }
    
    if (!portfolioData.representativeImage) {
      scrollToError("대표 이미지를 업로드해주세요.");
      return;
    }
    
    if (portfolioData.detailImages.length === 0) {
      scrollToError("상세 이미지를 최소 1개 이상 업로드해주세요.");
      return;
    }

    try {
      setIsSubmitting(true);

      // FormData 생성
      const formData = new FormData();
      formData.append('serviceType', portfolioData.serviceType);
      formData.append('title', portfolioData.title);
      formData.append('region', portfolioData.region);
      formData.append('finalPrice', portfolioData.finalPrice);
      formData.append('workYear', portfolioData.workYear);
      formData.append('workDuration', portfolioData.workDuration);
      formData.append('description', portfolioData.description);

      // 디버깅을 위한 로그
      console.log('포트폴리오 데이터:', {
        serviceType: portfolioData.serviceType,
        title: portfolioData.title,
        region: portfolioData.region,
        finalPrice: portfolioData.finalPrice,
        workYear: portfolioData.workYear,
        workDuration: portfolioData.workDuration,
        description: portfolioData.description,
        representativeImageSize: portfolioData.representativeImage?.size,
        detailImagesCount: portfolioData.detailImages.length
      });
      
      // 대표 이미지 추가
      if (portfolioData.representativeImage) {
        formData.append('representativeImage', portfolioData.representativeImage);
      }
      
      // 상세 이미지들 추가
      portfolioData.detailImages.forEach((file, index) => {
        formData.append(`detailImage_${index}`, file);
      });

      const response = await fetch('/api/portfolio', {
        method: 'POST',
        body: formData
      });

      if (!response.ok) {
        const errorData = await response.json();
        console.error('API 에러 응답:', errorData);
        throw new Error(errorData.error || '포트폴리오 등록에 실패했습니다.');
      }

      toast.success("포트폴리오가 성공적으로 등록되었습니다!", {
        description: "포트폴리오 목록으로 이동합니다.",
        duration: 3000,
      });

      // 성공 시 이전 페이지로 이동 (히스토리 복원)
      // contractor-register에서 온 경우를 우선적으로 확인
      const contractorRegisterPath = getReturnPath('contractor-register');
      const contractorProfilePath = getReturnPath('contractor-profile');
      
      if (contractorRegisterPath) {
        // contractor-register 페이지에서 온 경우 (편집 모드에서 포트폴리오 추가)
        router.push(contractorRegisterPath);
      } else if (contractorProfilePath) {
        // contractor-profile 페이지에서 온 경우
        router.push(contractorProfilePath);
      } else {
        // 기본값으로 contractor-profile 포트폴리오 탭으로 이동
        router.push('/contractor-profile?tab=포트폴리오');
      }

    } catch (error) {
      console.error('포트폴리오 등록 오류:', error);
      toast.error("포트폴리오 등록에 실패했습니다.", {
        description: error instanceof Error ? error.message : "잠시 후 다시 시도해주세요.",
        duration: 4000,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleBack = () => {
    // 히스토리를 확인하여 이전 페이지로 돌아가기
    // contractor-register에서 온 경우를 우선적으로 확인
    const contractorRegisterPath = getReturnPath('contractor-register');
    const contractorProfilePath = getReturnPath('contractor-profile');
    
    if (contractorRegisterPath) {
      // contractor-register 페이지에서 온 경우 (편집 모드에서 포트폴리오 추가)
      router.push(contractorRegisterPath);
    } else if (contractorProfilePath) {
      // contractor-profile 페이지에서 온 경우
      router.push(contractorProfilePath);
    } else {
      // 기본값으로 contractor-profile 포트폴리오 탭으로 이동
      router.push('/contractor-profile?tab=포트폴리오');
    }
  };

  // 클라이언트 사이드가 로드되지 않았으면 로딩 표시
  if (!isClient) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">로딩 중...</p>
        </div>
      </div>
    );
  }

  return (
    <BreadcrumbWrapper 
      pageName="portfolio-create" 
      breadcrumbItem={defaultBreadcrumbItems.portfolioCreate()}
    >
      <div className="min-h-screen bg-[#0a0b0d] p-6">
        <div className="max-w-4xl mx-auto space-y-8">
          {/* 상단 네비게이션 */}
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

          {/* 헤더 섹션 */}
          <div className="space-y-4">
            <h1 className="text-3xl font-bold text-gray-200">
              새 포트폴리오 등록
            </h1>
            <p className="text-gray-400 text-base leading-relaxed">
              내용이 구체적일수록 계약 체결 확률이 높아져요.<br />
              작업 과정, 현장 스케치, 전/후 결과 등을 담아보세요.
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
                  value={portfolioData.serviceType}
                  onChange={(e) => handleInputChange('serviceType', e.target.value)}
                  placeholder="예: 단열 시공"
                  className="bg-gray-800/50 border-gray-600 text-white h-12"
                  maxLength={30}
                />
              </div>

              {/* 포트폴리오 제목 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium">포트폴리오 제목 *</Label>
                <div className="space-y-2">
                  <Input
                    value={portfolioData.title}
                    onChange={(e) => handleInputChange('title', e.target.value)}
                    placeholder="예: 30평 아파트 내단열 시공 완료"
                    className={`bg-gray-800/50 border-gray-600 text-white h-12 ${
                      portfolioData.title.trim().length > 0 && portfolioData.title.trim().length < 5 
                        ? 'border-red-500' 
                        : portfolioData.title.trim().length >= 5 
                          ? 'border-green-500' 
                          : ''
                    }`}
                    maxLength={50}
                  />
                  <div className="flex justify-between items-center">
                    <div className="text-xs">
                      {portfolioData.title.trim().length > 0 && portfolioData.title.trim().length < 5 && (
                        <span className="text-red-400">최소 5자 이상 입력해주세요</span>
                      )}
                      {portfolioData.title.trim().length >= 5 && (
                        <span className="text-green-400">✓ 제목이 적절합니다</span>
                      )}
                    </div>
                    <span className="text-purple-400 text-sm font-medium">
                      {portfolioData.title.length}/50자
                    </span>
                  </div>
                </div>
              </div>

              {/* 대표 이미지 업로드 */}
              <div className="space-y-4">
                <div className="space-y-2">
                  <Label className="text-gray-300 text-base font-medium">대표이미지 등록 *</Label>
                  <p className="text-gray-500 text-sm flex items-start">
                    <span className="w-1 h-1 bg-gray-500 rounded-full mr-2 mt-2.5 flex-shrink-0"></span>
                    가로, 세로 600px 이상 1:1 비율을 권장해요.
                  </p>
                </div>
                
                <div className="flex gap-4">
                  {representativeImagePreview ? (
                    <div className="relative group">
                      <div className="w-28 h-28 rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800 relative">
                        <Image
                          src={representativeImagePreview}
                          alt="대표 이미지"
                          fill
                          className="object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={removeRepresentativeImage}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ) : (
                    <label className="w-28 h-28 border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-gray-800/30 transition-all">
                      <div className="w-9 h-9 bg-gray-700/50 rounded-full flex items-center justify-center mb-2">
                        <Camera className="w-5 h-5 text-gray-400" />
                      </div>
                      <span className="text-gray-400 text-xs text-center leading-tight">
                        대표 이미지<br />업로드
                      </span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleRepresentativeImageUpload}
                        className="hidden"
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* 상세 이미지 업로드 */}
              <div className="space-y-4">
                <div className="space-y-3">
                  <Label className="text-gray-300 text-base font-medium">
                    상세이미지 등록 (1개 필수, 최대 10개) *
                  </Label>
                  <div className="space-y-1 text-gray-500 text-sm">
                    <p className="flex items-start">
                      <span className="w-1 h-1 bg-gray-500 rounded-full mr-2 mt-2.5 flex-shrink-0"></span>
                      이미지가 450KB를 초과하면 자동으로 500KB 미만으로 최적화됩니다.
                    </p>
                    <p className="flex items-start">
                      <span className="w-1 h-1 bg-gray-500 rounded-full mr-2 mt-2.5 flex-shrink-0"></span>
                      고객에게 신뢰를 줄 수 있는 선명한 이미지를 권장해요.
                    </p>
                  </div>
                </div>
                
                <div className="grid grid-cols-5 gap-3">
                  {detailImagePreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <div className="w-full aspect-square rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800 relative">
                        <Image
                          src={preview}
                          alt={`상세 이미지 ${index + 1}`}
                          fill
                          className="object-cover"
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => removeDetailImage(index)}
                        className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-1 opacity-0 group-hover:opacity-100 transition-opacity shadow-lg"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </div>
                  ))}
                  
                  {portfolioData.detailImages.length < 10 && (
                    <label className="w-full aspect-square border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-gray-800/30 transition-all">
                      <div className="w-8 h-8 bg-gray-700/50 rounded-full flex items-center justify-center mb-1">
                        <PlusCircle className="w-4 h-4 text-gray-400" />
                      </div>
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
                
                <div className="flex justify-between items-center">
                  <p className="text-gray-500 text-sm">
                    {portfolioData.detailImages.length}/10개 이미지 업로드됨
                  </p>
                  {portfolioData.detailImages.length > 0 && (
                    <p className="text-green-400 text-sm font-medium">
                      ✓ 최소 요구사항 충족
                    </p>
                  )}
                </div>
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
              {/* 지역 정보 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium flex items-center">
                  <MapPin className="w-4 h-4 mr-1" />
                  지역 정보
                </Label>
                <Select 
                  value={portfolioData.region}
                  onValueChange={(value) => handleInputChange('region', value)}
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
                    value={portfolioData.workYear}
                    onValueChange={(value) => handleInputChange('workYear', value)}
                  >
                    <SelectTrigger className="bg-gray-800/50 border-gray-600 text-white h-12">
                      <SelectValue placeholder="연도 선택" />
                    </SelectTrigger>
                    <SelectContent className="bg-gray-800 border-gray-600">
                      {workYears.map((year) => (
                        <SelectItem key={year} value={year} className="text-white hover:bg-gray-700">
                          {year}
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
                  <div className="flex max-w-[140px]">
                    <Input
                      type="number"
                      value={portfolioData.workDuration}
                      onChange={(e) => handleInputChange('workDuration', e.target.value)}
                      placeholder="6"
                      className="bg-gray-800/50 border-gray-600 text-white h-12 rounded-r-none text-center w-20"
                      min="1"
                      max="99"
                    />
                    <div className="bg-gray-800/50 border border-l-0 border-gray-600 px-4 flex items-center rounded-r-md min-w-[60px]">
                      <span className="text-gray-400 text-sm whitespace-nowrap">개월</span>
                    </div>
                  </div>
                </div>

                {/* 계약 금액 */}
                <div className="space-y-2">
                  <Label className="text-gray-300 text-base font-medium flex items-center">
                    <Coins className="w-4 h-4 mr-1" />
                    계약 금액
                  </Label>
                  <div className="flex max-w-[200px]">
                    <Input
                      type="number"
                      value={portfolioData.finalPrice}
                      onChange={(e) => handleInputChange('finalPrice', e.target.value)}
                      placeholder="1,000,000"
                      className="bg-gray-800/50 border-gray-600 text-white h-12 rounded-r-none text-center w-36"
                      max="10000000000"
                    />
                    <div className="bg-gray-800/50 border border-l-0 border-gray-600 px-4 flex items-center rounded-r-md min-w-[50px]">
                      <span className="text-gray-400 text-sm">원</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* 상세 설명 */}
              <div className="space-y-2">
                <Label className="text-gray-300 text-base font-medium">상세 설명</Label>
                <div className="space-y-2">
                  <Textarea
                    value={portfolioData.description}
                    onChange={(e) => handleInputChange('description', e.target.value)}
                    placeholder="포트폴리오에 대한 상세한 설명을 입력해주세요.&#10;예: 30평 아파트의 내단열 시공으로 겨울철 난방비를 30% 절약했습니다."
                    className="bg-gray-800/50 border-gray-600 text-white min-h-[120px] resize-none"
                    maxLength={500}
                  />
                  <div className="text-right space-x-1">
                    <span className="text-purple-400 text-sm font-medium">
                      {portfolioData.description.length}
                    </span>
                    <span className="text-gray-500 text-sm">/500자</span>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* 등록 버튼 */}
          <div className="sticky bottom-0 bg-gradient-to-t from-[#0a0b0d] via-[#0a0b0d]/95 to-transparent pt-8 pb-6 -mx-6 px-6">
            <div className="flex justify-end space-x-4">
              <Button
                type="button"
                variant="outline"
                onClick={handleBack}
                className="px-8 py-3 h-12 min-w-[150px]"
                disabled={isSubmitting}
              >
                취소
              </Button>
              <Button
                type="submit"
                disabled={isSubmitting}
                className="bg-[#320ba5] hover:bg-[#4a1aa8] text-white px-8 py-3 rounded-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed h-12 min-w-[150px]"
              >
                {isSubmitting ? (
                  <div className="flex items-center space-x-2">
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>등록 중...</span>
                  </div>
                ) : (
                  <span>등록하기</span>
                )}
              </Button>
            </div>
          </div>
          </form>
        </div>
      </div>

      {/* 이미지 압축 진행 상황 다이얼로그 */}
      <ImageCompressionProgress
        isCompressing={isCompressing}
        progress={compressionProgress}
        currentFileName={currentCompressionFile}
        currentFileIndex={currentFileIndex}
        totalFiles={totalFiles}
        originalSize={originalSize}
        compressedSize={compressedSize}
        isCompleted={compressionCompleted}
        onComplete={() => {
          setCompressionCompleted(false);
          setCompressionProgress(0);
        }}
      />
    </BreadcrumbWrapper>
  );
}

export default function CreatePortfolioPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] text-white flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-500 mx-auto mb-4"></div>
          <p className="text-gray-400">로딩 중...</p>
        </div>
      </div>
    }>
      <CreatePortfolioContent />
    </Suspense>
  );
}
