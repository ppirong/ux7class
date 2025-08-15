/**
 * 네비게이션 히스토리 관리 시스템
 * 탭 클릭과 페이지 이동을 추적하여 정확한 이전 페이지 복원을 지원합니다.
 */

export interface NavigationEntry {
  pageName: string;  // 페이지 이름 (예: 'contractor-profile', 'contractor-register')
  tabName?: string;  // 탭 이름 (예: '고수 정보', '포트폴리오', '사진/동영상', '질문답변')
  fullPath: string;  // 전체 경로 (예: '/contractor-profile?tab=포트폴리오')
  timestamp: number; // 타임스탬프
  queryParams?: Record<string, string>; // 쿼리 파라미터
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
   */
  logTabClick(
    pageName: string, 
    tabName: string, 
    fullPath: string, 
    queryParams?: Record<string, string>
  ): void {
    const entry: NavigationEntry = {
      pageName,
      tabName,
      fullPath,
      timestamp: Date.now(),
      queryParams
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
   */
  logPageVisit(
    pageName: string, 
    fullPath: string, 
    queryParams?: Record<string, string>
  ): void {
    const entry: NavigationEntry = {
      pageName,
      fullPath,
      timestamp: Date.now(),
      queryParams
    };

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
   * @returns 복원할 경로
   */
  getReturnPath(targetPageName: string): string | null {
    const entry = this.history.find(h => h.pageName === targetPageName);
    
    if (entry) {
      console.log(`${targetPageName}로 돌아가기:`, entry.fullPath);
      return entry.fullPath;
    }

    // 기본 경로 반환
    const defaultPaths: Record<string, string> = {
      'contractor-profile': '/contractor-profile',
      'contractor-register': '/contractor-register?mode=edit',
    };

    const defaultPath = defaultPaths[targetPageName];
    console.log(`${targetPageName} 히스토리 없음, 기본 경로 사용:`, defaultPath);
    return defaultPath || null;
  }

  /**
   * 히스토리 클리어
   */
  clearHistory(): void {
    this.history = [];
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
