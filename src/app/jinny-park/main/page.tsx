import { Metadata } from "next";
import JinnyParkHomeClient from "./page.client";

export const metadata: Metadata = {
  title: "Jinny Park - 메인",
  description: "Jinny Park의 활동과 성과를 masonry gallery 스타일로 소개하는 메인 페이지입니다.",
};

export default function JinnyParkHomePage() {
  return <JinnyParkHomeClient />;
}
