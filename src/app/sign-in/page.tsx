import { Metadata } from "next"
import Image from "next/image"
import Link from "next/link"
import { IoEyeOffOutline } from "react-icons/io5"
import { LuFileText, LuGitCompare, LuHeart, LuLock, LuMail } from "react-icons/lu"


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
              <form className="mt-8 space-y-5">
                <div className="space-y-2">
                  <label className=" text-sm font-semibold  text-chartreuse-green-19" htmlFor="email">이메일
                    <span className="ml-0.5 text-brand">*<span className="sr-only">(필수)</span></span>
                  </label>
                  <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 focus-within:border-brand">
                    <LuMail className="text-grey-40" size={20} />
                    <input
                      className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                      id="email"
                      type="email"
                      placeholder="sodam@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>
                <div className="space-y-2">
                  <label className="block text-sm font-semibold text-chartreuse-green-19" htmlFor="password">비밀번호<span className="ml-0.5 text-brand">*<span className="sr-only">(필수)</span></span></label>
                  <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 text-grey-17 focus-within:border-brand">
                    <LuLock className="text-grey-40" size={20} />
                    <input
                      className="w-full bg-transparent py-2.5 text-sm outline-none placeholder:text-grey-54"
                      id="password"
                      type="password"
                      placeholder="8자 이상 입력"
                      minLength={8}
                      autoComplete="current-password"
                      required/>
                      <button
                      className="text-sm text-muted hover:text-ink"
                      type="button"
                      aria-label="비밀번호 보기"
                    >
                      <IoEyeOffOutline size={20} />
                    </button>
                  </div>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <label className="flex items-center gap-2 text-chartreuse-green-19"><input className="size-4 accent-chartreuse-green-37" type="checkbox" />로그인 상태 유지</label>
                  <Link className="text-sm text-chartreuse-green-37 hover:text-ink" href="#">비밀번호 찾기</Link>
                </div>
                {/* PR 안 섞이도록 임시 추가해둔 거 나중에 수정해야 함 */}
                <button className="w-full rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white hover:bg-chartreuse-green-19 cursor-pointer" type="submit" > 로그인 </button>
              </form>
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