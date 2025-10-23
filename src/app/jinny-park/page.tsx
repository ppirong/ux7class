import { Metadata } from "next";
import { currentUser } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import JinnyParkClient from "./page.client";

export const metadata: Metadata = {
  title: "Jinny Park",
  description: "Jinny Park personal page",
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
