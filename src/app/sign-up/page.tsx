import { Metadata } from "next";
import Image from "next/image";

import { LuCheck } from "react-icons/lu";
import SignUpForm from "./components/SignUpForm";

export const metadata: Metadata = {
  title: "회원가입",
  description: "소담에 가입하고 관심 제품과 성분 메모를 관리할 수 있습니다.",
};

function Page() {
  return (
    <>
      <main className="flex flex-1 items-start justify-center py-4 md:py-14 bg-white">
        <section
          className="grid w-full max-w-4xl overflow-hidden rounded-2xl bg-white shadow-[0_8px_30px_rgba(0,0,0,0.06)] grid-cols-1 md:grid-cols-[5fr_6fr] border border-chartreuse-green-85"
          aria-label="회원가입"
        >
          <aside className="flex flex-col gap-2 bg-chartreuse-green-86 px-6 py-4 md:gap-6 md:p-10">
            <div className="hidden h-10 w-32 items-center justify-start text-3xl text-muted md:flex">
              <Image
                width={150}
                height={70}
                src="/images/sodam-logo.svg"
                alt="소담 로고"
              />
            </div>

            <h2 className="text-base font-bold leading-snug text-grey-17 md:text-xl">
              소중한 성분과 경험,
              <br />
              이제 소담에 담아 두세요.
            </h2>

            <ul className="space-y-1 text-xs text-grey-17 md:space-y-3 md:text-sm">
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

            <div className="mt-auto hidden items-center justify-end rounded-lg md:flex">
              <Image
                width={100}
                height={100}
                src="/images/char_main_hero.png"
                alt=""
                aria-hidden="true"
              />
            </div>
          </aside>

          <article className="flex items-start p-6 sm:p-10">
            <div className="w-full">
              <SignUpForm />
            </div>
          </article>
        </section>
      </main>
    </>
  );
}

export default Page;
