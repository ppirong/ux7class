import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { db } from '@/db';
import { portfoliosTable, contractorsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';
import { writeFile, mkdir } from 'fs/promises';
import { join } from 'path';

// 포트폴리오 목록 조회 (GET)
export async function GET(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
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

    // 포트폴리오 목록 조회
    const portfolios = await db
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
      })
      .from(portfoliosTable)
      .where(eq(portfoliosTable.contractorId, contractorId))
      .orderBy(portfoliosTable.createdAt);

    return NextResponse.json({ 
      portfolios: portfolios.map(portfolio => ({
        ...portfolio,
        projectCost: portfolio.projectCost?.toString() || '0',
        createdAt: portfolio.createdAt.toISOString(),
      }))
    });

  } catch (error) {
    console.error('포트폴리오 조회 오류:', error);
    return NextResponse.json({ error: '포트폴리오를 조회하는데 실패했습니다.' }, { status: 500 });
  }
}

// 포트폴리오 등록 (POST)
export async function POST(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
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

    // FormData 파싱
    const formData = await request.formData();
    
    const serviceType = formData.get('serviceType') as string;
    const title = formData.get('title') as string;
    const location = formData.get('location') as string;
    const projectCost = formData.get('projectCost') as string;
    const workYear = formData.get('workYear') as string;
    const projectDuration = formData.get('projectDuration') as string;
    const description = formData.get('description') as string;

    // 필수 필드 검증
    if (!serviceType || !title) {
      return NextResponse.json({ error: '필수 항목을 모두 입력해주세요.' }, { status: 400 });
    }

    // 추가 검증
    if (serviceType.trim().length < 2) {
      return NextResponse.json({ error: '서비스 종류는 최소 2자 이상 입력해주세요.' }, { status: 400 });
    }

    if (title.trim().length < 5) {
      return NextResponse.json({ error: '포트폴리오 제목은 최소 5자 이상 입력해주세요.' }, { status: 400 });
    }

    // 이미지 파일들 처리
    const representativeImage = formData.get('representativeImage') as File;
    const imageUrls: string[] = [];

    // 대표 이미지 필수 체크
    if (!representativeImage || representativeImage.size === 0) {
      return NextResponse.json({ error: '대표 이미지를 업로드해주세요.' }, { status: 400 });
    }

    if (representativeImage) {
      try {
        // 업로드 디렉토리 확인/생성
        const uploadDir = join(process.cwd(), 'public', 'uploads', 'portfolios');
        await mkdir(uploadDir, { recursive: true });

        // 대표 이미지 저장
        const repImageBuffer = await representativeImage.arrayBuffer();
        const repImageExtension = representativeImage.name.split('.').pop();
        const repImageFilename = `rep_${Date.now()}_${Math.random().toString(36).substring(7)}.${repImageExtension}`;
        const repImagePath = join(uploadDir, repImageFilename);
        
        await writeFile(repImagePath, Buffer.from(repImageBuffer));
        imageUrls.push(`/uploads/portfolios/${repImageFilename}`);
      } catch (fileError) {
        console.error('대표 이미지 업로드 오류:', fileError);
        return NextResponse.json({ error: '대표 이미지 업로드에 실패했습니다.' }, { status: 500 });
      }
    }

    // 상세 이미지들 처리
    const detailImageKeys = Array.from(formData.keys()).filter(key => key.startsWith('detailImage_'));
    
    for (const key of detailImageKeys) {
      const detailImage = formData.get(key) as File;
      if (detailImage) {
        try {
          const uploadDir = join(process.cwd(), 'public', 'uploads', 'portfolios');
          await mkdir(uploadDir, { recursive: true });
          
          const detailImageBuffer = await detailImage.arrayBuffer();
          const detailImageExtension = detailImage.name.split('.').pop();
          const detailImageFilename = `detail_${Date.now()}_${Math.random().toString(36).substring(7)}.${detailImageExtension}`;
          const detailImagePath = join(uploadDir, detailImageFilename);
          
          await writeFile(detailImagePath, Buffer.from(detailImageBuffer));
          imageUrls.push(`/uploads/portfolios/${detailImageFilename}`);
        } catch (fileError) {
          console.error('상세 이미지 업로드 오류:', fileError);
          return NextResponse.json({ error: '상세 이미지 업로드에 실패했습니다.' }, { status: 500 });
        }
      }
    }

    // 데이터베이스에 포트폴리오 저장
    try {
      const newPortfolio = await db
        .insert(portfoliosTable)
        .values({
          contractorId,
          title: title.trim(),
          description: description.trim() || null,
          serviceType: serviceType.trim(),
          projectDuration: projectDuration && projectDuration.trim() !== '' ? parseInt(projectDuration) : null,
          projectCost: projectCost && projectCost.trim() !== '' ? projectCost.trim() : null,
          projectYear: workYear && workYear.trim() !== '' ? parseInt(workYear) : null,
          location: location || null,
          images: imageUrls,
          isPublic: true,
        })
        .returning();

      if (!newPortfolio || newPortfolio.length === 0) {
        throw new Error('포트폴리오 데이터 저장에 실패했습니다.');
      }

      return NextResponse.json({ 
        success: true, 
        portfolio: {
          ...newPortfolio[0],
          projectCost: newPortfolio[0].projectCost?.toString() || '0',
        }
      });

    } catch (dbError) {
      console.error('데이터베이스 저장 오류:', dbError);
      return NextResponse.json({ 
        error: '포트폴리오 데이터 저장에 실패했습니다.',
        details: dbError instanceof Error ? dbError.message : '알 수 없는 오류'
      }, { status: 500 });
    }

  } catch (error) {
    console.error('포트폴리오 등록 오류:', error);
    return NextResponse.json({ error: '포트폴리오 등록에 실패했습니다.' }, { status: 500 });
  }
}
