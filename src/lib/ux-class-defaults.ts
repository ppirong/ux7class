export const DEFAULT_ADMIN_EMAIL = "ppirongjsp@gmail.com"

export interface DefaultCategorySeed {
  name: string
  midCategories: string[]
}

export const DEFAULT_CATEGORY_SEEDS: DefaultCategorySeed[] = [
  { name: "에슬레저", midCategories: [] },
  { name: "여성의류", midCategories: ["전체", "10대", "20대/30대", "40대/50대", "시니어"] },
  { name: "남성의류", midCategories: ["전체", "20대/30대", "40대/50대", "시니어"] },
  { name: "뷰티", midCategories: ["전체", "여성", "남성"] },
  { name: "식품", midCategories: ["전체", "신선식품", "가공식품", "건강식품"] },
  { name: "출산/아동", midCategories: ["전체", "용품", "패션", "완구"] },
  { name: "생활/주방", midCategories: ["전체", "생활용품", "주방용품", "욕실용품"] },
  { name: "가구/인테리어", midCategories: ["전체", "가구", "인테리어"] },
  { name: "가전/디지털", midCategories: ["전체", "가전", "디지털", "카메라"] },
  { name: "스포츠/레저", midCategories: ["전체", "스포츠", "레저"] },
  { name: "자동차용품", midCategories: ["전체", "타이어", "오토바이"] },
  { name: "도서/음반", midCategories: ["전체", "도서", "음반"] },
  { name: "반려동물", midCategories: ["전체", "개", "고양이"] },
]

export const GROUP_SORT_OPTIONS = [
  { value: "createdAt", label: "등록날짜(최신순)" },
  { value: "name", label: "그룹이름순(오름차순)" },
  { value: "companyCount", label: "등록회사수(내림차순)" },
] as const

export const COMPANY_SORT_OPTIONS = [
  { value: "createdAt", label: "등록날짜(최신순)" },
  { value: "name", label: "회사이름순(오름차순)" },
  { value: "uxClass", label: "UX Class(내림차순)" },
  { value: "viewCount", label: "조회수(내림차순)" },
  { value: "downloadCount", label: "다운로드수(내림차순)" },
] as const

export const PAYMENT_SORT_OPTIONS = [
  { value: "paidAt", label: "결제날짜(최신순)" },
  { value: "name", label: "회사이름순(오름차순)" },
  { value: "uxClass", label: "UX Class(내림차순)" },
] as const

export const STORY_SORT_OPTIONS = [
  { value: "createdAt", label: "등록날짜(최신순)" },
  { value: "name", label: "스토리 이름(올림차순)" },
  { value: "viewCount", label: "조회수(내림차순)" },
] as const

export type GroupSortValue = (typeof GROUP_SORT_OPTIONS)[number]["value"]
export type CompanySortValue = (typeof COMPANY_SORT_OPTIONS)[number]["value"]
export type PaymentSortValue = (typeof PAYMENT_SORT_OPTIONS)[number]["value"]
export type StorySortValue = (typeof STORY_SORT_OPTIONS)[number]["value"]

export const DEFAULT_COMPANY_SORT: CompanySortValue = "uxClass"

export function parseCompanySort(value: string | undefined): CompanySortValue {
  if (
    value === "name" ||
    value === "uxClass" ||
    value === "viewCount" ||
    value === "downloadCount" ||
    value === "createdAt"
  ) {
    return value
  }
  return DEFAULT_COMPANY_SORT
}

export function parseStorySort(value: string | undefined): StorySortValue {
  if (value === "name" || value === "viewCount" || value === "createdAt") {
    return value
  }
  return "createdAt"
}

export const UX_CLASS_OPTIONS = [1, 2, 3, 4, 5, 6, 7] as const
export const UX_CLASS_NONE_VALUE = "none"

export function hasUxClass(uxClass: number | null | undefined): uxClass is number {
  return uxClass !== null && uxClass !== undefined && uxClass >= 1
}

export function formatUxClassLabel(uxClass: number | null | undefined): string {
  if (!hasUxClass(uxClass)) {
    return "선택 안함"
  }
  return `${uxClass} Class`
}
