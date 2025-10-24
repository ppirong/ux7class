'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Button } from '@/components/ui/button'
import { Menu, X } from 'lucide-react'

interface JinnyParkNavigationProps {
  currentSection?: string
  onSectionChange: (section: string) => void
}

export default function JinnyParkNavigation({ currentSection = 'main', onSectionChange }: JinnyParkNavigationProps) {
  const [isMenuOpen, setIsMenuOpen] = useState(false)
  const router = useRouter()

  const menuItems = [
    { id: 'main', label: '메인' },
    { id: 'career', label: '경력 발자취' },
    { id: 'life', label: '삶의 발자취' },
    { id: 'future', label: '나아갈 길' }
  ]

  const handleSectionClick = (sectionId: string) => {
    if (sectionId === 'main') {
      router.push('/jinny-park/main')
    } else if (sectionId === 'life') {
      router.push('/jinny-park/life')
    } else {
      onSectionChange(sectionId)
    }
    setIsMenuOpen(false)
  }

  return (
    <nav className="bg-background/80 backdrop-blur-md border-b border-border sticky top-0 z-50">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          {/* 로고/타이틀 */}
          <div className="flex-shrink-0">
            <h1 className="text-xl font-bold text-foreground">Jinny Park</h1>
          </div>

          {/* 데스크톱 메뉴 */}
          <div className="hidden md:block">
            <div className="ml-10 flex items-baseline space-x-4">
              {menuItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentSection === item.id ? "default" : "ghost"}
                  onClick={() => handleSectionClick(item.id)}
                  className="px-3 py-2 text-sm font-medium"
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 모바일 메뉴 버튼 */}
          <div className="md:hidden">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              className="p-2"
            >
              {isMenuOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>

        {/* 모바일 메뉴 */}
        {isMenuOpen && (
          <div className="md:hidden">
            <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-background border-t border-border">
              {menuItems.map((item) => (
                <Button
                  key={item.id}
                  variant={currentSection === item.id ? "default" : "ghost"}
                  onClick={() => handleSectionClick(item.id)}
                  className="w-full justify-start px-3 py-2 text-sm font-medium"
                >
                  {item.label}
                </Button>
              ))}
            </div>
          </div>
        )}
      </div>
    </nav>
  )
}
