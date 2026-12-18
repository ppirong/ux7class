import { Suspense } from 'react'
import CreativeCardAnimation from '@/components/CreativeCardAnimation'
import BreadcrumbWrapper from '@/components/BreadcrumbWrapper'
import { createBreadcrumbItem } from '@/lib/breadcrumb-items'

const breadcrumbItem = createBreadcrumbItem(
  "creative-animation-demo",
  "Creative Animation Demo",
  "/creative-animation-demo"
)

export default function CreativeAnimationDemoPage() {
  return (
    <Suspense fallback={
      <div className="min-h-screen bg-gradient-to-br from-[#0a0b0d] via-[#141618] to-[#1a1c1e] flex items-center justify-center">
        <div className="text-white text-lg">페이지를 불러오는 중...</div>
      </div>
    }>
      <BreadcrumbWrapper 
        pageName="creative-animation-demo" 
        breadcrumbItem={breadcrumbItem}
      >
        <CreativeCardAnimation />
      </BreadcrumbWrapper>
    </Suspense>
  )
}
