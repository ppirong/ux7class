'use server'

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { updatePortfolio, getPortfolioByIdForUser, UpdatePortfolioData } from '@/db/queries/portfolios'
import { put } from '@vercel/blob'

// Zod 스키마 정의
const UpdatePortfolioSchema = z.object({
  portfolioId: z.string().transform(Number),
  serviceType: z.string().min(1, '서비스 종류는 필수입니다'),
  title: z.string().min(5, '제목은 최소 5자 이상이어야 합니다'),
  description: z.string(),
  location: z.string(),
  projectCost: z.string(),
  projectDuration: z.string(),
  workYear: z.string(),
  imagesToDelete: z.string().optional(),
})

export async function updatePortfolioAction(formData: FormData) {
  try {
    // 1. 인증 확인
    const { userId } = await auth()
    if (!userId) {
      redirect('/sign-in')
    }

    // FormData 크기 검증 (사전 체크)
    const formDataEntries = Array.from(formData.entries())
    const totalSize = formDataEntries.reduce((sum, [, value]) => {
      if (value instanceof File) {
        return sum + value.size
      }
      return sum + (value.toString().length * 2) // 문자열은 대략적으로 계산
    }, 0)

    // 총 크기가 8MB를 초과하면 에러
    if (totalSize > 8 * 1024 * 1024) {
      return { 
        success: false, 
        error: `업로드 데이터가 너무 큽니다. (${(totalSize / 1024 / 1024).toFixed(1)}MB) 이미지를 더 압축해주세요.`
      }
    }

    // 2. FormData에서 기본 데이터 추출
    const rawData = {
      portfolioId: formData.get('portfolioId') as string,
      serviceType: formData.get('serviceType') as string,
      title: formData.get('title') as string,
      description: formData.get('description') as string,
      location: formData.get('location') as string,
      projectCost: formData.get('projectCost') as string,
      projectDuration: formData.get('projectDuration') as string,
      workYear: formData.get('workYear') as string,
      imagesToDelete: formData.get('imagesToDelete') as string,
    }

    // 3. 데이터 검증
    const validatedData = UpdatePortfolioSchema.parse(rawData)
    const portfolioId = validatedData.portfolioId

    // 4. 기존 포트폴리오 조회 및 권한 확인
    const existingPortfolio = await getPortfolioByIdForUser(portfolioId, userId)
    if (!existingPortfolio) {
      return { success: false, error: '포트폴리오를 찾을 수 없거나 수정 권한이 없습니다.' }
    }

    // 5. 삭제할 이미지 목록 파싱
    let imagesToDelete: string[] = []
    try {
      imagesToDelete = validatedData.imagesToDelete ? JSON.parse(validatedData.imagesToDelete) : []
    } catch (error) {
      console.error('이미지 삭제 목록 파싱 오류:', error)
    }

    // 6. 기존 이미지에서 삭제할 이미지들 제거
    const currentImages = (existingPortfolio.images as string[]) || []
    const remainingImages = currentImages.filter(img => !imagesToDelete.includes(img))

    // 7. 삭제할 파일들을 정리 (Blob Storage 파일들은 자동으로 관리됨)
    // Blob Storage URL과 로컬 파일 URL을 구분해서 처리
    for (const imagePath of imagesToDelete) {
      try {
        if (imagePath.includes('blob.vercel-storage.com')) {
          // Blob Storage 파일은 따로 삭제하지 않음 (비용 최적화 시 고려)
          console.log('Blob Storage 파일 삭제 예정:', imagePath)
        } else {
          // 로컬 파일만 삭제
          console.log('로컬 파일 삭제 예정:', imagePath)
        }
      } catch (error) {
        console.error('파일 삭제 오류:', imagePath, error)
      }
    }

    // 8. 새로운 이미지들 처리
    let newImageUrls: string[] = []

    // 새 대표 이미지 처리
    const representativeImage = formData.get('representativeImage') as File
    if (representativeImage) {
      // 개별 파일 크기 검증
      if (representativeImage.size > 2 * 1024 * 1024) { // 2MB 제한
        return { 
          success: false, 
          error: `대표 이미지가 너무 큽니다. (${(representativeImage.size / 1024 / 1024).toFixed(1)}MB) 더 압축해주세요.`
        }
      }

      try {
        // Vercel Blob Storage에 업로드
        const repImageExtension = representativeImage.name.split('.').pop()
        const repImageFilename = `rep_${Date.now()}_${Math.random().toString(36).substring(7)}.${repImageExtension}`
        
        const blob = await put(`portfolios/${repImageFilename}`, representativeImage, {
          access: 'public',
        })
        
        // 새 대표 이미지를 첫 번째에 추가
        newImageUrls.push(blob.url)
        
        // 기존 상세 이미지들 추가 (대표 이미지 제외)
        const existingDetailImages = remainingImages.slice(1)
        newImageUrls.push(...existingDetailImages)
        
        console.log('대표 이미지 업로드 성공:', blob.url)
      } catch (error) {
        console.error('대표 이미지 업로드 실패:', error)
        throw new Error('대표 이미지 업로드에 실패했습니다.')
      }
    } else {
      // 새 대표 이미지가 없으면 기존 이미지들 그대로 사용
      newImageUrls = [...remainingImages]
    }

    // 새 상세 이미지들 처리
    const detailImageKeys = Array.from(formData.keys()).filter(entryKey => entryKey.startsWith('detailImage_'))
    
    for (const entryKey of detailImageKeys) {
      const detailImage = formData.get(entryKey) as File
      if (detailImage) {
        // 개별 파일 크기 검증
        if (detailImage.size > 2 * 1024 * 1024) { // 2MB 제한
          return { 
            success: false, 
            error: `상세 이미지가 너무 큽니다. (${(detailImage.size / 1024 / 1024).toFixed(1)}MB) 더 압축해주세요.`
          }
        }

        try {
          // Vercel Blob Storage에 업로드
          const detailImageExtension = detailImage.name.split('.').pop()
          const detailImageFilename = `detail_${Date.now()}_${Math.random().toString(36).substring(7)}.${detailImageExtension}`
          
          const blob = await put(`portfolios/${detailImageFilename}`, detailImage, {
            access: 'public',
          })
          
          newImageUrls.push(blob.url)
          console.log('상세 이미지 업로드 성공:', blob.url)
        } catch (error) {
          console.error('상세 이미지 업로드 실패:', error)
          throw new Error('상세 이미지 업로드에 실패했습니다.')
        }
      }
    }

    // 9. 업데이터 데이터 준비
    const updateData: UpdatePortfolioData = {
      title: validatedData.title,
      description: validatedData.description || null,
      serviceType: validatedData.serviceType,
      projectDuration: validatedData.projectDuration ? parseInt(validatedData.projectDuration) : null,
      // projectCost를 정수로 처리하여 소수점 문제 해결
      projectCost: validatedData.projectCost && validatedData.projectCost.trim() !== "" ? 
        parseInt(validatedData.projectCost) : null,
      projectYear: validatedData.workYear ? parseInt(validatedData.workYear) : null,
      location: validatedData.location || null,
      images: newImageUrls,
    }

    // 10. db/queries 헬퍼 함수로 데이터베이스 업데이트
    const updatedPortfolio = await updatePortfolio(portfolioId, userId, updateData)

    if (!updatedPortfolio) {
      return { success: false, error: '포트폴리오 수정에 실패했습니다.' }
    }

    return { 
      success: true, 
      portfolio: updatedPortfolio
    }

  } catch (error) {
    console.error('포트폴리오 수정 Server Action 오류:', error)
    
    if (error instanceof z.ZodError) {
      const firstError = error.issues[0]
      return { success: false, error: firstError.message }
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '포트폴리오 수정에 실패했습니다.' 
    }
  }
}
