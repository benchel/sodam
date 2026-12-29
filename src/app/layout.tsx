import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "./layout/Header";
import Footer from "./layout/Footer";
import ToastProvider from "./components/ToastProvider";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "SODAM | 홈",
    template: "SODAM | %s",
  },
  description: "생활화학제품과 화장품의 성분을 분석하고 비교하는 서비스, 소담",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="ko"
      className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
    >
      <body className="min-h-full flex flex-col">
        {/* 어느 화면에서나 useToast()로 알림을 띄울 수 있도록 전체를 감싼다 (Toast는 화면 상단에 고정 표시) */}
        <ToastProvider>
          <Header />
          <div className="flex min-w-0 flex-1 flex-col">{children}</div>
          <Footer />
        </ToastProvider>
      </body>
    </html>
  );
}