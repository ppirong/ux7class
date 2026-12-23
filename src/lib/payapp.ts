import { createHash } from "crypto"

const PAYAPP_API_URL = "https://api.payapp.kr/oapi/v2"

export interface PayAppConfig {
  userid: string
  linkkey: string
  linkval: string
  requestkey: string
  shopname: string
}

export interface PayAppRequestResult {
  state: string
  errorMessage: string
  mulNo: string
  payUrl: string
  errno: string
}

export interface PayAppCancelResult {
  state: string
  errorMessage: string
  errno: string
}

function readRequiredEnv(name: string): string {
  const value = process.env[name]?.trim() ?? ""
  if (!value) {
    throw new Error(`${name} 환경변수가 설정되지 않았습니다.`)
  }
  return value
}

function readPayAppRequestKey(): string {
  return (
    process.env.PAYAPP_REQUESTKEY?.trim() ||
    process.env.PAYAPP_REQUEST_KEY?.trim() ||
    ""
  )
}

export function getPayAppConfig(): PayAppConfig {
  const requestkey = readPayAppRequestKey()
  if (!requestkey) {
    throw new Error("PAYAPP_REQUEST_KEY 환경변수가 설정되지 않았습니다.")
  }

  return {
    userid: readRequiredEnv("PAYAPP_USERID"),
    linkkey: readRequiredEnv("PAYAPP_LINKKEY"),
    linkval: readRequiredEnv("PAYAPP_LINKVAL"),
    requestkey,
    shopname: process.env.PAYAPP_SHOPNAME?.trim() || "UX7CLASS",
  }
}

export function isPayAppConfigured(): boolean {
  return Boolean(
    process.env.PAYAPP_USERID?.trim() &&
      process.env.PAYAPP_LINKKEY?.trim() &&
      process.env.PAYAPP_LINKVAL?.trim() &&
      readPayAppRequestKey()
  )
}

export function formatPayAppRequestDate(date: Date = new Date()): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Seoul",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hourCycle: "h23",
  }).formatToParts(date)

  const lookup = (type: Intl.DateTimeFormatPartTypes): string =>
    parts.find((part) => part.type === type)?.value ?? ""

  return `${lookup("year")}${lookup("month")}${lookup("day")}${lookup("hour")}${lookup("minute")}${lookup("second")}`
}

export function createPayAppHash(
  userid: string,
  dateValue: string,
  requestkey: string
): string {
  return createHash("sha256")
    .update(`${userid}${dateValue}${requestkey}`)
    .digest("hex")
}

function parsePayAppResponse(raw: string): Record<string, string> {
  const params = new URLSearchParams(raw)
  const parsed: Record<string, string> = {}
  params.forEach((value, key) => {
    parsed[key] = value
  })
  return parsed
}

async function postPayApp(
  payload: Record<string, string>
): Promise<Record<string, string>> {
  const body = new URLSearchParams(payload)
  const response = await fetch(PAYAPP_API_URL, {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded; charset=UTF-8",
    },
    body,
    cache: "no-store",
  })

  const text = await response.text()
  if (!response.ok) {
    return {
      state: "0",
      errorMessage: `페이앱 API 호출에 실패했습니다. (${response.status})`,
      errno: "99999",
    }
  }

  return parsePayAppResponse(text)
}

export async function requestPayAppPayment(params: {
  goodname: string
  price: number
  recvphone: string
  feedbackurl: string
  returnurl: string
  var1: string
  var2: string
  buyerid: string
}): Promise<PayAppRequestResult> {
  const config = getPayAppConfig()
  const requestdate = formatPayAppRequestDate()
  const parsed = await postPayApp({
    cmd: "payrequest",
    userid: config.userid,
    shopname: config.shopname,
    goodname: params.goodname,
    price: String(params.price),
    recvphone: params.recvphone,
    feedbackurl: params.feedbackurl,
    returnurl: params.returnurl,
    var1: params.var1,
    var2: params.var2,
    buyerid: params.buyerid,
    smsuse: "n",
    checkretry: "y",
    skip_cstpage: "y",
    openpaytype: "",
    requestdate,
    hash: createPayAppHash(config.userid, requestdate, config.requestkey),
  })

  return {
    state: parsed.state ?? "0",
    errorMessage: parsed.errorMessage ?? "",
    mulNo: parsed.mul_no ?? "",
    payUrl: parsed.payurl ?? "",
    errno: parsed.errno ?? "",
  }
}

export async function cancelPayAppPaymentRequest(params: {
  mulNo: string
  cancelmemo: string
}): Promise<PayAppCancelResult> {
  const config = getPayAppConfig()
  const requestdate = formatPayAppRequestDate()
  const parsed = await postPayApp({
    cmd: "paycancel",
    userid: config.userid,
    linkkey: config.linkkey,
    requestdate,
    hash: createPayAppHash(config.userid, requestdate, config.requestkey),
    mul_no: params.mulNo,
    cancelmemo: params.cancelmemo,
    cancelmode: "ready",
    partcancel: "0",
  })

  return {
    state: parsed.state ?? "0",
    errorMessage: parsed.errorMessage ?? "",
    errno: parsed.errno ?? "",
  }
}

export function verifyPayAppFeedback(params: {
  userid: string
  linkkey: string
  linkval: string
  responsedate: string
  hash: string
  payState: string
}): boolean {
  const config = getPayAppConfig()
  const useridMatched = params.userid === config.userid
  const linkkeyMatched = !params.linkkey || params.linkkey === config.linkkey
  const linkvalMatched = params.linkval === config.linkval

  if (!useridMatched || !linkkeyMatched || !linkvalMatched) {
    return false
  }

  const needsHash = params.payState !== "1"
  if (!needsHash) {
    return true
  }

  if (!params.responsedate || !params.hash) {
    return false
  }

  const expected = createPayAppHash(
    config.userid,
    params.responsedate,
    config.requestkey
  )
  return expected.toLowerCase() === params.hash.toLowerCase()
}

export function normalizeKoreanPhone(value: string): string | null {
  const digits = value.replace(/\D/g, "")
  const local =
    digits.startsWith("82") && digits.length >= 11 ? `0${digits.slice(2)}` : digits

  if (/^01[016789]\d{7,8}$/.test(local)) {
    return local
  }
  return null
}
