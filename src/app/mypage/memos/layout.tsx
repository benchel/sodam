import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "성분 메모",
  description: "작성한 성분 메모를 확인하고 관리할 수 있습니다.",
};

export default function Layout({ children }: { children: React.ReactNode }) {
  return children;
}