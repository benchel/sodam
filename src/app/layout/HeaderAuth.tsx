
import { getUser } from "@/utils/supabase/getUser";
import Image from "next/image";
import Link from "next/link";
import { LuUserRound } from "react-icons/lu";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";
import MobileHeaderMenu from "./MobileHeaderMenu";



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
  const user = await getUser();
  const nickname = user?.user_metadata.nickname

  const profileImage: string | undefined = user?.user_metadata.profile_image ?? undefined;
  const avatarSrc = profileImage || (user ? getDefaultAvatar(user.id) : DEFAULT_AVATARS[0]);

  return (
    <>
      <div className="hidden gap-2 lg:flex">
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

            <LogoutButton></LogoutButton>
          </>
        ) : (
          <>
            <LoginButton></LoginButton>

            <Link
              className="rounded-md bg-chartreuse-green-37 px-3 py-1.5 text-xs font-medium text-white hover:bg-chartreuse-green-19"
              href="/sign-up"
            >
              회원가입
            </Link>
          </>
        )}
      </div>
      <MobileHeaderMenu
        signedIn={!!user}
        nickname={typeof nickname === "string" ? nickname : ""}
        avatarSrc={avatarSrc}
        loginButton={<LoginButton />}
        logoutButton={<LogoutButton />}
      />
    </>
  )
}
export default HeaderAuth