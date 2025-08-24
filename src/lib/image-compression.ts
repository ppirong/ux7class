// 동적 import를 사용하여 브라우저에서만 로드되도록 수정

/**
 * 이미지 압축 옵션
 */
interface CompressionOptions {
  /** 최대 파일 크기 (MB) */
  maxSizeMB?: number;
  /** 최대 너비 (px) */
  maxWidthOrHeight?: number;
  /** 사용할 스레드 수 */
  useWebWorker?: boolean;
  /** 압축 품질 (0-1) */
  initialQuality?: number;
}

/**
 * 파일을 500KB 미만으로 압축합니다.
 * @param file 압축할 파일
 * @param options 압축 옵션
 * @param onProgress 진행률 콜백 함수
 * @returns 압축된 파일
 */
export async function compressImage(
  file: File,
  options: CompressionOptions = {},
  onProgress?: (progress: number) => void
): Promise<File> {
  // 동적으로 browser-image-compression을 import
  const { default: imageCompression } = await import('browser-image-compression');
  
  // 기본 설정 - 500KB 미만으로 압축
  const defaultOptions = {
    maxSizeMB: 0.45, // 450KB를 목표로 압축 (500KB 여유분 고려)
    maxWidthOrHeight: 1920, // 적절한 해상도 유지
    useWebWorker: true, // 백그라운드 처리로 UI 블로킹 방지
    initialQuality: 0.75, // 품질 유지하면서 압축
    fileType: 'image/jpeg', // JPEG로 강제 변환하여 크기 줄이기
    ...options
  };

  try {
    // 파일이 이미 500KB 미만이면서 충분히 작으면 그대로 반환
    if (file.size <= 450 * 1024) { // 450KB 이하면 압축 안 함
      onProgress?.(100);
      return file;
    }

    // 진행률 콜백 설정
    const progressCallback = onProgress ? (progress: number) => {
      // progress는 0-100 사이의 값
      onProgress(Math.round(progress));
    } : undefined;

    // 이미지 압축 실행
    const compressedFile = await imageCompression(file, {
      ...defaultOptions,
      onProgress: progressCallback,
    });

    // 압축 결과 확인
    console.log(`압축 완료: ${file.size} bytes → ${compressedFile.size} bytes`);
    console.log(`압축률: ${((1 - compressedFile.size / file.size) * 100).toFixed(1)}%`);

    return compressedFile;
  } catch (error) {
    console.error('이미지 압축 실패:', error);
    throw new Error('이미지 압축 중 오류가 발생했습니다.');
  }
}

/**
 * 여러 이미지를 순차적으로 압축합니다.
 * @param files 압축할 파일 배열
 * @param options 압축 옵션
 * @param onProgress 전체 진행률 콜백 함수
 * @param onFileProgress 개별 파일 진행률 콜백 함수
 * @returns 압축된 파일 배열
 */
export async function compressMultipleImages(
  files: File[],
  options: CompressionOptions = {},
  onProgress?: (totalProgress: number, currentFileIndex: number, currentFileName: string) => void,
  onFileProgress?: (fileProgress: number, fileIndex: number) => void
): Promise<File[]> {
  const compressedFiles: File[] = [];
  const totalFiles = files.length;

  for (let i = 0; i < files.length; i++) {
    const file = files[i];
    
    try {
      // 개별 파일 압축
      const compressedFile = await compressImage(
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
      
      compressedFiles.push(compressedFile);
    } catch (error) {
      console.error(`파일 압축 실패: ${file.name}`, error);
      throw new Error(`${file.name} 압축 중 오류가 발생했습니다.`);
    }
  }

  // 완료 콜백
  onProgress?.(100, totalFiles - 1, '완료');
  
  return compressedFiles;
}

/**
 * 파일 크기를 읽기 쉬운 형태로 변환합니다.
 * @param bytes 바이트 크기
 * @returns 포맷된 크기 문자열
 */
export function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes';
  
  const k = 1024;
  const sizes = ['Bytes', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  
  return parseFloat((bytes / Math.pow(k, i)).toFixed(1)) + ' ' + sizes[i];
}

/**
 * 이미지 파일인지 확인합니다.
 * @param file 확인할 파일
 * @returns 이미지 파일 여부
 */
export function isImageFile(file: File): boolean {
  return file.type.startsWith('image/');
}

/**
 * 지원되는 이미지 형식인지 확인합니다.
 * @param file 확인할 파일
 * @returns 지원되는 이미지 형식 여부
 */
export function isSupportedImageFile(file: File): boolean {
  const supportedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  return supportedTypes.includes(file.type);
}
