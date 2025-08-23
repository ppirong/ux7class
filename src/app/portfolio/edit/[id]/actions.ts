'use server'

import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'
import { z } from 'zod'
import { updatePortfolio, getPortfolioByIdForUser, UpdatePortfolioData } from '@/db/queries/portfolios'
import { writeFile, mkdir, unlink } from 'fs/promises'
import { join } from 'path'
import { existsSync } from 'fs'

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

type UpdatePortfolioInput = z.infer<typeof UpdatePortfolioSchema>

export async function updatePortfolioAction(formData: FormData) {
  try {
    // 1. 인증 확인
    const { userId } = await auth()
    if (!userId) {
      redirect('/sign-in')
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

    // 7. 삭제할 파일들을 실제로 파일시스템에서 삭제
    for (const imagePath of imagesToDelete) {
      try {
        const fullPath = join(process.cwd(), 'public', imagePath)
        if (existsSync(fullPath)) {
          await unlink(fullPath)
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
      // 업로드 디렉토리 확인/생성
      const uploadDir = join(process.cwd(), 'public', 'uploads', 'portfolios')
      await mkdir(uploadDir, { recursive: true })

      // 대표 이미지 저장
      const repImageBuffer = await representativeImage.arrayBuffer()
      const repImageExtension = representativeImage.name.split('.').pop()
      const repImageFilename = `rep_${Date.now()}_${Math.random().toString(36).substring(7)}.${repImageExtension}`
      const repImagePath = join(uploadDir, repImageFilename)
      
      await writeFile(repImagePath, Buffer.from(repImageBuffer))
      
      // 새 대표 이미지를 첫 번째에 추가
      newImageUrls.push(`/uploads/portfolios/${repImageFilename}`)
      
      // 기존 상세 이미지들 추가 (대표 이미지 제외)
      const existingDetailImages = remainingImages.slice(1)
      newImageUrls.push(...existingDetailImages)
    } else {
      // 새 대표 이미지가 없으면 기존 이미지들 그대로 사용
      newImageUrls = [...remainingImages]
    }

    // 새 상세 이미지들 처리
    const detailImageKeys = Array.from(formData.keys()).filter(key => key.startsWith('detailImage_'))
    
    for (const key of detailImageKeys) {
      const detailImage = formData.get(key) as File
      if (detailImage) {
        const uploadDir = join(process.cwd(), 'public', 'uploads', 'portfolios')
        await mkdir(uploadDir, { recursive: true })

        const detailImageBuffer = await detailImage.arrayBuffer()
        const detailImageExtension = detailImage.name.split('.').pop()
        const detailImageFilename = `detail_${Date.now()}_${Math.random().toString(36).substring(7)}.${detailImageExtension}`
        const detailImagePath = join(uploadDir, detailImageFilename)
        
        await writeFile(detailImagePath, Buffer.from(detailImageBuffer))
        newImageUrls.push(`/uploads/portfolios/${detailImageFilename}`)
      }
    }

    // 9. 업데이트 데이터 준비
    const updateData: UpdatePortfolioData = {
      title: validatedData.title,
      description: validatedData.description || null,
      serviceType: validatedData.serviceType,
      projectDuration: validatedData.projectDuration ? parseInt(validatedData.projectDuration) : null,
      projectCost: validatedData.projectCost || null,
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
      const firstError = error.errors[0]
      return { success: false, error: firstError.message }
    }
    
    return { 
      success: false, 
      error: error instanceof Error ? error.message : '포트폴리오 수정에 실패했습니다.' 
    }
  }
}
