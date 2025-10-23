// .env 파일을 가장 먼저 로드
import { config } from 'dotenv';
config({ path: '.env' });

import { put } from '@vercel/blob';
import { readFile, readdir, stat } from 'fs/promises';
import { join } from 'path';
import { db } from '../src/db';
import { mediaFiles } from '../src/db/schema';
import { eq } from 'drizzle-orm';

interface MigrationFile {
  localPath: string;
  fileName: string;
  isPortfolioFile: boolean;
  isJinnyParkFile: boolean;
}

async function getAllFilesToMigrate(): Promise<MigrationFile[]> {
  const files: MigrationFile[] = [];
  const uploadsDir = join(process.cwd(), 'public', 'uploads');
  
  try {
    // 루트 uploads 디렉토리의 파일들
    const rootFiles = await readdir(uploadsDir);
    for (const file of rootFiles) {
      const filePath = join(uploadsDir, file);
      const stats = await stat(filePath);
      
      if (stats.isFile()) {
        files.push({
          localPath: filePath,
          fileName: file,
          isPortfolioFile: false,
          isJinnyParkFile: false
        });
      }
    }
    
    // portfolios 하위 디렉토리의 파일들
    const portfoliosDir = join(uploadsDir, 'portfolios');
    try {
      const portfolioFiles = await readdir(portfoliosDir);
      for (const file of portfolioFiles) {
        const filePath = join(portfoliosDir, file);
        const stats = await stat(filePath);
        
        if (stats.isFile()) {
          files.push({
            localPath: filePath,
            fileName: file,
            isPortfolioFile: true,
            isJinnyParkFile: false
          });
        }
      }
    } catch (error) {
      console.log('portfolios 디렉토리가 없거나 접근할 수 없습니다:', error);
    }
    
    // jinnypark/life 하위 디렉토리의 파일들
    const jinnyParkDir = join(uploadsDir, 'jinnypark', 'life');
    try {
      const jinnyParkFiles = await readdir(jinnyParkDir);
      for (const file of jinnyParkFiles) {
        const filePath = join(jinnyParkDir, file);
        const stats = await stat(filePath);
        
        if (stats.isFile()) {
          files.push({
            localPath: filePath,
            fileName: file,
            isPortfolioFile: false,
            isJinnyParkFile: true
          });
        }
      }
    } catch (error) {
      console.log('jinnypark/life 디렉토리가 없거나 접근할 수 없습니다:', error);
    }
    
  } catch (error) {
    console.error('uploads 디렉토리를 읽는 중 오류 발생:', error);
    throw error;
  }
  
  return files;
}

async function migrateFileToBlob(file: MigrationFile): Promise<string> {
  try {
    console.log(`마이그레이션 시작: ${file.fileName}`);
    
    // 파일 읽기
    const fileBuffer = await readFile(file.localPath);
    
    // Blob Storage에 업로드
    const contentType = getContentType(file.fileName);
    let blobPath: string;
    
    if (file.isPortfolioFile) {
      blobPath = `portfolios/${file.fileName}`;
    } else if (file.isJinnyParkFile) {
      blobPath = `jinnypark/life/${file.fileName}`;
    } else {
      blobPath = file.fileName;
    }
    
    const blob = await put(blobPath, fileBuffer, {
      access: 'public',
      contentType,
    });
    
    console.log(`✅ 업로드 완료: ${file.fileName} -> ${blob.url}`);
    return blob.url;
    
  } catch (error) {
    console.error(`❌ 업로드 실패: ${file.fileName}`, error);
    throw error;
  }
}

function getContentType(fileName: string): string {
  const extension = fileName.toLowerCase().split('.').pop();
  
  switch (extension) {
    case 'jpg':
    case 'jpeg':
      return 'image/jpeg';
    case 'png':
      return 'image/png';
    case 'webp':
      return 'image/webp';
    case 'mp4':
      return 'video/mp4';
    case 'mov':
      return 'video/quicktime';
    case 'avi':
      return 'video/x-msvideo';
    case 'webm':
      return 'video/webm';
    default:
      return 'application/octet-stream';
  }
}

async function updateDatabaseUrls(oldPath: string, newUrl: string) {
  try {
    // mediaFiles 테이블에서 해당 파일의 URL을 업데이트
    const result = await db
      .update(mediaFiles)
      .set({ filePath: newUrl })
      .where(eq(mediaFiles.filePath, oldPath))
      .returning();
    
    if (result.length > 0) {
      console.log(`📊 DB 업데이트 완료: ${oldPath} -> ${newUrl}`);
    } else {
      console.log(`⚠️  DB에서 파일을 찾을 수 없음: ${oldPath}`);
    }
  } catch (error) {
    console.error(`❌ DB 업데이트 실패: ${oldPath}`, error);
  }
}

async function main() {
  console.log('🚀 Vercel Blob Storage 마이그레이션 시작');
  
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error('❌ BLOB_READ_WRITE_TOKEN 환경 변수가 설정되지 않았습니다.');
    console.log('Vercel 대시보드에서 Blob Storage를 활성화하고 토큰을 발급받으세요.');
    process.exit(1);
  }
  
  try {
    // 모든 파일 목록 가져오기
    const files = await getAllFilesToMigrate();
    console.log(`📁 총 ${files.length}개의 파일을 마이그레이션합니다.`);
    
    let successCount = 0;
    let failCount = 0;
    
    // 각 파일을 순차적으로 마이그레이션
    for (const file of files) {
      try {
        // Blob Storage에 업로드
        const blobUrl = await migrateFileToBlob(file);
        
        // 데이터베이스 URL 업데이트
        let oldPath: string;
        
        if (file.isPortfolioFile) {
          oldPath = `/uploads/portfolios/${file.fileName}`;
        } else if (file.isJinnyParkFile) {
          oldPath = `/uploads/jinnypark/life/${file.fileName}`;
        } else {
          oldPath = `/uploads/${file.fileName}`;
        }
        
        await updateDatabaseUrls(oldPath, blobUrl);
        
        successCount++;
      } catch (error) {
        console.error(`파일 마이그레이션 실패: ${file.fileName}`, error);
        failCount++;
      }
      
      // 잠시 대기 (API 레이트 리밋 방지)
      await new Promise(resolve => setTimeout(resolve, 100));
    }
    
    console.log('\n🎉 마이그레이션 완료!');
    console.log(`✅ 성공: ${successCount}개`);
    console.log(`❌ 실패: ${failCount}개`);
    
  } catch (error) {
    console.error('❌ 마이그레이션 중 오류 발생:', error);
    process.exit(1);
  }
}

// Dry run 모드 (실제 업로드 없이 테스트)
async function dryRun() {
  console.log('🧪 Dry Run 모드 - 실제 업로드 없이 테스트합니다');
  
  try {
    const files = await getAllFilesToMigrate();
    console.log(`📁 총 ${files.length}개의 파일이 마이그레이션 대상입니다:`);
    
    files.forEach((file, index) => {
      let location = 'root';
      if (file.isPortfolioFile) location = 'portfolios/';
      if (file.isJinnyParkFile) location = 'jinnypark/life/';
      
      console.log(`${index + 1}. ${file.fileName} (${location})`);
    });
    
    console.log('\n✅ Dry run 완료! 실제 마이그레이션을 위해서는 npm run migrate:blob을 실행하세요.');
    
  } catch (error) {
    console.error('❌ Dry run 중 오류 발생:', error);
  }
}

// 스크립트 실행
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--dry-run')) {
    dryRun().catch(console.error);
  } else {
    main().catch(console.error);
  }
}

export { main as migrateToBlob, dryRun };
