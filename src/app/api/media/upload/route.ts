import { NextRequest, NextResponse } from "next/server";
import { auth } from "@clerk/nextjs/server";
import { db } from "@/db";
import { contractorsTable, mediaFilesTable } from "@/db/schema";
import { eq } from "drizzle-orm";
import { writeFile, mkdir } from "fs/promises";
import { join } from "path";
import { v4 as uuidv4 } from "uuid";

export async function POST(request: NextRequest) {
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

    // 폼 데이터 파싱
    const formData = await request.formData();
    const file = formData.get("file") as File;
    const category = formData.get("category") as string || "gallery";
    const description = formData.get("description") as string || "";

    if (!file) {
      return NextResponse.json({ error: "파일이 제공되지 않았습니다" }, { status: 400 });
    }

    // 파일 타입 및 크기 검증
    const maxSize = 50 * 1024 * 1024; // 50MB
    const allowedImageTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
    const allowedVideoTypes = ['video/mp4', 'video/mov', 'video/avi', 'video/webm'];
    const allowedTypes = [...allowedImageTypes, ...allowedVideoTypes];

    if (file.size > maxSize) {
      return NextResponse.json({ error: "파일 크기는 50MB를 초과할 수 없습니다" }, { status: 400 });
    }

    if (!allowedTypes.includes(file.type)) {
      return NextResponse.json({ 
        error: "지원되지 않는 파일 형식입니다. 이미지 (JPEG, PNG, WebP) 또는 동영상 (MP4, MOV, AVI, WebM)만 업로드 가능합니다" 
      }, { status: 400 });
    }

    // 파일 타입 결정
    const fileType = allowedImageTypes.includes(file.type) ? 'image' : 'video';

    // 고유한 파일명 생성
    const fileExtension = file.name.split('.').pop() || '';
    const uniqueFileName = `${uuidv4()}.${fileExtension}`;

    // 업로드 디렉토리 경로
    const uploadDir = join(process.cwd(), 'public', 'uploads');
    
    // 디렉토리가 없으면 생성
    try {
      await mkdir(uploadDir, { recursive: true });
    } catch (error) {
      // 디렉토리가 이미 존재하는 경우 무시
    }

    // 파일 저장 경로
    const filePath = join(uploadDir, uniqueFileName);
    const relativePath = `/uploads/${uniqueFileName}`;

    // 파일을 서버에 저장
    const bytes = await file.arrayBuffer();
    const buffer = Buffer.from(bytes);
    await writeFile(filePath, buffer);

    // 데이터베이스에 파일 정보 저장
    const [savedFile] = await db
      .insert(mediaFilesTable)
      .values({
        contractorId,
        originalFileName: file.name,
        fileName: uniqueFileName,
        filePath: relativePath,
        fileSize: file.size,
        mimeType: file.type,
        type: fileType,
        category,
        description,
        isPublic: true,
        displayOrder: 0,
      })
      .returning();

    return NextResponse.json({
      success: true,
      file: {
        id: savedFile.id,
        originalFileName: savedFile.originalFileName,
        fileName: savedFile.fileName,
        filePath: savedFile.filePath,
        fileSize: savedFile.fileSize,
        type: savedFile.type,
        mimeType: savedFile.mimeType,
        category: savedFile.category,
        description: savedFile.description,
        createdAt: savedFile.createdAt,
      },
    });

  } catch (error) {
    console.error("파일 업로드 오류:", error);
    return NextResponse.json(
      { error: "파일 업로드 중 오류가 발생했습니다" },
      { status: 500 }
    );
  }
}
