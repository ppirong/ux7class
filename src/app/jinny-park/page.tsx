import { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import JinnyParkClient from "./page.client";

export const metadata: Metadata = {
  title: "Jinny Park - 개발자의 삶과 이야기",
  description: "Jinny Park의 개발자로서의 여정과 삶의 이야기를 공유하는 개인 페이지입니다.",
};

export default async function JinnyParkPage() {
  // 현재 로그인한 사용자 정보 가져오기
  const user = await currentUser();

  // 로그인된 상태라면 홈으로 리다이렉트
  if (user) {
    redirect("/");
  }

  return <JinnyParkClient />;
}
