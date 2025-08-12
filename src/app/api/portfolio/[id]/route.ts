import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { portfoliosTable, contractorsTable } from '@/db/schema';
import { eq, and } from 'drizzle-orm';
import { writeFile, mkdir, unlink } from 'fs/promises';
import { join } from 'path';
import { existsSync } from 'fs';

// 단일 포트폴리오 조회 (GET)
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const portfolioId = parseInt(params.id);
    if (isNaN(portfolioId)) {
      return NextResponse.json({ error: '올바르지 않은 포트폴리오 ID입니다.' }, { status: 400 });
    }

    // 현재 사용자의 contractor 정보 조회
    const contractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, userId))
      .limit(1);

    if (contractor.length === 0) {
      return NextResponse.json({ error: '시공업체 프로필이 없습니다.' }, { status: 404 });
    }

    const contractorId = contractor[0].id;

    // 포트폴리오 조회 (시공업체 정보와 함께)
    const portfolio = await db
      .select({
        id: portfoliosTable.id,
        title: portfoliosTable.title,
        description: portfoliosTable.description,
        serviceType: portfoliosTable.serviceType,
        projectDuration: portfoliosTable.projectDuration,
        projectCost: portfoliosTable.projectCost,
        projectYear: portfoliosTable.projectYear,
        location: portfoliosTable.location,
        images: portfoliosTable.images,
        isPublic: portfoliosTable.isPublic,
        createdAt: portfoliosTable.createdAt,
        // 시공업체 정보 추가
        contractorBusinessName: contractorsTable.businessName,
        contractorAverageRating: contractorsTable.averageRating,
        contractorTotalReviews: contractorsTable.totalReviews,
        contractorIsVerified: contractorsTable.isVerified,
        contractorResponseTimeHours: contractorsTable.responseTimeHours,
      })
      .from(portfoliosTable)
      .innerJoin(contractorsTable, eq(portfoliosTable.contractorId, contractorsTable.id))
      .where(
        and(
          eq(portfoliosTable.id, portfolioId),
          eq(portfoliosTable.contractorId, contractorId)
        )
      )
      .limit(1);

    if (portfolio.length === 0) {
      return NextResponse.json({ error: '포트폴리오를 찾을 수 없습니다.' }, { status: 404 });
    }

    const portfolioData = portfolio[0];
    
    return NextResponse.json({ 
      portfolio: {
        id: portfolioData.id,
        title: portfolioData.title,
        description: portfolioData.description,
        serviceType: portfolioData.serviceType,
        projectDuration: portfolioData.projectDuration,
        projectCost: portfolioData.projectCost?.toString() || '0',
        projectYear: portfolioData.projectYear,
        location: portfolioData.location,
        images: portfolioData.images,
        isPublic: portfolioData.isPublic,
        createdAt: portfolioData.createdAt.toISOString(),
        contractor: {
          businessName: portfolioData.contractorBusinessName,
          averageRating: portfolioData.contractorAverageRating?.toString() || '0',
          totalReviews: portfolioData.contractorTotalReviews,
          isVerified: portfolioData.contractorIsVerified,
          responseTimeHours: portfolioData.contractorResponseTimeHours,
        }
      }
    });

  } catch (error) {
    console.error('포트폴리오 조회 오류:', error);
    return NextResponse.json({ error: '포트폴리오를 조회하는데 실패했습니다.' }, { status: 500 });
  }
}

