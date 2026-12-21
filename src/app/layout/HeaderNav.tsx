import { getUser } from "@/utils/supabase/getUser";
import Link from "next/link";
import { LuLock } from "react-icons/lu";


async function HeaderNav() {

  const user = await getUser();

  return(
    <nav
      className="hidden items-center gap-8 text-sm font-medium text-grey-17 lg:flex"
      aria-label="주 메뉴"
    >
      <Link
        className="hover:text-chartreuse-green-37"
        href="/analysis"
      >
        성분 분석
      </Link>

      <Link
        className="flex items-center gap-1 hover:text-chartreuse-green-37"
        href="/mypage/favorites"
      >
        관심 제품
        {!user && (
          <>
            <LuLock size={14} aria-hidden="true" />
            <span className="sr-only"> (로그인 필요)</span>
          </>
        )}
        
      </Link>

      <Link
        className="flex items-center gap-1 hover:text-chartreuse-green-37"
        href="/comparison"
      >
        제품 비교
        {!user && (
          <>
            <LuLock size={14} aria-hidden="true" />
            <span className="sr-only"> (로그인 필요)</span>
          </>
        )}
        
      </Link>

      <Link
        className="hover:text-chartreuse-green-37"
        href="/about"
      >
        서비스 소개
      </Link>
    </nav>
  );
}

export default HeaderNav;