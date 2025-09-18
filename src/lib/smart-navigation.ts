/**
 * 스마트 네비게이션 유틸리티
 * 실제 서버 응답을 기반으로 페이지 전환을 감지하여 로딩을 관리합니다.
 */

import { AppRouterInstance } from 'next/dist/shared/lib/app-router-context.shared-runtime';

interface SmartNavigationOptions {
  /** 최소 로딩 시간 (UX 개선용) - 기본값: 300ms */
  minLoadingTime?: number;
  /** 최대 대기 시간 (타임아웃 방지) - 기본값: 3000ms */
  maxWaitTime?: number;
}

/**
 * 스마트 네비게이션: 실제 페이지 로드 완료를 감지하여 로딩 상태를 관리
 * @param router Next.js router 인스턴스
 * @param targetPath 이동할 경로
 * @param options 네비게이션 옵션
 * @returns Promise<void>
 */
export const waitForNavigationComplete = (
  router: AppRouterInstance,
  targetPath: string,
  options: SmartNavigationOptions = {}
): Promise<void> => {
  const {
    minLoadingTime = 300,
    maxWaitTime = 3000
  } = options;

  return new Promise((resolve) => {
    // 서버 사이드에서는 즉시 resolve
    if (typeof window === 'undefined') {
      resolve();
      return;
    }

    const startTime = Date.now();
    let isResolved = false;

    // 타임아웃 설정
    const timeout = setTimeout(() => {
      if (!isResolved) {
        isResolved = true;
        resolve();
      }
    }, maxWaitTime);

    // 네비게이션 시작
    router.push(targetPath);
    
    // 페이지 변경 감지
    const checkPageChange = () => {
      try {
        // DOM과 window 객체가 사용 가능한지 확인
        if (typeof window === 'undefined' || !window.location) {
          requestAnimationFrame(checkPageChange);
          return;
        }

        // 목표 경로 파싱
        let targetPathname: string;
        try {
          targetPathname = new URL(targetPath, window.location.origin).pathname;
        } catch {
          // 상대 경로인 경우 직접 사용
          targetPathname = targetPath.split('?')[0];
        }

        // 현재 경로가 목표 경로와 일치하는지 확인
        if (window.location.pathname === targetPathname) {
          const elapsed = Date.now() - startTime;
          
          // 최소 로딩 시간을 보장하면서 완료
          if (elapsed >= minLoadingTime) {
            if (!isResolved) {
              isResolved = true;
              clearTimeout(timeout);
              resolve();
            }
          } else {
            // 최소 시간이 경과하지 않았으면 나머지 시간만큼 더 대기
            setTimeout(() => {
              if (!isResolved) {
                isResolved = true;
                clearTimeout(timeout);
                resolve();
              }
            }, minLoadingTime - elapsed);
          }
        } else {
          // 아직 페이지 변경이 완료되지 않았으면 계속 확인
          requestAnimationFrame(checkPageChange);
        }
      } catch (error) {
        // 오류 발생 시 안전하게 종료
        console.warn('Navigation check error:', error);
        if (!isResolved) {
          isResolved = true;
          clearTimeout(timeout);
          resolve();
        }
      }
    };

    // 다음 프레임에서 체크 시작
    requestAnimationFrame(checkPageChange);
  });
};

/**
 * URL에 쿼리 파라미터를 추가하는 헬퍼 함수
 * @param basePath 기본 경로
 * @param queryParams 쿼리 파라미터 객체
 * @returns 쿼리 파라미터가 추가된 전체 경로
 */
export const buildPathWithQuery = (
  basePath: string,
  queryParams?: Record<string, string | undefined>
): string => {
  if (!queryParams || Object.keys(queryParams).length === 0) {
    return basePath;
  }

  const searchParams = new URLSearchParams();
  Object.entries(queryParams).forEach(([key, value]) => {
    if (value) searchParams.set(key, value);
  });
  
  const query = searchParams.toString();
  if (!query) return basePath;
  
  return basePath + (basePath.includes('?') ? '&' : '?') + query;
};
