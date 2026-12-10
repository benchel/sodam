"use client";

import Link from "next/link"
import { usePathname } from "next/navigation";


function LoginButton() {

  const pathname = usePathname();
  console.log(pathname);

  return (
    <Link
      className="rounded-md border border-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-chartreuse-green-37 hover:bg-chartreuse-green-86"
      href="/sign-in"
    >
      로그인
    </Link>
  )
}
export default LoginButton