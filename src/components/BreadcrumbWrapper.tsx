'use client';

import { useNavigationHistory } from "@/hooks/useNavigationHistory";
import Breadcrumb from "./Breadcrumb";
import SkeletonLoader from "./SkeletonLoader";
import { BreadcrumbItem } from "@/lib/breadcrumb-items";
import { cn } from "@/lib/utils";
import { useEffect, useState } from "react";

interface BreadcrumbWrapperProps {
  pageName: string;
  breadcrumbItem?: BreadcrumbItem;
  enableTabTracking?: boolean;
  className?: string;
  children?: React.ReactNode;
}

export default function BreadcrumbWrapper({ 
  pageName, 
  breadcrumbItem, 
  enableTabTracking = false,
  className,
  children 
}: BreadcrumbWrapperProps) {
  const { getBreadcrumbPath } = useNavigationHistory({ 
    pageName, 
    enableTabTracking,
    breadcrumbItem 
  });

  const [breadcrumbItems, setBreadcrumbItems] = useState<BreadcrumbItem[]>([]);

  // 브레드크럼 경로 업데이트
  useEffect(() => {
    const items = getBreadcrumbPath();
    console.log(`BreadcrumbWrapper - ${pageName} 페이지의 브레드크럼 경로:`, items);
    setBreadcrumbItems(items);
  }, [getBreadcrumbPath, breadcrumbItem, pageName]);

  return (
    <div className={cn("space-y-4", className)}>
      {/* 브레드크럼 네비게이션 로딩 시 스켈레톤 표시 */}
      <SkeletonLoader currentPageName={pageName} />
      
      {breadcrumbItems.length > 1 && (
        <div className="border-b border-border/40 pb-4">
          <div className="max-w-7xl mx-auto px-6">
            <Breadcrumb items={breadcrumbItems} />
          </div>
        </div>
      )}
      {children}
    </div>
  );
}
