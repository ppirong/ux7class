"use client";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import Image from "next/image";
import { compressMultipleImages, formatFileSize, isSupportedImageFile } from "@/lib/image-compression";
import { compressMultipleVideos, isSupportedVideoFile } from "@/lib/video-compression";
import ImageCompressionProgress from "@/components/ImageCompressionProgress";
import VideoCompressionProgress from "@/components/VideoCompressionProgress";
import { toast } from "sonner";
import {
  Upload,
  X,
  Image as ImageIcon,
  Video,
  Plus,
  Eye,
  CheckCircle
} from "lucide-react";

// 미디어 파일 타입 정의 (로컬 상태용)
export interface MediaFile {
  id: string;
  file: File;
  type: 'image' | 'video';
  preview: string;
  uploadProgress: number;
  isLoading?: boolean;
  error?: string;
  isUploaded?: boolean;
  serverId?: number; // 서버에 저장된 ID
}

// 서버에서 받아오는 미디어 파일 타입
export interface SavedMediaFile {
  id: number;
  originalFileName: string;
  fileName: string;
  filePath: string;
  fileSize: number;
  type: 'image' | 'video';
  mimeType: string;
  category: string;
  description?: string;
  width?: number;
  height?: number;
  duration?: number;
  thumbnailPath?: string;
  isPublic: boolean;
  displayOrder: number;
  createdAt: string;
  updatedAt: string;
}

interface MediaUploadTabProps {
  mediaFiles: MediaFile[];
  setMediaFiles: React.Dispatch<React.SetStateAction<MediaFile[]>>;
  isUploading: boolean;
  setIsUploading: React.Dispatch<React.SetStateAction<boolean>>;
}

