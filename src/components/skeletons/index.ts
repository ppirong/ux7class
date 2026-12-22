/**
 * 스켈레톤 컴포넌트 인덱스 및 유틸리티
 */

// 스켈레톤 컴포넌트들을 import
import ContractorGridSkeleton from './ContractorGridSkeleton';
import ContractorProfileSkeleton from './ContractorProfileSkeleton';
import PortfolioDetailSkeleton from './PortfolioDetailSkeleton';
import PortfolioFormSkeleton from './PortfolioFormSkeleton';
import QuoteRequestFormSkeleton from './QuoteRequestFormSkeleton';
import QuoteRequestListSkeleton from './QuoteRequestListSkeleton';
import UxEvaluationRequestFormSkeleton from './UxEvaluationRequestFormSkeleton';
import UxEvaluationRequestListSkeleton from './UxEvaluationRequestListSkeleton';

// 페이지별 스켈레톤 매핑
export const pageSkeletonMap = {
  // 홈페이지 - 시공업체 그리드
  'home': ContractorGridSkeleton,
  
  // 시공업체 프로필
  'contractor-profile': ContractorProfileSkeleton,
  
  // 포트폴리오 관련
  'portfolio-detail': PortfolioDetailSkeleton,
  'portfolio-create': PortfolioFormSkeleton,
  'portfolio-edit': PortfolioFormSkeleton,
  
  // 견적 요청 관련
  'quote-request-create': QuoteRequestFormSkeleton,
  'quote-request-edit': QuoteRequestFormSkeleton,
  'quote-request-list': QuoteRequestListSkeleton,
  'quote-request-success': QuoteRequestListSkeleton, // 성공 페이지는 간단한 리스트 형태

  // UX 평가 요청 관련
  'ux-evaluation-request-create': UxEvaluationRequestFormSkeleton,
  'ux-evaluation-request-list': UxEvaluationRequestListSkeleton,
  'ux-evaluation-request-success': UxEvaluationRequestFormSkeleton,
  
  // 업체 등록/수정
  'contractor-register': PortfolioFormSkeleton, // 폼 형태이므로 재사용
  
  // 기본 페이지들 (fallback)
  'default': ContractorGridSkeleton,
} as const;

// 페이지 이름으로 적절한 스켈레톤 컴포넌트 가져오기
export function getSkeletonForPage(pageName: string) {
  return pageSkeletonMap[pageName as keyof typeof pageSkeletonMap] || pageSkeletonMap.default;
}

// 개별 컴포넌트들도 export
export {
  ContractorGridSkeleton,
  ContractorProfileSkeleton,
  PortfolioDetailSkeleton,
  PortfolioFormSkeleton,
  QuoteRequestFormSkeleton,
  QuoteRequestListSkeleton,
  UxEvaluationRequestFormSkeleton,
  UxEvaluationRequestListSkeleton,
};

// 브레드크럼 네비게이션 로딩 시 목적지 페이지에 따른 스켈레톤 선택
export function getBreadcrumbNavigationSkeleton(
  destinationPageName: string,
  fallbackPageName?: string
): React.ComponentType {
  // 목적지 페이지의 스켈레톤을 우선 사용
  let SkeletonComponent = pageSkeletonMap[destinationPageName as keyof typeof pageSkeletonMap];
  
  // 목적지가 없으면 fallback 페이지의 스켈레톤 사용
  if (!SkeletonComponent && fallbackPageName) {
    SkeletonComponent = pageSkeletonMap[fallbackPageName as keyof typeof pageSkeletonMap];
  }
  
  // 그것도 없으면 기본 스켈레톤 사용
  return SkeletonComponent || pageSkeletonMap.default;
}
