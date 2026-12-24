'use client';

import { ChevronRight, Home, User, Building2, Settings, Plus, Search, FileText, BookOpen } from "lucide-react";
import { LoadingButton } from "@/components/LoadingButton";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import navigationHistory from "@/lib/navigationHistory";
import { waitForNavigationComplete, buildPathWithQuery } from "@/lib/smart-navigation";
import {
  clearDetailOpenedFromHome,
  getHomepageReturnPath,
  markHomepageReturnPending,
  wasDetailOpenedFromHome,
} from "@/lib/homepage-ux-state";

import { BreadcrumbItem } from '@/lib/breadcrumb-items';

interface BreadcrumbProps {
  items: BreadcrumbItem[];
  className?: string;
}

// 아이콘 매핑
const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Home,
  User,
  Building2,
  Settings,
  Plus,
  Search,
  FileText,
  BookOpen,
};

export default function Breadcrumb({ items, className }: BreadcrumbProps) {
  const router = useRouter();


  if (!items || items.length === 0) {
    return null;
  }

  return (
    <nav 
      className={cn(
        "flex items-center space-x-1 text-sm text-muted-foreground py-2",
        className
      )}
      aria-label="브레드크럼 네비게이션"
    >
      {items.map((item, index) => {
        const isLast = index === items.length - 1;
        const isClickable = item.isClickable !== false && !isLast;
        const IconComponent = item.icon ? iconMap[item.icon] : null;

        return (
          <div key={`${item.pageName}-${index}`} className="flex items-center space-x-1">
            {/* 브레드크럼 아이템 */}
            <LoadingButton
              variant="ghost"
              size="sm"
              className={cn(
                "h-auto p-1 hover:bg-accent/50 transition-colors",
                isClickable 
                  ? "text-muted-foreground hover:text-foreground cursor-pointer" 
                  : "text-foreground cursor-default",
                !isClickable && "hover:bg-transparent"
              )}
              onClick={async () => {
                if (!isClickable) return;

                const isReturningHomeFromUxReport =
                  item.pageName === "home" &&
                  typeof window !== "undefined" &&
                  window.location.pathname.startsWith("/ux-report/");

                if (isReturningHomeFromUxReport) {
                  markHomepageReturnPending();
                  navigationHistory.cleanupHistoryForBreadcrumbNavigation(item.pageName);

                  if (wasDetailOpenedFromHome()) {
                    clearDetailOpenedFromHome();
                    router.back();
                    return;
                  }

                  const fallbackHomePath =
                    getHomepageReturnPath() ??
                    buildPathWithQuery(item.path, item.queryParams);
                  router.push(fallbackHomePath, { scroll: false });
                  return;
                }
                
                // 브레드크럼에서 이전 단계로 돌아갈 때 히스토리 정리
                navigationHistory.cleanupHistoryForBreadcrumbNavigation(item.pageName);

                // 이전 단계로 이동 - 쿼리 파라미터 포함
                const targetPath = buildPathWithQuery(item.path, item.queryParams);

                // 스마트 네비게이션: 실제 페이지 로드 완료를 기다림
                try {
                  await waitForNavigationComplete(router, targetPath);
                } catch (error) {
                  console.warn('Breadcrumb navigation error:', error);
                  // 오류 발생 시 기본 네비게이션으로 fallback
                  router.push(targetPath);
                }
              }}
              disabled={!isClickable}
              useGlobalLoading={true}
              loadingText="페이지 로드 중..."
              navigationTarget={item.pageName}
            >
              <div className="flex items-center space-x-1.5">
                {IconComponent && (
                  <IconComponent className={cn(
                    "w-4 h-4",
                    isLast ? "text-primary" : "text-muted-foreground"
                  )} />
                )}
                <span className={cn(
                  "font-medium",
                  isLast ? "text-foreground" : "text-muted-foreground"
                )}>
                  {item.displayName}
                </span>
              </div>
            </LoadingButton>

            {/* 구분자 */}
            {!isLast && (
              <ChevronRight className="w-4 h-4 text-muted-foreground/50" />
            )}
          </div>
        );
      })}
    </nav>
  );
}


