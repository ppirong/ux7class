'use client'

import { useState, useEffect, useRef, useCallback, useMemo } from 'react'
import { Button } from '@/components/ui/button'
import { Card, CardContent } from '@/components/ui/card'
import { Switch } from '@/components/ui/switch'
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
  const [flipMode, setFlipMode] = useState(true) // true: Flip On (뒤집기 효과), false: Flip Off (모든 카드 뒤집힌 상태)
  const [actionMode, setActionMode] = useState(false) // false: Action Off (기본 masonry), true: Action On (섹션별 관리)
  const [newAnimationMode, setNewAnimationMode] = useState(false) // false: New Animation Off, true: New Animation On (Magnetic Wave 효과)
  const [expandedSection, setExpandedSection] = useState<string | null>(null) // Action 모드에서 확장된 섹션
  const [animatingCards, setAnimatingCards] = useState<{[key: string]: boolean}>({}) // 애니메이션 중인 카드들
  const [cardPositions, setCardPositions] = useState<{[key: string]: number}>({}) // 카드 위치 상태
  const [flippedCards, setFlippedCards] = useState<{[key: string]: boolean}>({}) // 개별 카드 뒤집기 상태
  const [magneticWaveCards, setMagneticWaveCards] = useState<{[key: string]: boolean}>({}) // Magnetic Wave 효과 카드들
  const [magneticFlipCards, setMagneticFlipCards] = useState<{[key: string]: boolean}>({}) // Magnetic Wave 모드에서 개별 카드 뒤집기 상태
  const [activeSections, setActiveSections] = useState<{[key: string]: boolean}>({}) // 섹션별 활성화 상태
  const [sectionAnimatingCards, setSectionAnimatingCards] = useState<{[key: string]: boolean}>({}) // 섹션 클릭 시 애니메이션 중인 카드들
  const [sectionFlippedCards, setSectionFlippedCards] = useState<{[key: string]: boolean}>({}) // 섹션 클릭으로 뒤집힌 카드들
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

  // New Animation 모드에서는 섹션 클릭 기반으로만 작동 (자동 실행 없음)
  // 기존 주기적 실행 로직 제거

  const handleSectionChange = (section: string) => {
    setCurrentNavSection(section)
    // 다른 섹션들은 아직 구현되지 않았으므로 현재는 아무것도 하지 않음
  }

  const handleSectionTitleClick = (sectionId: string) => {
    if (newAnimationMode) {
      // New Animation 모드에서는 섹션별 애니메이션 제어
      const isCurrentlyActive = activeSections[sectionId]
      
      if (isCurrentlyActive) {
        // 섹션 비활성화
        setActiveSections(prev => ({ ...prev, [sectionId]: false }))
        triggerSectionAnimation(sectionId, false)
      } else {
        // 섹션 활성화
        setActiveSections(prev => ({ ...prev, [sectionId]: true }))
        triggerSectionAnimation(sectionId, true)
      }
    } else {
      // 기존 Flip 모드 로직
      if (visibleSection === sectionId) {
        // 같은 섹션을 클릭하면 숨기기
        setVisibleSection(null)
      } else {
        // 다른 섹션을 클릭하면 해당 섹션만 보이기
        setVisibleSection(sectionId)
      }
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

  // Enhanced Magnetic Wave 효과 트리거 함수 (파동 + 순차적 뒤집기)
  const triggerMagneticWaveEffect = () => {
    // 모든 카드 초기화
    setMagneticWaveCards({})
    setMagneticFlipCards({})
    
    // 각 섹션의 카드들을 파동처럼 순차적으로 애니메이션
    let globalDelay = 0
    
    sections.forEach((section, sectionIndex) => {
      section.images.forEach((_, imageIndex) => {
        const cardKey = `${section.id}-${imageIndex}`
        
        setTimeout(() => {
          // 1단계: Magnetic Wave 효과 시작
          setMagneticWaveCards(prev => ({ ...prev, [cardKey]: true }))
          
          // 2단계: 파동 효과 중간에 카드 뒤집기 (300ms 후)
          setTimeout(() => {
            setMagneticFlipCards(prev => ({ ...prev, [cardKey]: true }))
          }, 300)
          
          // 3단계: 카드 다시 뒤집기 (800ms 후)
          setTimeout(() => {
            setMagneticFlipCards(prev => ({ ...prev, [cardKey]: false }))
          }, 800)
          
          // 4단계: 파동 효과 종료 (1500ms 후)
          setTimeout(() => {
            setMagneticWaveCards(prev => ({ ...prev, [cardKey]: false }))
          }, 1500)
          
        }, globalDelay)
        
        // 파동 패턴: 섹션 내에서는 빠르게, 섹션 간에는 조금 더 간격을 둠
        globalDelay += imageIndex === section.images.length - 1 ? 200 : 80
      })
    })
  }

  // Magnetic Wave 효과를 위한 카드 애니메이션 클래스 계산
  const getMagneticWaveClass = (sectionId: string, imageIndex: number) => {
    const cardKey = `${sectionId}-${imageIndex}`
    const isWaving = magneticWaveCards[cardKey]
    
    if (!newAnimationMode) return ''
    
    return isWaving ? 'magnetic-wave-active' : 'magnetic-wave-idle'
  }

  // Magnetic Wave 모드에서 카드 뒤집기 상태 확인
  const isMagneticFlipped = (sectionId: string, imageIndex: number) => {
    const cardKey = `${sectionId}-${imageIndex}`
    return newAnimationMode ? magneticFlipCards[cardKey] : false
  }

  // 섹션 클릭 기반 애니메이션 트리거 함수
  const triggerSectionAnimation = (sectionId: string, isActivating: boolean) => {
    const section = sections.find(s => s.id === sectionId)
    if (!section) return

    if (isActivating) {
      // 섹션 활성화: 순차적으로 카드들을 애니메이션하고 뒤집기
      section.images.forEach((_, imageIndex) => {
        const cardKey = `${sectionId}-${imageIndex}`
        
        setTimeout(() => {
          // 1단계: Magnetic Wave 효과 시작
          setSectionAnimatingCards(prev => ({ ...prev, [cardKey]: true }))
          
          // 2단계: 카드 뒤집기 (300ms 후)
          setTimeout(() => {
            setSectionFlippedCards(prev => ({ ...prev, [cardKey]: true }))
          }, 300)
          
          // 3단계: 애니메이션 효과 종료 (1500ms 후)
          setTimeout(() => {
            setSectionAnimatingCards(prev => ({ ...prev, [cardKey]: false }))
          }, 1500)
          
        }, imageIndex * 120) // 120ms 간격으로 순차 실행
      })
    } else {
      // 섹션 비활성화: 역순으로 카드들을 애니메이션하고 뒤집기 해제
      const cardCount = section.images.length
      
      section.images.forEach((_, imageIndex) => {
        const cardKey = `${sectionId}-${imageIndex}`
        const reverseIndex = cardCount - 1 - imageIndex
        
        setTimeout(() => {
          // 1단계: Magnetic Wave 효과 시작 (역순)
          setSectionAnimatingCards(prev => ({ ...prev, [cardKey]: true }))
          
          // 2단계: 카드 뒤집기 해제 (300ms 후)
          setTimeout(() => {
            setSectionFlippedCards(prev => ({ ...prev, [cardKey]: false }))
          }, 300)
          
          // 3단계: 애니메이션 효과 종료 (1500ms 후)
          setTimeout(() => {
            setSectionAnimatingCards(prev => ({ ...prev, [cardKey]: false }))
          }, 1500)
          
        }, reverseIndex * 120) // 역순으로 120ms 간격
      })
    }
  }

  // 섹션별 카드 애니메이션 클래스 계산
  const getSectionAnimationClass = (sectionId: string, imageIndex: number) => {
    const cardKey = `${sectionId}-${imageIndex}`
    const isAnimating = sectionAnimatingCards[cardKey]
    
    if (!newAnimationMode) return ''
    
    return isAnimating ? 'magnetic-wave-active' : 'magnetic-wave-idle'
  }

  // 섹션 클릭으로 뒤집힌 카드 상태 확인
  const isSectionFlipped = (sectionId: string, imageIndex: number) => {
    const cardKey = `${sectionId}-${imageIndex}`
    return newAnimationMode ? sectionFlippedCards[cardKey] : false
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

  // Action 모드에서 섹션 확장/축소 처리
  const handleActionSectionClick = async (sectionId: string) => {
    const section = sections.find(s => s.id === sectionId)
    if (!section) return

    if (expandedSection === sectionId) {
      // 축소: 2단계 프로세스
      // 1단계: 역순으로 카드들을 뒤집어서 이미지 숨기기
      const cardCount = section.images.length
      
      // 먼저 모든 카드를 역순으로 뒤집기 (이미지 → 플레이스홀더)
      for (let i = cardCount - 1; i >= 0; i--) {
        const cardKey = `${sectionId}-${i}`
        setTimeout(() => {
          setFlippedCards(prev => ({ ...prev, [cardKey]: false })) // 개별 카드 뒤집기 해제
        }, (cardCount - 1 - i) * 100) // 100ms 간격으로 역순 뒤집기
      }
      
      // 2단계: 뒤집기 완료 후 카드들을 역순으로 숨기기
      setTimeout(() => {
        for (let i = cardCount - 1; i >= 0; i--) {
          const cardKey = `${sectionId}-${i}`
          setTimeout(() => {
            setAnimatingCards(prev => ({ ...prev, [cardKey]: true }))
            setCardPositions(prev => ({ ...prev, [cardKey]: -1 })) // 숨김 상태
          }, (cardCount - 1 - i) * 120) // 120ms 간격으로 역순 슬라이드
        }
        
        // 모든 카드가 숨겨진 후 섹션 축소
        setTimeout(() => {
          setExpandedSection(null)
          setAnimatingCards({})
          setCardPositions({})
          setFlippedCards({})
        }, cardCount * 120 + 400)
      }, cardCount * 100 + 200) // 뒤집기 완료 후 200ms 대기
    } else {
      // 확장: 순서대로 카드들을 보여주기
      setExpandedSection(sectionId)
      setAnimatingCards({})
      setCardPositions({})
      setFlippedCards({})
      
      // 각 카드를 순서대로 애니메이션
      section.images.forEach((_, index) => {
        const cardKey = `${sectionId}-${index}`
        
        // 초기 위치 설정 (숨김)
        setCardPositions(prev => ({ ...prev, [cardKey]: -1 }))
        setFlippedCards(prev => ({ ...prev, [cardKey]: false })) // 초기에는 뒤집지 않음
        
        setTimeout(() => {
          // 카드를 오른쪽으로 슬라이드
          setAnimatingCards(prev => ({ ...prev, [cardKey]: true }))
          setCardPositions(prev => ({ ...prev, [cardKey]: index }))
          
          // 위치 고정 후 카드 뒤집기
          setTimeout(() => {
            setAnimatingCards(prev => ({ ...prev, [cardKey]: false }))
          }, 400) // 슬라이드 애니메이션 완료 후
        }, index * 120) // 120ms 간격으로 순차 실행
      })
      
      // 모든 카드가 위치한 후 뒤집기 효과 (Flip 모드일 때만)
      if (flipMode) {
        setTimeout(() => {
          // 개별 카드들을 순서대로 뒤집기
          section.images.forEach((_, index) => {
            const cardKey = `${sectionId}-${index}`
            setTimeout(() => {
              setFlippedCards(prev => ({ ...prev, [cardKey]: true }))
            }, index * 100) // 100ms 간격으로 순차 뒤집기
          })
        }, section.images.length * 120 + 500) // 모든 카드 슬라이드 완료 후
      } else {
        // Flip Off 모드일 때는 즉시 모든 카드 뒤집기
        setTimeout(() => {
          section.images.forEach((_, index) => {
            const cardKey = `${sectionId}-${index}`
            setFlippedCards(prev => ({ ...prev, [cardKey]: true }))
          })
        }, section.images.length * 120 + 500)
      }
    }
  }

  // 섹션 타이틀 카드 컴포넌트
  const SectionTitleCard = ({ sectionName, sectionId }: { sectionName: string; sectionId: string }) => {
    const isActive = newAnimationMode ? activeSections[sectionId] : false
    
    return (
      <Card 
        className={`${
          newAnimationMode 
            ? `bg-gradient-to-r ${isActive 
                ? 'from-purple-100 to-pink-100 dark:from-purple-900 dark:to-pink-900 border-purple-300 dark:border-purple-700' 
                : 'from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 border-gray-200 dark:border-gray-700'
              }`
            : 'bg-gradient-to-r from-indigo-50 to-blue-50 dark:from-indigo-950 dark:to-blue-950 border-indigo-200 dark:border-indigo-800'
        } h-48 flex items-center justify-center transition-all duration-300 hover:scale-[1.02] ${
          (flipMode && !actionMode) || actionMode || newAnimationMode ? 'cursor-pointer hover:shadow-lg' : 'cursor-default'
        }`}
        onClick={() => {
          if (actionMode) {
            handleActionSectionClick(sectionId)
          } else if (flipMode || newAnimationMode) {
            handleSectionTitleClick(sectionId)
          }
        }}
      >
        <CardContent className="p-6 text-center">
          <h3 className={`text-xl sm:text-2xl font-bold mb-2 ${
            newAnimationMode 
              ? isActive 
                ? 'text-transparent bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text'
                : 'text-gray-600 dark:text-gray-400'
              : 'text-indigo-600 dark:text-indigo-400'
          }`}>
            {newAnimationMode && isActive && '✨ '}{sectionName}
          </h3>
          <p className={`text-sm ${
            newAnimationMode 
              ? isActive 
                ? 'text-purple-500 dark:text-purple-300'
                : 'text-gray-500 dark:text-gray-400'
              : 'text-indigo-500 dark:text-indigo-300'
          }`}>
            {newAnimationMode 
              ? `클릭하여 ${isActive ? '애니메이션 비활성화' : '애니메이션 활성화'}`
              : actionMode 
                ? `클릭하여 ${expandedSection === sectionId ? '접기' : '펼치기'}`
                : flipMode 
                  ? `클릭하여 ${visibleSection === sectionId ? '숨기기' : '보기'}`
                  : '모든 이미지가 표시됩니다'
            }
          </p>
        </CardContent>
      </Card>
    )
  }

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
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto mb-6">
              다양한 분야에서의 활동과 성과를 이미지로 만나보세요
            </p>
            
            {/* Flip & Action & New Animation 스위치 컨트롤 */}
            <div className="flex items-center justify-center gap-6 mb-8 flex-wrap">
              {/* Flip 스위치 */}
              <div className="flex items-center gap-3">
                <span className={`text-sm font-medium transition-colors ${flipMode ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Flip On
                </span>
                <Switch
                  checked={!flipMode}
                  onCheckedChange={(checked) => {
                    setFlipMode(!checked)
                    // Flip Off로 변경 시 visibleSection 초기화
                    if (checked) {
                      setVisibleSection(null)
                    }
                  }}
                  className="data-[state=checked]:bg-primary"
                />
                <span className={`text-sm font-medium transition-colors ${!flipMode ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Flip Off
                </span>
              </div>

              {/* Action 스위치 */}
              <div className="flex items-center gap-3">
                <span className={`text-sm font-medium transition-colors ${!actionMode ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Action Off
                </span>
                <Switch
                  checked={actionMode}
                  onCheckedChange={(checked) => {
                    setActionMode(checked)
                    // Action 모드 변경 시 상태 초기화
                    if (checked) {
                      setExpandedSection(null)
                      setVisibleSection(null)
                      setAnimatingCards({})
                      setCardPositions({})
                      setFlippedCards({})
                      setNewAnimationMode(false) // New Animation 비활성화
                      setMagneticWaveCards({})
                      setMagneticFlipCards({})
                      setActiveSections({})
                      setSectionAnimatingCards({})
                      setSectionFlippedCards({})
                    } else {
                      setExpandedSection(null)
                      setAnimatingCards({})
                      setCardPositions({})
                      setFlippedCards({})
                    }
                  }}
                  className="data-[state=checked]:bg-primary"
                />
                <span className={`text-sm font-medium transition-colors ${actionMode ? 'text-foreground' : 'text-muted-foreground'}`}>
                  Action On
                </span>
              </div>

              {/* New Animation 스위치 */}
              <div className="flex items-center gap-3">
                <span className={`text-sm font-medium transition-colors ${!newAnimationMode ? 'text-foreground' : 'text-muted-foreground'}`}>
                  New Animation Off
                </span>
                <Switch
                  checked={newAnimationMode}
                  onCheckedChange={(checked) => {
                    setNewAnimationMode(checked)
                    // New Animation 모드 변경 시 상태 초기화
                    if (checked) {
                      setActionMode(false) // Action 모드 비활성화
                      setExpandedSection(null)
                      setVisibleSection(null)
                      setAnimatingCards({})
                      setCardPositions({})
                      setFlippedCards({})
                      setMagneticWaveCards({})
                      setMagneticFlipCards({})
                      setActiveSections({})
                      setSectionAnimatingCards({})
                      setSectionFlippedCards({})
                      // 섹션 클릭 기반 애니메이션 모드로 변경 (자동 실행 안함)
                    } else {
                      setMagneticWaveCards({})
                      setMagneticFlipCards({})
                      setActiveSections({})
                      setSectionAnimatingCards({})
                      setSectionFlippedCards({})
                    }
                  }}
                  className="data-[state=checked]:bg-gradient-to-r data-[state=checked]:from-purple-500 data-[state=checked]:to-pink-500"
                />
                <span className={`text-sm font-medium transition-colors ${newAnimationMode ? 'text-transparent bg-gradient-to-r from-purple-500 to-pink-500 bg-clip-text font-bold' : 'text-muted-foreground'}`}>
                  New Animation On
                </span>
              </div>
            </div>
            
            {/* 모드 설명 */}
            <div className="text-xs text-muted-foreground max-w-lg mx-auto text-center">
              {newAnimationMode
                ? "🎯✨ 섹션 클릭 기반 애니메이션이 활성화되었습니다! 섹션 제목을 클릭하면 해당 카드들이 순차적으로 애니메이션됩니다."
                : actionMode 
                  ? "섹션별로 정리된 카드들을 확인해보세요. 섹션 제목을 클릭하면 해당 카드들이 나타납니다."
                  : flipMode 
                    ? "카드를 클릭하여 뒤집기 효과를 경험해보세요" 
                    : "모든 카드가 뒤집힌 상태로 이미지를 바로 확인할 수 있습니다"
              }
            </div>
          </div>

          {/* Gallery Layout - Action 모드에 따라 다른 레이아웃 */}
          {actionMode ? (
            /* Action 모드: 섹션별 레이아웃 */
            <div className="action-layout space-y-8">
              {sections.map((section) => (
                <div key={section.id} className="section-container relative">
                  {/* 섹션 타이틀 카드 */}
                  <div className="section-title-wrapper mb-6">
                    <SectionTitleCard 
                      sectionName={section.name} 
                      sectionId={section.id}
                    />
                  </div>
                  
                  {/* 섹션 카드들 - 애니메이션과 함께 표시 */}
                  {expandedSection === section.id && (
                    <div className="section-cards-container relative min-h-[280px]">
                      <div className="flex flex-wrap gap-4 justify-start">
                        {section.images.map((imageSrc, imageIndex) => {
                          const cardKey = `${section.id}-${imageIndex}`
                          const position = cardPositions[cardKey] ?? -1
                          const isAnimating = animatingCards[cardKey] ?? false
                          
                          return (
                            <div 
                              key={cardKey}
                              className={`flip-card-container h-64 w-64 transition-all duration-500 ease-out ${
                                position === -1 
                                  ? 'opacity-0 transform translate-x-[-100px] scale-95' 
                                  : 'opacity-100 transform translate-x-0 scale-100'
                              } ${isAnimating ? 'transition-all duration-500' : ''}`}
                              style={{
                                transitionDelay: `${imageIndex * 50}ms`,
                                zIndex: section.images.length - imageIndex
                              }}
                            >
                              <div 
                                className={`flip-card ${
                                  position >= 0 && flippedCards[cardKey] ? 'flipped' : ''
                                }`}
                                style={{
                                  transitionDelay: '0s' // 개별 제어로 변경
                                }}
                              >
                                {/* 카드 뒷면 (기본 상태) */}
                                <div className="flip-card-back">
                                  <Card className="h-full flex items-center justify-center bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 border-2 border-dashed border-gray-300 dark:border-gray-600">
                                    <CardContent className="p-6 text-center">
                                      <div className="text-gray-500 dark:text-gray-400">
                                        <div className="text-4xl mb-2">🖼️</div>
                                        <p className="text-sm font-medium">
                                          {section.name}
                                        </p>
                                        <p className="text-xs mt-1">
                                          이미지 {imageIndex + 1}
                                        </p>
                                      </div>
                                    </CardContent>
                                  </Card>
                                </div>
                                
                                {/* 카드 앞면 (이미지) */}
                                <div className="flip-card-front">
                                  <div 
                                    className="cursor-pointer group h-full"
                                    onClick={() => openImageModal(imageSrc, section.id)}
                                  >
                                    <Card className="overflow-hidden hover:shadow-lg transition-all duration-300 group-hover:scale-[1.02] h-full">
                                      <CardContent className="p-0 h-full">
                                        <div className="relative h-full">
                                          <Image
                                            src={imageSrc}
                                            alt={`${section.name} - 이미지 ${imageIndex + 1}`}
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
                          )
                        })}
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </div>
          ) : (
            /* 기본 모드: Masonry 레이아웃 */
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
                        <div className={`flip-card-container h-64 ${
                          newAnimationMode 
                            ? getSectionAnimationClass(item.sectionId, item.imageIndex || 0)
                            : getMagneticWaveClass(item.sectionId, item.imageIndex || 0)
                        }`}>
                          <div 
                            className={`flip-card ${
                              newAnimationMode 
                                ? (isSectionFlipped(item.sectionId, item.imageIndex || 0) ? 'flipped' : '')
                                : flipMode 
                                  ? (visibleSection === item.sectionId ? 'flipped' : '') 
                                  : 'flipped'
                            }`}
                            style={{
                              transitionDelay: newAnimationMode 
                                ? '0s' // New Animation 모드에서는 개별 제어
                                : flipMode 
                                  ? `${getFlipDelay(item.sectionId, item.sectionImageIndex || 0, visibleSection === item.sectionId)}s`
                                  : '0s'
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
          )}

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
            
            /* Enhanced Magnetic Wave 애니메이션 효과 */
            .magnetic-wave-idle {
              transition: all 0.3s ease-out;
            }
            
            .magnetic-wave-active {
              animation: enhancedMagneticWave 1.5s cubic-bezier(0.25, 0.46, 0.45, 0.94);
              transform-origin: center center;
            }
            
            @keyframes enhancedMagneticWave {
              0% {
                transform: scale(1) rotate(0deg) translateY(0px) translateX(0px);
                filter: brightness(1) saturate(1) hue-rotate(0deg);
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              }
              10% {
                transform: scale(1.03) rotate(1deg) translateY(-5px) translateX(-2px);
                filter: brightness(1.1) saturate(1.2) hue-rotate(10deg);
                box-shadow: 0 15px 20px -5px rgba(147, 51, 234, 0.25), 0 8px 8px -3px rgba(147, 51, 234, 0.15);
              }
              20% {
                transform: scale(1.08) rotate(3deg) translateY(-12px) translateX(-5px);
                filter: brightness(1.3) saturate(1.4) hue-rotate(25deg);
                box-shadow: 0 25px 35px -8px rgba(236, 72, 153, 0.35), 0 12px 12px -4px rgba(236, 72, 153, 0.25);
              }
              /* 카드 뒤집기 시작 지점 (20% = 300ms) */
              30% {
                transform: scale(1.12) rotate(-2deg) translateY(-18px) translateX(-3px);
                filter: brightness(1.5) saturate(1.6) hue-rotate(40deg);
                box-shadow: 0 30px 50px -12px rgba(59, 130, 246, 0.4), 0 15px 15px -5px rgba(59, 130, 246, 0.3);
              }
              40% {
                transform: scale(1.15) rotate(2deg) translateY(-22px) translateX(2px);
                filter: brightness(1.6) saturate(1.7) hue-rotate(50deg);
                box-shadow: 0 35px 60px -15px rgba(16, 185, 129, 0.45), 0 18px 18px -6px rgba(16, 185, 129, 0.35);
              }
              50% {
                transform: scale(1.12) rotate(-1deg) translateY(-20px) translateX(0px);
                filter: brightness(1.5) saturate(1.6) hue-rotate(45deg);
                box-shadow: 0 32px 55px -13px rgba(245, 158, 11, 0.4), 0 16px 16px -5px rgba(245, 158, 11, 0.3);
              }
              /* 카드 뒤집기 종료 지점 (53% = 800ms) */
              60% {
                transform: scale(1.08) rotate(1deg) translateY(-15px) translateX(-1px);
                filter: brightness(1.3) saturate(1.4) hue-rotate(35deg);
                box-shadow: 0 28px 45px -10px rgba(168, 85, 247, 0.35), 0 14px 14px -4px rgba(168, 85, 247, 0.25);
              }
              70% {
                transform: scale(1.05) rotate(-0.5deg) translateY(-10px) translateX(1px);
                filter: brightness(1.2) saturate(1.3) hue-rotate(25deg);
                box-shadow: 0 22px 35px -8px rgba(239, 68, 68, 0.3), 0 11px 11px -3px rgba(239, 68, 68, 0.2);
              }
              80% {
                transform: scale(1.03) rotate(0.3deg) translateY(-6px) translateX(0px);
                filter: brightness(1.1) saturate(1.2) hue-rotate(15deg);
                box-shadow: 0 18px 28px -6px rgba(34, 197, 94, 0.25), 0 9px 9px -2px rgba(34, 197, 94, 0.15);
              }
              90% {
                transform: scale(1.01) rotate(-0.1deg) translateY(-3px) translateX(0px);
                filter: brightness(1.05) saturate(1.1) hue-rotate(8deg);
                box-shadow: 0 12px 20px -4px rgba(0, 0, 0, 0.2);
              }
              100% {
                transform: scale(1) rotate(0deg) translateY(0px) translateX(0px);
                filter: brightness(1) saturate(1) hue-rotate(0deg);
                box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
              }
            }
            
            /* New Animation 모드일 때 카드 호버 효과 강화 */
            .magnetic-wave-idle:hover {
              transform: scale(1.02) translateY(-2px);
              box-shadow: 0 10px 20px -5px rgba(147, 51, 234, 0.2);
              transition: all 0.3s cubic-bezier(0.25, 0.46, 0.45, 0.94);
            }
            
            .magnetic-wave-active:hover {
              animation-play-state: paused;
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
