"use client";

import Link from "next/link"
import { usePathname } from "next/navigation";


function LoginButton() {

  const pathname = usePathname();
  const loginUrl = `/sign-in?next=${encodeURIComponent(pathname)}`;

  return (
    <Link
      className="rounded-md border border-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-chartreuse-green-37 hover:bg-chartreuse-green-86"
      href={loginUrl}
    >
      로그인
    </Link>
  )
}
export default LoginButton