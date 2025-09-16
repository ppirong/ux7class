import { NextRequest, NextResponse } from 'next/server';
import { auth } from '@clerk/nextjs/server';
import { put } from '@vercel/blob';
import { 
  getPortfoliosByUserId, 
  createPortfolio, 
  getContractorIdByUserId,
  CreatePortfolioData 
} from '@/db/queries/portfolios';

// 포트폴리오 목록 조회 (GET)
export async function GET() {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: '로그인이 필요합니다.' }, { status: 401 });
    }

    // db/queries 헬퍼 함수 사용
    const portfolioList = await getPortfoliosByUserId(userId);

    if (portfolioList.length === 0) {
      // 업체 프로필이 없는지 확인
      const contractorId = await getContractorIdByUserId(userId);
      if (!contractorId) {
        return NextResponse.json({ error: '시공업체 프로필이 없습니다.' }, { status: 404 });
      }
    }

    return NextResponse.json({ 
      portfolios: portfolioList.map(portfolio => ({
        ...portfolio,
        projectCost: portfolio.projectCost?.toString() || '',
        createdAt: portfolio.createdAt.toISOString(),
        updatedAt: portfolio.updatedAt.toISOString(),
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

    // db/queries 헬퍼 함수로 업체 ID 조회
    const contractorId = await getContractorIdByUserId(userId);
    
    if (!contractorId) {
      return NextResponse.json({ error: '시공업체 프로필이 없습니다.' }, { status: 404 });
    }

    // FormData 파싱
    const formData = await request.formData();
    
    const serviceType = formData.get('serviceType') as string;
    const title = formData.get('title') as string;
    const region = formData.get('region') as string;
    const finalPrice = formData.get('finalPrice') as string;
    const workYear = formData.get('workYear') as string;
    const workDuration = formData.get('workDuration') as string;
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
        // 대표 이미지를 Blob Storage에 업로드
        const repImageExtension = representativeImage.name.split('.').pop();
        const repImageFilename = `portfolios/rep_${Date.now()}_${Math.random().toString(36).substring(7)}.${repImageExtension}`;
        
        const blob = await put(repImageFilename, representativeImage, {
          access: 'public',
          contentType: representativeImage.type,
        });
        
        imageUrls.push(blob.url);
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
          // 상세 이미지를 Blob Storage에 업로드
          const detailImageExtension = detailImage.name.split('.').pop();
          const detailImageFilename = `portfolios/detail_${Date.now()}_${Math.random().toString(36).substring(7)}.${detailImageExtension}`;
          
          const blob = await put(detailImageFilename, detailImage, {
            access: 'public',
            contentType: detailImage.type,
          });
          
          imageUrls.push(blob.url);
        } catch (fileError) {
          console.error('상세 이미지 업로드 오류:', fileError);
          return NextResponse.json({ error: '상세 이미지 업로드에 실패했습니다.' }, { status: 500 });
        }
      }
    }

    // db/queries 헬퍼 함수로 포트폴리오 저장
    try {
      const portfolioData: CreatePortfolioData = {
        contractorId,
        title,
        description: description || null,
        serviceType,
        projectDuration: workDuration && workDuration.trim() !== '' ? parseInt(workDuration) : null,
        projectCost: finalPrice && finalPrice.trim() !== '' ? parseInt(finalPrice) : null,
        projectYear: workYear && workYear.trim() !== '' ? parseInt(workYear) : null,
        location: region || null,
        images: imageUrls,
        isPublic: true,
      };

      const newPortfolio = await createPortfolio(portfolioData);

      if (!newPortfolio) {
        throw new Error('포트폴리오 데이터 저장에 실패했습니다.');
      }

      return NextResponse.json({ 
        success: true, 
        portfolio: {
          ...newPortfolio,
          projectCost: newPortfolio.projectCost?.toString() || '',
          createdAt: newPortfolio.createdAt.toISOString(),
          updatedAt: newPortfolio.updatedAt.toISOString(),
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
