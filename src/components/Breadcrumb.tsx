'use client';

import { ChevronRight, Home, User, Building2, Settings, Plus, Search } from "lucide-react";
import { LoadingButton } from "@/components/LoadingButton";
import { cn } from "@/lib/utils";
import { useRouter } from "next/navigation";
import navigationHistory from "@/lib/navigationHistory";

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
                
                // 브레드크럼에서 이전 단계로 돌아갈 때 히스토리 정리
                navigationHistory.cleanupHistoryForBreadcrumbNavigation(item.pageName);

                // 이전 단계로 이동
                let targetPath = item.path;
                
                // 쿼리 파라미터가 있으면 추가
                if (item.queryParams && Object.keys(item.queryParams).length > 0) {
                  const searchParams = new URLSearchParams();
                  Object.entries(item.queryParams).forEach(([key, value]) => {
                    if (value) searchParams.set(key, value);
                  });
                  const query = searchParams.toString();
                  if (query) {
                    targetPath += (targetPath.includes('?') ? '&' : '?') + query;
                  }
                }

                // 로딩 상태를 보여주기 위한 지연 시간 추가
                await new Promise(resolve => setTimeout(resolve, 1200));
                
                // 페이지 전환 시작
                router.push(targetPath);
                
                // 페이지 전환 후에도 로딩 상태를 유지하여 깜빡임 방지
                await new Promise(resolve => setTimeout(resolve, 800));
              }}
              disabled={!isClickable}
              useGlobalLoading={true}
              loadingText="이동 중..."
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


