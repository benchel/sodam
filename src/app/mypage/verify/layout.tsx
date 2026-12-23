import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "비밀번호 확인",
  description: "회원정보 변경을 위해 현재 비밀번호를 확인합니다.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}