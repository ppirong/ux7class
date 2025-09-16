"use client";

import { useState, useEffect, useCallback } from "react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { 
  X, 
  ChevronLeft, 
  ChevronRight, 
  ZoomIn, 
  ZoomOut, 
  RotateCw,
  Download,
  Share2,
  Image as ImageIcon,
  Video,
  Maximize2,
  Minimize2
} from "lucide-react";
import { Carousel, CarouselContent, CarouselItem, CarouselApi } from "@/components/ui/carousel";
import { SavedMediaFile } from "@/components/MediaUploadTab";
import { toast } from "sonner";

interface MediaGalleryCarouselProps {
  isOpen: boolean;
  onClose: () => void;
  mediaFiles: SavedMediaFile[];
  initialIndex?: number;
}

export default function MediaGalleryCarousel({ 
  isOpen, 
  onClose, 
  mediaFiles, 
  initialIndex = 0 
}: MediaGalleryCarouselProps) {
  const [api, setApi] = useState<CarouselApi>();
  const [current, setCurrent] = useState(initialIndex);
  const [isZoomed, setIsZoomed] = useState(false);
  const [zoomLevel, setZoomLevel] = useState(1);
  const [rotation, setRotation] = useState(0);
  const [showThumbnails, setShowThumbnails] = useState(true);
  const [isFullscreen, setIsFullscreen] = useState(false);

  // 현재 표시 중인 미디어 파일
  const currentMedia = mediaFiles[current];

  // 초기 인덱스 설정
  useEffect(() => {
    setCurrent(initialIndex);
    if (api) {
      api.scrollTo(initialIndex);
    }
  }, [initialIndex, api]);

  // Carousel API 변경 감지
  useEffect(() => {
    if (!api) return;

    const onSelect = () => {
      setCurrent(api.selectedScrollSnap());
    };

    api.on("select", onSelect);
    return () => {
      api?.off("select", onSelect);
    };
  }, [api]);

  // 키보드 네비게이션
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (!isOpen) return;

      switch (event.key) {
        case "Escape":
          onClose();
          break;
        case "ArrowLeft":
          api?.scrollPrev();
          break;
        case "ArrowRight":
          api?.scrollNext();
          break;
        case "+":
        case "=":
          handleZoomIn();
          break;
        case "-":
          handleZoomOut();
          break;
        case "r":
        case "R":
          handleRotate();
          break;
        case "f":
        case "F":
          toggleFullscreen();
          break;
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, api, onClose]); // eslint-disable-line react-hooks/exhaustive-deps

  // 모달이 열릴 때 상태 리셋
  useEffect(() => {
    if (isOpen) {
      setZoomLevel(1);
      setRotation(0);
      setIsZoomed(false);
    }
  }, [isOpen]);

  // 썸네일 클릭 핸들러
  const handleThumbnailClick = (index: number) => {
    setCurrent(index);
    api?.scrollTo(index);
  };

  // 줌 인
  const handleZoomIn = useCallback(() => {
    if (currentMedia?.type === 'image') {
      setZoomLevel(prev => Math.min(prev + 0.5, 3));
      setIsZoomed(true);
    }
  }, [currentMedia]);

  // 줌 아웃
  const handleZoomOut = useCallback(() => {
    if (currentMedia?.type === 'image') {
      const newZoom = Math.max(zoomLevel - 0.5, 1);
      setZoomLevel(newZoom);
      setIsZoomed(newZoom > 1);
    }
  }, [zoomLevel, currentMedia]);

  // 회전
  const handleRotate = useCallback(() => {
    if (currentMedia?.type === 'image') {
      setRotation(prev => (prev + 90) % 360);
    }
  }, [currentMedia]);

  // 풀스크린 토글
  const toggleFullscreen = useCallback(() => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen();
      setIsFullscreen(true);
    } else {
      document.exitFullscreen();
      setIsFullscreen(false);
    }
  }, []);

  // 다운로드
  const handleDownload = useCallback(async () => {
    if (!currentMedia) return;

    try {
      const response = await fetch(currentMedia.filePath);
      const blob = await response.blob();
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = currentMedia.originalFileName;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      
      toast.success("다운로드가 시작되었습니다!");
    } catch (error) {
      console.error('다운로드 실패:', error);
      toast.error("다운로드에 실패했습니다.");
    }
  }, [currentMedia]);

  // 공유
  const handleShare = useCallback(async () => {
    if (!currentMedia) return;

    try {
      if (navigator.share) {
        await navigator.share({
          title: currentMedia.originalFileName,
          url: currentMedia.filePath
        });
      } else {
        // 클립보드에 URL 복사
        await navigator.clipboard.writeText(currentMedia.filePath);
        toast.success("링크가 클립보드에 복사되었습니다!");
      }
    } catch (error) {
      console.error('공유 실패:', error);
      toast.error("공유에 실패했습니다.");
    }
  }, [currentMedia]);

  if (!isOpen || mediaFiles.length === 0) return null;

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent 
        className="max-w-[100vw] max-h-[100vh] w-screen h-screen p-0 bg-black/95 backdrop-blur-md border-none"
        aria-describedby="media-gallery-description"
      >
        {/* 접근성을 위한 숨겨진 제목 */}
        <DialogTitle className="sr-only">
          미디어 갤러리 - {currentMedia?.originalFileName || '미디어 파일'}
        </DialogTitle>
        <div className="relative w-full h-full flex flex-col">
          {/* 헤더 */}
          <div className="absolute top-0 left-0 right-0 z-50 bg-gradient-to-b from-black/80 to-transparent">
            <div className="flex items-center justify-between p-4">
              {/* 왼쪽: 파일 정보 */}
              <div className="flex items-center space-x-3 text-white">
                <div className={`w-8 h-8 rounded-full flex items-center justify-center ${
                  currentMedia?.type === 'image' 
                    ? 'bg-green-500/20 text-green-400' 
                    : 'bg-purple-500/20 text-purple-400'
                }`}>
                  {currentMedia?.type === 'image' ? (
                    <ImageIcon className="w-4 h-4" />
                  ) : (
                    <Video className="w-4 h-4" />
                  )}
                </div>
                <div>
                  <h3 className="font-medium text-sm truncate max-w-64">
                    {currentMedia?.originalFileName}
                  </h3>
                  <p className="text-xs text-gray-400">
                    {current + 1} / {mediaFiles.length} • {(currentMedia?.fileSize / (1024 * 1024)).toFixed(1)} MB
                  </p>
                </div>
              </div>

              {/* 오른쪽: 액션 버튼들 */}
              <div className="flex items-center space-x-2">
                {currentMedia?.type === 'image' && (
                  <>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleZoomOut}
                      disabled={zoomLevel <= 1}
                      className="text-white hover:bg-white/10"
                    >
                      <ZoomOut className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleZoomIn}
                      disabled={zoomLevel >= 3}
                      className="text-white hover:bg-white/10"
                    >
                      <ZoomIn className="w-4 h-4" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="sm"
                      onClick={handleRotate}
                      className="text-white hover:bg-white/10"
                    >
                      <RotateCw className="w-4 h-4" />
                    </Button>
                  </>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleDownload}
                  className="text-white hover:bg-white/10"
                >
                  <Download className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleShare}
                  className="text-white hover:bg-white/10"
                >
                  <Share2 className="w-4 h-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={toggleFullscreen}
                  className="text-white hover:bg-white/10"
                >
                  {isFullscreen ? <Minimize2 className="w-4 h-4" /> : <Maximize2 className="w-4 h-4" />}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={onClose}
                  className="text-white hover:bg-white/10"
                >
                  <X className="w-4 h-4" />
                </Button>
              </div>
            </div>
          </div>

          {/* 메인 캐러셀 */}
          <div className="flex-1 flex items-center justify-center relative">
            <Carousel
              setApi={setApi}
              className="w-full h-full"
              opts={{
                startIndex: initialIndex,
                loop: true
              }}
            >
              <CarouselContent className="h-full">
                {mediaFiles.map((media) => (
                  <CarouselItem key={media.id} className="h-full flex items-center justify-center">
                    <div className="w-full h-full flex items-center justify-center p-8">
                      {media.type === 'image' ? (
                        <Image
                          src={media.filePath}
                          alt={media.originalFileName}
                          width={800}
                          height={600}
                          className="max-w-full max-h-full object-contain transition-all duration-300 ease-in-out"
                          sizes="100vw"
                          priority={current === mediaFiles.indexOf(media)}
                          unoptimized={true}
                          style={{
                            transform: `scale(${zoomLevel}) rotate(${rotation}deg)`,
                            cursor: isZoomed ? 'grab' : 'default'
                          }}
                          draggable={false}
                          onLoad={() => {
                            console.log('갤러리 이미지 로드 성공:', media.filePath);
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            console.error('갤러리 이미지 로드 실패:', media.filePath);
                            target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <video
                          src={media.filePath}
                          controls
                          className="max-w-full max-h-full"
                          onError={(e) => {
                            console.error('비디오 로드 실패:', e);
                          }}
                        >
                          <p className="text-white">비디오를 재생할 수 없습니다.</p>
                        </video>
                      )}
                    </div>
                  </CarouselItem>
                ))}
              </CarouselContent>

              {/* 네비게이션 버튼 */}
              {mediaFiles.length > 1 && (
                <>
                  <Button
                    variant="ghost"
                    size="lg"
                    className="absolute left-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 w-12 h-12 rounded-full"
                    onClick={() => api?.scrollPrev()}
                  >
                    <ChevronLeft className="w-6 h-6" />
                  </Button>
                  <Button
                    variant="ghost"
                    size="lg"
                    className="absolute right-4 top-1/2 -translate-y-1/2 text-white hover:bg-white/10 w-12 h-12 rounded-full"
                    onClick={() => api?.scrollNext()}
                  >
                    <ChevronRight className="w-6 h-6" />
                  </Button>
                </>
              )}
            </Carousel>
          </div>

          {/* 썸네일 네비게이션 */}
          {mediaFiles.length > 1 && showThumbnails && (
            <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/80 to-transparent">
              <div className="p-4">
                <div className="flex items-center justify-center space-x-2 overflow-x-auto scrollbar-hide max-w-full">
                  {mediaFiles.map((media, index) => (
                    <button
                      key={media.id}
                      onClick={() => handleThumbnailClick(index)}
                      className={`relative flex-shrink-0 w-16 h-16 rounded-lg overflow-hidden transition-all duration-200 ${
                        current === index 
                          ? 'ring-2 ring-blue-500 ring-offset-2 ring-offset-black/50 scale-110' 
                          : 'hover:scale-105 opacity-70 hover:opacity-100'
                      }`}
                    >
                      {media.type === 'image' ? (
                        <Image
                          src={media.filePath}
                          alt={media.originalFileName}
                          fill
                          className="object-cover"
                          sizes="64px"
                          priority={false}
                          unoptimized={true}
                          onLoad={() => {
                            console.log('썸네일 이미지 로드 성공:', media.filePath);
                          }}
                          onError={(e) => {
                            const target = e.target as HTMLImageElement;
                            console.error('썸네일 이미지 로드 실패:', media.filePath);
                            target.style.display = 'none';
                          }}
                        />
                      ) : (
                        <div className="w-full h-full bg-gradient-to-br from-purple-600/40 to-blue-600/40 flex items-center justify-center">
                          <Video className="w-6 h-6 text-white" />
                        </div>
                      )}
                      
                      {/* 현재 선택된 썸네일 표시 */}
                      {current === index && (
                        <div className="absolute inset-0 bg-blue-500/20 flex items-center justify-center">
                          <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
                
                {/* 썸네일 토글 버튼 */}
                <div className="flex justify-center mt-2">
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => setShowThumbnails(!showThumbnails)}
                    className="text-white/60 hover:text-white hover:bg-white/10 text-xs"
                  >
                    {showThumbnails ? '썸네일 숨기기' : '썸네일 보기'}
                  </Button>
                </div>
              </div>
            </div>
          )}

          {/* 줌 레벨 표시 */}
          {currentMedia?.type === 'image' && isZoomed && (
            <div className="absolute top-20 right-4 bg-black/60 text-white px-3 py-1 rounded-full text-sm">
              {Math.round(zoomLevel * 100)}%
            </div>
          )}

          {/* 키보드 단축키 안내 (첫 로드시 잠깐 표시) */}
          <div className="absolute bottom-20 left-4 text-white/60 text-xs space-y-1 pointer-events-none">
            <p>← → : 이전/다음</p>
            <p>+/- : 확대/축소</p>
            <p>R : 회전</p>
            <p>F : 전체화면</p>
            <p>ESC : 닫기</p>
          </div>
        </div>

        {/* 접근성을 위한 설명 */}
        <div id="media-gallery-description" className="sr-only">
          미디어 갤러리 - 화살표 키로 이미지 탐색, ESC로 닫기, +/-로 확대/축소
        </div>
      </DialogContent>
    </Dialog>
  );
}
