// .env 파일을 가장 먼저 로드
import { config } from 'dotenv';
config({ path: '.env' });

import { put } from '@vercel/blob';
import { readFile, readdir, stat } from 'fs/promises';
import { join } from 'path';

interface JinnyParkMainFile {
  localPath: string;
  fileName: string;
}

async function getJinnyParkMainFiles(): Promise<JinnyParkMainFile[]> {
  const files: JinnyParkMainFile[] = [];
  const jinnyParkMainDir = join(process.cwd(), 'public', 'uploads', 'jinnypark', 'main');
  
  try {
    const jinnyParkMainFiles = await readdir(jinnyParkMainDir);
    for (const file of jinnyParkMainFiles) {
      const filePath = join(jinnyParkMainDir, file);
      const stats = await stat(filePath);
      
      if (stats.isFile()) {
        files.push({
          localPath: filePath,
          fileName: file
        });
      }
    }
  } catch (error) {
    console.error('jinnypark/main 디렉토리를 읽는 중 오류 발생:', error);
    throw error;
  }
  
  return files;
}

async function migrateFileToBlob(file: JinnyParkMainFile): Promise<string> {
  try {
    console.log(`마이그레이션 시작: ${file.fileName}`);
    
    // 파일 읽기
    const fileBuffer = await readFile(file.localPath);
    
    // Blob Storage에 업로드
    const contentType = getContentType(file.fileName);
    const blobPath = `jinnypark/main/${file.fileName}`;
    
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
    default:
      return 'application/octet-stream';
  }
}

async function main() {
  console.log('🚀 Jinny Park Main 이미지 Vercel Blob Storage 마이그레이션 시작');
  
  if (!process.env.BLOB_READ_WRITE_TOKEN) {
    console.error('❌ BLOB_READ_WRITE_TOKEN 환경 변수가 설정되지 않았습니다.');
    console.log('Vercel 대시보드에서 Blob Storage를 활성화하고 토큰을 발급받으세요.');
    process.exit(1);
  }
  
  try {
    // 모든 파일 목록 가져오기
    const files = await getJinnyParkMainFiles();
    console.log(`📁 총 ${files.length}개의 Jinny Park Main 이미지를 마이그레이션합니다.`);
    
    let successCount = 0;
    let failCount = 0;
    const blobUrls: { [fileName: string]: string } = {};
    
    // 각 파일을 순차적으로 마이그레이션
    for (const file of files) {
      try {
        // Blob Storage에 업로드
        const blobUrl = await migrateFileToBlob(file);
        blobUrls[file.fileName] = blobUrl;
        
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
    
    // 결과 URL 출력
    console.log('\n📋 업로드된 파일 URL 목록:');
    Object.entries(blobUrls).forEach(([fileName, url]) => {
      console.log(`${fileName}: ${url}`);
    });
    
  } catch (error) {
    console.error('❌ 마이그레이션 중 오류 발생:', error);
    process.exit(1);
  }
}

// Dry run 모드 (실제 업로드 없이 테스트)
async function dryRun() {
  console.log('🧪 Dry Run 모드 - 실제 업로드 없이 테스트합니다');
  
  try {
    const files = await getJinnyParkMainFiles();
    console.log(`📁 총 ${files.length}개의 Jinny Park Main 이미지가 마이그레이션 대상입니다:`);
    
    files.forEach((file, index) => {
      console.log(`${index + 1}. ${file.fileName}`);
    });
    
    console.log('\n✅ Dry run 완료! 실제 마이그레이션을 위해서는 --migrate 옵션을 사용하세요.');
    
  } catch (error) {
    console.error('❌ Dry run 중 오류 발생:', error);
  }
}

// 스크립트 실행
if (require.main === module) {
  const args = process.argv.slice(2);
  
  if (args.includes('--migrate')) {
    main().catch(console.error);
  } else {
    dryRun().catch(console.error);
  }
}

export { main as migrateJinnyParkMainToBlob, dryRun };
