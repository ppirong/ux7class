"use client";

import { useState, useEffect } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { formatFileSize } from "@/lib/video-compression";
import { 
  Video, 
  Zap, 
  CheckCircle2, 
  Loader2,
  FileVideo,
  Sparkles
} from "lucide-react";

interface VideoCompressionProgressProps {
  /** 압축 진행 여부 */
  isCompressing: boolean;
  /** 현재 진행률 (0-100) */
  progress: number;
  /** 현재 처리 중인 파일 이름 */
  currentFileName?: string;
  /** 현재 파일 인덱스 */
  currentFileIndex?: number;
  /** 전체 파일 수 */
  totalFiles?: number;
  /** 원본 파일 크기 */
  originalSize?: number;
  /** 압축된 파일 크기 */
  compressedSize?: number;
  /** 압축 완료 여부 */
  isCompleted?: boolean;
  /** 압축 완료 시 호출되는 콜백 */
  onComplete?: () => void;
}

export default function VideoCompressionProgress({
  isCompressing,
  progress,
  currentFileName,
  currentFileIndex = 0,
  totalFiles = 1,
  originalSize,
  compressedSize,
  isCompleted = false,
  onComplete,
}: VideoCompressionProgressProps) {
  const [showSavings, setShowSavings] = useState(false);

  // 압축률 계산
  const compressionRatio = originalSize && compressedSize 
    ? Math.round(((originalSize - compressedSize) / originalSize) * 100)
    : 0;

  // 완료 시 저장 공간 절약 표시
  useEffect(() => {
    if (isCompleted && compressionRatio > 0) {
      const timer = setTimeout(() => {
        setShowSavings(true);
      }, 500);
      return () => clearTimeout(timer);
    }
  }, [isCompleted, compressionRatio]);

  // 완료 후 자동 닫기
  useEffect(() => {
    if (isCompleted && onComplete) {
      const timer = setTimeout(() => {
        onComplete();
      }, 2500);
      return () => clearTimeout(timer);
    }
  }, [isCompleted, onComplete]);

  if (!isCompressing && !isCompleted) return null;

  return (
    <Dialog open={isCompressing || isCompleted} onOpenChange={() => {}}>
      <DialogContent 
        className="sm:max-w-[420px] bg-gradient-to-br from-gray-900/95 to-gray-800/95 border-gray-700/50 text-white"
        showCloseButton={false}
      >
        {/* 접근성을 위한 숨겨진 제목 */}
        <DialogTitle className="sr-only">
          {isCompleted ? "동영상 압축 완료" : "동영상 압축 진행 중"}
        </DialogTitle>
        <div className="space-y-6 py-4">
          {/* 헤더 */}
          <div className="text-center space-y-2">
            <div className="relative mx-auto w-16 h-16 mb-4">
              {isCompleted ? (
                <div className="w-16 h-16 bg-gradient-to-br from-green-500 to-emerald-600 rounded-full flex items-center justify-center">
                  <CheckCircle2 className="w-8 h-8 text-white" />
                </div>
              ) : (
                <div className="relative">
                  <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-600 rounded-full flex items-center justify-center">
                    <Video className="w-8 h-8 text-white" />
                  </div>
                  <div className="absolute -top-1 -right-1">
                    <div className="w-6 h-6 bg-orange-500 rounded-full flex items-center justify-center">
                      <Zap className="w-3 h-3 text-white" />
                    </div>
                  </div>
                </div>
              )}
            </div>
            
            <h3 className="text-xl font-bold text-white">
              {isCompleted ? "최적화 완료!" : "동영상 최적화 중"}
            </h3>
            
            <p className="text-gray-400 text-sm">
              {isCompleted 
                ? "동영상이 성공적으로 최적화되었습니다"
                : "업로드를 위해 동영상을 최적화하고 있습니다..."
              }
            </p>
          </div>

          {/* 진행률 표시 */}
          {!isCompleted && (
            <div className="space-y-4">
              {/* 파일 정보 */}
              {currentFileName && (
                <div className="bg-gray-800/50 rounded-lg p-3">
                  <div className="flex items-center space-x-3">
                    <FileVideo className="w-5 h-5 text-purple-400 flex-shrink-0" />
                    <div className="min-w-0 flex-1">
                      <p className="text-sm font-medium text-white truncate">
                        {currentFileName}
                      </p>
                      {totalFiles > 1 && (
                        <p className="text-xs text-gray-400">
                          {currentFileIndex + 1} / {totalFiles} 파일
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              )}

              {/* 진행률 바 */}
              <div className="space-y-2">
                <div className="flex justify-between items-center">
                  <span className="text-sm font-medium text-gray-300">진행률</span>
                  <span className="text-sm font-bold text-purple-400">{progress}%</span>
                </div>
                
                <div className="w-full bg-gray-700 rounded-full h-3 overflow-hidden">
                  <div 
                    className="h-full bg-gradient-to-r from-purple-500 to-blue-500 rounded-full transition-all duration-300 ease-out relative"
                    style={{ width: `${progress}%` }}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/20 to-transparent animate-pulse" />
                  </div>
                </div>
              </div>

              {/* 로딩 애니메이션 */}
              <div className="flex items-center justify-center space-x-2 py-2">
                <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                <span className="text-sm text-gray-400">최적화 처리 중...</span>
              </div>

              {/* 최적화 안내 */}
              <div className="bg-blue-900/20 border border-blue-700/30 rounded-lg p-3">
                <div className="flex items-start space-x-2">
                  <Video className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
                  <div className="text-xs text-blue-300">
                    <p className="font-medium mb-1">동영상 최적화 진행 중</p>
                    <p className="text-blue-400/80">
                      • 업로드를 위한 동영상 최적화<br/>
                      • 품질과 크기 균형 조정<br/>
                      • 웹 친화적 형태로 변환
                    </p>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 완료 후 결과 표시 */}
          {isCompleted && showSavings && originalSize && compressedSize && (
            <div className="space-y-4">
              {/* 압축 결과 */}
              <Card className="bg-gradient-to-r from-green-900/20 to-emerald-900/20 border-green-700/30">
                <CardContent className="p-4">
                  <div className="flex items-center space-x-3 mb-3">
                    <Sparkles className="w-5 h-5 text-green-400" />
                    <span className="font-semibold text-green-400">최적화 완료</span>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-400">원본 크기</span>
                      <span className="text-sm font-medium text-white">
                        {formatFileSize(originalSize)}
                      </span>
                    </div>
                    
                    <div className="flex justify-between items-center">
                      <span className="text-sm text-gray-400">최적화 후</span>
                      <span className="text-sm font-medium text-green-400">
                        {formatFileSize(compressedSize)}
                      </span>
                    </div>
                    
                    <div className="border-t border-gray-700 pt-2 mt-2">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium text-gray-300">절약된 용량</span>
                        <span className="text-lg font-bold text-green-400">
                          {compressionRatio}%
                        </span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* 성공 메시지 */}
              <div className="text-center">
                <p className="text-sm text-gray-400">
                  이제 최적화된 동영상으로 업로드됩니다
                </p>
              </div>
            </div>
          )}

          {/* 완료 상태에서 간단한 체크 표시 */}
          {isCompleted && !showSavings && (
            <div className="text-center py-4">
              <div className="inline-flex items-center space-x-2 text-green-400">
                <CheckCircle2 className="w-5 h-5" />
                <span className="text-sm font-medium">최적화 완료</span>
              </div>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
