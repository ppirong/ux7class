'use client'

import { useState, useEffect } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import JinnyParkNavigation from '@/components/JinnyParkNavigation'

interface SectionData {
  id: string
  name: string
  images: string[]
}

export default function JinnyParkHomeClient() {
  const router = useRouter()
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedSection, setSelectedSection] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [currentNavSection, setCurrentNavSection] = useState('main')

  // 섹션 데이터 정의
  const sections: SectionData[] = [
    {
      id: 'section-1',
      name: '인공지능 번역 대결',
      images: [
        '/uploads/jinnypark/home/section-1-1.jpg',
        '/uploads/jinnypark/home/section-1-2.jpg',
        '/uploads/jinnypark/home/section-1-3.jpg',
        '/uploads/jinnypark/home/section-1-4.jpg',
        '/uploads/jinnypark/home/section-1-5.jpg',
        '/uploads/jinnypark/home/section-1-6.jpg',
        '/uploads/jinnypark/home/section-1-7.jpg'
      ]
    },
    {
      id: 'section-2',
      name: '함께 성장하는 삶 - 장학금 지급',
      images: [
        '/uploads/jinnypark/home/section-2-1.png',
        '/uploads/jinnypark/home/section-2-2.png',
        '/uploads/jinnypark/home/section-2-3.png'
      ]
    },
    {
      id: 'section-3',
      name: '경연대회 및 선발대회- 자원봉사파견',
      images: [
        '/uploads/jinnypark/home/section-3-1.png',
        '/uploads/jinnypark/home/section-3-2.png',
        '/uploads/jinnypark/home/section-3-3.png',
        '/uploads/jinnypark/home/section-3-4.png',
        '/uploads/jinnypark/home/section-3-5.png'
      ]
    },
    {
      id: 'section-4',
      name: '국제학교 운영 및 미국 대학과 업무 진행',
      images: [
        '/uploads/jinnypark/home/section-4-1.png',
        '/uploads/jinnypark/home/section-4-2.png',
        '/uploads/jinnypark/home/section-4-3.png',
        '/uploads/jinnypark/home/section-4-4.png',
        '/uploads/jinnypark/home/section-4-5.png',
        '/uploads/jinnypark/home/section-4-6.png'
      ]
    },
    {
      id: 'section-5',
      name: '통역 번역 시험',
      images: [
        '/uploads/jinnypark/home/section-5-1.png',
        '/uploads/jinnypark/home/section-5-2.png',
        '/uploads/jinnypark/home/section-5-3.png',
        '/uploads/jinnypark/home/section-5-4.png',
        '/uploads/jinnypark/home/section-5-5.png'
      ]
    }
  ]

  const handleSectionChange = (section: string) => {
    setCurrentNavSection(section)
    // 다른 섹션들은 아직 구현되지 않았으므로 현재는 아무것도 하지 않음
  }

  const openImageModal = (imageSrc: string, sectionId: string) => {
    const section = sections.find(s => s.id === sectionId)
    if (section) {
      const imageIndex = section.images.indexOf(imageSrc)
      setSelectedImage(imageSrc)
      setSelectedSection(sectionId)
      setCurrentImageIndex(imageIndex)
    }
  }

  const closeImageModal = () => {
    setSelectedImage(null)
    setSelectedSection(null)
    setCurrentImageIndex(0)
  }

  const navigateImage = (direction: 'prev' | 'next') => {
    if (!selectedSection) return
    
    const section = sections.find(s => s.id === selectedSection)
    if (!section) return

    let newIndex = currentImageIndex
    if (direction === 'prev') {
      newIndex = currentImageIndex > 0 ? currentImageIndex - 1 : section.images.length - 1
    } else {
      newIndex = currentImageIndex < section.images.length - 1 ? currentImageIndex + 1 : 0
    }
    
    setCurrentImageIndex(newIndex)
    setSelectedImage(section.images[newIndex])
  }

  // 키보드 이벤트 처리
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (!selectedImage) return
      
      switch (e.key) {
        case 'Escape':
          closeImageModal()
          break
        case 'ArrowLeft':
          navigateImage('prev')
          break
        case 'ArrowRight':
          navigateImage('next')
          break
      }
    }

    document.addEventListener('keydown', handleKeyDown)
    return () => document.removeEventListener('keydown', handleKeyDown)
  }, [selectedImage, currentImageIndex, selectedSection])

  return (
    <div className="min-h-screen bg-background">
      {/* 네비게이션 */}
      <JinnyParkNavigation 
        currentSection={currentNavSection}
        onSectionChange={handleSectionChange}
      />

      {/* 메인 콘텐츠 */}
      <div className="container mx-auto px-4 py-8">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-12">
            <h2 className="text-3xl sm:text-4xl font-bold text-foreground mb-4">
              Jinny Park - 메인
            </h2>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              다양한 분야에서의 활동과 성과를 이미지로 만나보세요
            </p>
          </div>

          {/* Masonry Gallery */}
          <div className="space-y-16">
            {sections.map((section) => (
              <div key={section.id} className="space-y-6">
                {/* 섹션 제목 카드 */}
                <Card className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950 border-indigo-200 dark:border-indigo-800">
                  <CardHeader className="text-center py-8">
                    <CardTitle className="text-2xl sm:text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                      {section.name}
                    </CardTitle>
                  </CardHeader>
                </Card>

                {/* 이미지 그리드 */}
                <div className="columns-1 sm:columns-2 lg:columns-3 xl:columns-4 gap-4 space-y-4">
                  {section.images.map((imageSrc, index) => (
                    <div 
                      key={`${section.id}-${index}`}
                      className="break-inside-avoid cursor-pointer group"
                      onClick={() => openImageModal(imageSrc, section.id)}
                    >
                      <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group-hover:scale-[1.02]">
                        <CardContent className="p-0">
                          <div className="relative">
                            <Image
                              src={imageSrc}
                              alt={`${section.name} - 이미지 ${index + 1}`}
                              width={400}
                              height={300}
                              className="w-full h-auto object-cover"
                              style={{ aspectRatio: 'auto' }}
                            />
                            <div className="absolute inset-0 bg-black/0 group-hover:bg-black/20 transition-colors duration-300 flex items-center justify-center">
                              <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 text-white font-medium">
                                클릭하여 확대
                              </div>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 이미지 모달 */}
      {selectedImage && selectedSection && (
        <div className="fixed inset-0 bg-black/90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-7xl max-h-full w-full h-full flex items-center justify-center">
            {/* 닫기 버튼 */}
            <Button
              variant="ghost"
              size="sm"
              onClick={closeImageModal}
              className="absolute top-4 right-4 z-10 text-white hover:bg-white/20"
            >
              <X className="h-6 w-6" />
            </Button>

            {/* 이전 버튼 */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateImage('prev')}
              className="absolute left-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
            >
              <ChevronLeft className="h-8 w-8" />
            </Button>

            {/* 다음 버튼 */}
            <Button
              variant="ghost"
              size="sm"
              onClick={() => navigateImage('next')}
              className="absolute right-4 top-1/2 -translate-y-1/2 z-10 text-white hover:bg-white/20"
            >
              <ChevronRight className="h-8 w-8" />
            </Button>

            {/* 이미지 */}
            <div className="relative max-w-full max-h-full">
              <Image
                src={selectedImage}
                alt="확대된 이미지"
                width={1200}
                height={800}
                className="max-w-full max-h-full object-contain"
                style={{ aspectRatio: 'auto' }}
              />
            </div>

            {/* 이미지 정보 */}
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 text-white text-center">
              <p className="text-lg font-medium mb-1">
                {sections.find(s => s.id === selectedSection)?.name}
              </p>
              <p className="text-sm opacity-80">
                {currentImageIndex + 1} / {sections.find(s => s.id === selectedSection)?.images.length}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
