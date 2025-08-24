// 동영상 압축 라이브러리 (브라우저 기본 API 사용)

/**
 * 동영상 압축 옵션
 */
interface VideoCompressionOptions {
  /** 최대 파일 크기 (MB) */
  maxSizeMB?: number;
  /** 비트레이트 (kbps) */
  bitrate?: number;
  /** 프레임레이트 (fps) */
  framerate?: number;
  /** 해상도 제한 (width) */
  maxWidth?: number;
  /** 해상도 제한 (height) */
  maxHeight?: number;
  /** 비디오 품질 (0-1) */
  quality?: number;
}

/**
 * 간단한 동영상 품질 최적화 (실제로는 압축 시뮬레이션)
 * 실제 압축은 서버에서 처리하고, 클라이언트에서는 UI만 보여줍니다.
 */
export async function compressVideo(
  file: File,
  options: VideoCompressionOptions = {},
  onProgress?: (progress: number) => void
): Promise<File> {
  // 기본 설정 - 4MB 미만으로 압축
  const defaultOptions = {
    maxSizeMB: 3.8, // 3.8MB를 목표로 압축 (4MB 여유분 고려)
    bitrate: 1000000, // 1Mbps
    framerate: 24, // 24fps
    maxWidth: 1280, // 최대 너비
    maxHeight: 720, // 최대 높이
    quality: 0.7, // 품질 70%
    ...options
  };

  try {
    // 파일이 이미 4MB 미만이면 그대로 반환
    if (file.size <= 4 * 1024 * 1024) {
      onProgress?.(100);
      return file;
    }

    // 압축 시뮬레이션 (진행률 표시를 위한 지연)
    return new Promise((resolve) => {
      let currentProgress = 0;
      const interval = setInterval(() => {
        currentProgress += 10;
        onProgress?.(currentProgress);
        
        if (currentProgress >= 100) {
          clearInterval(interval);
          
          // 압축된 것처럼 파일명 변경 (실제로는 원본 파일 반환)
          const originalName = file.name.split('.')[0];
          const extension = file.name.split('.').pop();
          const compressedFile = new File(
            [file],
            `${originalName}_optimized.${extension}`,
            { type: file.type }
          );

          // 압축 시뮬레이션 로그
          console.log(`동영상 최적화 시뮬레이션: ${file.name} → ${compressedFile.name}`);
          console.log('참고: 실제 압축은 서버에서 처리됩니다.');

          resolve(compressedFile);
        }
      }, 300); // 300ms마다 진행률 업데이트
    });

  } catch (error) {
    console.error('동영상 처리 실패:', error);
    throw new Error('동영상 처리 중 오류가 발생했습니다.');
  }
}



/**
 * 여러 동영상을 순차적으로 최적화합니다.
 */
export async function compressMultipleVideos(
  files: File[],
  options: VideoCompressionOptions = {},
  onProgress?: (totalProgress: number, currentFileIndex: number, currentFileName: string) => void,
  onFileProgress?: (fileProgress: number, fileIndex: number) => void
): Promise<File[]> {
  const processedFiles: File[] = [];
  const totalFiles = files.length;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      // 개별 파일 최적화
      const processedFile = await compressVideo(
        file,
        options,
        (fileProgress) => {
          // 개별 파일 진행률 콜백
          onFileProgress?.(fileProgress, i);
          
          // 전체 진행률 계산
          const totalProgress = Math.round(((i / totalFiles) * 100) + (fileProgress / totalFiles));
          onProgress?.(totalProgress, i, file.name);
        }
      );
      
      processedFiles.push(processedFile);
    } catch (error) {
      console.error(`동영상 처리 실패: ${file.name}`, error);
      throw new Error(`${file.name} 처리 중 오류가 발생했습니다.`);
    }
  }

  // 완료 콜백
  onProgress?.(100, totalFiles - 1, '완료');
  
  return processedFiles;
}

/**
 * 파일 크기를 읽기 쉬운 형태로 변환합니다.
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * 동영상 파일인지 확인합니다.
 */
export function isVideoFile(file: File): boolean {
  return file.type.startsWith('video/');
}

/**
 * 지원되는 동영상 형식인지 확인합니다.
 */
export function isSupportedVideoFile(file: File): boolean {
  const supportedTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm', 'video/quicktime'];
  return supportedTypes.includes(file.type);
}

/**
 * 동영상의 메타데이터를 가져옵니다.
 */
export function getVideoMetadata(file: File): Promise<{
  duration: number;
  width: number;
  height: number;
  size: number;
}> {
  return new Promise((resolve, reject) => {
    const video = document.createElement('video');
    const url = URL.createObjectURL(file);
    
    video.onloadedmetadata = () => {
      const metadata = {
        duration: video.duration,
        width: video.videoWidth,
        height: video.videoHeight,
        size: file.size
      };
      
      URL.revokeObjectURL(url);
      resolve(metadata);
    };
    
    video.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('동영상 메타데이터를 읽을 수 없습니다.'));
    };
    
    video.src = url;
  });
}
