/**
 * 네비게이션 히스토리 관리 시스템
 * 탭 클릭과 페이지 이동을 추적하여 정확한 이전 페이지 복원을 지원합니다.
 */

import { BreadcrumbItem } from '@/lib/breadcrumb-items';

export interface NavigationEntry {
  pageName: string;  // 페이지 이름 (예: 'contractor-profile', 'contractor-register')
  tabName?: string;  // 탭 이름 (예: '고수 정보', '포트폴리오', '사진/동영상', '질문답변')
  fullPath: string;  // 전체 경로 (예: '/contractor-profile?tab=포트폴리오')
  timestamp: number; // 타임스탬프
  queryParams?: Record<string, string>; // 쿼리 파라미터
  breadcrumbItem?: BreadcrumbItem; // 브레드크럼 정보
}

const NAVIGATION_HISTORY_KEY = 'navigationHistory';
const MAX_HISTORY_SIZE = 10; // 최대 히스토리 저장 개수

class NavigationHistoryManager {
  private history: NavigationEntry[] = [];

  constructor() {
    this.loadFromStorage();
  }

  /**
   * 로컬 스토리지에서 히스토리 로드
   */
  private loadFromStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      const stored = localStorage.getItem(NAVIGATION_HISTORY_KEY);
      if (stored) {
        this.history = JSON.parse(stored);
      }
    } catch (error) {
      console.error('네비게이션 히스토리 로드 실패:', error);
      this.history = [];
    }
  }

  /**
   * 로컬 스토리지에 히스토리 저장
   */
  private saveToStorage(): void {
    if (typeof window === 'undefined') return;

    try {
      localStorage.setItem(NAVIGATION_HISTORY_KEY, JSON.stringify(this.history));
    } catch (error) {
      console.error('네비게이션 히스토리 저장 실패:', error);
    }
  }

  /**
   * 탭 클릭 로깅
   * @param pageName 페이지 이름
   * @param tabName 클릭한 탭 이름
   * @param fullPath 전체 경로
   * @param queryParams 쿼리 파라미터
   * @param breadcrumbItem 브레드크럼 정보
   */
  logTabClick(
    pageName: string, 
    tabName: string, 
    fullPath: string, 
    queryParams?: Record<string, string>,
    breadcrumbItem?: BreadcrumbItem
  ): void {
    const entry: NavigationEntry = {
      pageName,
      tabName,
      fullPath,
      timestamp: Date.now(),
      queryParams,
      breadcrumbItem
    };

    // 같은 페이지의 기존 엔트리가 있으면 업데이트, 없으면 추가
    const existingIndex = this.history.findIndex(h => h.pageName === pageName);
    
    if (existingIndex >= 0) {
      this.history[existingIndex] = entry;
    } else {
      this.history.unshift(entry);
      
      // 최대 히스토리 크기 유지
      if (this.history.length > MAX_HISTORY_SIZE) {
        this.history = this.history.slice(0, MAX_HISTORY_SIZE);
      }
    }

    this.saveToStorage();
    
    console.log('탭 클릭 로깅:', entry);
  }

  /**
   * 페이지 방문 로깅 (탭 없는 페이지용)
   * @param pageName 페이지 이름
   * @param fullPath 전체 경로
   * @param queryParams 쿼리 파라미터
   * @param breadcrumbItem 브레드크럼 정보
   */
  logPageVisit(
    pageName: string, 
    fullPath: string, 
    queryParams?: Record<string, string>,
    breadcrumbItem?: BreadcrumbItem
  ): void {
    // 홈 페이지 방문 시 기존 히스토리 초기화 (홈 페이지 엔트리 제외)
    if (pageName === 'home') {
      // 기존 홈 페이지가 아닌 모든 히스토리 제거
      this.history = this.history.filter(h => h.pageName === 'home');
      console.log('홈 페이지 방문으로 인한 히스토리 초기화');
    }

    const entry: NavigationEntry = {
      pageName,
      fullPath,
      timestamp: Date.now(),
      queryParams,
      breadcrumbItem
    };

    // portfolio-detail 페이지의 경우 기존 portfolio-detail 항목만 제거하고 다른 히스토리는 보존
    if (pageName === 'portfolio-detail') {
      // 기존 portfolio-detail 항목만 제거 (contractor-profile 등은 보존)
      this.history = this.history.filter(h => h.pageName !== 'portfolio-detail');
      console.log('포트폴리오 페이지 방문: 기존 포트폴리오 히스토리만 제거하고 다른 히스토리 보존');
    }

    this.history.unshift(entry);
    
    // 최대 히스토리 크기 유지
    if (this.history.length > MAX_HISTORY_SIZE) {
      this.history = this.history.slice(0, MAX_HISTORY_SIZE);
    }

    this.saveToStorage();
    
    console.log('페이지 방문 로깅:', entry);
  }

  /**
   * 특정 페이지의 마지막 탭 상태 가져오기
   * @param pageName 페이지 이름
   * @returns 마지막으로 선택한 탭 이름과 전체 경로
   */
  getLastTabState(pageName: string): { tabName?: string; fullPath?: string; queryParams?: Record<string, string> } | null {
    const entry = this.history.find(h => h.pageName === pageName && h.tabName);
    
    if (entry) {
      console.log(`${pageName} 페이지의 마지막 탭 상태:`, entry);
      return {
        tabName: entry.tabName,
        fullPath: entry.fullPath,
        queryParams: entry.queryParams
      };
    }

    console.log(`${pageName} 페이지의 탭 히스토리 없음`);
    return null;
  }

  /**
   * 이전 페이지 경로 가져오기 (뒤로가기 버튼용)
   * @param currentPageName 현재 페이지 이름
   * @returns 이전 페이지 정보
   */
  getPreviousPage(currentPageName: string): { fullPath: string; pageName: string; tabName?: string } | null {
    // 현재 페이지가 아닌 가장 최근 엔트리 찾기
    const previousEntry = this.history.find(h => h.pageName !== currentPageName);
    
    if (previousEntry) {
      console.log(`${currentPageName}에서 이전 페이지로:`, previousEntry);
      return {
        fullPath: previousEntry.fullPath,
        pageName: previousEntry.pageName,
        tabName: previousEntry.tabName
      };
    }

    console.log(`${currentPageName}에서 이전 페이지 히스토리 없음`);
    return null;
  }

  /**
   * 특정 페이지로 돌아가기 경로 생성
   * @param targetPageName 대상 페이지 이름
   * @param preferredTab 선호하는 탭 (선택사항)
   * @returns 복원할 경로
   */
  getReturnPath(targetPageName: string, preferredTab?: string): string | null {
    const entry = this.history.find(h => h.pageName === targetPageName);
    
    if (entry) {
      console.log(`${targetPageName}로 돌아가기:`, entry.fullPath);
      return entry.fullPath;
    }

    // 기본 경로 반환 (preferredTab이 있으면 포함)
    const defaultPaths: Record<string, string> = {
      'contractor-profile': '/contractor-profile',
      'contractor-register': '/contractor-register?mode=edit',
    };

    let defaultPath = defaultPaths[targetPageName];
    
    // preferredTab이 있고 contractor-register인 경우 탭 정보 추가
    if (preferredTab && targetPageName === 'contractor-register') {
      const url = new URL(defaultPath, 'http://localhost'); // 임시 base URL
      url.searchParams.set('tab', preferredTab);
      defaultPath = url.pathname + url.search;
    }

    console.log(`${targetPageName} 히스토리 없음, 기본 경로 사용:`, defaultPath);
    return defaultPath || null;
  }

  /**
   * 히스토리 클리어
   * @param keepCurrentHome 현재 홈 페이지 엔트리를 유지할지 여부 (기본값: false)
   */
  clearHistory(keepCurrentHome: boolean = false): void {
    if (keepCurrentHome) {
      // 현재 홈 페이지 엔트리만 유지하고 나머지 제거
      this.history = this.history.filter(h => h.pageName === 'home').slice(0, 1);
    } else {
      this.history = [];
    }
    this.saveToStorage();
    console.log('네비게이션 히스토리 클리어됨');
  }

  /**
   * 현재 히스토리 가져오기 (디버깅용)
   */
  getHistory(): NavigationEntry[] {
    return [...this.history];
  }

  /**
   * 현재 페이지의 브레드크럼 경로 생성
   * @param currentPageName 현재 페이지 이름
   * @returns 브레드크럼 아이템 배열
   */
  getBreadcrumbPath(currentPageName: string): BreadcrumbItem[] {
    // 현재 페이지가 홈이면 홈만 반환
    if (currentPageName === 'home') {
      const homeItem: BreadcrumbItem = {
        pageName: 'home',
        displayName: '홈',
        path: '/',
        icon: 'Home',
        isClickable: false
      };
      return [homeItem];
    }
    
    // quote-request-create, ux-evaluation-request-create 페이지는 항상 "홈 > 요청"만 표시
    if (
      currentPageName === 'quote-request-create' ||
      currentPageName === 'ux-evaluation-request-create'
    ) {
      const homeItem: BreadcrumbItem = {
        pageName: 'home',
        displayName: '홈',
        path: '/',
        icon: 'Home',
        isClickable: true
      };
      
      const currentEntry = this.history.find(h => h.pageName === currentPageName);
      if (currentEntry?.breadcrumbItem) {
        return [
          homeItem,
          {
            ...currentEntry.breadcrumbItem,
            isClickable: false // 현재 페이지는 클릭 불가
          }
        ];
      }
      
      return [homeItem];
    }
    
    // 현재 페이지까지의 유효한 경로만 구성
    const breadcrumbPath: BreadcrumbItem[] = [];
    const visitedPages = new Set<string>();
    
    // 현재 페이지부터 시작
    const currentEntry = this.history.find(h => h.pageName === currentPageName);
    if (currentEntry?.breadcrumbItem) {
      breadcrumbPath.push({
        ...currentEntry.breadcrumbItem,
        isClickable: false // 현재 페이지는 클릭 불가
      });
      visitedPages.add(currentPageName);
    }
    
    // portfolio-detail 페이지의 경우 contractor-profile 히스토리를 강제로 찾아서 추가
    if (currentPageName === 'portfolio-detail') {
      const contractorProfileEntry = this.history.find(h => 
        h.pageName === 'contractor-profile' && 
        h.breadcrumbItem
      );
      
      if (contractorProfileEntry && contractorProfileEntry.breadcrumbItem && !visitedPages.has('contractor-profile')) {
        breadcrumbPath.unshift({
          ...contractorProfileEntry.breadcrumbItem,
          isClickable: true
        });
        visitedPages.add('contractor-profile');
        console.log('포트폴리오 페이지에서 contractor-profile 브레드크럼 강제 추가:', contractorProfileEntry.breadcrumbItem);
      } else {
        console.log('contractor-profile 히스토리를 찾을 수 없음 - 히스토리:', this.history);
      }
    }
    
    // 현재 페이지를 기준으로 이전 페이지들을 찾아서 역순으로 추가
    // 시간순으로 정렬하여 최신이 먼저 오도록 함
    const sortedHistory = [...this.history].sort((a, b) => b.timestamp - a.timestamp);
    
    for (const entry of sortedHistory) {
      // 이미 방문한 페이지이거나 홈이거나 브레드크럼 정보가 없으면 스킵
      if (visitedPages.has(entry.pageName) || entry.pageName === 'home' || !entry.breadcrumbItem) {
        continue;
      }
      
      // 현재 페이지보다 이전에 방문한 페이지만 추가
      if (entry.timestamp < (currentEntry?.timestamp || Date.now())) {
        breadcrumbPath.unshift({
          ...entry.breadcrumbItem,
          isClickable: true
        });
        visitedPages.add(entry.pageName);
        
        // 최대 4단계까지만 (홈 포함해서 5단계)
        if (breadcrumbPath.length >= 4) break;
      }
    }
    
    // 항상 홈을 맨 앞에 추가하고, 홈에서 쓰던 쿼리 파라미터를 유지한다
    const homeEntry = this.history.find(h => h.pageName === 'home');
    const homeItem: BreadcrumbItem = {
      pageName: 'home',
      displayName: '홈',
      path: '/',
      icon: 'Home',
      isClickable: true,
      queryParams: homeEntry?.queryParams
    };
    breadcrumbPath.unshift(homeItem);
    
    return breadcrumbPath;
  }

  /**
   * 특정 페이지의 브레드크럼 정보 업데이트
   * @param pageName 페이지 이름
   * @param breadcrumbItem 브레드크럼 정보
   */
  updateBreadcrumbItem(pageName: string, breadcrumbItem: BreadcrumbItem): void {
    const entry = this.history.find(h => h.pageName === pageName);
    if (entry) {
      entry.breadcrumbItem = breadcrumbItem;
      this.saveToStorage();
      console.log(`${pageName} 브레드크럼 정보 업데이트:`, breadcrumbItem);
    }
  }

  /**
   * 브레드크럼에서 이전 단계로 돌아갈 때 중간 단계들을 히스토리에서 제거
   * @param targetPageName 돌아갈 대상 페이지 이름
   */
  cleanupHistoryForBreadcrumbNavigation(targetPageName: string): void {
    // 대상 페이지의 타임스탬프를 찾음
    const targetEntry = this.history.find(h => h.pageName === targetPageName);
    if (!targetEntry) return;

    // 대상 페이지보다 나중에 방문한 모든 페이지들을 히스토리에서 제거
    this.history = this.history.filter(h => h.timestamp <= targetEntry.timestamp);
    
    this.saveToStorage();
    console.log(`브레드크럼 네비게이션: ${targetPageName}으로 돌아가면서 이후 히스토리 정리됨`);
  }

  /**
   * 히스토리 출력 (디버깅용)
   */
  printHistory(): void {
    console.log('현재 네비게이션 히스토리:', this.history);
  }
}

// 싱글톤 인스턴스 생성
const navigationHistory = new NavigationHistoryManager();

export default navigationHistory;

/**
 * 쿼리 파라미터를 파싱하는 유틸리티 함수
 */
export function parseQueryParams(search: string): Record<string, string> {
  const params: Record<string, string> = {};
  const urlParams = new URLSearchParams(search);
  
  for (const [key, value] of urlParams.entries()) {
    params[key] = value;
  }
  
  return params;
}

/**
 * 쿼리 파라미터를 문자열로 변환하는 유틸리티 함수
 */
export function stringifyQueryParams(params: Record<string, string>): string {
  const urlParams = new URLSearchParams();
  
  Object.entries(params).forEach(([key, value]) => {
    if (value) {
      urlParams.set(key, value);
    }
  });
  
  const query = urlParams.toString();
  return query ? `?${query}` : '';
}
