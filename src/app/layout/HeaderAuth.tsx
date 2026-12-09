import Link from "next/link"

function HeaderAuth() {
  return (
    <div className="flex gap-2">
          <Link
            className="rounded-md border border-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-chartreuse-green-37 hover:bg-chartreuse-green-86"
            href="/sign-in"
          >
            로그인
          </Link>

          <Link
            className="rounded-md bg-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-white hover:bg-chartreuse-green-19"
            href="/sign-up"
          >
            회원가입
          </Link>
        </div>
  )
}
export default HeaderAuth