/**
 * 브레드크럼 아이템 정의 및 팩토리 함수들
 */

export interface BreadcrumbItem {
  pageName: string;
  displayName: string;
  path: string;
  icon?: string;
  queryParams?: Record<string, string>;
  metadata?: Record<string, unknown>;
  isClickable?: boolean;
}

// 편의 함수
export function createBreadcrumbItem(
  pageName: string,
  displayName: string,
  path: string,
  options?: {
    icon?: string;
    queryParams?: Record<string, string>;
    metadata?: Record<string, unknown>;
    isClickable?: boolean;
  }
): BreadcrumbItem {
  return {
    pageName,
    displayName,
    path,
    icon: options?.icon,
    queryParams: options?.queryParams,
    metadata: options?.metadata,
    isClickable: options?.isClickable !== false,
  };
}

// 기본 브레드크럼 아이템들
export const defaultBreadcrumbItems = {
  home: () => createBreadcrumbItem("home", "홈", "/", { icon: "Home" }),
  
  contractorProfile: (contractorId: number, contractorName: string, tab?: string) => 
    createBreadcrumbItem(
      "contractor-profile", 
      `${contractorName} 프로필`, 
      `/contractor/${contractorId}`,
      { 
        icon: "User",
        queryParams: tab ? { tab } : undefined,
        metadata: { contractorId, contractorName }
      }
    ),
    
  contractorRegister: (mode?: string) => createBreadcrumbItem(
    "contractor-register", 
    mode === "edit" ? "업체 정보 수정" : "업체 등록", 
    "/contractor-register",
    { 
      icon: mode === "edit" ? "Edit" : "Plus",
      queryParams: mode ? { mode } : undefined
    }
  ),
  
  portfolioCreate: () => createBreadcrumbItem(
    "portfolio-create", 
    "포트폴리오 작성", 
    "/portfolio/create",
    { icon: "Plus" }
  ),
  
  portfolioDetail: (portfolioId: string, portfolioTitle: string) =>
    createBreadcrumbItem(
      "portfolio-detail",
      portfolioTitle,
      `/portfolio/detail/${portfolioId}`,
      { icon: "Building2" }
    ),

  portfolioEdit: (portfolioId: string, portfolioTitle: string) =>
    createBreadcrumbItem(
      "portfolio-edit",
      `${portfolioTitle} 수정`,
      `/portfolio/edit/${portfolioId}`,
      { icon: "Edit" }
    ),

  quoteRequestCreate: () => createBreadcrumbItem(
    "quote-request-create",
    "견적 요청",
    "/quote-request/create",
    { icon: "FileText" }
  ),

  quoteRequestList: () => createBreadcrumbItem(
    "quote-request-list",
    "견적 요청 목록",
    "/quote-request/list",
    { icon: "List" }
  ),

  quoteRequestEdit: (requestId: string, projectName: string) =>
    createBreadcrumbItem(
      "quote-request-edit",
      `${projectName} 수정`,
      `/quote-request/edit/${requestId}`,
      { icon: "Edit" }
    ),

  quoteRequestSuccess: () => createBreadcrumbItem(
    "quote-request-success",
    "요청 완료",
    "/quote-request/success",
    { icon: "CheckCircle", isClickable: false }
  ),

  uxEvaluationRequestCreate: () => createBreadcrumbItem(
    "ux-evaluation-request-create",
    "UX 평가 요청",
    "/ux-evaluation-request/create",
    { icon: "FileText" }
  ),

  uxEvaluationRequestList: () => createBreadcrumbItem(
    "ux-evaluation-request-list",
    "UX 평가 요청 목록",
    "/dashboard?tab=requests",
    { icon: "List" }
  ),

  uxEvaluationRequestSuccess: () => createBreadcrumbItem(
    "ux-evaluation-request-success",
    "요청 완료",
    "/ux-evaluation-request/success",
    { icon: "CheckCircle", isClickable: false }
  ),

  uxReportDetail: (companyId: number, companyName: string, sort?: string) =>
    createBreadcrumbItem(
      "ux-report-detail",
      companyName,
      `/ux-report/${companyId}`,
      {
        icon: "FileText",
        queryParams: sort ? { sort } : undefined,
        metadata: { companyId, companyName },
      }
    ),

  uxEvaluationStoryList: (queryParams?: Record<string, string>) =>
    createBreadcrumbItem(
      "ux-evaluation-story-list",
      "UX 평가 스토리",
      "/ux-evaluation-stories",
      {
        icon: "BookOpen",
        queryParams,
      }
    ),

  uxEvaluationStoryDetail: (
    storyId: number,
    storyTitle: string,
    queryParams?: Record<string, string>
  ) =>
    createBreadcrumbItem(
      "ux-evaluation-story-detail",
      storyTitle,
      `/ux-evaluation-stories/${storyId}`,
      {
        icon: "FileText",
        queryParams,
        metadata: { storyId, storyTitle },
      }
    ),
};
