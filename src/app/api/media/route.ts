import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { contractors, mediaFiles } from "@/db/schema";
import { eq, desc } from "drizzle-orm";

export async function GET(request: NextRequest) {
  try {
    // URL 파라미터에서 필요한 정보 추출
    const { searchParams } = new URL(request.url);
    const requestedContractorId = searchParams.get('contractorId');
    const category = searchParams.get('category') || 'gallery';
    const type = searchParams.get('type'); // 'image' or 'video'

    let contractorId: number;

    if (requestedContractorId) {
      // 특정 업체의 미디어 조회 (공개된 것만)
      contractorId = parseInt(requestedContractorId, 10);
      if (isNaN(contractorId)) {
        return NextResponse.json({ error: "유효하지 않은 업체 ID입니다" }, { status: 400 });
      }
    } else {
      // 자신의 미디어 조회 (인증 필요)
      const { userId } = await auth();
      
      if (!userId) {
        return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
      }

      // 시공업체 정보 확인
      const contractor = await db
        .select()
        .from(contractors)
        .where(eq(contractors.clerkUserId, userId))
        .limit(1);

      if (contractor.length === 0) {
        return NextResponse.json({ error: "시공업체 정보를 찾을 수 없습니다" }, { status: 404 });
      }

      contractorId = contractor[0].id;
    }

    // 미디어 파일 조회
    let query = db
      .select()
      .from(mediaFilesTable)
      .where(eq(mediaFilesTable.contractorId, contractorId))
      .orderBy(desc(mediaFilesTable.createdAt));

    // 특정 업체 조회인 경우 공개된 것만 조회
    if (requestedContractorId) {
      query = query.where(eq(mediaFilesTable.isPublic, true));
    }

    // 카테고리 필터
    if (category !== 'all') {
      query = query.where(eq(mediaFilesTable.category, category));
    }

    // 타입 필터
    if (type && (type === 'image' || type === 'video')) {
      query = query.where(eq(mediaFilesTable.type, type));
    }

    const mediaFiles = await query;

    return NextResponse.json({
      success: true,
      mediaFiles: mediaFiles.map(file => ({
        id: file.id,
        originalFileName: file.originalFileName,
        fileName: file.fileName,
        filePath: file.filePath,
        fileSize: file.fileSize,
        type: file.type,
        mimeType: file.mimeType,
        category: file.category,
        description: file.description,
        width: file.width,
        height: file.height,
        duration: file.duration,
        thumbnailPath: file.thumbnailPath,
        isPublic: file.isPublic,
        displayOrder: file.displayOrder,
        createdAt: file.createdAt,
        updatedAt: file.updatedAt,
      })),
    });

  } catch (error) {
    console.error("미디어 파일 조회 오류:", error);
    return NextResponse.json(
      { error: "미디어 파일 조회 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}

export async function DELETE(request: NextRequest) {
  try {
    const { userId } = await auth();
    
    if (!userId) {
      return NextResponse.json({ error: "인증이 필요합니다" }, { status: 401 });
    }

    // 시공업체 정보 확인
    const contractor = await db
      .select()
      .from(contractorsTable)
      .where(eq(contractorsTable.clerkUserId, userId))
      .limit(1);

    if (contractor.length === 0) {
      return NextResponse.json({ error: "시공업체 정보를 찾을 수 없습니다" }, { status: 404 });
    }

    const contractorId = contractor[0].id;

    // 요청 본문에서 파일 ID 추출
    const { fileId } = await request.json();

    if (!fileId) {
      return NextResponse.json({ error: "파일 ID가 제공되지 않았습니다" }, { status: 400 });
    }

    // 파일 존재 여부 및 소유권 확인
    const existingFile = await db
      .select()
      .from(mediaFilesTable)
      .where(eq(mediaFilesTable.id, fileId))
      .limit(1);

    if (existingFile.length === 0) {
      return NextResponse.json({ error: "파일을 찾을 수 없습니다" }, { status: 404 });
    }

    if (existingFile[0].contractorId !== contractorId) {
      return NextResponse.json({ error: "파일 삭제 권한이 없습니다" }, { status: 403 });
    }

    // 데이터베이스에서 파일 정보 삭제
    await db
      .delete(mediaFilesTable)
      .where(eq(mediaFilesTable.id, fileId));

    // TODO: 실제 파일 시스템에서도 파일 삭제
    // const fs = require('fs').promises;
    // const path = require('path');
    // const fullPath = path.join(process.cwd(), 'public', existingFile[0].filePath);
    // try {
    //   await fs.unlink(fullPath);
    // } catch (error) {
    //   console.error("파일 시스템에서 파일 삭제 실패:", error);
    // }

    return NextResponse.json({
      success: true,
      message: "파일이 성공적으로 삭제되었습니다",
    });

  } catch (error) {
    console.error("파일 삭제 오류:", error);
    return NextResponse.json(
      { error: "파일 삭제 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
