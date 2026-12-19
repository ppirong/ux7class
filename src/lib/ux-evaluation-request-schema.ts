import { z } from "zod"

const validatePhoneNumber = (value: string): boolean => {
  const numbers = value.replace(/[^\d]/g, "")

  if (numbers.length !== 11) {
    return false
  }

  if (!numbers.startsWith("010")) {
    return false
  }

  return true
}

const WEBSITE_HOSTNAME_PATTERN =
  /^(?:[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?\.)+[a-z]{2,}$/i

export const isWebsiteUrl = (value: string): boolean => {
  try {
    const parsed = new URL(value.trim())

    if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
      return false
    }

    return WEBSITE_HOSTNAME_PATTERN.test(parsed.hostname)
  } catch {
    return false
  }
}

export const UxEvaluationRequestSchema = z.object({
  requesterName: z.string().min(1, "요청자 이름은 필수입니다"),
  requesterPhone: z
    .string()
    .min(1, "핸드폰 번호는 필수입니다")
    .refine(validatePhoneNumber, {
      message: "올바른 핸드폰 번호를 입력해주세요 (010으로 시작하는 11자리 숫자)",
    }),
  requesterEmail: z
    .string()
    .min(1, "이메일 주소는 필수입니다")
    .email("올바른 이메일 형식이 아닙니다"),
  siteUrl: z
    .string()
    .trim()
    .min(1, "사이트 주소는 필수입니다")
    .max(500, "사이트 주소는 최대 500자까지 입력 가능합니다")
    .refine(isWebsiteUrl, {
      message: "올바른 웹 사이트 주소 형식으로 입력해주세요 (예: https://example.com)",
    }),
  signupUrl: z
    .string()
    .trim()
    .min(1, "회원가입 페이지 링크는 필수입니다")
    .max(500, "회원가입 페이지 링크는 최대 500자까지 입력 가능합니다")
    .refine(isWebsiteUrl, {
      message:
        "올바른 웹 사이트 주소 형식으로 입력해주세요 (예: https://example.com/signup)",
    }),
  loginId: z
    .string()
    .trim()
    .min(1, "로그인 ID는 필수입니다")
    .max(255, "로그인 ID는 최대 255자까지 입력 가능합니다"),
  loginPassword: z
    .string()
    .min(1, "로그인 비밀번호는 필수입니다")
    .max(255, "로그인 비밀번호는 최대 255자까지 입력 가능합니다"),
  requestNotes: z
    .string()
    .max(5000, "요청 사항은 최대 5000자까지 입력 가능합니다")
    .optional(),
})

export type UxEvaluationRequestFormData = z.infer<typeof UxEvaluationRequestSchema>
