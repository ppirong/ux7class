/**
 * 네비게이션 히스토리를 관리하는 React 훅
 */

import { useCallback, useEffect } from 'react';
import { useRouter, usePathname, useSearchParams } from 'next/navigation';
import navigationHistory, { parseQueryParams } from '@/lib/navigationHistory';
import { BreadcrumbItem } from '@/lib/breadcrumb-items';

export interface UseNavigationHistoryOptions {
  pageName: string; // 현재 페이지 이름
  enableTabTracking?: boolean; // 탭 추적 활성화 여부
  breadcrumbItem?: BreadcrumbItem; // 브레드크럼 정보
}

export function useNavigationHistory({ pageName, enableTabTracking = false, breadcrumbItem }: UseNavigationHistoryOptions) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  /**
   * 현재 페이지 방문 로깅
   */
  useEffect(() => {
    const fullPath = pathname + (searchParams.toString() ? `?${searchParams.toString()}` : '');
    const queryParams = parseQueryParams(searchParams.toString());
    
    // 탭이 있는 페이지의 경우 탭 클릭으로 로깅, 없는 페이지는 페이지 방문으로 로깅
    const currentTab = searchParams.get('tab');
    if (enableTabTracking && currentTab) {
      navigationHistory.logTabClick(pageName, currentTab, fullPath, queryParams, breadcrumbItem);
    } else {
      navigationHistory.logPageVisit(pageName, fullPath, queryParams, breadcrumbItem);
    }
  }, [pageName, pathname, searchParams, enableTabTracking, breadcrumbItem]);

  /**
   * 탭 클릭 핸들러 (스크롤 위치 보존)
   */
  const handleTabClick = useCallback((tabName: string) => {
    const newSearchParams = new URLSearchParams(searchParams.toString());
    newSearchParams.set('tab', tabName);
    const fullPath = pathname + '?' + newSearchParams.toString();
    const queryParams = parseQueryParams(newSearchParams.toString());
    
    // 히스토리에 로깅
    navigationHistory.logTabClick(pageName, tabName, fullPath, queryParams, breadcrumbItem);
    
    // URL 업데이트 (스크롤 위치 보존을 위해 window.history.replaceState 사용)
    // router.replace 대신 직접 browser history API 사용
    if (typeof window !== 'undefined') {
      window.history.replaceState(window.history.state, '', fullPath);
    }
  }, [pageName, pathname, searchParams, breadcrumbItem]);

  /**
   * 이전 페이지로 돌아가기
   */
  const goBack = useCallback(() => {
    try {
      const previousPage = navigationHistory.getPreviousPage(pageName);
      
      if (previousPage) {
        console.log('네비게이션 히스토리로 이전 페이지 이동:', previousPage.fullPath);
        router.push(previousPage.fullPath);
      } else {
        console.log('히스토리가 없어 기본 뒤로가기 실행');
        // 히스토리가 없으면 기본 뒤로가기
        router.back();
      }
    } catch (error) {
      console.error('뒤로가기 실행 중 오류:', error);
      // 에러 발생 시 기본 뒤로가기
      router.back();
    }
  }, [pageName, router]);

  /**
   * 특정 페이지로 돌아가기 (탭 상태 복원)
   */
  const returnToPage = useCallback((targetPageName: string) => {
    const returnPath = navigationHistory.getReturnPath(targetPageName);
    
    if (returnPath) {
      router.push(returnPath);
    } else {
      console.warn(`${targetPageName} 페이지의 반환 경로를 찾을 수 없습니다.`);
    }
  }, [router]);

  /**
   * 특정 페이지의 마지막 탭 상태 가져오기
   */
  const getLastTabState = useCallback((targetPageName: string) => {
    return navigationHistory.getLastTabState(targetPageName);
  }, []);

  /**
   * 특정 페이지의 반환 경로 가져오기
   */
  const getReturnPath = useCallback((targetPageName: string, preferredTab?: string) => {
    return navigationHistory.getReturnPath(targetPageName, preferredTab);
  }, []);

  /**
   * 현재 페이지의 브레드크럼 경로 가져오기
   */
  const getBreadcrumbPath = useCallback(() => {
    return navigationHistory.getBreadcrumbPath(pageName);
  }, [pageName]);

  /**
   * 브레드크럼 정보 업데이트
   */
  const updateBreadcrumbItem = useCallback((newBreadcrumbItem: BreadcrumbItem) => {
    navigationHistory.updateBreadcrumbItem(pageName, newBreadcrumbItem);
  }, [pageName]);

  /**
   * 브레드크럼에서 이전 단계로 돌아갈 때 히스토리 정리
   */
  const cleanupHistoryForBreadcrumbNavigation = useCallback((targetPageName: string) => {
    navigationHistory.cleanupHistoryForBreadcrumbNavigation(targetPageName);
  }, []);

  /**
   * 현재 히스토리 디버그 출력
   */
  const debugHistory = useCallback(() => {
    navigationHistory.printHistory();
  }, []);

  return {
    handleTabClick,
    goBack,
    returnToPage,
    getLastTabState,
    getReturnPath,
    getBreadcrumbPath,
    updateBreadcrumbItem,
    cleanupHistoryForBreadcrumbNavigation,
    debugHistory,
  };
}
