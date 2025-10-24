'use client'

import { useState } from 'react'
import Image from 'next/image'
import { Carousel, CarouselContent, CarouselItem, CarouselNext, CarouselPrevious } from '@/components/ui/carousel'
import { Card, CardContent } from '@/components/ui/card'

interface ImageCarouselProps {
  images: string[]
  title: string
}

export default function ImageCarousel({ images, title }: ImageCarouselProps) {
  const [imageErrors, setImageErrors] = useState<Set<string>>(new Set())

  const handleImageError = (src: string) => {
    setImageErrors(prev => new Set(prev).add(src))
  }

  if (!images || images.length === 0) {
    return (
      <div className="w-full h-48 sm:h-64 bg-muted rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground text-sm">이미지가 없습니다</p>
      </div>
    )
  }

  const validImages = images.filter(img => !imageErrors.has(img))

  if (validImages.length === 0) {
    return (
      <div className="w-full h-48 sm:h-64 bg-muted rounded-lg flex items-center justify-center">
        <p className="text-muted-foreground text-sm">이미지를 불러올 수 없습니다</p>
      </div>
    )
  }

  return (
    <div className="w-full">
      <Carousel className="w-full">
        <CarouselContent>
          {validImages.map((src, index) => (
            <CarouselItem key={index}>
              <Card>
                <CardContent className="flex items-center justify-center p-1 sm:p-2" style={{ aspectRatio: '16 / 10.8' }}>
                  <div className="relative w-full h-full">
                    <Image
                      src={src}
                      alt={`${title} 이미지 ${index + 1}`}
                      fill
                      className="object-contain rounded-md"
                      onError={() => handleImageError(src)}
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
                    />
                  </div>
                </CardContent>
              </Card>
            </CarouselItem>
          ))}
        </CarouselContent>
        {validImages.length > 1 && (
          <>
            <CarouselPrevious className="left-1 sm:left-2" />
            <CarouselNext className="right-1 sm:right-2" />
          </>
        )}
      </Carousel>
      {validImages.length > 1 && (
        <div className="flex justify-center mt-2 space-x-1">
          {validImages.map((_, index) => (
            <div
              key={index}
              className="w-2 h-2 rounded-full bg-muted-foreground/30"
            />
          ))}
        </div>
      )}
    </div>
  )
}
