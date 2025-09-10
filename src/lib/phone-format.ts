/**
 * 핸드폰 번호 포맷팅 유틸리티
 */

/**
 * 숫자만 추출하는 함수
 */
export function extractNumbers(value: string): string {
  return value.replace(/[^\d]/g, '')
}

/**
 * 핸드폰 번호를 010-0000-0000 형식으로 포맷팅
 */
export function formatPhoneNumber(value: string): string {
  // 숫자만 추출
  const numbers = extractNumbers(value)
  
  // 11자리를 초과하면 자르기
  const truncated = numbers.slice(0, 11)
  
  // 자리수에 따라 포맷팅
  if (truncated.length <= 3) {
    return truncated
  } else if (truncated.length <= 7) {
    return `${truncated.slice(0, 3)}-${truncated.slice(3)}`
  } else {
    return `${truncated.slice(0, 3)}-${truncated.slice(3, 7)}-${truncated.slice(7)}`
  }
}

/**
 * 포맷팅된 핸드폰 번호의 유효성 검사
 */
export function isValidPhoneNumber(value: string): boolean {
  const phoneRegex = /^010-\d{4}-\d{4}$/
  return phoneRegex.test(value)
}

/**
 * 입력 이벤트 핸들러에서 사용할 포맷팅 함수
 */
export function handlePhoneNumberInput(
  value: string,
  onChange: (value: string) => void
) {
  const formatted = formatPhoneNumber(value)
  onChange(formatted)
}
