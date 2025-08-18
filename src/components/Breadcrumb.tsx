'use client';

import { ChevronRight, Home, User, Building2, Settings, Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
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

  const handleItemClick = (item: BreadcrumbItem, index: number) => {
    // 마지막 아이템(현재 페이지)은 클릭 불가
    if (index === items.length - 1 || !item.isClickable) {
      return;
    }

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

    router.push(targetPath);
  };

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
            <Button
              variant="ghost"
              size="sm"
              className={cn(
                "h-auto p-1 hover:bg-accent/50 transition-colors",
                isClickable 
                  ? "text-muted-foreground hover:text-foreground cursor-pointer" 
                  : "text-foreground cursor-default",
                !isClickable && "hover:bg-transparent"
              )}
              onClick={() => handleItemClick(item, index)}
              disabled={!isClickable}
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
            </Button>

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


