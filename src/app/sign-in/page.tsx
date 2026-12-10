import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { LuFileText, LuGitCompare, LuHeart } from "react-icons/lu"
import LoginForm from "./LoginForm"
import { Suspense } from "react"


export const metadata: Metadata = {
  title: 'SODAM | LOGIN'
}

function Page() {
  return (
    <>
      <main className="flex flex-1 items-center justify-center py-14 bg-white">
        <section className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] grid-cols-[5fr_6fr]
          border border-chartreuse-green-85" aria-label="로그인">

          <aside className="flex flex-col gap-6 bg-chartreuse-green-86 p-10">
            <h1 className="flex h-10 w-32 items-center justify-start text-3xl text-muted">
              <Image width={200} height={70} src="/images/sodam-logo.svg" alt="소담 영어 타이포 로고"/>
            </h1>
            <h2 className="text-xl font-bold leading-snug text-grey-17">다시 만나 반가워요.<br />기록을 이어가 볼까요?</h2>
            <ul className="space-y-3 text-sm text-ink/80">
              <li className="flex items-center gap-2.5 text-grey-17"><LuHeart size={20} className="text-muted text-chartreuse-green-37" />저장한 관심 제품 확인</li>
              <li className="flex items-center gap-2.5 text-grey-17"><LuFileText size={20} className="text-muted text-chartreuse-green-37" />성분별 나의 메모</li>
              <li className="flex items-center gap-2.5 text-grey-17"><LuGitCompare size={20} className="text-muted text-chartreuse-green-37" />새 제품과 성분 비교</li>
            </ul>
            <div
              className=" w-auto flex items-center justify-end rounded-lg text-[11px] text-muted">
              <Image width={100} height={100} src="/images/char_main_hero.png" alt="소담 대표 태릭터 안경을 쓰고 있는 토끼"/>
            </div>
          </aside>

          <article className="flex items-center p-10">
            <div className="w-full">
              <h2 className="text-xl font-bold text-grey-17">로그인</h2>
              <p className="mt-2 text-xs text-muted  text-grey-39">
                이메일로 로그인하고 나만의 성분 기록을 이어가세요.
              </p>
              <Suspense fallback={null}>
                <LoginForm></LoginForm>
              </Suspense>
              <p className="mt-8 text-center text-xs text-grey-39">
                아직 회원이 아니신가요? &nbsp;<Link className="font-semibold text-chartreuse-green-37 underline underline-offset-2" href="#">회원가입</Link>
              </p>
            </div>
          </article>
        </section>
      </main>
    </>
  )
}
export default Page