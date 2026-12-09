import Link from "next/link"
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";
import { LuLogOut, LuUserRound } from "react-icons/lu";

async function HeaderAuth() {

  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  console.log(data.user?.id);
  console.log(error);

  const user = data.user;

  return (
    <div className="flex gap-2">
      {user ? (
        <>
          <Link
            className="inline-flex items-center gap-2 rounded-md border border-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-chartreuse-green-37 hover:bg-chartreuse-green-86"
            href="/mypage"
          >
            <LuUserRound size={14} aria-hidden="true" />
            마이페이지
          </Link>

          <button
            className="inline-flex items-center gap-2 rounded-md bg-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-white hover:bg-chartreuse-green-19 cursor-pointer"
            type="button"
          >
            <LuLogOut size={14} aria-hidden="true" />
            로그아웃
          </button>
        </>
      ) : (
        <>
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
        </>
      )}
    </div>
  )
}
export default HeaderAuth