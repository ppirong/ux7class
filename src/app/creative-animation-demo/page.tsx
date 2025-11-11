import CreativeCardAnimation from '@/components/CreativeCardAnimation'
import BreadcrumbWrapper from '@/components/BreadcrumbWrapper'

const breadcrumbItem = {
  label: "Creative Animation Demo",
  href: "/creative-animation-demo"
}

export default function CreativeAnimationDemoPage() {
  return (
    <BreadcrumbWrapper 
      pageName="creative-animation-demo" 
      breadcrumbItem={breadcrumbItem}
    >
      <CreativeCardAnimation />
    </BreadcrumbWrapper>
  )
}
