'use client';

import { useNavigationHistory } from "@/hooks/useNavigationHistory";
import Breadcrumb from "./Breadcrumb";
import { BreadcrumbItem } from "@/lib/breadcrumb-items";
import { cn } from "@/lib/utils";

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

  const breadcrumbItems = getBreadcrumbPath();

  return (
    <div className={cn("space-y-4", className)}>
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
