"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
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
  Coins,
  ImageIcon
} from "lucide-react";
import { updatePortfolioAction } from "./actions";
import Image from "next/image";
import { compressImage, compressMultipleImages } from "@/lib/image-compression";
import ImageCompressionProgress from "@/components/ImageCompressionProgress";

// 타입 정의
interface PortfolioData {
  id: number;
  title: string;
  description: string | null;
  serviceType: string;
  projectDuration: number | null;
  projectCost: number | null;
  projectYear: number | null;
  location: string | null;
  images: string[];
  createdAt: Date;
}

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

const regions = [
  "서울특별시", "부산광역시", "대구광역시", "인천광역시", "광주광역시", 
  "대전광역시", "울산광역시", "세종특별자치시", "경기도", "강원도", 
  "충청북도", "충청남도", "전라북도", "전라남도", "경상북도", 
  "경상남도", "제주특별자치도", "전국"
];

const workYears = Array.from({ length: 11 }, (_, i) => (2025 - i).toString());

interface Props {
  portfolio: PortfolioData;
  portfolioId: number;
}

export default function PortfolioEditForm({ portfolio, portfolioId }: Props) {
  const router = useRouter();
  
  const [isSubmitting, setIsSubmitting] = useState(false);
  
  // 이미지 압축 관련 상태
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [currentFileName, setCurrentFileName] = useState<string>();
  const [originalSize, setOriginalSize] = useState<number>();
  const [compressedSize, setCompressedSize] = useState<number>();
  const [isCompressionCompleted, setIsCompressionCompleted] = useState(false);
  
  const [formData, setFormData] = useState<PortfolioFormData>({
    serviceType: portfolio.serviceType || "",
    title: portfolio.title || "",
    description: portfolio.description || "",
    location: portfolio.location || "",
    projectCost: portfolio.projectCost && portfolio.projectCost !== 0 ? 
      portfolio.projectCost.toString() : "",
    projectDuration: portfolio.projectDuration?.toString() || "",
    workYear: portfolio.projectYear?.toString() || new Date(portfolio.createdAt).getFullYear().toString(),
    representativeImage: null,
    detailImages: [],
    existingImages: portfolio.images || []
  });

  const [representativePreview, setRepresentativePreview] = useState<string | null>(
    portfolio.images && portfolio.images.length > 0 ? portfolio.images[0] : null
  );
  const [detailPreviews, setDetailPreviews] = useState<string[]>(
    portfolio.images && portfolio.images.length > 1 ? portfolio.images.slice(1) : []
  );

  // 디버깅용: 이미지 경로 로깅
  console.log('Portfolio images:', portfolio.images);
  console.log('Representative preview:', representativePreview);
  console.log('Detail previews:', detailPreviews);
  
  // 이미지 URL 유효성 검사 함수
  const isValidImageUrl = (url: string) => {
    // Vercel Blob Storage URL 또는 로컬 uploads URL인 경우 유효하다고 판단
    return url.includes('blob.vercel-storage.com') || url.startsWith('/uploads/');
  };
  const [imagesToDelete, setImagesToDelete] = useState<string[]>([]);
  const [imageLoadErrors, setImageLoadErrors] = useState<Set<string>>(new Set());

  // 네비게이션 히스토리 관리
  const { getReturnPath } = useNavigationHistory({
    pageName: 'portfolio-edit',
    enableTabTracking: false,
    breadcrumbItem: defaultBreadcrumbItems.portfolioEdit(portfolio.id.toString(), portfolio.title),
  });

  // 입력 값 변경 핸들러
  const handleInputChange = (field: keyof PortfolioFormData, value: string | File[] | File | null) => {
    setFormData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  // 대표 이미지 업로드
  const handleRepresentativeImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // 파일 검증
    if (!file.type.startsWith('image/')) {
      toast.error("이미지 파일만 업로드 가능합니다.", {
        description: "jpg, png 형식의 파일을 선택해주세요.",
        duration: 3000,
      });
      return;
    }

    try {
      // 압축 시작
      setIsCompressing(true);
      setCompressionProgress(0);
      setCurrentFileName(file.name);
      setOriginalSize(file.size);
      setIsCompressionCompleted(false);

      // 이미지 압축
      const compressedFile = await compressImage(file, {}, (progress) => {
        setCompressionProgress(progress);
      });

      setCompressedSize(compressedFile.size);
      setIsCompressionCompleted(true);

      // 약간의 딜레이 후 압축 상태 리셋
      setTimeout(() => {
        setIsCompressing(false);
        setIsCompressionCompleted(false);
      }, 2500);

      // 폼 데이터 업데이트
      handleInputChange('representativeImage', compressedFile);
      
      // 미리보기 생성
      const reader = new FileReader();
      reader.onload = (event) => {
        setRepresentativePreview(event.target?.result as string);
      };
      reader.readAsDataURL(compressedFile);

      toast.success("대표 이미지가 최적화되어 업로드되었습니다!", {
        description: `원본: ${(file.size / 1024 / 1024).toFixed(1)}MB → 압축: ${(compressedFile.size / 1024 / 1024).toFixed(1)}MB`,
        duration: 3000,
      });

    } catch (error) {
      console.error('이미지 압축 실패:', error);
      setIsCompressing(false);
      setIsCompressionCompleted(false);
      
      toast.error("이미지 압축에 실패했습니다.", {
        description: "다시 시도해주세요.",
        duration: 3000,
      });
    }
  };

  // 상세 이미지 업로드
  const handleDetailImagesUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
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
      if (!file.type.startsWith('image/')) {
        toast.error(`${file.name}: 이미지 파일만 업로드 가능합니다.`, {
          duration: 3000,
        });
        return false;
      }
      return true;
    });

    if (validFiles.length === 0) return;

    try {
      // 압축 시작
      setIsCompressing(true);
      setCompressionProgress(0);
      setIsCompressionCompleted(false);

      // 총 원본 크기 계산
      const totalOriginalSize = validFiles.reduce((sum, file) => sum + file.size, 0);
      setOriginalSize(totalOriginalSize);

      // 여러 이미지 압축
      const compressedFiles = await compressMultipleImages(
        validFiles,
        {},
        (totalProgress, currentIndex, fileName) => {
          setCompressionProgress(totalProgress);
          setCurrentFileName(fileName);
        }
      );

      // 총 압축된 크기 계산
      const totalCompressedSize = compressedFiles.reduce((sum, file) => sum + file.size, 0);
      setCompressedSize(totalCompressedSize);
      setIsCompressionCompleted(true);

      // 약간의 딜레이 후 압축 상태 리셋
      setTimeout(() => {
        setIsCompressing(false);
        setIsCompressionCompleted(false);
      }, 2500);

      // 새 파일들을 기존 파일 목록에 추가
      const newDetailImages = [...formData.detailImages, ...compressedFiles];
      handleInputChange('detailImages', newDetailImages);

      // 미리보기 생성
      compressedFiles.forEach((file) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          setDetailPreviews(prev => [...prev, event.target?.result as string]);
        };
        reader.readAsDataURL(file);
      });

      toast.success(`${compressedFiles.length}개의 이미지가 최적화되어 업로드되었습니다!`, {
        description: `원본: ${(totalOriginalSize / 1024 / 1024).toFixed(1)}MB → 압축: ${(totalCompressedSize / 1024 / 1024).toFixed(1)}MB`,
        duration: 3000,
      });

    } catch (error) {
      console.error('이미지 압축 실패:', error);
      setIsCompressing(false);
      setIsCompressionCompleted(false);
      
      toast.error("이미지 압축에 실패했습니다.", {
        description: "다시 시도해주세요.",
        duration: 3000,
      });
    }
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
      submitData.append('portfolioId', portfolioId.toString());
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

      // Server Action 호출
      const result = await updatePortfolioAction(submitData);

      if (result.success) {
        toast.success("포트폴리오가 성공적으로 수정되었습니다!", {
          description: "포트폴리오 목록으로 이동합니다.",
          duration: 3000,
        });

        // 성공 시 이전 페이지로 이동 (히스토리 복원)
        const contractorProfilePath = getReturnPath('contractor-profile');
        const contractorRegisterPath = getReturnPath('contractor-register', '포트폴리오');
        
        if (contractorRegisterPath) {
          router.push(contractorRegisterPath);
        } else if (contractorProfilePath) {
          router.push(contractorProfilePath);
        } else {
          router.push('/contractor-register?mode=edit&tab=포트폴리오');
        }
      } else {
        throw new Error(result.error || '포트폴리오 수정에 실패했습니다.');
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
      router.push(contractorRegisterPath);
    } else if (contractorProfilePath) {
      router.push(contractorProfilePath);
    } else {
      router.push('/contractor-register?mode=edit&tab=포트폴리오');
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0b0d] p-6">
      <BreadcrumbWrapper 
        pageName="portfolio-edit"
        breadcrumbItem={defaultBreadcrumbItems.portfolioEdit(portfolio.id.toString(), portfolio.title)}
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
                <Label className="text-gray-300 text-base font-medium">대표 이미지 * (자동으로 500KB 미만으로 최적화)</Label>
                
                <div className="flex gap-4">
                  {representativePreview ? (
                    <div className="relative group">
                      <div className="w-28 h-28 rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800 relative">
                        {imageLoadErrors.has(representativePreview) ? (
                          <div className="w-full h-full flex items-center justify-center bg-gray-700 border-2 border-dashed border-gray-500">
                            <div className="text-center p-2">
                              <ImageIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                              <span className="text-xs text-gray-400 block mb-1">이미지 로드 실패</span>
                              <span className="text-xs text-gray-500">
                                {representativePreview.includes('blob.vercel-storage.com') ? 'Blob Storage' : '로컬 파일'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <Image
                            src={representativePreview}
                            alt="대표 이미지"
                            fill
                            className="object-cover"
                            unoptimized={representativePreview.includes('blob.vercel-storage.com')}
                            onError={() => {
                              console.error('대표 이미지 로드 실패:', representativePreview);
                              console.error('이미지 URL 유효성:', isValidImageUrl(representativePreview));
                              setImageLoadErrors(prev => new Set(prev).add(representativePreview));
                            }}
                            onLoad={() => {
                              // 성공적으로 로드된 경우 에러 상태에서 제거
                              setImageLoadErrors(prev => {
                                const newSet = new Set(prev);
                                newSet.delete(representativePreview);
                                return newSet;
                              });
                            }}
                          />
                        )}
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
                        disabled={isSubmitting || isCompressing}
                      />
                    </label>
                  )}
                </div>
              </div>

              {/* 상세 이미지 */}
              <div className="space-y-4">
                <Label className="text-gray-300 text-base font-medium">
                  상세 이미지 (1개 필수, 최대 9개) * (자동으로 500KB 미만으로 최적화)
                </Label>
                
                <div className="grid grid-cols-5 gap-3">
                  {detailPreviews.map((preview, index) => (
                    <div key={index} className="relative group">
                      <div className="w-full aspect-square rounded-lg border-2 border-gray-600 overflow-hidden bg-gray-800 relative">
                        {imageLoadErrors.has(preview) ? (
                          <div className="w-full h-full flex items-center justify-center bg-gray-700 border-2 border-dashed border-gray-500">
                            <div className="text-center p-1">
                              <ImageIcon className="w-5 h-5 text-gray-400 mx-auto mb-1" />
                              <span className="text-xs text-gray-400 block">로드 실패</span>
                              <span className="text-xs text-gray-500">
                                {preview.includes('blob.vercel-storage.com') ? 'Blob' : '로컬'}
                              </span>
                            </div>
                          </div>
                        ) : (
                          <Image
                            src={preview}
                            alt={`상세 이미지 ${index + 1}`}
                            fill
                            className="object-cover"
                            unoptimized={preview.includes('blob.vercel-storage.com')}
                            onError={() => {
                              console.error(`상세 이미지 ${index + 1} 로드 실패:`, preview);
                              console.error('이미지 URL 유효성:', isValidImageUrl(preview));
                              setImageLoadErrors(prev => new Set(prev).add(preview));
                            }}
                            onLoad={() => {
                              // 성공적으로 로드된 경우 에러 상태에서 제거
                              setImageLoadErrors(prev => {
                                const newSet = new Set(prev);
                                newSet.delete(preview);
                                return newSet;
                              });
                            }}
                          />
                        )}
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
                  
                  {detailPreviews.length < 9 && !isSubmitting && !isCompressing && (
                    <label className="w-full aspect-square border-2 border-dashed border-gray-600 rounded-lg flex flex-col items-center justify-center cursor-pointer hover:border-purple-500 hover:bg-gray-800/30 transition-all">
                      <PlusCircle className="w-6 h-6 text-gray-400 mb-1" />
                      <span className="text-gray-400 text-xs">추가</span>
                      <input
                        type="file"
                        accept="image/*"
                        multiple
                        onChange={handleDetailImagesUpload}
                        className="hidden"
                        disabled={isSubmitting || isCompressing}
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
                  <div className="flex max-w-[140px]">
                    <Input
                      type="number"
                      value={formData.projectDuration}
                      onChange={(e) => handleInputChange('projectDuration', e.target.value)}
                      placeholder="6"
                      className="bg-gray-800/50 border-gray-600 text-white h-12 rounded-r-none text-center w-20"
                      min="1"
                      max="99"
                      disabled={isSubmitting}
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
                      value={formData.projectCost || ""}
                      onChange={(e) => handleInputChange('projectCost', e.target.value)}
                      placeholder="1,000,000"
                      className="bg-gray-800/50 border-gray-600 text-white h-12 rounded-r-none text-center w-36"
                      max="10000000000"
                      step="1"
                      disabled={isSubmitting}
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

      {/* 이미지 압축 진행률 표시 */}
      <ImageCompressionProgress
        isCompressing={isCompressing}
        progress={compressionProgress}
        currentFileName={currentFileName}
        originalSize={originalSize}
        compressedSize={compressedSize}
        isCompleted={isCompressionCompleted}
        onComplete={() => {
          setIsCompressing(false);
          setIsCompressionCompleted(false);
        }}
      />
    </div>
  );
}
