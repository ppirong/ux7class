import { NextResponse } from "next/server"

export const runtime = "nodejs"

function buildReturnHtml(): string {
  return `<!DOCTYPE html>
<html lang="ko">
  <head>
    <meta charset="utf-8" />
    <title>결제 완료</title>
  </head>
  <body>
    <p>결제 창을 닫는 중입니다.</p>
    <script>
      (function () {
        try {
          if (window.opener && !window.opener.closed) {
            window.opener.postMessage({ type: "payapp-return" }, window.location.origin);
          }
        } catch (error) {}
        window.close();
      })();
    </script>
  </body>
</html>`
}

function htmlResponse(): NextResponse {
  return new NextResponse(buildReturnHtml(), {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  })
}

export async function GET(): Promise<NextResponse> {
  return htmlResponse()
}

export async function POST(): Promise<NextResponse> {
  return htmlResponse()
}
