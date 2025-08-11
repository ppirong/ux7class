import { NextRequest, NextResponse } from 'next/server';
import { currentUser } from '@clerk/nextjs/server';
import { db } from '@/db';
import { contractorsTable } from '@/db/schema';
import { eq } from 'drizzle-orm';

export async function POST(request: NextRequest) {
  try {
    // 사용자 인증 확인
    const user = await currentUser();
    if (!user) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 }
      );
    }

    // 요청 데이터 파싱
    const body = await request.json();
    const {
      businessName,
      description,
      serviceDetails,
      experienceDetails,
      location,
      serviceRadius,
      phone,
      totalExperience,
      employeeCount,
      contactHours,
      isVerified,
      hasBusinessLicense,
      hasSumgoPayVerification,
      isRocketResponse,
      acceptsCard,
      acceptsTransfer,
      acceptsCash,
      acceptsSumgoPay,
      canIssueTaxInvoice,
    } = body;

    // 필수 필드 검증
    if (!businessName || !description || !location || !phone) {
      return NextResponse.json(
        { error: '필수 정보를 모두 입력해주세요.' },
        { status: 400 }
      );
    }

    // 기존 등록 여부 확인
    const existingContractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, user.id))
      .limit(1);

    if (existingContractor.length > 0) {
      return NextResponse.json(
        { error: '이미 등록된 시공업체입니다.' },
        { status: 409 }
      );
    }

    // 새 시공업체 등록
    const newContractor = await db
      .insert(contractorsTable)
      .values({
        clerkUserId: user.id,
        businessName,
        description,
        serviceDetails: serviceDetails || null,
        experienceDetails: experienceDetails || null,
        location,
        serviceRadius: serviceRadius || 50,
        phone,
        totalExperience: totalExperience ? parseInt(totalExperience) : null,
        employeeCount: employeeCount || 1,
        contactHours: contactHours || '오전 9시 - 오후 6시',
        isVerified: isVerified || false,
        hasBusinessLicense: hasBusinessLicense || false,
        hasSumgoPayVerification: hasSumgoPayVerification || false,
        isRocketResponse: isRocketResponse || false,
        acceptsCard: acceptsCard || false,
        acceptsTransfer: acceptsTransfer || false,
        acceptsCash: acceptsCash || true,
        acceptsSumgoPay: acceptsSumgoPay || false,
        canIssueTaxInvoice: canIssueTaxInvoice || false,
        updatedAt: new Date(),
      })
      .returning();

    return NextResponse.json(
      {
        message: '시공업체 등록이 완료되었습니다.',
        contractor: newContractor[0],
      },
      { status: 201 }
    );
  } catch (error) {
    console.error('시공업체 등록 오류:', error);
    return NextResponse.json(
      { error: '등록 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function GET(request: NextRequest) {
  try {
    // 사용자 인증 확인
    const user = await currentUser();
    if (!user) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 }
      );
    }

    // 현재 사용자의 시공업체 정보 조회
    const contractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, user.id))
      .limit(1);

    if (contractor.length === 0) {
      return NextResponse.json(
        { error: '등록된 시공업체 정보가 없습니다.' },
        { status: 404 }
      );
    }

    return NextResponse.json(
      { contractor: contractor[0] },
      { status: 200 }
    );
  } catch (error) {
    console.error('시공업체 정보 조회 오류:', error);
    return NextResponse.json(
      { error: '정보 조회 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}

export async function PUT(request: NextRequest) {
  try {
    // 사용자 인증 확인
    const user = await currentUser();
    if (!user) {
      return NextResponse.json(
        { error: '로그인이 필요합니다.' },
        { status: 401 }
      );
    }

    // 요청 데이터 파싱
    const body = await request.json();
    const {
      businessName,
      description,
      serviceDetails,
      experienceDetails,
      location,
      serviceRadius,
      phone,
      totalExperience,
      employeeCount,
      contactHours,
      isVerified,
      hasBusinessLicense,
      hasSumgoPayVerification,
      isRocketResponse,
      acceptsCard,
      acceptsTransfer,
      acceptsCash,
      acceptsSumgoPay,
      canIssueTaxInvoice,
    } = body;

    // 필수 필드 검증
    if (!businessName || !description || !location || !phone) {
      return NextResponse.json(
        { error: '필수 정보를 모두 입력해주세요.' },
        { status: 400 }
      );
    }

    // 기존 등록 여부 확인
    const existingContractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, user.id))
      .limit(1);

    if (existingContractor.length === 0) {
      return NextResponse.json(
        { error: '등록된 시공업체 정보가 없습니다.' },
        { status: 404 }
      );
    }

    // 시공업체 정보 업데이트
    const updatedContractor = await db
      .update(contractorsTable)
      .set({
        businessName,
        description,
        serviceDetails: serviceDetails || null,
        experienceDetails: experienceDetails || null,
        location,
        serviceRadius: serviceRadius || 50,
        phone,
        totalExperience: totalExperience ? parseInt(totalExperience) : null,
        employeeCount: employeeCount || 1,
        contactHours: contactHours || '오전 9시 - 오후 6시',
        isVerified: isVerified || false,
        hasBusinessLicense: hasBusinessLicense || false,
        hasSumgoPayVerification: hasSumgoPayVerification || false,
        isRocketResponse: isRocketResponse || false,
        acceptsCard: acceptsCard || false,
        acceptsTransfer: acceptsTransfer || false,
        acceptsCash: acceptsCash || true,
        acceptsSumgoPay: acceptsSumgoPay || false,
        canIssueTaxInvoice: canIssueTaxInvoice || false,
        updatedAt: new Date(),
      })
      .where(eq(contractorsTable.clerkUserId, user.id))
      .returning();

    return NextResponse.json(
      {
        message: '시공업체 정보가 성공적으로 수정되었습니다.',
        contractor: updatedContractor[0],
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('시공업체 정보 수정 오류:', error);
    return NextResponse.json(
      { error: '수정 중 오류가 발생했습니다.' },
      { status: 500 }
    );
  }
}