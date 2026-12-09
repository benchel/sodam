import { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";

import { LuCheck } from "react-icons/lu";
import SignUpForm from "./components/SignUpForm";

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

              <SignUpForm />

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
