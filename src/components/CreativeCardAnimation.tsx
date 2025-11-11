'use client'

import { useState, useRef, useEffect } from 'react'
import { Button } from '@/components/ui/button'
import { Card } from '@/components/ui/card'

interface AnimationState {
  morphing: boolean
  liquidGlass: boolean
  parallax3D: boolean
  holographic: boolean
  particleExplosion: boolean
}

export default function CreativeCardAnimation() {
  const [animationState, setAnimationState] = useState<AnimationState>({
    morphing: false,
    liquidGlass: false,
    parallax3D: false,
    holographic: false,
    particleExplosion: false
  })
  
  const cardRef = useRef<HTMLDivElement>(null)
  const [mousePosition, setMousePosition] = useState({ x: 0, y: 0 })
  const [isHovering, setIsHovering] = useState(false)

  // 마우스 추적 효과
  useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      if (cardRef.current && isHovering) {
        const rect = cardRef.current.getBoundingClientRect()
        const x = (e.clientX - rect.left - rect.width / 2) / rect.width
        const y = (e.clientY - rect.top - rect.height / 2) / rect.height
        setMousePosition({ x, y })
      }
    }

    window.addEventListener('mousemove', handleMouseMove)
    return () => window.removeEventListener('mousemove', handleMouseMove)
  }, [isHovering])

  const triggerAnimation = (type: keyof AnimationState) => {
    setAnimationState(prev => ({ ...prev, [type]: true }))
    setTimeout(() => {
      setAnimationState(prev => ({ ...prev, [type]: false }))
    }, 3000)
  }

  const triggerAllAnimations = () => {
    const animations: (keyof AnimationState)[] = ['morphing', 'liquidGlass', 'parallax3D', 'holographic', 'particleExplosion']
    animations.forEach((anim, index) => {
      setTimeout(() => triggerAnimation(anim), index * 500)
    })
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 p-8">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-white mb-4 bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
            🎨 Creative Card Animations
          </h1>
          <p className="text-gray-300 text-lg">
            2024년 최신 트렌드를 반영한 혁신적인 카드 애니메이션 효과들
          </p>
        </div>

        {/* 메인 카드 */}
        <div className="flex justify-center mb-12">
          <div 
            ref={cardRef}
            className={`
              relative w-80 h-96 cursor-pointer transition-all duration-1000 ease-out
              ${animationState.morphing ? 'animate-pulse scale-110' : ''}
              ${animationState.parallax3D ? 'transform-gpu' : ''}
            `}
            style={{
              transform: isHovering 
                ? `perspective(1000px) rotateX(${mousePosition.y * 10}deg) rotateY(${mousePosition.x * 10}deg) translateZ(50px)`
                : 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)'
            }}
            onMouseEnter={() => setIsHovering(true)}
            onMouseLeave={() => setIsHovering(false)}
          >
            {/* Liquid Glass 배경 */}
            <div className={`
              absolute inset-0 rounded-3xl transition-all duration-1000
              ${animationState.liquidGlass 
                ? 'bg-gradient-to-br from-cyan-400/30 via-purple-500/40 to-pink-500/30 backdrop-blur-xl border border-white/30 shadow-2xl animate-bounce' 
                : 'bg-gradient-to-br from-gray-800/50 via-gray-700/50 to-gray-900/50 backdrop-blur-lg border border-gray-600/30'
              }
            `}>
              {/* Morphing 오버레이 */}
              <div className={`
                absolute inset-0 rounded-3xl transition-all duration-2000 ease-in-out
                ${animationState.morphing 
                  ? 'bg-gradient-to-r from-yellow-400/20 via-red-500/20 to-purple-600/20 animate-pulse' 
                  : 'bg-transparent'
                }
              `} />
              
              {/* Holographic 효과 */}
              <div className={`
                absolute inset-0 rounded-3xl transition-all duration-1500
                ${animationState.holographic 
                  ? 'bg-gradient-to-45deg from-transparent via-rainbow-500/30 to-transparent animate-spin' 
                  : 'bg-transparent'
                }
                ${animationState.holographic ? 'animate-gradient-shift' : ''}
              `} />
            </div>

            {/* 카드 내용 */}
            <div className="relative z-10 p-8 h-full flex flex-col justify-between text-white">
              <div>
                <div className={`
                  text-2xl font-bold mb-4 transition-all duration-1000
                  ${animationState.morphing ? 'text-yellow-300 animate-bounce' : 'text-white'}
                  ${animationState.holographic ? 'text-transparent bg-gradient-to-r from-cyan-400 via-purple-400 to-pink-400 bg-clip-text animate-pulse' : ''}
                `}>
                  🌟 Creative Card
                </div>
                <div className="text-gray-300 mb-6">
                  최신 애니메이션 기술로 구현된 인터랙티브 카드입니다.
                </div>
              </div>

              <div className="space-y-3">
                <div className={`
                  flex items-center space-x-2 transition-all duration-500
                  ${animationState.liquidGlass ? 'transform translate-x-2 text-cyan-300' : ''}
                `}>
                  <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></div>
                  <span>Liquid Glass Effect</span>
                </div>
                <div className={`
                  flex items-center space-x-2 transition-all duration-500
                  ${animationState.morphing ? 'transform translate-x-2 text-yellow-300' : ''}
                `}>
                  <div className="w-2 h-2 bg-yellow-400 rounded-full animate-pulse"></div>
                  <span>Morphing Animation</span>
                </div>
                <div className={`
                  flex items-center space-x-2 transition-all duration-500
                  ${animationState.parallax3D ? 'transform translate-x-2 text-purple-300' : ''}
                `}>
                  <div className="w-2 h-2 bg-purple-400 rounded-full animate-pulse"></div>
                  <span>3D Parallax Effect</span>
                </div>
                <div className={`
                  flex items-center space-x-2 transition-all duration-500
                  ${animationState.holographic ? 'transform translate-x-2 text-pink-300' : ''}
                `}>
                  <div className="w-2 h-2 bg-pink-400 rounded-full animate-pulse"></div>
                  <span>Holographic Shine</span>
                </div>
              </div>
            </div>

            {/* 파티클 폭발 효과 */}
            {animationState.particleExplosion && (
              <div className="absolute inset-0 pointer-events-none">
                {[...Array(20)].map((_, i) => (
                  <div
                    key={i}
                    className="absolute w-2 h-2 bg-gradient-to-r from-cyan-400 to-purple-500 rounded-full animate-ping"
                    style={{
                      left: `${Math.random() * 100}%`,
                      top: `${Math.random() * 100}%`,
                      animationDelay: `${Math.random() * 1000}ms`,
                      animationDuration: `${1000 + Math.random() * 2000}ms`
                    }}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        {/* 컨트롤 패널 */}
        <Card className="bg-gray-800/50 backdrop-blur-lg border-gray-600/30 p-8">
          <div className="text-center mb-6">
            <h2 className="text-2xl font-bold text-white mb-2">🎮 Animation Controls</h2>
            <p className="text-gray-400">각 버튼을 클릭하여 다양한 애니메이션 효과를 체험해보세요</p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-6">
            <Button
              onClick={() => triggerAnimation('liquidGlass')}
              className="bg-gradient-to-r from-cyan-500 to-blue-500 hover:from-cyan-600 hover:to-blue-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              disabled={animationState.liquidGlass}
            >
              💧 Liquid Glass
            </Button>

            <Button
              onClick={() => triggerAnimation('morphing')}
              className="bg-gradient-to-r from-yellow-500 to-orange-500 hover:from-yellow-600 hover:to-orange-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              disabled={animationState.morphing}
            >
              🔄 Morphing
            </Button>

            <Button
              onClick={() => triggerAnimation('parallax3D')}
              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              disabled={animationState.parallax3D}
            >
              🎯 3D Parallax
            </Button>

            <Button
              onClick={() => triggerAnimation('holographic')}
              className="bg-gradient-to-r from-pink-500 to-rose-500 hover:from-pink-600 hover:to-rose-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              disabled={animationState.holographic}
            >
              ✨ Holographic
            </Button>

            <Button
              onClick={() => triggerAnimation('particleExplosion')}
              className="bg-gradient-to-r from-green-500 to-emerald-500 hover:from-green-600 hover:to-emerald-600 text-white font-semibold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105"
              disabled={animationState.particleExplosion}
            >
              💥 Particles
            </Button>

            <Button
              onClick={triggerAllAnimations}
              className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-bold py-3 px-6 rounded-lg transition-all duration-300 transform hover:scale-105 animate-pulse"
              disabled={Object.values(animationState).some(state => state)}
            >
              🚀 ALL EFFECTS
            </Button>
          </div>

          <div className="text-center text-gray-400 text-sm">
            💡 카드 위에 마우스를 올려보세요! 3D 패럴랙스 효과를 경험할 수 있습니다.
          </div>
        </Card>

        {/* 효과 설명 */}
        <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          <Card className="bg-gray-800/30 backdrop-blur-lg border-gray-600/30 p-6">
            <h3 className="text-xl font-bold text-cyan-400 mb-3">💧 Liquid Glass</h3>
            <p className="text-gray-300 text-sm">
              유리처럼 투명하면서도 액체처럼 흐르는 듯한 glassmorphism 효과. 
              2024년 가장 트렌디한 UI 디자인 스타일입니다.
            </p>
          </Card>

          <Card className="bg-gray-800/30 backdrop-blur-lg border-gray-600/30 p-6">
            <h3 className="text-xl font-bold text-yellow-400 mb-3">🔄 Morphing</h3>
            <p className="text-gray-300 text-sm">
              카드의 형태와 색상이 부드럽게 변화하는 모핑 애니메이션. 
              유기적이고 자연스러운 변화를 표현합니다.
            </p>
          </Card>

          <Card className="bg-gray-800/30 backdrop-blur-lg border-gray-600/30 p-6">
            <h3 className="text-xl font-bold text-purple-400 mb-3">🎯 3D Parallax</h3>
            <p className="text-gray-300 text-sm">
              마우스 움직임에 따라 카드가 3D 공간에서 회전하는 패럴랙스 효과. 
              깊이감과 입체감을 제공합니다.
            </p>
          </Card>

          <Card className="bg-gray-800/30 backdrop-blur-lg border-gray-600/30 p-6">
            <h3 className="text-xl font-bold text-pink-400 mb-3">✨ Holographic</h3>
            <p className="text-gray-300 text-sm">
              홀로그램처럼 무지개빛으로 반짝이는 효과. 
              미래적이고 신비로운 느낌을 연출합니다.
            </p>
          </Card>

          <Card className="bg-gray-800/30 backdrop-blur-lg border-gray-600/30 p-6">
            <h3 className="text-xl font-bold text-green-400 mb-3">💥 Particle Explosion</h3>
            <p className="text-gray-300 text-sm">
              카드 주변에서 파티클이 폭발하는 듯한 효과. 
              역동적이고 에너지 넘치는 애니메이션입니다.
            </p>
          </Card>

          <Card className="bg-gray-800/30 backdrop-blur-lg border-gray-600/30 p-6">
            <h3 className="text-xl font-bold text-indigo-400 mb-3">🚀 Combined Effects</h3>
            <p className="text-gray-300 text-sm">
              모든 효과를 순차적으로 실행하여 
              극대화된 시각적 임팩트를 제공합니다.
            </p>
          </Card>
        </div>
      </div>

      <style jsx>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
        .animate-gradient-shift {
          background-size: 200% 200%;
          animation: gradient-shift 2s ease infinite;
        }
      `}</style>
    </div>
  )
}