// 포트폴리오 수정 (PUT)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const portfolioId = parseInt(params.id);
    if (isNaN(portfolioId)) {
      return NextResponse.json({ error: '올바르지 않은 포트폴리오 ID입니다.' }, { status: 400 });
    }

    // 현재 사용자의 contractor 정보 조회
    const contractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, userId))
      .limit(1);

    if (contractor.length === 0) {
      return NextResponse.json({ error: '시공업체 프로필이 없습니다.' }, { status: 404 });
    }

    const contractorId = contractor[0].id;

    // 기존 포트폴리오 조회 (권한 확인)
    const existingPortfolio = await db
      .select()
      .from(portfoliosTable)
      .where(
        and(
          eq(portfoliosTable.id, portfolioId),
          eq(portfoliosTable.contractorId, contractorId)
        )
      )
      .limit(1);

    if (existingPortfolio.length === 0) {
      return NextResponse.json({ error: '포트폴리오를 찾을 수 없거나 수정 권한이 없습니다.' }, { status: 404 });
    }

    // FormData 파싱
    const formData = await request.formData();
    
    const serviceType = formData.get('serviceType') as string;
    const title = formData.get('title') as string;
    const location = formData.get('location') as string;
    const projectCost = formData.get('projectCost') as string;
    const workYear = formData.get('workYear') as string;
    const projectDuration = formData.get('projectDuration') as string;
    const description = formData.get('description') as string;
    const imagesToDeleteStr = formData.get('imagesToDelete') as string;

    // 필수 필드 검증
    if (!serviceType || !title) {
      return NextResponse.json({ error: '필수 항목을 모두 입력해주세요.' }, { status: 400 });
    }

    // 삭제할 이미지 목록 파싱
    let imagesToDelete: string[] = [];
    try {
      imagesToDelete = imagesToDeleteStr ? JSON.parse(imagesToDeleteStr) : [];
    } catch (error) {
      console.error('이미지 삭제 목록 파싱 오류:', error);
    }

    // 기존 이미지에서 삭제할 이미지들 제거
    const currentImages = existingPortfolio[0].images || [];
    const remainingImages = currentImages.filter(img => !imagesToDelete.includes(img));

    // 삭제할 파일들을 실제로 파일시스템에서 삭제
    for (const imagePath of imagesToDelete) {
      try {
        const fullPath = join(process.cwd(), 'public', imagePath);
        if (existsSync(fullPath)) {
          await unlink(fullPath);
        }
      } catch (error) {
        console.error('파일 삭제 오류:', imagePath, error);
      }
    }

    // 새로운 이미지들 처리
    let newImageUrls: string[] = [];

    // 새 대표 이미지 처리
    const representativeImage = formData.get('representativeImage') as File;
    if (representativeImage) {
      // 업로드 디렉토리 확인/생성
      const uploadDir = join(process.cwd(), 'public', 'uploads', 'portfolios');
      await mkdir(uploadDir, { recursive: true });

      // 대표 이미지 저장
      const repImageBuffer = await representativeImage.arrayBuffer();
      const repImageExtension = representativeImage.name.split('.').pop();
      const repImageFilename = `rep_${Date.now()}_${Math.random().toString(36).substring(7)}.${repImageExtension}`;
      const repImagePath = join(uploadDir, repImageFilename);
      
      await writeFile(repImagePath, Buffer.from(repImageBuffer));
      
      // 새 대표 이미지를 첫 번째에 추가
      newImageUrls.push(`/uploads/portfolios/${repImageFilename}`);
      
      // 기존 상세 이미지들 추가 (대표 이미지 제외)
      const existingDetailImages = remainingImages.slice(1);
      newImageUrls.push(...existingDetailImages);
    } else {
      // 새 대표 이미지가 없으면 기존 이미지들 그대로 사용
      newImageUrls = [...remainingImages];
    }

    // 새 상세 이미지들 처리
    const detailImageKeys = Array.from(formData.keys()).filter(key => key.startsWith('detailImage_'));
    
    for (const key of detailImageKeys) {
      const detailImage = formData.get(key) as File;
      if (detailImage) {
        const uploadDir = join(process.cwd(), 'public', 'uploads', 'portfolios');
        await mkdir(uploadDir, { recursive: true });

        const detailImageBuffer = await detailImage.arrayBuffer();
        const detailImageExtension = detailImage.name.split('.').pop();
        const detailImageFilename = `detail_${Date.now()}_${Math.random().toString(36).substring(7)}.${detailImageExtension}`;
        const detailImagePath = join(uploadDir, detailImageFilename);
        
        await writeFile(detailImagePath, Buffer.from(detailImageBuffer));
        newImageUrls.push(`/uploads/portfolios/${detailImageFilename}`);
      }
    }

    // 데이터베이스 업데이트
    const updatedPortfolio = await db
      .update(portfoliosTable)
      .set({
        title,
        description: description || null,
        serviceType,
        projectDuration: projectDuration ? parseInt(projectDuration) : null,
        projectCost: projectCost || null,
        projectYear: workYear ? parseInt(workYear) : null,
        location: location || null,
        images: newImageUrls,
        updatedAt: new Date(),
      })
      .where(eq(portfoliosTable.id, portfolioId))
      .returning();

    return NextResponse.json({ 
      success: true, 
      portfolio: {
        ...updatedPortfolio[0],
        projectCost: updatedPortfolio[0].projectCost?.toString() || '0',
      }
    });

  } catch (error) {
    console.error('포트폴리오 수정 오류:', error);
    return NextResponse.json({ error: '포트폴리오 수정에 실패했습니다.' }, { status: 500 });
  }
}

// 포트폴리오 삭제 (DELETE)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    const portfolioId = parseInt(params.id);
    if (isNaN(portfolioId)) {
      return NextResponse.json({ error: '올바르지 않은 포트폴리오 ID입니다.' }, { status: 400 });
    }

    // 현재 사용자의 contractor 정보 조회
    const contractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, userId))
      .limit(1);

    if (contractor.length === 0) {
      return NextResponse.json({ error: '시공업체 프로필이 없습니다.' }, { status: 404 });
    }

    const contractorId = contractor[0].id;

    // 삭제할 포트폴리오 조회 (권한 확인)
    const portfolioToDelete = await db
      .select()
      .from(portfoliosTable)
      .where(
        and(
          eq(portfoliosTable.id, portfolioId),
          eq(portfoliosTable.contractorId, contractorId)
        )
      )
      .limit(1);

    if (portfolioToDelete.length === 0) {
      return NextResponse.json({ error: '포트폴리오를 찾을 수 없거나 삭제 권한이 없습니다.' }, { status: 404 });
    }

    // 관련 이미지 파일들 삭제
    const images = portfolioToDelete[0].images || [];
    for (const imagePath of images) {
      try {
        const fullPath = join(process.cwd(), 'public', imagePath);
        if (existsSync(fullPath)) {
          await unlink(fullPath);
        }
      } catch (error) {
        console.error('파일 삭제 오류:', imagePath, error);
      }
    }

    // 데이터베이스에서 포트폴리오 삭제
    await db
      .delete(portfoliosTable)
      .where(eq(portfoliosTable.id, portfolioId));

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('포트폴리오 삭제 오류:', error);
    return NextResponse.json({ error: '포트폴리오 삭제에 실패했습니다.' }, { status: 500 });
  }
}