export default function MediaUploadTab({
  mediaFiles,
  setMediaFiles,
  isUploading,
  setIsUploading
}: MediaUploadTabProps) {
  
  // 이미지 압축 관련 상태
  const [isCompressing, setIsCompressing] = useState(false);
  const [compressionProgress, setCompressionProgress] = useState(0);
  const [currentCompressionFile, setCurrentCompressionFile] = useState<string>("");
  const [currentFileIndex, setCurrentFileIndex] = useState(0);
  const [totalFiles, setTotalFiles] = useState(0);
  const [originalSize, setOriginalSize] = useState<number>(0);
  const [compressedSize, setCompressedSize] = useState<number>(0);
  const [compressionCompleted, setCompressionCompleted] = useState(false);
  
  // 동영상 압축 관련 상태
  const [isVideoCompressing, setIsVideoCompressing] = useState(false);
  const [videoCompressionProgress, setVideoCompressionProgress] = useState(0);
  const [currentVideoCompressionFile, setCurrentVideoCompressionFile] = useState<string>("");
  const [currentVideoFileIndex, setCurrentVideoFileIndex] = useState(0);
  const [totalVideoFiles, setTotalVideoFiles] = useState(0);
  const [originalVideoSize, setOriginalVideoSize] = useState<number>(0);
  const [compressedVideoSize, setCompressedVideoSize] = useState<number>(0);
  const [videoCompressionCompleted, setVideoCompressionCompleted] = useState(false);
  
  // 파일 타입 검증
  const validateFile = (file: File) => {
    const maxSize = 50 * 1024 * 1024; // 50MB
    const imageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const videoTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'];
    
    if (file.size > maxSize) {
      toast.error('파일 크기가 너무 큽니다.', {
        description: '파일 크기는 50MB를 초과할 수 없습니다.',
        duration: 3000,
      });
      return false;
    }
    
    if (!imageTypes.includes(file.type) && !videoTypes.includes(file.type)) {
      toast.error('지원되지 않는 파일 형식입니다.', {
        description: '지원되는 형식: 이미지 (JPEG, PNG, WebP), 동영상 (MP4, MOV, AVI, WebM)',
        duration: 3000,
      });
      return false;
    }
    
    return true;
  };

  // 파일 미리보기 생성
  const createPreview = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      if (file.type.startsWith('image/')) {
        const reader = new FileReader();
        reader.onload = (e) => resolve(e.target?.result as string);
        reader.onerror = () => reject(new Error('이미지 읽기 실패'));
        reader.readAsDataURL(file);
      } else {
        // 비디오의 경우 첫 번째 프레임을 캡처
        const video = document.createElement('video');
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');
        
        const timeoutId: NodeJS.Timeout = setTimeout(() => {
          reject(new Error('비디오 처리 시간 초과'));
        }, 5000);
        
        video.onloadedmetadata = () => {
          canvas.width = Math.min(video.videoWidth, 400);
          canvas.height = Math.min(video.videoHeight, 400);
          video.currentTime = Math.min(1, video.duration / 4); // 비디오 길이의 1/4 지점 또는 1초
        };
        
        video.onseeked = () => {
          if (timeoutId) clearTimeout(timeoutId);
          if (ctx) {
            try {
              ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
              resolve(canvas.toDataURL('image/jpeg', 0.8));
            } catch {
              reject(new Error('비디오 썸네일 생성 실패'));
            }
          }
        };
        
        video.onerror = () => {
          if (timeoutId) clearTimeout(timeoutId);
          reject(new Error('비디오 로드 실패'));
        };
        

        
        video.src = URL.createObjectURL(file);
        video.load();
      }
    });
  };

  // 서버에 파일 업로드
  const uploadFileToServer = async (file: File): Promise<SavedMediaFile> => {
    const formData = new FormData();
    formData.append('file', file);
    formData.append('category', 'gallery');
    formData.append('description', '');

    const response = await fetch('/api/media/upload', {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || '업로드 실패');
    }

    const data = await response.json();
    return data.file;
  };

  // 최대 업로드 개수 제한
  const MAX_UPLOAD_COUNT = 10;
  
  // 파일 추가 핸들러
  const handleFileAdd = async (files: FileList | File[]) => {
    const fileArray = Array.from(files);
    
    if (fileArray.length === 0) return;
    
    // 업로드 개수 제한 확인
    const currentCount = mediaFiles.length;
    const newFilesCount = fileArray.length;
    const totalCount = currentCount + newFilesCount;
    
    if (totalCount > MAX_UPLOAD_COUNT) {
      const availableSlots = MAX_UPLOAD_COUNT - currentCount;
      if (availableSlots <= 0) {
        toast.error("업로드 개수 한도 초과", {
          description: `최대 ${MAX_UPLOAD_COUNT}개의 파일만 업로드할 수 있습니다. 현재 ${currentCount}개의 파일이 업로드되어 있습니다.`,
          duration: 4000,
        });
        return;
      } else {
        toast.error("일부 파일만 업로드됩니다", {
          description: `최대 ${MAX_UPLOAD_COUNT}개까지 업로드 가능합니다. ${availableSlots}개의 파일만 업로드됩니다.`,
          duration: 4000,
        });
        // 업로드 가능한 개수만큼만 선택
        fileArray.splice(availableSlots);
      }
    }
    
    setIsUploading(true);
    
    // 이미지 파일들을 분리하여 압축 처리
    const imageFiles = fileArray.filter(file => file.type.startsWith('image/'));
    const videoFiles = fileArray.filter(file => file.type.startsWith('video/'));
    
    // 이미지 파일 압축 처리
    if (imageFiles.length > 0) {
      const filesToCompress = imageFiles.filter(file => {
        if (!isSupportedImageFile(file)) {
          toast.error(`${file.name}: 지원되지 않는 이미지 형식입니다.`, {
            description: "JPEG, PNG, WebP 형식만 지원됩니다.",
            duration: 3000,
          });
          return false;
        }
        return file.size > 450 * 1024; // 450KB 이상인 파일만 압축
      });
      
      let processedImageFiles = imageFiles;
      
      // 압축이 필요한 이미지가 있는 경우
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
          processedImageFiles = imageFiles.map(originalFile => {
            const compressedFile = compressedFiles.find(cf => 
              cf.name.includes(originalFile.name.split('.')[0])
            );
            return compressedFile || originalFile;
          });

          // 압축 완료 후 잠시 대기
          await new Promise(resolve => setTimeout(resolve, 1500));

          // 압축 성공 메시지
          const totalOriginalSize = filesToCompress.reduce((sum, file) => sum + file.size, 0);
          const totalCompressedSize = compressedFiles.reduce((sum, file) => sum + file.size, 0);
          
          toast.success(`${compressedFiles.length}개의 이미지가 최적화되어 업로드됩니다!`, {
            description: `파일 크기: ${formatFileSize(totalOriginalSize)} → ${formatFileSize(totalCompressedSize)}`,
            duration: 3000,
          });

        } catch (error) {
          console.error('이미지 압축 실패:', error);
          toast.error("일부 이미지 압축에 실패했습니다.", {
            description: "압축에 실패한 파일은 원본 크기로 업로드됩니다.",
            duration: 3000,
          });
          // 압축에 실패한 경우 원본 파일 사용
        } finally {
          setIsCompressing(false);
          setCompressionCompleted(false);
          setCompressionProgress(0);
        }
      }
      
      // 압축된 이미지 파일들 처리
      for (const file of processedImageFiles) {
        if (!validateFile(file)) continue;
        
        const id = Math.random().toString(36).substr(2, 9);
        const type = 'image';
        
        // 임시로 로딩 상태의 파일 추가
        setMediaFiles(prev => [...prev, {
          id,
          file,
          type,
          preview: '',
          uploadProgress: 0,
          isLoading: true
        }]);
        
        try {
          // 미리보기 생성과 서버 업로드를 병렬로 진행
          const [preview, uploadedFile] = await Promise.all([
            createPreview(file),
            uploadFileToServer(file)
          ]);
          
          // 성공적으로 업로드 완료 후 업데이트
          setMediaFiles(prev => 
            prev.map(item => 
              item.id === id 
                ? { 
                    ...item, 
                    preview, 
                    isLoading: false, 
                    isUploaded: true,
                    serverId: uploadedFile.id,
                    uploadProgress: 100
                  }
                : item
            )
          );
        } catch (error) {
          console.error('파일 처리 실패:', error);
          
          // 에러 발생 시 파일 정보 업데이트
          setMediaFiles(prev => 
            prev.map(item => 
              item.id === id 
                ? { 
                    ...item, 
                    preview: '/placeholder-media.png',
                    isLoading: false, 
                    isUploaded: false,
                    error: error instanceof Error ? error.message : '업로드 실패'
                  }
                : item
            )
          );
        }
      }
    }
    
    // 동영상 파일들 처리 (압축 포함)
    if (videoFiles.length > 0) {
      const filesToCompress = videoFiles.filter(file => {
        if (!isSupportedVideoFile(file)) {
          toast.error(`${file.name}: 지원되지 않는 동영상 형식입니다.`, {
            description: "MP4, MOV, AVI, WebM 형식만 지원됩니다.",
            duration: 3000,
          });
          return false;
        }
        return file.size > 4 * 1024 * 1024; // 4MB 이상인 파일만 압축
      });
      
      let processedVideoFiles = videoFiles;
      
      // 압축이 필요한 동영상이 있는 경우
      if (filesToCompress.length > 0) {
        try {
          setIsVideoCompressing(true);
          setVideoCompressionProgress(0);
          setTotalVideoFiles(filesToCompress.length);
          setOriginalVideoSize(filesToCompress.reduce((sum, file) => sum + file.size, 0));

          // 여러 동영상 압축
          const compressedFiles = await compressMultipleVideos(
            filesToCompress,
            {},
            (totalProgress, currentIndex, currentFileName) => {
              setVideoCompressionProgress(totalProgress);
              setCurrentVideoFileIndex(currentIndex);
              setCurrentVideoCompressionFile(currentFileName);
            }
          );

          setCompressedVideoSize(compressedFiles.reduce((sum, file) => sum + file.size, 0));
          setVideoCompressionCompleted(true);

          // 압축된 파일로 교체
          processedVideoFiles = videoFiles.map(originalFile => {
            const compressedFile = compressedFiles.find(cf => 
              cf.name.includes(originalFile.name.split('.')[0])
            );
            return compressedFile || originalFile;
          });

          // 압축 완료 후 잠시 대기
          await new Promise(resolve => setTimeout(resolve, 1500));

          // 압축 성공 메시지
          toast.success(`${compressedFiles.length}개의 동영상이 최적화되어 업로드됩니다!`, {
            description: `업로드를 위해 동영상이 최적화되었습니다.`,
            duration: 3000,
          });

        } catch (error) {
          console.error('동영상 압축 실패:', error);
          toast.error("일부 동영상 최적화에 실패했습니다.", {
            description: "최적화에 실패한 파일은 원본 크기로 업로드됩니다.",
            duration: 3000,
          });
          // 압축에 실패한 경우 원본 파일 사용
        } finally {
          setIsVideoCompressing(false);
          setVideoCompressionCompleted(false);
          setVideoCompressionProgress(0);
        }
      }
      
      // 압축된 동영상 파일들 처리
      for (const file of processedVideoFiles) {
        if (!validateFile(file)) continue;
        
        const id = Math.random().toString(36).substr(2, 9);
        const type = 'video';
        
        // 임시로 로딩 상태의 파일 추가
        setMediaFiles(prev => [...prev, {
          id,
          file,
          type,
          preview: '',
          uploadProgress: 0,
          isLoading: true
        }]);
        
        try {
          // 미리보기 생성과 서버 업로드를 병렬로 진행
          const [preview, uploadedFile] = await Promise.all([
            createPreview(file),
            uploadFileToServer(file)
          ]);
          
          // 성공적으로 업로드 완료 후 업데이트
          setMediaFiles(prev => 
            prev.map(item => 
              item.id === id 
                ? { 
                    ...item, 
                    preview, 
                    isLoading: false, 
                    isUploaded: true,
                    serverId: uploadedFile.id,
                    uploadProgress: 100
                  }
                : item
            )
          );
        } catch (error) {
          console.error('파일 처리 실패:', error);
          
          // 에러 발생 시 파일 정보 업데이트
          setMediaFiles(prev => 
            prev.map(item => 
              item.id === id 
                ? { 
                    ...item, 
                    preview: '/placeholder-media.png',
                    isLoading: false, 
                    isUploaded: false,
                    error: error instanceof Error ? error.message : '업로드 실패'
                  }
                : item
            )
          );
        }
      }
    }
    
    setIsUploading(false);
  };

  // 서버에서 파일 삭제
  const deleteFileFromServer = async (serverId: number): Promise<void> => {
    const response = await fetch('/api/media', {
      method: 'DELETE',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ fileId: serverId }),
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.error || '삭제 실패');
    }
  };

  // 파일 삭제 핸들러
  const handleFileRemove = async (id: string) => {
    const fileToRemove = mediaFiles.find(item => item.id === id);
    
    if (!fileToRemove) return;

    // 서버에 업로드된 파일인 경우 서버에서도 삭제
    if (fileToRemove.isUploaded && fileToRemove.serverId) {
      try {
        await deleteFileFromServer(fileToRemove.serverId);
      } catch (error) {
        console.error('서버에서 파일 삭제 실패:', error);
        toast.error('파일 삭제에 실패했습니다.', {
          description: '다시 시도해주세요.',
          duration: 3000,
        });
        return;
      }
    }

    // 로컬 상태에서 파일 제거
    setMediaFiles(prev => prev.filter(item => item.id !== id));
  };

  // 파일 순서 변경 핸들러 (추후 드래그앤드롭 정렬 기능 구현 시 사용)
  // const moveFile = (dragIndex: number, hoverIndex: number) => {
  //   setMediaFiles(prev => {
  //     const draggedFile = prev[dragIndex];
  //     const newFiles = [...prev];
  //     newFiles.splice(dragIndex, 1);
  //     newFiles.splice(hoverIndex, 0, draggedFile);
  //     return newFiles;
  //   });
  // };

  // 드래그 앤 드롭 핸들러
  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const files = e.dataTransfer.files;
    handleFileAdd(files);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  return (
    <>
    <Card className="bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 shadow-xl">
      <CardHeader>
        <CardTitle className="text-xl text-white flex items-center">
          <ImageIcon className="w-5 h-5 mr-2 text-blue-400" />
          사진/동영상 관리
        </CardTitle>
        <p className="text-gray-400 text-sm mt-2">
          고객에게 보여줄 작업 사진과 동영상을 업로드하세요. 이미지는 자동으로 500KB 미만, 동영상은 4MB 미만으로 최적화됩니다. (최대 {MAX_UPLOAD_COUNT}개, 파일당 최대 50MB, 이미지: JPEG/PNG/WebP, 동영상: MP4/MOV/AVI/WebM)
        </p>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 파일 업로드 영역 */}
        <div
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          className={`border-2 border-dashed transition-colors duration-200 rounded-lg p-8 text-center ${
            isUploading || isCompressing || isVideoCompressing
              ? 'border-blue-400 bg-blue-900/20' 
              : 'border-gray-600 hover:border-blue-500 bg-gray-800/20 hover:bg-gray-800/40'
          }`}
        >
          <div className="flex flex-col items-center space-y-4">
            <div className="w-16 h-16 bg-gradient-to-br from-blue-500/20 to-purple-500/20 rounded-full flex items-center justify-center">
              <Upload className="w-8 h-8 text-blue-400" />
            </div>
            <div className="space-y-2">
              <h3 className="text-lg font-medium text-white">파일을 드래그하여 업로드</h3>
              <p className="text-gray-400">또는 클릭하여 파일을 선택하세요</p>
            </div>
            <Button
              type="button"
              variant="outline"
              className="bg-blue-600/20 border-blue-500 text-blue-300 hover:bg-blue-600/30 disabled:opacity-50"
              onClick={() => document.getElementById('mediaFileInput')?.click()}
              disabled={isUploading || isCompressing || isVideoCompressing || mediaFiles.length >= MAX_UPLOAD_COUNT}
            >
              {isUploading ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300 mr-2"></div>
                  업로드 중...
                </>
              ) : isCompressing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300 mr-2"></div>
                  이미지 압축 중...
                </>
              ) : isVideoCompressing ? (
                <>
                  <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-300 mr-2"></div>
                  동영상 최적화 중...
                </>
              ) : mediaFiles.length >= MAX_UPLOAD_COUNT ? (
                <>
                  <X className="w-4 h-4 mr-2" />
                  업로드 한도 도달 ({MAX_UPLOAD_COUNT}/{MAX_UPLOAD_COUNT})
                </>
              ) : (
                <>
                  <Plus className="w-4 h-4 mr-2" />
                  파일 선택 ({mediaFiles.length}/{MAX_UPLOAD_COUNT})
                </>
              )}
            </Button>
            <input
              id="mediaFileInput"
              type="file"
              multiple
              accept="image/*,video/*"
              className="hidden"
              disabled={isUploading || isCompressing || isVideoCompressing || mediaFiles.length >= MAX_UPLOAD_COUNT}
              onChange={(e) => {
                if (e.target.files) {
                  handleFileAdd(e.target.files);
                  e.target.value = ''; // 같은 파일 다시 선택 가능하도록
                }
              }}
            />
          </div>
        </div>

        {/* 업로드된 파일 갤러리 */}
        {mediaFiles.length > 0 && (
          <div className="space-y-4">
            <div className="flex items-center justify-between">
              <h4 className="text-lg font-medium text-white">업로드된 파일</h4>
              <span className={`text-sm font-medium ${
                mediaFiles.length >= MAX_UPLOAD_COUNT 
                  ? 'text-red-400' 
                  : mediaFiles.length >= MAX_UPLOAD_COUNT - 2 
                    ? 'text-yellow-400' 
                    : 'text-gray-400'
              }`}>
                {mediaFiles.length}/{MAX_UPLOAD_COUNT}개 파일
              </span>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
              {mediaFiles.map((media) => (
                <div
                  key={media.id}
                  className="relative group bg-gray-800/50 rounded-lg overflow-hidden border border-gray-700 hover:border-gray-600 transition-all duration-200 hover:shadow-lg"
                >
                  {/* 미리보기 이미지 */}
                  <div className="aspect-square relative bg-gray-900">
                    {media.isLoading ? (
                      <div className="w-full h-full flex items-center justify-center">
                        <div className="flex flex-col items-center space-y-2">
                          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-400"></div>
                          <span className="text-xs text-gray-400">처리 중...</span>
                        </div>
                      </div>
                    ) : media.error ? (
                      <div className="w-full h-full flex items-center justify-center bg-red-900/20 border-2 border-red-500/30">
                        <div className="flex flex-col items-center space-y-2 p-4 text-center">
                          <X className="w-8 h-8 text-red-400" />
                          <span className="text-xs text-red-400">{media.error}</span>
                        </div>
                      </div>
                    ) : (
                      <Image
                        src={media.preview}
                        alt="미리보기"
                        fill
                        className="object-cover"
                        onError={(e) => {
                          const target = e.target as HTMLImageElement;
                          target.style.display = 'none';
                          // 에러 발생 시 기본 아이콘 표시
                          const errorDiv = document.createElement('div');
                          errorDiv.className = 'w-full h-full flex items-center justify-center bg-gray-800';
                          errorDiv.innerHTML = `<div class="text-gray-400"><svg width="24" height="24" fill="currentColor" viewBox="0 0 24 24"><path d="M21 19V5c0-1.1-.9-2-2-2H5c-1.1 0-2 .9-2 2v14c0 1.1.9 2 2 2h14c1.1 0 2-.9 2-2zM8.5 13.5l2.5 3.01L14.5 12l4.5 6H5l3.5-4.5z"/></svg></div>`;
                          if (target.parentNode) {
                            target.parentNode.appendChild(errorDiv);
                          }
                        }}
                      />
                    )}
                    
                    {/* 파일 타입 아이콘 */}
                    <div className="absolute top-2 left-2">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                        media.type === 'image' 
                          ? 'bg-green-500/20 text-green-400' 
                          : 'bg-purple-500/20 text-purple-400'
                      }`}>
                        {media.type === 'image' ? (
                          <ImageIcon className="w-4 h-4" />
                        ) : (
                          <Video className="w-4 h-4" />
                        )}
                      </div>
                    </div>

                    {/* 업로드 상태 표시 */}
                    {media.isUploaded && (
                      <div className="absolute top-2 left-12">
                        <div className="w-6 h-6 bg-green-500 rounded-full flex items-center justify-center">
                          <CheckCircle className="w-4 h-4 text-white" />
                        </div>
                      </div>
                    )}
                    
                    {/* 삭제 버튼 */}
                    <Button
                      type="button"
                      size="sm"
                      variant="destructive"
                      className="absolute top-2 right-2 w-8 h-8 p-0 bg-red-500/80 hover:bg-red-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                      onClick={() => handleFileRemove(media.id)}
                      disabled={media.isLoading || isCompressing || isVideoCompressing}
                    >
                      <X className="w-4 h-4" />
                    </Button>

                    {/* 미리보기 버튼 - 로딩 중이거나 에러일 때는 비활성화 */}
                    {!media.isLoading && !media.error && (
                      <Button
                        type="button"
                        size="sm"
                        variant="secondary"
                        className="absolute bottom-2 right-2 w-8 h-8 p-0 bg-gray-800/80 hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={() => {
                          // 미리보기 모달 또는 새 탭에서 열기
                          if (media.type === 'image') {
                            window.open(media.preview, '_blank');
                          } else {
                            // 비디오의 경우 실제 파일 URL 생성
                            const videoUrl = URL.createObjectURL(media.file);
                            window.open(videoUrl, '_blank');
                          }
                        }}
                      >
                        <Eye className="w-4 h-4" />
                      </Button>
                    )}

                    {/* 재시도 버튼 - 에러일 때만 표시 */}
                    {media.error && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="absolute bottom-2 right-2 w-8 h-8 p-0 bg-blue-600/80 hover:bg-blue-600 border-blue-500 opacity-0 group-hover:opacity-100 transition-opacity duration-200"
                        onClick={async () => {
                          try {
                            setMediaFiles(prev => 
                              prev.map(item => 
                                item.id === media.id 
                                  ? { ...item, isLoading: true, error: undefined }
                                  : item
                              )
                            );
                            
                            const preview = await createPreview(media.file);
                            
                            setMediaFiles(prev => 
                              prev.map(item => 
                                item.id === media.id 
                                  ? { ...item, preview, isLoading: false }
                                  : item
                              )
                            );
                          } catch (error) {
                            setMediaFiles(prev => 
                              prev.map(item => 
                                item.id === media.id 
                                  ? { 
                                      ...item, 
                                      isLoading: false, 
                                      error: error instanceof Error ? error.message : '재시도 실패'
                                    }
                                  : item
                              )
                            );
                          }
                        }}
                      >
                        <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                        </svg>
                      </Button>
                    )}
                  </div>

                  {/* 파일 정보 */}
                  <div className="p-3 space-y-1">
                    <div className="text-sm font-medium text-white truncate">
                      {media.file.name}
                    </div>
                    <div className="text-xs text-gray-400">
                      {(media.file.size / (1024 * 1024)).toFixed(1)} MB
                    </div>
                    <div className="text-xs text-gray-500 capitalize">
                      {media.type === 'image' ? '이미지' : '동영상'}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* 업로드 가이드라인 */}
        <div className="bg-gray-800/30 rounded-lg p-4 border border-gray-700">
          <h5 className="text-sm font-medium text-white mb-2">업로드 가이드라인</h5>
          <ul className="text-xs text-gray-400 space-y-1">
            <li>• <span className="text-red-400 font-medium">최대 {MAX_UPLOAD_COUNT}개의 파일만 업로드할 수 있습니다</span></li>
            <li>• 고화질의 작업 전후 사진을 업로드하세요</li>
            <li>• <span className="text-purple-400 font-medium">이미지가 450KB를 초과하면 자동으로 500KB 미만으로 최적화됩니다</span></li>
            <li>• <span className="text-blue-400 font-medium">동영상이 4MB를 초과하면 자동으로 4MB 미만으로 최적화됩니다</span></li>
            <li>• 다양한 각도에서 촬영한 사진이 좋습니다</li>
            <li>• 동영상은 작업 과정이나 완성된 결과를 보여주세요</li>
            <li>• 파일명은 알아보기 쉽게 작성해주세요</li>
            <li>• 고객의 개인정보나 민감한 정보는 포함하지 마세요</li>
          </ul>
        </div>
      </CardContent>
    </Card>
    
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
    
    {/* 동영상 압축 진행 상황 다이얼로그 */}
    <VideoCompressionProgress
      isCompressing={isVideoCompressing}
      progress={videoCompressionProgress}
      currentFileName={currentVideoCompressionFile}
      currentFileIndex={currentVideoFileIndex}
      totalFiles={totalVideoFiles}
      originalSize={originalVideoSize}
      compressedSize={compressedVideoSize}
      isCompleted={videoCompressionCompleted}
      onComplete={() => {
        setVideoCompressionCompleted(false);
        setVideoCompressionProgress(0);
      }}
    />
    </>
  );
}
