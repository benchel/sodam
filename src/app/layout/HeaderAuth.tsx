import Link from "next/link"
import { createClient } from "@/utils/supabase/server";
import { connection } from "next/server";
import { LuLogOut, LuUserRound } from "react-icons/lu";
import Image from "next/image";

const DEFAULT_AVATARS = [
  "/images/avatars/avatar-1.svg",
  "/images/avatars/avatar-2.svg",
  "/images/avatars/avatar-3.svg",
  "/images/avatars/avatar-4.svg",
];


function getDefaultAvatar(userId: string) {
  let hash = 0;
  for (const char of userId) {
    hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
  }
  return DEFAULT_AVATARS[hash % DEFAULT_AVATARS.length];
}

async function HeaderAuth() {

  await connection();

  const supabase = await createClient();

  const { data, error } = await supabase.auth.getUser();

  console.log(data.user?.id);
  console.log(error);

  const user = data.user;
  const nickname = data.user?.user_metadata.nickname

  // TODO: 마이페이지 담당자와 프로필 이미지 저장 위치 및 데이터 키 협의 후 연동
  // const profileImage: string | undefined = data.user?.user_metadata.profile_image
  // const avatarSrc = profileImage || (user ? getDefaultAvatar(user.id) : DEFAULT_AVATARS[0])

  const avatarSrc = user ? getDefaultAvatar(user.id) : DEFAULT_AVATARS[0];

  return (
    <div className="flex gap-2">
      {user ? (
        <>
          <div className="inline-flex items-center gap-1.5 self-center mr-1 text-xs text-grey-40">
            <Image
              className="size-6 rounded-full object-cover ring-1 ring-chartreuse-green-86"
              width={24}
              height={24}
              src={avatarSrc}
              alt=""
              aria-hidden="true"
            />
            <span>
              <strong className="font-semibold text-chartreuse-green-19">{nickname}</strong>님
            </span>
          </div>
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