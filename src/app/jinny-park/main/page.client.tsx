'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { ChevronLeft, ChevronRight, X } from 'lucide-react'
import Image from 'next/image'
import JinnyParkNavigation from '@/components/JinnyParkNavigation'

interface SectionData {
  id: string
  name: string
  images: string[]
}

interface GalleryItem {
  type: 'title' | 'image'
  sectionId: string
  sectionName?: string
  imageSrc?: string
  imageIndex?: number
  sectionImageIndex?: number // 섹션 내에서의 이미지 순서
}

export default function JinnyParkHomeClient() {
  const [selectedImage, setSelectedImage] = useState<string | null>(null)
  const [selectedSection, setSelectedSection] = useState<string | null>(null)
  const [currentImageIndex, setCurrentImageIndex] = useState(0)
  const [currentNavSection, setCurrentNavSection] = useState('main')
  const [visibleSection, setVisibleSection] = useState<string | null>(null)
  const masonryRef = useRef<HTMLDivElement>(null)
  const [columnCount, setColumnCount] = useState(1)

  // Vercel Blob에서 가져온 섹션 데이터 정의 (main 폴더)
  const sections: SectionData[] = useMemo(() => [
    {
      id: 'section-1',
      name: '인공지능 번역 대결',
      images: [
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-1.jpg',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-2.jpg',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-3.jpg',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-4.jpg',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-5.jpg',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-6.jpg',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-1-7.jpg'
      ]
    },
    {
      id: 'section-2',
      name: '함께 성장하는 삶 - 장학금 지급',
      images: [
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-2-1.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-2-2.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-2-3.png'
      ]
    },
    {
      id: 'section-3',
      name: '경연대회 및 선발대회 - 자원봉사파견',
      images: [
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-3-1.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-3-2.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-3-3.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-3-4.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-3-5.png'
      ]
    },
    {
      id: 'section-4',
      name: '국제학교 운영 및 미국 대학과 업무 진행',
      images: [
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-4-1.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-4-2.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-4-3.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-4-4.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-4-5.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-4-6.png'
      ]
    },
    {
      id: 'section-5',
      name: '통역 번역 시험',
      images: [
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-5-1.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-5-2.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-5-3.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-5-4.png',
        'https://pv1n2k2p26yp1tyw.public.blob.vercel-storage.com/jinnypark/main/section-5-5.png'
      ]
    }
  ], [])

  // 갤러리 아이템 생성 (섹션 타이틀 + 이미지들)
  const galleryItems: GalleryItem[] = []
  sections.forEach((section) => {
    // 섹션 타이틀 카드 추가
    galleryItems.push({
      type: 'title',
      sectionId: section.id,
      sectionName: section.name
    })
    
    // 섹션의 이미지들 추가
    section.images.forEach((imageSrc, index) => {
      galleryItems.push({
        type: 'image',
        sectionId: section.id,
        imageSrc,
        imageIndex: index,
        sectionImageIndex: index // 섹션 내에서의 순서
      })
    })
  })

  // Masonry 컬럼 배치를 위한 아이템 분배
  const distributeItemsToColumns = () => {
    const columns: GalleryItem[][] = Array.from({ length: columnCount }, () => [])
    
    galleryItems.forEach((item, index) => {
      const columnIndex = index % columnCount
      columns[columnIndex].push(item)
    })
    
    return columns
  }

  const masonryColumns = distributeItemsToColumns()

  // 반응형 컬럼 수 계산
  useEffect(() => {
    const updateColumnCount = () => {
      const width = window.innerWidth
      if (width >= 1280) setColumnCount(4)
      else if (width >= 1024) setColumnCount(3)
      else if (width >= 640) setColumnCount(2)
      else setColumnCount(1)
    }

    updateColumnCount()
    window.addEventListener('resize', updateColumnCount)
    return () => window.removeEventListener('resize', updateColumnCount)
  }, [])

  const handleSectionChange = (section: string) => {
    setCurrentNavSection(section)
    // 다른 섹션들은 아직 구현되지 않았으므로 현재는 아무것도 하지 않음
  }

  const handleSectionTitleClick = (sectionId: string) => {
    if (visibleSection === sectionId) {
      // 같은 섹션을 클릭하면 숨기기
      setVisibleSection(null)
    } else {
      // 다른 섹션을 클릭하면 해당 섹션만 보이기
      setVisibleSection(sectionId)
    }
  }

  // 카드 뒤집기 지연 시간 계산 함수
  const getFlipDelay = (sectionId: string, sectionImageIndex: number, isVisible: boolean) => {
    if (isVisible) {
      // 보일 때는 순서대로 뒤집기 (첫 번째부터)
      return sectionImageIndex * 0.1 // 100ms 간격으로 순차 뒤집기
    } else {
      // 숨길 때는 역순으로 뒤집기 (마지막부터)
      const section = sections.find(s => s.id === sectionId)
      if (section) {
        const totalImages = section.images.length
        const reverseIndex = totalImages - 1 - sectionImageIndex
        return reverseIndex * 0.06 // 60ms 간격으로 빠르게 역순 뒤집기
      }
      return 0
    }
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

  // 섹션 타이틀 카드 컴포넌트
  const SectionTitleCard = ({ sectionName, sectionId }: { sectionName: string; sectionId: string }) => (
    <Card 
      className="bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950 border-indigo-200 dark:border-indigo-800 h-48 flex items-center justify-center cursor-pointer hover:shadow-lg transition-all duration-300 hover:scale-[1.02]"
      onClick={() => handleSectionTitleClick(sectionId)}
    >
      <CardContent className="p-6 text-center">
        <h3 className="text-xl sm:text-2xl font-bold text-indigo-600 dark:text-indigo-400 mb-2">
          {sectionName}
        </h3>
        <p className="text-sm text-indigo-500 dark:text-indigo-300">
          클릭하여 {visibleSection === sectionId ? '숨기기' : '보기'}
        </p>
      </CardContent>
    </Card>
  )

  const closeImageModal = () => {
    setSelectedImage(null)
    setSelectedSection(null)
    setCurrentImageIndex(0)
  }

  const navigateImage = useCallback((direction: 'prev' | 'next') => {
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
  }, [selectedSection, currentImageIndex, sections])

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
  }, [selectedImage, currentImageIndex, selectedSection, navigateImage])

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

          {/* Unified Masonry Gallery with Flip Cards */}
          <div className="masonry-grid" ref={masonryRef}>
            {masonryColumns.map((column, columnIndex) => (
              <div key={columnIndex} className="masonry-column">
                {column.map((item, itemIndex) => {
                  const globalIndex = columnIndex * Math.ceil(galleryItems.length / columnCount) + itemIndex
                  return (
                    <div 
                      key={`${item.sectionId}-${item.type}-${globalIndex}`}
                      className="masonry-item"
                    >
                      {item.type === 'title' ? (
                        <SectionTitleCard 
                          sectionName={item.sectionName!} 
                          sectionId={item.sectionId}
                        />
                      ) : (
                        <div className="flip-card-container h-64">
                          <div 
                            className={`flip-card ${visibleSection === item.sectionId ? 'flipped' : ''}`}
                            style={{
                              transitionDelay: `${getFlipDelay(item.sectionId, item.sectionImageIndex || 0, visibleSection === item.sectionId)}s`
                            }}
                          >
                            {/* 카드 뒷면 (기본 상태) */}
                            <div className="flip-card-back">
                              <Card className="h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-600">
                                <CardContent className="p-6 text-center">
                                  <div className="text-gray-500 dark:text-gray-400">
                                    <div className="text-4xl mb-2">🖼️</div>
                                    <p className="text-sm font-medium">
                                      {sections.find(s => s.id === item.sectionId)?.name}
                                    </p>
                                    <p className="text-xs mt-1">
                                      이미지 {(item.imageIndex || 0) + 1}
                                    </p>
                                  </div>
                                </CardContent>
                              </Card>
                            </div>
                            
                            {/* 카드 앞면 (이미지) */}
                            <div className="flip-card-front">
                              <div 
                                className="cursor-pointer group h-full"
                                onClick={() => openImageModal(item.imageSrc!, item.sectionId)}
                              >
                                <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group-hover:scale-[1.02] h-full">
                                  <CardContent className="p-0 h-full">
                                    <div className="relative h-full">
                                      <Image
                                        src={item.imageSrc!}
                                        alt={`${sections.find(s => s.id === item.sectionId)?.name} - 이미지 ${(item.imageIndex || 0) + 1}`}
                                        width={400}
                                        height={300}
                                        className="w-full h-full object-cover"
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
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )
                })}
              </div>
            ))}
          </div>

          {/* Masonry Grid & Flip Card CSS */}
          <style jsx>{`
            .masonry-grid {
              display: flex;
              gap: 1rem;
              align-items: start;
            }
            
            @media (min-width: 640px) {
              .masonry-grid {
                gap: 1.5rem;
              }
            }
            
            @media (min-width: 1280px) {
              .masonry-grid {
                gap: 2rem;
              }
            }
            
            .masonry-column {
              flex: 1;
              display: flex;
              flex-direction: column;
              gap: 1rem;
            }
            
            @media (min-width: 640px) {
              .masonry-column {
                gap: 1.5rem;
              }
            }
            
            @media (min-width: 1280px) {
              .masonry-column {
                gap: 2rem;
              }
            }
            
            .masonry-item {
              width: 100%;
            }
            
            .flip-card-container {
              perspective: 1000px;
            }
            
            .flip-card {
              position: relative;
              width: 100%;
              height: 100%;
              transform-style: preserve-3d;
              transition: transform 0.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }
            
            .flip-card.flipped {
              transform: rotateY(180deg);
            }
            
            .flip-card-front,
            .flip-card-back {
              position: absolute;
              width: 100%;
              height: 100%;
              backface-visibility: hidden;
              border-radius: 0.5rem;
            }
            
            .flip-card-front {
              transform: rotateY(180deg);
            }
            
            .flip-card-back {
              transform: rotateY(0deg);
            }
          `}</style>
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
