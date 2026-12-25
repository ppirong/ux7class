import { 
  integer, 
  pgTable, 
  varchar, 
  text, 
  numeric, 
  boolean, 
  json,
  unique,
} from "drizzle-orm/pg-core";
import { kstNow, kstTimestamp as timestamp } from "./kst-timestamp-column";

// 시공업체 테이블
export const contractors = pgTable("contractors", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull().unique(), // Clerk user ID
  businessName: varchar({ length: 255 }).notNull(),
  description: text(),
  serviceDetails: text(), // 서비스 상세설명
  experienceDetails: text(), // 상세 경력 정보
  location: varchar({ length: 255 }).notNull(),
  serviceRadius: integer().default(50), // 이동가능 거리 (km)
  phone: varchar({ length: 20 }),
  totalExperience: integer(), // 총 경력 (년)
  employeeCount: integer().default(1),
  contactHours: varchar({ length: 100 }), // 연락 가능 시간
  
  // 인증 및 자격
  isVerified: boolean().default(false), // 본인인증
  hasBusinessLicense: boolean().default(false), // 사업자등록증
  hasSumgoPayVerification: boolean().default(false), // 숨고페이 인증
  isRocketResponse: boolean().default(false), // 로켓응답
  
  // 통계
  totalJobs: integer().default(0), // 총 고용 횟수
  averageRating: numeric({ precision: 3, scale: 2 }).default('0.00'),
  totalReviews: integer().default(0),
  responseTimeHours: integer().default(24), // 평균 응답 시간
  completionRate: integer().default(0), // 완료율 (%)
  rehireRate: integer().default(0), // 재고용률 (%)
  
  // 결제 설정
  acceptsCard: boolean().default(false),
  acceptsTransfer: boolean().default(false),
  acceptsCash: boolean().default(false),
  acceptsSumgoPay: boolean().default(false),
  canIssueTaxInvoice: boolean().default(false),
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 견적 요청서 테이블
export const quoteRequests = pgTable("quote_requests", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }), // 요청 고객 Clerk ID (비회원인 경우 null)
  
  // 요청자 정보
  requesterName: varchar({ length: 100 }).notNull(),
  requesterPhone: varchar({ length: 20 }).notNull(),
  requesterEmail: varchar({ length: 255 }).notNull(),
  
  // 공사 정보
  projectName: varchar({ length: 100 }).notNull(), // 공사명
  siteLocation: varchar({ length: 100 }).notNull(), // 현장 위치
  constructionPeriod: varchar({ length: 100 }).notNull(), // 공사 기간
  constructionScope: text().notNull(), // 시공 범위 (최대 500자)
  constructionVolume: text().notNull(), // 공사 물량 (최대 500자)
  insulationMaterial: text(), // 시공 단열재 (선택, 최대 500자)
  specialRequirements: text(), // 시공 요청사항 (선택, 최대 500자)
  
  status: varchar({ length: 50 }).default('active'), // active, closed, cancelled
  viewCount: integer().default(0),
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 견적서 테이블
export const quotes = pgTable("quotes", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractorId: integer().notNull().references(() => contractors.id),
  quoteRequestId: integer().references(() => quoteRequests.id), // null이면 직접 요청
  customerClerkUserId: varchar({ length: 255 }).notNull(), // 고객 Clerk ID
  
  title: varchar({ length: 255 }).notNull(),
  description: text().notNull(),
  totalAmount: numeric({ precision: 10, scale: 2 }).notNull(),
  
  // 세부 비용
  materialCost: numeric({ precision: 10, scale: 2 }),
  laborCost: numeric({ precision: 10, scale: 2 }),
  additionalCost: numeric({ precision: 10, scale: 2 }),
  
  // 일정
  estimatedDuration: integer(), // 예상 소요 일수
  startDate: timestamp(),
  endDate: timestamp(),
  
  // 보증 및 A/S
  warrantyPeriod: integer().default(24), // 보증 기간 (개월)
  warrantyDescription: text(),
  
  status: varchar({ length: 50 }).default('sent'), // sent, viewed, accepted, rejected, expired
  validUntil: timestamp(), // 견적 유효 기간
  
  // 추가 정보
  specialTerms: text(), // 특별 조건
  attachments: json(), // 첨부파일 URL 배열
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 포트폴리오 테이블
export const portfolios = pgTable("portfolios", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractorId: integer().notNull().references(() => contractors.id),
  
  title: varchar({ length: 255 }).notNull(),
  description: text(),
  serviceType: varchar({ length: 100 }).notNull(),
  projectDuration: integer(), // 프로젝트 소요 일수
  projectCost: integer(), // 계약 금액 (정수, 원 단위)
  projectYear: integer(), // 작업 연도
  location: varchar({ length: 255 }),
  
  // 미디어
  images: json(), // 이미지 URL 배열
  videos: json(), // 비디오 URL 배열
  
  // 고객 피드백
  customerSatisfaction: integer(), // 1-5 만족도
  customerTestimonial: text(),
  
  isPublic: boolean().default(true),
  featuredOrder: integer().default(0), // 순서 (높을수록 먼저 노출)
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 리뷰 테이블
export const reviews = pgTable("reviews", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractorId: integer().notNull().references(() => contractors.id),
  customerClerkUserId: varchar({ length: 255 }).notNull(),
  contractId: integer(), // 계약과 연결 (optional)
  
  rating: numeric({ precision: 3, scale: 2 }).notNull(), // 1.00 - 5.00
  title: varchar({ length: 255 }),
  content: text().notNull(),
  
  // 세부 평가 항목
  qualityRating: integer(), // 결과물 완성도 1-5
  priceRating: integer(), // 가격 대비 만족도 1-5
  timelinessRating: integer(), // 약속 시간 준수 1-5
  communicationRating: integer(), // 응대 친절도 1-5
  
  // 추천 태그
  recommendationTags: json(), // ["결과물 완성도가 높아요", "가격 대비 만족스러워요"] 등
  
  // 미디어
  photos: json(), // 리뷰 사진 URL 배열
  
  // 거래 인증
  isVerifiedPurchase: boolean().default(false), // 숨고페이 거래 인증
  serviceType: varchar({ length: 100 }),
  
  // 상호작용
  helpfulCount: integer().default(0), // "도움돼요" 개수
  
  // 응답
  contractorReply: text(), // 업체 답글
  contractorReplyDate: timestamp(),
  
  isPublic: boolean().default(true),
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 계약 테이블
export const contracts = pgTable("contracts", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  quoteId: integer().notNull().references(() => quotes.id),
  contractorId: integer().notNull().references(() => contractors.id),
  customerClerkUserId: varchar({ length: 255 }).notNull(),
  
  contractNumber: varchar({ length: 100 }).notNull().unique(),
  totalAmount: numeric({ precision: 10, scale: 2 }).notNull(),
  
  // 일정
  startDate: timestamp().notNull(),
  endDate: timestamp().notNull(),
  actualStartDate: timestamp(),
  actualEndDate: timestamp(),
  
  // 결제 정보
  paymentMethod: varchar({ length: 50 }).notNull(),
  paymentStatus: varchar({ length: 50 }).default('pending'), // pending, paid, partial, refunded
  
  // 계약 상태
  status: varchar({ length: 50 }).default('active'), // active, completed, cancelled
  completionPercentage: integer().default(0),
  
  // 특별 조건
  terms: text(),
  warrantyPeriod: integer().default(24), // 보증 기간 (개월)
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 수수료 테이블
export const commissions = pgTable("commissions", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractId: integer().notNull().references(() => contracts.id),
  contractorId: integer().notNull().references(() => contractors.id),
  
  contractAmount: numeric({ precision: 10, scale: 2 }).notNull(),
  commissionRate: numeric({ precision: 5, scale: 4 }).default('0.1500'), // 15%
  commissionAmount: numeric({ precision: 10, scale: 2 }).notNull(),
  
  status: varchar({ length: 50 }).default('pending'), // pending, paid, waived
  dueDate: timestamp().notNull(),
  paidDate: timestamp(),
  
  paymentMethod: varchar({ length: 50 }),
  transactionId: varchar({ length: 255 }),
  
  notes: text(),
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// Q&A 테이블
export const qaItems = pgTable("qa_items", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractorId: integer().notNull().references(() => contractors.id),
  
  question: text().notNull(),
  answer: text().notNull(),
  category: varchar({ length: 100 }), // 절차, 서비스, 견적, 완료사례, A/S 등
  
  displayOrder: integer().default(0), // 표시 순서
  isPublic: boolean().default(true),
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 미디어 파일 테이블
export const mediaFiles = pgTable("media_files", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractorId: integer().notNull().references(() => contractors.id),
  
  originalFileName: varchar({ length: 255 }).notNull(),
  fileName: varchar({ length: 255 }).notNull(), // 서버에 저장된 파일명
  filePath: varchar({ length: 500 }).notNull(), // 파일 경로
  fileSize: integer().notNull(), // 파일 크기 (bytes)
  mimeType: varchar({ length: 100 }).notNull(), // MIME type
  
  type: varchar({ length: 20 }).notNull(), // 'image' or 'video'
  category: varchar({ length: 50 }).default('gallery'), // portfolio, gallery, etc.
  
  // 메타데이터
  width: integer(), // 이미지/비디오 너비
  height: integer(), // 이미지/비디오 높이
  duration: integer(), // 비디오 길이 (초)
  
  // 썸네일 (비디오용)
  thumbnailPath: varchar({ length: 500 }),
  
  description: text(), // 설명
  tags: json(), // 태그 배열
  
  isPublic: boolean().default(true),
  displayOrder: integer().default(0), // 표시 순서
  
  // 포트폴리오 연결 (optional)
  portfolioId: integer().references(() => portfolios.id),
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 알림 테이블
export const notifications = pgTable("notifications", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  recipientClerkUserId: varchar({ length: 255 }).notNull(),
  
  type: varchar({ length: 100 }).notNull(), // quote_received, contract_signed, review_posted 등
  title: varchar({ length: 255 }).notNull(),
  message: text().notNull(),
  
  relatedId: integer(), // 관련 레코드 ID (견적, 계약 등)
  relatedType: varchar({ length: 100 }), // quote, contract, review 등
  
  isRead: boolean().default(false),
  readAt: timestamp(),
  
  createdAt: timestamp().notNull().default(kstNow),
});

// 시공실적 테이블
export const constructionRecords = pgTable("construction_records", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  contractorId: integer().notNull().references(() => contractors.id),
  
  constructionYear: integer().notNull(), // 시공연도
  siteName: varchar({ length: 500 }).notNull(), // 시공현장명
  scope: varchar({ length: 500 }).notNull(), // 시공범위
  
  displayOrder: integer().default(0), // 표시 순서
  
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX Class 관리자 테이블
export const admins = pgTable("admins", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  email: varchar({ length: 255 }).notNull().unique(),
  clerkUserId: varchar({ length: 255 }),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX Class 대 카테고리
export const majorCategories = pgTable("major_categories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 100 }).notNull().unique(),
  sortOrder: integer().notNull().default(0),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX Class 중 카테고리
export const midCategories = pgTable("mid_categories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  majorCategoryId: integer().notNull().references(() => majorCategories.id),
  name: varchar({ length: 100 }).notNull(),
  sortOrder: integer().notNull().default(0),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX Class 그룹
export const uxGroups = pgTable("ux_groups", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  name: varchar({ length: 255 }).notNull(),
  majorCategoryId: integer().notNull().references(() => majorCategories.id),
  midCategoryId: integer().references(() => midCategories.id),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX Class 회사
export const uxCompanies = pgTable("ux_companies", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  groupId: integer().notNull().references(() => uxGroups.id),
  uxClass: integer(),
  name: varchar({ length: 255 }).notNull(),
  ecommerceHomeUrl: varchar({ length: 500 }).notNull(),
  signupUrl: varchar({ length: 500 }).notNull(),
  loginId: varchar({ length: 255 }).notNull(),
  loginPassword: varchar({ length: 255 }).notNull(),
  uxSummaryFileUrl: varchar({ length: 1000 }),
  uxSummaryFileName: varchar({ length: 255 }),
  uxDetailFileUrl: varchar({ length: 1000 }),
  uxDetailFileName: varchar({ length: 255 }),
  uxImprovementFileUrl: varchar({ length: 1000 }),
  uxImprovementFileName: varchar({ length: 255 }),
  downloadPrice: integer().notNull().default(0),
  improvementDownloadPrice: integer().notNull().default(0),
  isPublic: boolean().notNull().default(false),
  showOnHomepage: boolean().notNull().default(false),
  viewCount: integer().notNull().default(0),
  downloadCount: integer().notNull().default(0),
  summaryDownloadCount: integer().notNull().default(0),
  detailDownloadCount: integer().notNull().default(0),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX Class 결제 내역
export const uxPayments = pgTable("ux_payments", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull(),
  userName: varchar({ length: 255 }).notNull().default(""),
  companyId: integer().notNull().references(() => uxCompanies.id),
  amount: integer().notNull(),
  status: varchar({ length: 50 }).notNull().default("requested"),
  reportType: varchar({ length: 50 }).notNull().default("detail"),
  payappMulNo: varchar({ length: 50 }),
  payappPayUrl: varchar({ length: 1000 }),
  payState: integer(),
  failReason: text(),
  recvPhone: varchar({ length: 20 }),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
  paidAt: timestamp(),
  abortedAt: timestamp(),
});

// UX Class 결제 과정 이벤트 (요청/중단/성공)
export const uxPaymentEvents = pgTable("ux_payment_events", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  paymentId: integer().notNull().references(() => uxPayments.id),
  clerkUserId: varchar({ length: 255 }).notNull(),
  userName: varchar({ length: 255 }).notNull(),
  eventType: varchar({ length: 50 }).notNull(),
  amount: integer().notNull(),
  failReason: text(),
  createdAt: timestamp().notNull().default(kstNow),
});

// UX 평가 요청 테이블
export const uxEvaluationRequests = pgTable("ux_evaluation_requests", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull(),
  requesterName: varchar({ length: 100 }).notNull(),
  requesterPhone: varchar({ length: 20 }).notNull(),
  requesterEmail: varchar({ length: 255 }).notNull(),
  siteUrl: varchar({ length: 500 }).notNull(),
  signupUrl: varchar({ length: 500 }).notNull(),
  loginId: varchar({ length: 255 }).notNull(),
  loginPassword: varchar({ length: 255 }).notNull(),
  requestNotes: text(),
  status: varchar({ length: 50 }).notNull().default("pending_payment"),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 로그인 사용자의 UX 평가 보고서 방문 기록
export const uxMemberCompanyVisits = pgTable("ux_member_company_visits", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull(),
  companyId: integer().notNull().references(() => uxCompanies.id),
  visitCount: integer().notNull().default(1),
  lastVisitedAt: timestamp().notNull().default(kstNow),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
}, (table) => [
  unique("ux_member_company_visits_clerkUserId_companyId_unique").on(
    table.clerkUserId,
    table.companyId
  ),
]);

// 로그인 사용자의 UX 평가 보고서 다운로드 기록 (사용자·보고서별 1회)
export const uxMemberReportDownloads = pgTable("ux_member_report_downloads", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull(),
  companyId: integer().notNull().references(() => uxCompanies.id),
  reportType: varchar({ length: 50 }).notNull(),
  detailReportId: integer().notNull().default(0),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
}, (table) => [
  unique("ux_member_report_downloads_user_report_unique").on(
    table.clerkUserId,
    table.companyId,
    table.reportType,
    table.detailReportId
  ),
]);

// UX Class 회사의 상세 보고서 (여러 개 등록 가능)
export const uxCompanyDetailReports = pgTable("ux_company_detail_reports", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  companyId: integer().notNull().references(() => uxCompanies.id),
  reportName: varchar({ length: 255 }).notNull(),
  fileUrl: varchar({ length: 1000 }).notNull(),
  fileName: varchar({ length: 255 }),
  fileSize: integer(),
  sortOrder: integer().notNull().default(0),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 로그인 사용자의 홈 페이지 필터·정렬 설정
export const uxMemberHomepagePreferences = pgTable("ux_member_homepage_preferences", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull().unique(),
  majorCategoryId: integer().references(() => majorCategories.id),
  midCategoryId: integer().references(() => midCategories.id),
  sort: varchar({ length: 50 }).notNull().default("uxClass"),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// UX 평가 스토리
export const uxEvaluationStories = pgTable("ux_evaluation_stories", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  title: varchar({ length: 255 }).notNull(),
  content: text().notNull(),
  majorCategoryId: integer().references(() => majorCategories.id),
  midCategoryId: integer().references(() => midCategories.id),
  viewCount: integer().notNull().default(0),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});

// 로그인 사용자의 UX 평가 스토리 필터·정렬 설정
export const uxMemberStoryPreferences = pgTable("ux_member_story_preferences", {
  id: integer().primaryKey().generatedAlwaysAsIdentity(),
  clerkUserId: varchar({ length: 255 }).notNull().unique(),
  majorCategoryId: integer().references(() => majorCategories.id),
  midCategoryId: integer().references(() => midCategories.id),
  sort: varchar({ length: 50 }).notNull().default("createdAt"),
  createdAt: timestamp().notNull().default(kstNow),
  updatedAt: timestamp().notNull().default(kstNow),
});