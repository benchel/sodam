import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { IoEyeOffOutline } from "react-icons/io5";
import { LuCheck, LuChevronRight, LuUser, LuLock, LuMail } from "react-icons/lu";

export const metadata: Metadata = {
  title: "SODAM | SIGN-UP",
};

function Page() {
  return (
    <>
      <main className="flex flex-1 items-center justify-center py-14 bg-white">
        <section
          className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] grid-cols-[5fr_6fr] border border-chartreuse-green-85"
          aria-label="회원가입"
        >
          <aside className="flex flex-col gap-6 bg-chartreuse-green-86 p-10">
            <div className="flex h-10 w-32 items-center justify-start text-3xl text-muted">
              <Image
                width={150}
                height={70}
                src="/images/sodam-logo.svg"
                alt="소담 로고"
              />
            </div>

            <h2 className="text-xl font-bold leading-snug text-grey-17">
              소중한 성분과 경험,
              <br />
              이제 소담에 담아 두세요.
            </h2>

            <ul className="space-y-3 text-sm text-grey-17">
              <li className="flex items-center gap-2.5">
                <LuCheck
                  size={20}
                  className="text-chartreuse-green-37"
                  aria-hidden="true"
                />
                가입은 무료예요.
              </li>

              <li className="flex items-center gap-2.5">
                <LuCheck
                  size={20}
                  className="text-chartreuse-green-37"
                  aria-hidden="true"
                />
                분석은 로그인 없이도 가능해요.
              </li>

              <li className="flex items-center gap-2.5">
                <LuCheck
                  size={20}
                  className="text-chartreuse-green-37"
                  aria-hidden="true"
                />
                기록은 나만 볼 수 있어요.
              </li>
            </ul>

            <div className="mt-auto flex items-center justify-end rounded-lg">
              <Image
                width={100}
                height={100}
                src="/images/char_main_hero.png"
                alt=""
                aria-hidden="true"
              />
            </div>
          </aside>

          <article className="flex items-center p-10">
            <div className="w-full">
              <h1 className="text-xl font-bold text-grey-17">회원가입</h1>

              <p className="mt-2 text-xs text-grey-39">
                소담과 함께 나만의 성분 기록을 시작해 보세요.
                <span className="ml-1 text-red-51">*</span> 필수 입력
              </p>

              <form className="mt-8 space-y-5">
                <div className="space-y-2">
                  <label
                    htmlFor="nickname"
                    className="block text-sm font-semibold text-chartreuse-green-19"
                  >
                    닉네임
                    <span className="ml-0.5 text-red-51" aria-hidden="true">*</span>
                  </label>

                  <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 focus-within:border-chartreuse-green-37">
                    <LuUser
                      className="text-grey-40"
                      size={20}
                      aria-hidden="true"
                    />

                    <input
                      className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                      id="nickname"
                      name="nickname"
                      type="text"
                      placeholder="닉네임 (2~12자)"
                      minLength={2}
                      maxLength={12}
                      autoComplete="nickname"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    htmlFor="email"
                    className="block text-sm font-semibold text-chartreuse-green-19"
                  >
                    이메일
                    <span className="ml-0.5 text-red-51" aria-hidden="true">*</span>
                  </label>

                  <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 focus-within:border-chartreuse-green-37">
                    <LuMail
                      className="text-grey-40"
                      size={20}
                      aria-hidden="true"
                    />

                    <input
                      className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                      id="email"
                      name="email"
                      type="email"
                      placeholder="sodam@example.com"
                      autoComplete="email"
                      required
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <label
                    className="block text-sm font-semibold text-chartreuse-green-19"
                    htmlFor="password"
                  >
                    비밀번호
                    <span className="ml-0.5 text-red-51" aria-hidden="true">*</span>
                  </label>

                  <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 focus-within:border-chartreuse-green-37">
                    <LuLock
                      className="text-grey-40"
                      size={20}
                      aria-hidden="true"
                    />

                    <input
                      className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                      id="password"
                      name="password"
                      type="password"
                      placeholder="영문·숫자 포함 8자 이상"
                      minLength={8}
                      autoComplete="new-password"
                      aria-describedby="password-help"
                      required
                    />

                    <button
                      className="text-sm text-grey-40 hover:text-grey-17"
                      type="button"
                      aria-label="비밀번호 보기"
                    >
                      <IoEyeOffOutline size={20} aria-hidden="true" />
                    </button>
                  </div>

                  <p id="password-help" className="text-xs text-grey-39">
                    영문과 숫자를 포함해 8자 이상
                  </p>
                </div>

                <div className="space-y-2">
                  <label htmlFor="confirmPassword"
                    className="block text-sm font-semibold text-chartreuse-green-19"
                  >
                    비밀번호 확인
                    <span className="ml-0.5 text-red-51" aria-hidden="true">*</span>
                  </label>

                  <div className="flex items-center gap-2 rounded-md border border-grey-53 px-3 focus-within:border-chartreuse-green-37">
                    <LuLock
                      className="text-grey-40" size={20} aria-hidden="true"
                    />

                    <input
                      className="w-full bg-transparent py-2.5 text-sm outline-none text-grey-17 placeholder:text-grey-54"
                      id="confirmPassword"
                      name="confirmPassword"
                      type="password"
                      placeholder="비밀번호 다시 입력"
                      minLength={8}
                      autoComplete="new-password"
                      required
                    />

                    <button type="button"
                      className="text-sm text-grey-40 hover:text-grey-17"
                      aria-label="비밀번호 확인 입력값 보기"
                    >
                      <IoEyeOffOutline size={20} aria-hidden="true" />
                    </button>
                  </div>
                </div>

                <fieldset className="space-y-3 rounded-md border border-chartreuse-green-85 p-3">
                  <legend className="sr-only">약관 동의</legend>

                  <label className="flex items-center gap-2 text-sm font-semibold text-grey-17">
                    <input
                      type="checkbox"
                      className="size-4 accent-chartreuse-green-37"
                    />
                    전체 동의하기
                  </label>

                  <hr className="border-chartreuse-green-85" />

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-grey-17">
                      <input
                        type="checkbox"
                        name="terms"
                        className="size-4 accent-chartreuse-green-37"
                        required
                      />
                      이용약관 동의 (필수)
                    </label>

                    <button
                      type="button"
                      className="text-grey-39"
                      aria-label="이용약관 상세 보기"
                    >
                      <LuChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-grey-17">
                      <input
                        type="checkbox"
                        name="privacy"
                        className="size-4 accent-chartreuse-green-37"
                        required
                      />
                      개인정보 수집 및 이용 동의 (필수)
                    </label>

                    <button
                      type="button"
                      className="text-grey-39"
                      aria-label="개인정보 수집 및 이용 약관 상세 보기"
                    >
                      <LuChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>

                  <div className="flex items-center justify-between">
                    <label className="flex items-center gap-2 text-xs text-grey-17">
                      <input
                        type="checkbox"
                        name="marketing"
                        className="size-4 accent-chartreuse-green-37"
                      />
                      마케팅 정보 수신 동의 (선택)
                    </label>

                    <button
                      type="button"
                      className="text-grey-39"
                      aria-label="마케팅 정보 수신 약관 상세 보기"
                    >
                      <LuChevronRight size={16} aria-hidden="true" />
                    </button>
                  </div>
                </fieldset>

                <button
                  className="w-full rounded-md bg-chartreuse-green-37 py-3 text-base font-semibold text-white hover:bg-chartreuse-green-19 cursor-pointer"
                  type="submit"
                >
                  회원가입
                </button>
              </form>

              <p className="mt-8 text-center text-xs text-grey-39">
                이미 계정이 있으신가요? &nbsp;
                <Link
                  className="font-semibold text-chartreuse-green-37 underline underline-offset-2"
                  href="/sign-in"
                >
                  로그인
                </Link>
              </p>
            </div>
          </article>
        </section>
      </main>
    </>
  );
}

export default Page;
