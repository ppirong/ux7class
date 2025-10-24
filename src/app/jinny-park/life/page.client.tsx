'use client'

import { useState, useEffect } from 'react'
import JinnyParkNavigation from '@/components/JinnyParkNavigation'
import ImageCarousel from '@/components/ImageCarousel'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { ArrowLeft } from 'lucide-react'
import { useRouter } from 'next/navigation'

interface Section {
  id: string
  title: string
  content: string
}

export default function JinnyParkClient() {
  const [currentSection, setCurrentSection] = useState('life')
  const [sections, setSections] = useState<Section[]>([])
  const [loading, setLoading] = useState(true)
  const router = useRouter()

  // Vercel Blob에서 이미지 URL 매핑
  const sectionImages = {
    section1: ["https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-1-1.png"],
    section2: [
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-1.png",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-2.png", 
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-2-3.png"
    ],
    section3: [
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-1.jpeg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-2.jpg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-3.png",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-3-4.jpg"
    ],
    section4: [
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-1.jpg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-2.jpg",
      "https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/life/section-4-3.jpg"
    ],
    section5: [], // 이미지 없음
    section6: []  // 이미지 없음
  }

  useEffect(() => {
    const fetchContent = async () => {
      try {
        const response = await fetch('/api/jinny-content')
        const data = await response.json()
        setSections(data.sections)
      } catch (error) {
        console.error('콘텐츠 로딩 실패:', error)
      } finally {
        setLoading(false)
      }
    }

    fetchContent()
  }, [])

  const handleBackToHome = () => {
    router.push('/')
  }

  const renderHomeSection = () => (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-slate-900 dark:to-slate-800 flex items-center">
      <div className="container mx-auto px-4 py-16">
        <div className="text-center">
          <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold text-foreground mb-6 leading-tight">
            안녕하세요,<br className="sm:hidden" /> <span className="text-indigo-600 dark:text-indigo-400">Jinny Park</span>입니다
          </h1>
          <p className="text-lg sm:text-xl text-muted-foreground mb-8 max-w-3xl mx-auto leading-relaxed">
            숫자로 표현할 수 없는 삶의 깊이, 호기심으로 채워가는 배움의 여정, 그리고 일상의 작은 행복들.<br />
            일과 삶의 아름다운 균형 속에서 끊임없이 성장하는 한 사람의 진솔한 이야기를 들려드립니다.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center max-w-md sm:max-w-none mx-auto">
            <Button 
              onClick={() => setCurrentSection('life')}
              size="lg"
              className="px-6 sm:px-8 py-3 text-base sm:text-lg"
            >
              삶의 발자취 보기
            </Button>
            <Button 
              variant="outline" 
              onClick={handleBackToHome}
              size="lg"
              className="px-6 sm:px-8 py-3 text-base sm:text-lg"
            >
              <ArrowLeft className="mr-2 h-4 w-4" />
              홈으로 돌아가기
            </Button>
          </div>
        </div>
      </div>
    </div>
  )

  const renderCareerSection = () => (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-foreground mb-8">경력 발자취</h2>
        <Card>
          <CardHeader>
            <CardTitle>개발 경력</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              현재 개발 중인 페이지입니다. 곧 업데이트될 예정입니다.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderLifeSection = () => {
    if (loading) {
      return (
        <div className="container mx-auto px-4 py-8">
          <div className="text-center">
            <p className="text-muted-foreground">콘텐츠를 불러오는 중...</p>
          </div>
        </div>
      )
    }

    return (
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl font-bold text-foreground mb-8 text-center">삶의 발자취</h2>
          <div className="space-y-12">
            {sections.map((section, index) => {
              const images = sectionImages[section.id as keyof typeof sectionImages] || []
              
              return (
                <div key={section.id} className="grid grid-cols-1 lg:grid-cols-2 gap-6 lg:gap-8 items-start">
                  {/* 텍스트 콘텐츠 */}
                  <div className={`${index % 2 === 1 ? 'lg:order-2' : ''} order-1`}>
                    <Card className="h-full shadow-lg hover:shadow-xl transition-shadow duration-300">
                      <CardHeader className="pb-4">
                        <CardTitle className="text-xl lg:text-2xl text-indigo-600 dark:text-indigo-400 font-bold">
                          {section.title}
                        </CardTitle>
                      </CardHeader>
                      <CardContent className="pt-0 max-h-96 lg:max-h-none overflow-y-auto custom-scrollbar">
                        <div className="text-foreground leading-relaxed text-sm lg:text-base whitespace-pre-line pr-2">
                          {section.content}
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                  
                  {/* 이미지 캐로셀 */}
                  <div className={`${index % 2 === 1 ? 'lg:order-1' : ''} order-2 lg:order-none`}>
                    <ImageCarousel images={images} title={section.title} />
                  </div>
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  }

  const renderFutureSection = () => (
    <div className="container mx-auto px-4 py-8">
      <div className="max-w-4xl mx-auto">
        <h2 className="text-3xl font-bold text-foreground mb-8">나아갈 길</h2>
        <Card>
          <CardHeader>
            <CardTitle>미래의 계획</CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-muted-foreground leading-relaxed">
              현재 개발 중인 페이지입니다. 곧 업데이트될 예정입니다.
            </p>
          </CardContent>
        </Card>
      </div>
    </div>
  )

  const renderCurrentSection = () => {
    switch (currentSection) {
      case 'main':
        return renderHomeSection()
      case 'career':
        return renderCareerSection()
      case 'life':
        return renderLifeSection()
      case 'future':
        return renderFutureSection()
      default:
        return renderLifeSection()
    }
  }

  return (
    <div className="min-h-screen bg-background">
      {currentSection !== 'main' && (
        <JinnyParkNavigation 
          currentSection={currentSection}
          onSectionChange={setCurrentSection}
        />
      )}
      {renderCurrentSection()}
    </div>
  )
}