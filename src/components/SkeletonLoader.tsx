/**
 * 브레드크럼 네비게이션 시 표시할 스켈레톤 로더
 */

'use client';

import { useEffect, useState } from 'react';
import { useLoadingContext } from '@/context/LoadingContext';
import { getBreadcrumbNavigationSkeleton } from './skeletons';

interface SkeletonLoaderProps {
  currentPageName: string;
}

export default function SkeletonLoader({ currentPageName }: SkeletonLoaderProps) {
  const { isLoading, navigationTarget } = useLoadingContext();
  const [SkeletonComponent, setSkeletonComponent] = useState<React.ComponentType | null>(null);

  useEffect(() => {
    if (isLoading && navigationTarget) {
      // 네비게이션 타겟에 따라 적절한 스켈레톤 선택
      const Component = getBreadcrumbNavigationSkeleton(navigationTarget, currentPageName);
      setSkeletonComponent(() => Component);
    } else {
      setSkeletonComponent(null);
    }
  }, [isLoading, navigationTarget, currentPageName]);

  // 로딩 중이고 스켈레톤 컴포넌트가 있을 때만 렌더링
  if (!isLoading || !SkeletonComponent) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e]">
      <SkeletonComponent />
    </div>
  );
}
